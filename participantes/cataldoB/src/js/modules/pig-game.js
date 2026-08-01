import { GameConfig }       from './game-config.js';
import { PigState }         from './pig-state.js';
import { PigStats }         from './stats.js';
import { ActionService }    from './actions.js';
import { StorageService }   from './storage.js';
import { PigSprite }        from './sprite.js';
import { PigUI }            from './ui.js';

const ACTION_MESSAGES = Object.freeze({
  feed:  'Le diste de comer 🐽',
  play:  'Jugaste con el cerdito 🎉',
  sleep: 'El cerdito se durmió 💤',
  heal:  'Lo curaste ❤️',
});

const WARNING_MESSAGES = Object.freeze({
  hunger:    '⚠️ ¡Tengo hambre!',
  happiness: '⚠️ ¡Quiero jugar!',
  energy:    '⚠️ Estoy agotado',
  health:    '⚠️ Me siento mal',
});

const RANDOM_EVENTS = Object.freeze([
  'El cerdito encontró una bellota 🌰',
  'El cerdito revolcó en el barro 💩',
  'El cerdito hizo oink! 🐷',
  'El cerdito mueve la colita 💕',
]);

export class PigGame {
  constructor({ canvas, ui, storage, actionService, state, sprite }) {
    this.canvas = canvas;
    this.ui = ui;
    this.storage = storage;
    this.actionService = actionService;
    this.state = state;
    this.sprite = sprite;
    this._intervalId = null;
    this._bindKeys();
  }

  static create(doc, localStorage) {
    const storage = new StorageService();
    const loaded = storage.load();
    const state = loaded ?? PigState.createDefault();

    PigGame._applyOfflineDecay(state);

    const ui = new PigUI({
      state,
      actionService: null,
      onReset: () => PigGame._resetInstance(doc, localStorage),
      doc,
    });

    const actionService = new ActionService(state);
    ui.actionService = actionService;
    ui.renderActions();

    const sprite = new PigSprite(doc.getElementById('pet-canvas'));

    return new PigGame({
      canvas: doc.getElementById('pet-canvas'),
      ui,
      storage,
      actionService,
      state,
      sprite,
    });
  }

  static _applyOfflineDecay(state) {
    const elapsed = Date.now() - state.lastTick;
    const ticks = Math.floor(elapsed / GameConfig.TICK_MS);
    state.stats.applyDecay(ticks, state.isSleeping);
    state.lastTick = Date.now();
  }

  static _resetInstance(document, localStorage) {
    new StorageService().clear();
    location.reload();
  }

  _bindKeys() {
    const map = { 1: 'feed', 2: 'play', 3: 'sleep', 4: 'heal' };
    document.addEventListener('keydown', (e) => {
      const action = map[e.key];
      if (action) this._handleAction(action);
    });
  }

  _handleAction(key) {
    if (!this.actionService.canPerform(key)) return;
    const performed = this.actionService.perform(key);
    if (!performed) return;
    if (key === 'sleep') {
      const msg = this.state.isSleeping ? 'El cerdito se durmió 💤' : 'El cerdito despertó 🌞';
      this.state.pushLog(msg);
    } else {
      this.state.pushLog(ACTION_MESSAGES[key] ?? 'Algo ocurrió');
    }
    this.ui.update();
  }

  _checkDeath() {
    if (this.state.stats.isDead()) {
      this.ui.petStatus.textContent = '☠️ Tu cerdito se fue al cielo...';
      this.sprite.render('sad');
      this.storage.clear();
      this.stop();
      return true;
    }
    return false;
  }

  _emitWarnings() {
    if (Math.random() < 0.3) {
      this.state.stats.criticalKeys().forEach(k => {
        if (Math.random() < 0.5 && WARNING_MESSAGES[k]) {
          this.state.pushLog(WARNING_MESSAGES[k]);
        }
      });
    }
  }

  _emitRandomEvent() {
    if (Math.random() < 0.08) {
      const ev = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
      this.state.pushLog(ev);
    }
  }

  tick() {
    this.state.stats.applyDecay(1, this.state.isSleeping);
    this.state.lastTick = Date.now();

    if (this._checkDeath()) return;
    this._emitWarnings();
    this._emitRandomEvent();

    this.storage.save(this.state);
    this.ui.update();
    this.sprite.update(this.state.stats.mood(this.state.isSleeping));
  }

  start() {
    if (this._intervalId) return;
    this.tick();
    this._intervalId = setInterval(() => this.tick(), GameConfig.TICK_MS);
  }

  stop() {
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
  }
}

