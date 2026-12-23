import { useEffect } from 'react';
import { Track } from '@shared/types';

interface UseMediaSessionOptions {
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeekTo: (timeSeconds: number) => void;
}

/**
 * Syncs track metadata and hardware/lock-screen playback actions
 * with the browser Media Session API. Reusable across any audio engine.
 */
export function useMediaSession({
  currentTrack,
  isPlaying,
  onPlay,
  onPause,
  onNext,
  onPrev,
  onSeekTo,
}: UseMediaSessionOptions) {
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (!currentTrack) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = 'none';
      return;
    }

    const artwork = currentTrack.thumbnailUrl
      ? [{ src: currentTrack.thumbnailUrl, sizes: '512x512', type: 'image/jpeg' }]
      : [];

    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTrack.title,
      artist: currentTrack.artist,
      album: currentTrack.album || "Karan's iPod",
      artwork,
    });
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const handlers: Array<[MediaSessionAction, MediaSessionActionHandler | null]> = [
      ['play', onPlay],
      ['pause', onPause],
      ['nexttrack', onNext],
      ['previoustrack', onPrev],
      [
        'seekto',
        (details) => {
          if (typeof details.seekTime === 'number') {
            onSeekTo(details.seekTime);
          }
        },
      ],
    ];

    for (const [action, handler] of handlers) {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        // Ignore unsupported actions in older browsers
      }
    }

    return () => {
      for (const [action] of handlers) {
        try {
          ms.setActionHandler(action, null);
        } catch {
          // Ignore unsupported actions in older browsers
        }
      }
    };
  }, [onPlay, onPause, onNext, onPrev, onSeekTo]);
}
