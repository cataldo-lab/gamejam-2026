import { describe, it, expect } from 'vitest';
import { GameConfig } from '../src/js/modules/game-config.js';

describe('GameConfig', () => {
  it('has stable STORAGE_KEY', () => {
    expect(GameConfig.STORAGE_KEY).toBe('piggy-pet-save-v1');
  });

  it('tick interval is 1 second', () => {
    expect(GameConfig.TICK_MS).toBe(1000);
  });

  it('ACTION_BUTTONS has 4 actions', () => {
    expect(GameConfig.ACTION_BUTTONS).toHaveLength(4);
  });

  it('every ACTION_BUTTONS has a valid effect', () => {
    GameConfig.ACTION_BUTTONS.forEach(({ key }) => {
      expect(GameConfig.ACTION_EFFECTS[key]).toBeDefined();
    });
  });

  it('every STAT_META entry matches a decay key', () => {
    Object.keys(GameConfig.STAT_META).forEach(key => {
      expect(GameConfig.DECAY_PER_TICK[key]).toBeDefined();
    });
  });

  it('configs are frozen (cannot be mutated)', () => {
    expect(() => { GameConfig.STORAGE_KEY = 'hack'; }).toThrow();
    expect(() => { GameConfig.ACTION_EFFECTS.feed.hunger = 999; }).toThrow();
  });

  it('decay values are positive numbers', () => {
    Object.values(GameConfig.DECAY_PER_TICK).forEach(v => {
      expect(typeof v).toBe('number');
      expect(v).toBeGreaterThan(0);
    });
  });
});
