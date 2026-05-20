// modules/mediaSession.js
import { state } from '../core/state.js';
import { playlist } from '../data/songs.js';

// Initialise les handlers une fois
export function initMediaSession(controller) {
  if (!('mediaSession' in navigator)) return;

  navigator.mediaSession.setActionHandler('play', () => {
    controller.togglePlayPause();
  });
  navigator.mediaSession.setActionHandler('pause', () => {
    controller.togglePlayPause();
  });
  navigator.mediaSession.setActionHandler('previoustrack', () => {
    controller.prevTrack();
  });
  navigator.mediaSession.setActionHandler('nexttrack', () => {
    controller.nextTrack();
  });
  navigator.mediaSession.setActionHandler('seekto', (details) => {
    if (details.fastSeek) return;
    controller.seek(details.seekTime);
  });
}

export function updateMediaSession(track) {
  if (!('mediaSession' in navigator)) return;

  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title,
    artist: track.artist,
    album: 'Ma Playlist',
    artwork: [
      { src: track.cover, sizes: '512x512', type: 'image/jpeg' }
    ]
  });
}