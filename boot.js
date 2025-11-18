import { Game } from './game.js';

window.addEventListener('load', async () => {
  const canvas = document.getElementById('game-canvas');
  const game = new Game({ canvas, width: window.innerWidth, height: window.innerHeight });
  await game.init(); // carrega assets e cena
  game.start();
  window.addEventListener('resize', () => game.onResize());
});
