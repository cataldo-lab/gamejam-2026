import { describe, it, expect, vi, beforeEach } from 'vitest';

const ID_LIST = [
  'stats-container', 'actions-container', 'message-log',
  'pet-status', 'pet-name', 'age-display', 'reset-btn', 'pet-canvas',
];

const buildDoc = () => {
  const elements = new Map();
  ID_LIST.forEach(id => {
    const el = {
      id,
      innerHTML: '',
      textContent: '',
      dataset: {},
      disabled: false,
      classList: { add: vi.fn(), remove: vi.fn() },
      addEventListener: vi.fn(),
      appendChild: vi.fn((child) => { child._parent = el; return child; }),
      querySelector: vi.fn(() => ({ disabled: false })),
      getContext: vi.fn(() => ({
        clearRect: vi.fn(), fillRect: vi.fn(), fillText: vi.fn(),
        fillStyle: '', font: '',
      })),
      scrollTop: 0,
      scrollHeight: 0,
      style: {},
    };
    elements.set(id, el);
  });

  return {
    getElementById: vi.fn((id) => elements.get(id) ?? null),
    addEventListener: vi.fn(),
    createElement: vi.fn((tag) => {
      const el = {
        tag,
        innerHTML: '',
        textContent: '',
        dataset: {},
        className: '',
        classList: { add: vi.fn(), remove: vi.fn() },
        addEventListener: vi.fn(),
        appendChild: vi.fn(),
      };
      return el;
    }),
  };
};

describe('PigGame wiring', () => {
  let PigGame;

  beforeEach(async () => {
    ({ PigGame } = await import('../src/js/modules/pig-game.js'));
  });

  it('creates with all collaborators', () => {
    const doc = buildDoc();
    const game = PigGame.create(doc, {});
    expect(game.state).toBeDefined();
    expect(game.actionService).toBeDefined();
    expect(game.storage).toBeDefined();
    expect(game.ui).toBeDefined();
    expect(game.sprite).toBeDefined();
  });

  it('start schedules and stop clears interval', () => {
    vi.useFakeTimers();
    const game = PigGame.create(buildDoc(), {});
    game.start();
    expect(game._intervalId).not.toBeNull();
    game.stop();
    expect(game._intervalId).toBeNull();
    vi.useRealTimers();
  });

  it('start is idempotent', () => {
    vi.useFakeTimers();
    const game = PigGame.create(buildDoc(), {});
    game.start();
    const firstId = game._intervalId;
    game.start();
    expect(game._intervalId).toBe(firstId);
    game.stop();
    vi.useRealTimers();
  });
});
