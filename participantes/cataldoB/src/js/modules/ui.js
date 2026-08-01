import { GameConfig } from './game-config.js';

const STATUS_MESSAGES = Object.freeze({
  happy:    '😊 ¡Estoy feliz!',
  neutral:  '😐 Estoy bien...',
  sad:      '😢 Me siento triste',
  angry:    '😠 ¡Estoy enojado!',
  sick:     '🤒 Necesito cuidados',
  sleeping: '💤 Zzz...',
});

export class PigUI {
  constructor({ state, actionService, onReset, doc = document }) {
    this.state = state;
    this.actionService = actionService;
    this.onReset = onReset;
    this.doc = doc;
    this._cacheElements();
    this._bindReset();
    this.renderActions();
  }

  _cacheElements() {
    const get = (id) => this.doc.getElementById(id);
    this.statsContainer    = get('stats-container');
    this.actionsContainer  = get('actions-container');
    this.messageLog        = get('message-log');
    this.petStatus         = get('pet-status');
    this.petName           = get('pet-name');
    this.ageDisplay        = get('age-display');
    this.resetBtn          = get('reset-btn');
  }

  _bindReset() {
    this.resetBtn.addEventListener('click', () => {
      if (confirm('¿Reiniciar el juego? Se perderá tu progreso.')) this.onReset();
    });
  }

  renderActions() {
    this.actionsContainer.innerHTML = '';
    GameConfig.ACTION_BUTTONS.forEach(cfg => {
      const btn = this.doc.createElement('button');
      btn.dataset.action = cfg.key;
      btn.className = `btn btn-${cfg.style}`;
      btn.innerHTML = `<span class="btn-icon">${cfg.icon}</span><span>${cfg.label}</span>`;
      btn.addEventListener('click', () => this.actionService.perform(cfg.key));
      this.actionsContainer.appendChild(btn);
    });
  }

  renderStats() {
    this.statsContainer.innerHTML = '';
    this.state.stats.toArray().forEach(({ key, value, name, icon, fill, criticalAt }) => {
      const row = this.doc.createElement('div');
      row.className = 'stat-row';
      row.innerHTML = `
        <div class="stat-label">
          <span class="name">${icon} ${name}</span>
          <span class="value">${Math.round(value)}/100</span>
        </div>
        <div class="stat-bar">
          <div class="stat-fill fill-${fill} ${value <= criticalAt ? 'fill-low' : ''}" style="width: ${value}%"></div>
        </div>
      `;
      this.statsContainer.appendChild(row);
    });
  }

  updateActionsState() {
    GameConfig.ACTION_BUTTONS.forEach(({ key }) => {
      const btn = this.actionsContainer.querySelector(`[data-action="${key}"]`);
      if (btn) btn.disabled = !this.actionService.canPerform(key);
    });
  }

  updateStatus() {
    const mood = this.state.stats.mood(this.state.isSleeping);
    this.petStatus.textContent = STATUS_MESSAGES[mood] ?? '';
  }

  updateLog() {
    this.messageLog.innerHTML = '';
    this.state.log.slice(-15).forEach(entry => {
      const div = this.doc.createElement('div');
      div.className = 'log-entry';
      div.textContent = `> ${entry}`;
      this.messageLog.appendChild(div);
    });
    this.messageLog.scrollTop = this.messageLog.scrollHeight;
  }

  updateHeader() {
    this.petName.textContent = `🐷 ${this.state.name}`;
    const days = Math.floor((Date.now() - this.state.bornAt) / 86_400_000);
    this.ageDisplay.textContent = `Edad: ${days}d`;
  }

  update() {
    this.renderStats();
    this.updateActionsState();
    this.updateStatus();
    this.updateLog();
    this.updateHeader();
  }

  renderAll() { this.update(); }
}
