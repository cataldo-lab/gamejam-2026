import { GameConfig } from './game-config.js';
import { PigState } from './pig-state.js';

export class StorageService {
  constructor(key = GameConfig.STORAGE_KEY) {
    this.key = key;
  }

  save(state) {
    try {
      const serialized = JSON.stringify({ ...state.serialize(), lastTick: Date.now() });
      localStorage.setItem(this.key, serialized);
    } catch (e) {
      console.warn('Storage save error:', e);
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(this.key);
      return raw ? new PigState(JSON.parse(raw)) : null;
    } catch (e) {
      console.warn('Storage load error:', e);
      return null;
    }
  }

  clear() {
    localStorage.removeItem(this.key);
  }
}
