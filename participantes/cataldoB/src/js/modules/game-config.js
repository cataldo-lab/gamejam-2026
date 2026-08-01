export class GameConfig {
  static STORAGE_KEY = 'piggy-pet-save-v1';
  static TICK_MS = 1000;
  static COOLDOWN_MS = 3000;
  static MAX_OFFLINE_TICKS = 600;

  static DECAY_PER_TICK = {
    hunger:    0.4,
    happiness: 0.3,
    energy:    0.2,
    health:    0.1,
  };

  static ACTION_EFFECTS = {
    feed:  { hunger: 30,  happiness: 5,  energy: 0,  health: 2 },
    play:  { hunger: -5,  happiness: 25, energy: -10, health: 0 },
    sleep: { hunger: -3,  happiness: -5, energy: 40, health: 5 },
    heal:  { hunger: 0,   happiness: 10, energy: 0,  health: 40 },
  };

  static STAT_META = {
    hunger:    { name: 'Hambre',    icon: '🍔', fill: 'orange', criticalAt: 10 },
    happiness: { name: 'Felicidad', icon: '💛', fill: 'yellow', criticalAt: 10 },
    energy:    { name: 'Energía',   icon: '⚡', fill: 'blue',   criticalAt: 10 },
    health:    { name: 'Salud',     icon: '❤️', fill: 'red',    criticalAt: 25 },
  };

  static ACTION_BUTTONS = [
    { key: 'feed',  icon: '🍔', label: 'Comer',   style: 'orange' },
    { key: 'play',  icon: '🎮', label: 'Jugar',   style: 'yellow' },
    { key: 'sleep', icon: '😴', label: 'Dormir',  style: 'blue' },
    { key: 'heal',  icon: '💊', label: 'Curar',   style: 'red' },
  ];
}

const deepFreeze = (obj) => {
  Object.values(obj).forEach(v => {
    if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
  });
  return Object.freeze(obj);
};

GameConfig.DECAY_PER_TICK  = deepFreeze(GameConfig.DECAY_PER_TICK);
GameConfig.ACTION_EFFECTS  = deepFreeze(GameConfig.ACTION_EFFECTS);
GameConfig.STAT_META       = deepFreeze(GameConfig.STAT_META);
GameConfig.ACTION_BUTTONS  = Object.freeze(GameConfig.ACTION_BUTTONS.map(Object.freeze));
Object.freeze(GameConfig);
