import { GameConfig } from './game-config.js';

export class ActionService {
  constructor(state) {
    this.state = state;
  }

  canPerform(actionKey) {
    if (this.state.stats.isDead()) return false;
    if (!this._isValid(actionKey)) return false;
    if (actionKey === 'sleep') return true;
    if (this.state.isSleeping) return false;
    const last = this.state.cooldown[actionKey] ?? 0;
    return Date.now() - last >= GameConfig.COOLDOWN_MS;
  }

  perform(actionKey) {
    if (!this.canPerform(actionKey)) return false;

    if (actionKey === 'sleep') {
      this.state.toggleSleep();
    } else {
      this.state.stats.applyAction(actionKey);
      this.state.cooldown[actionKey] = Date.now();
    }
    return true;
  }

  _isValid(actionKey) {
    return Object.prototype.hasOwnProperty.call(GameConfig.ACTION_EFFECTS, actionKey);
  }
}
