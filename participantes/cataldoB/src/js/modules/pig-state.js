import { PigStats } from './stats.js';

export class PigState {
  constructor(data = {}) {
    this.name       = data.name       ?? 'Pepito';
    this.bornAt     = data.bornAt     ?? Date.now();
    this.lastTick   = data.lastTick   ?? Date.now();
    this.isSleeping = data.isSleeping ?? false;
    this.cooldown   = { ...(data.cooldown ?? {}) };
    this.log        = Array.isArray(data.log) ? [...data.log] : [];
    this.stats      = new PigStats(data.stats ?? {});
  }

  toggleSleep() { this.isSleeping = !this.isSleeping; }

  pushLog(message) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.log.push(`[${time}] ${message}`);
    if (this.log.length > 50) this.log.shift();
  }

  serialize() {
    return {
      name: this.name,
      bornAt: this.bornAt,
      lastTick: this.lastTick,
      stats: this.stats.getAll(),
      isSleeping: this.isSleeping,
      cooldown: { ...this.cooldown },
      log: [...this.log],
    };
  }

  static createDefault() {
    return new PigState();
  }
}
