// modules/ui.js
import { state } from '../core/state.js';
import { playlistManager } from './playlist.js';

let elements = {};

export function initUI(controller) {
  elements = {
    playBtn: document.getElementById('play-btn'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn'),
    shuffleBtn: document.getElementById('shuffle-btn'),
    repeatBtn: document.getElementById('repeat-btn'),
    progressBar: document.getElementById('progress-bar'),
    currentTimeEl: document.getElementById('current-time'),
    durationEl: document.getElementById('duration-time'),
    title: document.getElementById('track-title'),
    artist: document.getElementById('track-artist'),
    cover: document.getElementById('cover-img'),
    volumeSlider: document.getElementById('volume-slider'),
    playlistList: document.getElementById('playlist-list'),
    queueBtn: document.getElementById('queue-btn'),
    closePlaylist: document.getElementById('close-playlist'),
    playlistPanel: document.getElementById('playlist-panel'),
    progressCircle: document.getElementById('progress-circle'),
    searchInput: document.getElementById('search-input')
  };

  // Événements boutons
  elements.playBtn.addEventListener('click', () => controller.togglePlayPause());
  elements.prevBtn.addEventListener('click', () => controller.prevTrack());
  elements.nextBtn.addEventListener('click', () => controller.nextTrack());

  elements.shuffleBtn.addEventListener('click', () => {
    const isShuffle = playlistManager.toggleShuffle();
    elements.shuffleBtn.style.color = isShuffle ? 'var(--accent)' : '';
    updateUI();
  });

  elements.repeatBtn.addEventListener('click', () => {
    const mode = playlistManager.cycleRepeat();
    updateRepeatButton(mode);
  });

  elements.volumeSlider.addEventListener('input', (e) => {
    const vol = parseFloat(e.target.value);
    controller.setVolume(vol);
  });

  elements.progressBar.addEventListener('input', (e) => {
    controller.seek(parseFloat(e.target.value));
  });

  elements.queueBtn.addEventListener('click', () => {
    elements.playlistPanel.classList.add('open');
    elements.searchInput.value = ''; // Réinitialiser la recherche
    buildPlaylistDOM();
  });
  elements.closePlaylist.addEventListener('click', () => {
    elements.playlistPanel.classList.remove('open');
  });

  // Recherche dans la file d'attente
  if (elements.searchInput) {
    elements.searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      buildPlaylistDOM(query);
    });
  }

  buildPlaylistDOM();
  updateRepeatButton(state.repeatMode);
}

function updateRepeatButton(mode) {
  const btn = elements.repeatBtn;
  if (!btn) return;
  
  const repeatAllIcon = btn.querySelector('.repeat-all-icon');
  const repeatOneIcon = btn.querySelector('.repeat-one-icon');
  
  if (mode === 'one') {
    // Show repeat one icon
    repeatAllIcon?.classList.add('hidden');
    repeatOneIcon?.classList.remove('hidden');
    btn.classList.add('active');
    btn.dataset.repeat = 'one';
    btn.style.color = 'var(--accent)';
  } else if (mode === 'all') {
    // Show repeat all icon
    repeatAllIcon?.classList.remove('hidden');
    repeatOneIcon?.classList.add('hidden');
    btn.classList.add('active');
    btn.dataset.repeat = 'all';
    btn.style.color = 'var(--accent)';
  } else {
    // No repeat
    repeatAllIcon?.classList.remove('hidden');
    repeatOneIcon?.classList.add('hidden');
    btn.classList.remove('active');
    btn.dataset.repeat = 'off';
    btn.style.color = 'var(--text-secondary)';
  }
}

// ❗️ AJOUT : Fonction pour l'anneau de progression
function updateProgressRing() {
  const circle = elements.progressCircle || document.getElementById('progress-circle');
  if (!circle) return;

  const duration = state.duration;
  const currentTime = state.currentTime;

  if (duration && !isNaN(duration) && duration > 0) {
    const radius = 152; // valeur exacte de l'attribut r du SVG
    const circumference = 2 * Math.PI * radius;
    const progress = currentTime / duration;
    const dashOffset = circumference * (1 - progress);

    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = dashOffset;
  }
}

export function updateUI() {
  if (!elements.title) return;

  const track = playlistManager.getCurrentTrack();
  elements.title.textContent = track.title;
  elements.artist.textContent = track.artist;
  elements.cover.src = track.cover;

  // Update play/pause SVG icons
  const playIcon = elements.playBtn?.querySelector('.play-icon');
  const pauseIcon = elements.playBtn?.querySelector('.pause-icon');
  if (state.isPlaying) {
    playIcon?.classList.add('hidden');
    pauseIcon?.classList.remove('hidden');
  } else {
    playIcon?.classList.remove('hidden');
    pauseIcon?.classList.add('hidden');
  }

  const current = formatTime(state.currentTime);
  const duration = formatTime(state.duration);
  elements.currentTimeEl.textContent = current;
  elements.durationEl.textContent = duration;

  if (state.duration && !isNaN(state.duration)) {
    elements.progressBar.max = state.duration;
    elements.progressBar.value = state.currentTime;
  }

  elements.volumeSlider.value = state.volume;
  elements.shuffleBtn.style.color = state.shuffle ? 'var(--accent)' : 'var(--text-secondary)';

  updateProgressRing();
}

function buildPlaylistDOM(searchQuery = '') {
  const list = elements.playlistList;
  list.innerHTML = '';
  
  // Filtrer les chansons selon la recherche
  let filteredTracks = playlistManager.playlist;
  if (searchQuery.trim()) {
    filteredTracks = playlistManager.playlist.filter(track => {
      const titleMatch = track.title.toLowerCase().includes(searchQuery);
      const artistMatch = track.artist.toLowerCase().includes(searchQuery);
      return titleMatch || artistMatch;
    });
  }

  // Afficher un message si aucun résultat
  if (filteredTracks.length === 0) {
    const emptyMsg = document.createElement('li');
    emptyMsg.className = 'no-results';
    emptyMsg.textContent = 'Aucune chanson trouvée';
    list.appendChild(emptyMsg);
    return;
  }

  // Construire la liste filtrée
  filteredTracks.forEach((track) => {
    // Trouver l'index original dans la playlist complète
    const originalIndex = playlistManager.playlist.indexOf(track);
    const li = document.createElement('li');
    li.className = 'playlist-item';
    if (originalIndex === state.currentIndex) {
      li.classList.add('active');
    }
    li.innerHTML = `
      <img class="song-thumb" src="${track.cover}" alt="">
      <div class="song-info">
        <div class="song-title">${track.title}</div>
        <div class="song-artist">${track.artist}</div>
      </div>
    `;
    li.addEventListener('click', () => {
      window._controller.playTrack(originalIndex);
      elements.playlistPanel.classList.remove('open');
    });
    list.appendChild(li);
  });
}
    



function formatTime(seconds) {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}