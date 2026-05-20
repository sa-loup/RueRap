// core/player.js
export class Player {
  constructor() {
    this.audio = new Audio();
    this._setupListeners();
  }

  _setupListeners() {
    // Événement timeupdate pour la barre de progression
    this.audio.addEventListener('timeupdate', () => {
      this._emit('timeupdate', {
        currentTime: this.audio.currentTime,
        duration: this.audio.duration
      });
    });

    // Fin naturelle du morceau
    this.audio.addEventListener('ended', () => {
      this._emit('ended');
    });

    // Chargement des métadonnées
    this.audio.addEventListener('loadedmetadata', () => {
      this._emit('duration', this.audio.duration);
    });

    // Erreurs de chargement
    this.audio.addEventListener('error', (e) => {
      console.error('Erreur audio:', e);
      this._emit('error', e);
    });
  }

  load(src) {
    if (this.audio.src !== src) {
      this.audio.src = src;
      this.audio.load();
    }
  }

  play() {
    // Sur iOS, play() doit être déclenché par un geste utilisateur,
    // mais une fois le contexte audio débloqué, c’est ok.
    return this.audio.play();
  }

  pause() {
    this.audio.pause();
  }

  togglePlay() {
    if (this.audio.paused) {
      return this.play();
    } else {
      this.pause();
    }
  }

  seek(time) {
    this.audio.currentTime = time;
  }

  setVolume(volume) {
    this.audio.volume = volume;
  }

  get currentTime() {
    return this.audio.currentTime;
  }

  get duration() {
    return this.audio.duration;
  }

  get isPaused() {
    return this.audio.paused;
  }

  // Système d’événements personnalisé
  _listeners = {};
  on(event, callback) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(callback);
  }
  _emit(event, data) {
    (this._listeners[event] || []).forEach(cb => cb(data));
  }
}