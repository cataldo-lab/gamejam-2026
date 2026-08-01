import { GameConfig } from './game-config.js';

const clamp = (v, min = 0, max = 100) => Math.max(min, Math.min(max, v));

export class PigStats {
  constructor(initial = {}) {
    this.values = {
      hunger:    initial.hunger    ?? 80,
      happiness: initial.happiness ?? 70,
      energy:    initial.energy    ?? 90,
      health:    initial.health    ?? 100,
    };
  }

  get(key)           { return this.values[key]; }
  getAll()           { return { ...this.values }; }
  toArray()          { return Object.entries(this.values).map(([k, v]) => ({ key: k, value: v, ...GameConfig.STAT_META[k] })); }

  set(key, value)    { if (key in this.values) this.values[key] = clamp(value); }
  add(key, delta)    { if (key in this.values) this.values[key] = clamp(this.values[key] + delta); }

  isCritical() {
    return Object.entries(this.values).some(([key, val]) => val <= GameConfig.STAT_META[key].criticalAt);
  }

  criticalKeys() {
    return Object.entries(this.values)
      .filter(([key, val]) => val <= GameConfig.STAT_META[key].criticalAt)
      .map(([k]) => k);
  }

  isDead() { return this.values.health <= 0; }

  applyAction(actionKey) {
    const effect = GameConfig.ACTION_EFFECTS[actionKey];
    if (!effect) return;
    Object.entries(effect).forEach(([key, delta]) => this.add(key, delta));
  }

  applyDecay(ticks, isSleeping = false) {
    const safeTicks = Math.min(ticks, GameConfig.MAX_OFFLINE_TICKS);
    for (let i = 0; i < safeTicks; i++) {
      Object.entries(GameConfig.DECAY_PER_TICK).forEach(([key, amount]) => {
        if (isSleeping && key === 'energy') {
          this.values.energy = clamp(this.values.energy + 0.5);
        } else {
          this.values[key] = clamp(this.values[key] - amount);
        }
      });
      if (this.values.hunger >= 90) {
        this.values.health = clamp(this.values.health - 0.2);
      }
    }
  }

  mood(isSleeping) {
    if (isSleeping) return 'sleeping';
    if (this.values.health <= 30) return 'sick';
    const avg = (this.values.happiness + this.values.health + (100 - this.values.hunger)) / 3;
    if (avg > 75) return 'happy';
    if (avg > 45) return 'neutral';
    if (avg > 20) return 'sad';
    return 'angry';
  }
}