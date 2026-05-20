// core/controller.js
import { state } from './state.js';
import { Player } from './player.js';
import { playlistManager } from '../modules/playlist.js';
import { updateMediaSession } from '../modules/mediaSession.js';
import { updateUI } from '../modules/ui.js';

export class Controller {
  constructor() {
    this.player = new Player();

    this.player.on('timeupdate', ({ currentTime, duration }) => {
      state.currentTime = currentTime;
      state.duration = duration;
      updateUI();
    });

    this.player.on('ended', () => {
      this.nextTrack();
    });

    this.player.on('duration', (duration) => {
      state.duration = duration;
      updateUI();
    });

    this.player.on('error', () => {
      this.nextTrack();
    });
  }

  async playTrack(index) {
    if (index < 0 || index >= playlistManager.playlist.length) return;

    state.currentIndex = index;
    const track = playlistManager.getCurrentTrack();

    this.player.load(track.src);
    updateMediaSession(track);

    try {
      await this.player.play();
      state.isPlaying = true;
    } catch (err) {
      state.isPlaying = false;
    }
    updateUI();
  }

  togglePlayPause() {
    if (state.isPlaying) {
      this.player.pause();
      state.isPlaying = false;
    } else {
      this.player.play()
        .then(() => state.isPlaying = true)
        .catch(() => state.isPlaying = false);
    }
    updateUI();
  }

  nextTrack() {
    const nextIndex = playlistManager.getNextIndex();
    if (nextIndex === -1) {
      // Stop (fin de playlist)
      this.player.pause();
      state.isPlaying = false;
      updateUI();
      return;
    }
    this.playTrack(nextIndex);
  }

  prevTrack() {
    const currentTime = this.player.currentTime || 0;
    const prevIndex = playlistManager.getPrevIndex(currentTime);
    if (prevIndex === state.currentIndex && currentTime > 3) {
      // Juste revenir au début
      this.player.seek(0);
      updateUI();
      return;
    }
    this.playTrack(prevIndex);
  }

  setVolume(volume) {
    state.volume = volume;
    this.player.setVolume(volume);
  }

  seek(time) {
    this.player.seek(time);
  }
}