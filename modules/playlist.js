// modules/playlist.js
import { playlist as songs } from '../data/songs.js';
import { state } from '../core/state.js';

class PlaylistManager {
  constructor() {
    this.playlist = [ ...songs ]; // copie modifiable
    this.originalOrder = [ ...songs ];
    this.shuffleHistory = [];
  }

  // Retourne la chanson à l'index courant
  getCurrentTrack() {
    return this.playlist[state.currentIndex];
  }

  // Passe à l'index suivant (en respectant shuffle/repeat)
  getNextIndex() {
    if (state.shuffle) {
      // Historique pour éviter la répétition immédiate
      if (state.repeatMode === 'one') return state.currentIndex;
      if (this.shuffleHistory.length >= this.playlist.length) {
        this.shuffleHistory = []; // reset si toutes les chansons ont été jouées
      }
      let newIndex;
      do {
        newIndex = Math.floor(Math.random() * this.playlist.length);
      } while (newIndex === state.currentIndex && this.playlist.length > 1);
      this.shuffleHistory.push(newIndex);
      return newIndex;
    }

    let next = state.currentIndex + 1;
    if (next >= this.playlist.length) {
      if (state.repeatMode === 'all') return 0;
      else return -1; // fin
    }
    return next;
  }

  // Retourne l'index précédent (avec logique "retour au début si > 3s")
  getPrevIndex(currentTime) {
    if (currentTime > 3) {
      return state.currentIndex; // reste sur la même pour revenir au début
    }
    if (state.shuffle) {
      // On reprend le dernier élément de l'historique shuffle
      if (this.shuffleHistory.length > 1) {
        this.shuffleHistory.pop(); // retire l'actuel
        const prev = this.shuffleHistory.pop(); // le précédent
        return prev !== undefined ? prev : state.currentIndex;
      }
      return state.currentIndex;
    }
    let prev = state.currentIndex - 1;
    if (prev < 0) prev = this.playlist.length - 1;
    return prev;
  }

  // Active/désactive le mode aléatoire
  toggleShuffle() {
    state.shuffle = !state.shuffle;
    this.shuffleHistory = [];
    return state.shuffle;
  }

  // Cycle les modes de répétition (aucun, une, tout)
  cycleRepeat() {
    const modes = ['none', 'one', 'all'];
    const currentIdx = modes.indexOf(state.repeatMode);
    const nextIdx = (currentIdx + 1) % modes.length;
    state.repeatMode = modes[nextIdx];
    return state.repeatMode;
  }

  // Réinitialise la playlist originale (utile pour la recherche plus tard)
  resetPlaylist() {
    this.playlist = [ ...this.originalOrder ];
  }
}

export const playlistManager = new PlaylistManager();