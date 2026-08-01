import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PigState } from '../src/js/modules/pig-state.js';
import { ActionService } from '../src/js/modules/actions.js';

describe('ActionService', () => {
  let state, service;
  beforeEach(() => {
    state = PigState.createDefault();
    service = new ActionService(state);
  });

  it('can perform valid action on a fresh state', () => {
    expect(service.canPerform('feed')).toBe(true);
    expect(service.canPerform('play')).toBe(true);
    expect(service.canPerform('sleep')).toBe(true);
    expect(service.canPerform('heal')).toBe(true);
  });

  it('cannot perform unknown action', () => {
    expect(service.canPerform('fly')).toBe(false);
  });

  it('cannot perform when dead', () => {
    state.stats.values.health = 0;
    expect(service.canPerform('feed')).toBe(false);
  });

  it('sleep is always available', () => {
    state.isSleeping = true;
    expect(service.canPerform('sleep')).toBe(true);
  });

  it('perform sleep toggles isSleeping', () => {
    expect(state.isSleeping).toBe(false);
    service.perform('sleep');
    expect(state.isSleeping).toBe(true);
    service.perform('sleep');
    expect(state.isSleeping).toBe(false);
  });

  it('cannot perform other actions while sleeping', () => {
    state.isSleeping = true;
    expect(service.canPerform('feed')).toBe(false);
    expect(service.canPerform('play')).toBe(false);
    expect(service.canPerform('heal')).toBe(false);
  });

  it('perform applies the effect', () => {
    const before = state.stats.get('hunger');
    service.perform('feed');
    expect(state.stats.get('hunger')).toBeGreaterThan(before);
  });

  it('perform sets cooldown', () => {
    service.perform('feed');
    expect(state.cooldown.feed).toBeGreaterThan(0);
  });

  describe('cooldowns', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });

    it('blocks re-use inside cooldown window', () => {
      service.perform('feed');
      vi.advanceTimersByTime(1000);
      expect(service.canPerform('feed')).toBe(false);
    });

    it('allows re-use after cooldown window', () => {
      service.perform('feed');
      vi.advanceTimersByTime(4000);
      expect(service.canPerform('feed')).toBe(true);
    });

    it('cooldowns are per-action (does not block others)', () => {
      service.perform('feed');
      vi.advanceTimersByTime(100);
      expect(service.canPerform('play')).toBe(true);
    });
  });
});
