import { describe, it, expect } from 'vitest';
import { PigStats } from '../src/js/modules/stats.js';

describe('PigStats', () => {
  const defaults = () => new PigStats({ hunger: 50, health: 80, energy: 60 });

  describe('getters / setters', () => {
    it('returns initial values', () => {
      const s = defaults();
      expect(s.get('hunger')).toBe(50);
      expect(s.getAll()).toMatchObject({ hunger: 50, health: 80, energy: 60 });
    });

    it('clamp keeps values between 0 and 100', () => {
      const s = new PigStats();
      s.set('hunger', 200);
      expect(s.get('hunger')).toBe(100);
      s.add('hunger', -300);
      expect(s.get('hunger')).toBe(0);
    });

    it('ignores unknown keys', () => {
      const s = new PigStats();
      expect(() => s.set('fake', 50)).not.toThrow();
      expect(s.get('fake')).toBeUndefined();
    });
  });

  describe('applyDecay', () => {
    it('reduces all stats over time', () => {
      const s = new PigStats({ hunger: 50, happiness: 50 });
      s.applyDecay(10);
      expect(s.get('hunger')).toBeLessThan(50);
      expect(s.get('happiness')).toBeLessThan(50);
    });

    it('does not go below 0', () => {
      const s = new PigStats({ hunger: 5 });
      s.applyDecay(100);
      expect(s.get('hunger')).toBe(0);
    });

    it('clamps online decay ticks to MAX_OFFLINE_TICKS', () => {
      const s = new PigStats({ hunger: 50 });
      s.applyDecay(99_999);
      expect(s.get('hunger')).toBe(0);
    });

    it('starving/hygiene-poor damages health', () => {
      const s = new PigStats({ hunger: 100, hygiene: 0, health: 100 });
      s.applyDecay(1);
      expect(s.get('health')).toBeLessThan(100);
    });
  });

  describe('applyAction', () => {
    it('feed increases hunger', () => {
      const s = new PigStats({ hunger: 0 });
      s.applyAction('feed');
      expect(s.get('hunger')).toBeGreaterThan(0);
    });

    it('play decreases energy', () => {
      const s = new PigStats({ energy: 50 });
      s.applyAction('play');
      expect(s.get('energy')).toBeLessThan(50);
    });

    it('ignores unknown actions', () => {
      const s = new PigStats({ hunger: 50 });
      expect(() => s.applyAction('fly')).not.toThrow();
      expect(s.get('hunger')).toBe(50);
    });
  });

  describe('mood / critical / death', () => {
    it('mood is sleeping when explicitly asleep', () => {
      expect(defaults().mood(true)).toBe('sleeping');
    });

    it('mood is sick when health is very low', () => {
      const s = new PigStats({ health: 10 });
      expect(s.mood(false)).toBe('sick');
    });

    it('mood happy when averages are high', () => {
      const s = new PigStats({ happiness: 100, health: 100, hunger: 0 });
      expect(s.mood(false)).toBe('happy');
    });

    it('isCritical true when a stat drops to 0', () => {
      const s = new PigStats({ happiness: 0 });
      expect(s.isCritical()).toBe(true);
    });

    it('isDead true when health is 0', () => {
      const s = new PigStats({ health: 0 });
      expect(s.isDead()).toBe(true);
    });

    it('criticalKeys returns only critical stat keys', () => {
      const s = new PigStats({ happiness: 0, energy: 0, health: 100 });
      expect(s.criticalKeys().sort()).toEqual(['energy', 'happiness']);
    });
  });
});
