import { PigGame } from './modules/pig-game.js';

document.addEventListener('DOMContentLoaded', () => {
  const game = PigGame.create(document, localStorage);
  game.start();
});
