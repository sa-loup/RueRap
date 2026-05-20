// app.js
import { Controller } from './core/controller.js';
import { initMediaSession } from './modules/mediaSession.js';
import { initUI } from './modules/ui.js';
import { state } from './core/state.js';

const controller = new Controller();
initMediaSession(controller);
initUI(controller);

// Déverrouillage audio iOS
controller.playTrack(0).then(() => {
  controller.player.pause();
  state.isPlaying = false;
  updateUI();
});

// Rendre le controller accessible pour la playlist
window._controller = controller;