import { describe, it, expect } from 'vitest';
import { PigState } from '../src/js/modules/pig-state.js';

describe('PigState', () => {
  describe('construction', () => {
    it('uses defaults when no data is passed', () => {
      const s = PigState.createDefault();
      expect(s.name).toBe('Pepito');
      expect(s.isSleeping).toBe(false);
      expect(s.cooldown).toEqual({});
      expect(s.log).toEqual([]);
    });

    it('accepts partial overrides', () => {
      const s = new PigState({ name: 'Bacon', isSleeping: true });
      expect(s.name).toBe('Bacon');
      expect(s.isSleeping).toBe(true);
    });

    it('does not share references with input data', () => {
      const cooldown = { feed: 100 };
      const s = new PigState({ cooldown });
      cooldown.feed = 999;
      expect(s.cooldown.feed).toBe(100);
    });
  });

  describe('toggleSleep', () => {
    it('flips isSleeping', () => {
      const s = PigState.createDefault();
      expect(s.isSleeping).toBe(false);
      s.toggleSleep();
      expect(s.isSleeping).toBe(true);
      s.toggleSleep();
      expect(s.isSleeping).toBe(false);
    });
  });

  describe('pushLog', () => {
    it('appends entries with a time prefix', () => {
      const s = PigState.createDefault();
      s.pushLog('hello');
      expect(s.log).toHaveLength(1);
      expect(s.log[0]).toMatch(/^\[.+\] hello$/);
    });

    it('caps log at 50 entries', () => {
      const s = PigState.createDefault();
      for (let i = 0; i < 80; i++) s.pushLog(`m${i}`);
      expect(s.log).toHaveLength(50);
      expect(s.log[0]).toContain('m30');
      expect(s.log[s.log.length - 1]).toContain('m79');
    });
  });

  describe('serialize', () => {
    it('round-trips through JSON', () => {
      const s = new PigState({ name: 'Bacon', stats: { hunger: 50 } });
      s.pushLog('test');
      const json = JSON.stringify(s.serialize());
      const restored = new PigState(JSON.parse(json));
      expect(restored.name).toBe('Bacon');
      expect(restored.stats.get('hunger')).toBe(50);
      expect(restored.log).toEqual(s.log);
    });

    it('preserves isSleeping through round-trip', () => {
      const s = new PigState({ isSleeping: true });
      const json = JSON.stringify(s.serialize());
      const restored = new PigState(JSON.parse(json));
      expect(restored.isSleeping).toBe(true);
    });
  });
});
