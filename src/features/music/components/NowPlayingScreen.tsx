import React, { useRef, useCallback, useState, useEffect } from 'react';
import { Track } from '@shared/types';
import { StatusBar } from '@shared/components/StatusBar';
import { Shuffle, Repeat, Heart, Loader2, Music } from 'lucide-react';

interface NowPlayingScreenProps {
  track: Track;
  isPlaying: boolean;
  isLoading: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  isShuffled: boolean;
  repeatMode: 'off' | 'one' | 'all';
  isLiked?: boolean;
  onTogglePlay: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleLike: () => void;
  onSeek: (fraction: number) => void;
  volume?: number;
  queueIndex?: number;
  queueLength?: number;
}

function fmt(s: number): string {
  if (!s || s <= 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

export const NowPlayingScreen: React.FC<NowPlayingScreenProps> = ({
  track,
  isPlaying,
  isLoading,
  progress,
  currentTime,
  duration,
  isShuffled,
  repeatMode,
  isLiked,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onSeek,
  volume = 1,
  queueIndex = 0,
  queueLength = 1,
}) => {
  const barRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [volShow, setVolShow] = useState(false);
  const [failedArtUrl, setFailedArtUrl] = useState<string | null>(null);
  const artFailed = failedArtUrl === track.thumbnailUrl;
  const volTimer = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    const timer = setTimeout(() => setVolShow(true), 0);
    if (volTimer.current) clearTimeout(volTimer.current);
    volTimer.current = setTimeout(() => setVolShow(false), 1200);
    return () => {
      clearTimeout(timer);
      if (volTimer.current) clearTimeout(volTimer.current);
    };
  }, [volume]);

  const frac = useCallback((cx: number) => {
    if (!barRef.current) return 0;
    const r = barRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(1, (cx - r.left) / r.width));
  }, []);

  const onPD = useCallback(
    (e: React.PointerEvent) => {
      dragging.current = true;
      barRef.current?.setPointerCapture(e.pointerId);
      onSeek(frac(e.clientX));
    },
    [onSeek, frac],
  );

  const onPM = useCallback(
    (e: React.PointerEvent) => {
      if (dragging.current) onSeek(frac(e.clientX));
    },
    [onSeek, frac],
  );

  const onPU = useCallback(() => {
    dragging.current = false;
  }, []);

  const rem = Math.max(0, duration - currentTime);
  const pct = `${(progress * 100).toFixed(2)}%`;

  const btn: React.CSSProperties = {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    margin: 0,
    transition: 'color 0.15s',
  };

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden select-none relative"
      style={{
        background: '#1c1c1e',
      }}
    >
      {/* Status Bar */}
      <StatusBar title="Now Playing" isPlaying={isPlaying} hasActiveTrack={true} theme="dark" />

      {/* Active 304x304 Content Area */}
      <div className="flex-1 flex flex-col items-center relative min-h-0 px-4 pt-3 pb-4">
        {/* Volume Overlay (positioned cleanly below StatusBar) */}
        {volShow && (
          <div
            className="absolute top-2 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3.5 py-2 rounded-lg"
            style={{
              background: 'rgba(0, 0, 0, 0.82)',
              minWidth: 152,
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
          >
            <span className="text-[11px] font-medium text-white">Vol</span>
            <div
              className="flex-1 h-1 rounded-full overflow-hidden"
              style={{ background: 'rgba(255,255,255,0.2)' }}
            >
              <div
                className="h-full bg-white rounded-full"
                style={{
                  width: `${Math.round(volume * 100)}%`,
                  transition: 'width 0.1s',
                }}
              />
            </div>
            <span className="text-[10px] tabular-nums text-[var(--apple-gray)] min-w-[26px] text-right">
              {Math.round(volume * 100)}%
            </span>
          </div>
        )}

        {/* Album Art (148x148 fits cleanly inside 304x304 with balanced margins) */}
        <div className="relative z-1 shrink-0">
          <div
            className="relative overflow-hidden flex items-center justify-center"
            style={{
              width: 148,
              height: 148,
              borderRadius: 10,
              background: '#2c2c2e',
              border: '1px solid rgba(255,255,255,0.14)',
              boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
            }}
          >
            {!artFailed && track.thumbnailUrl ? (
              <img
                src={track.thumbnailUrl}
                alt={track.title}
                className="w-full h-full object-cover block"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  if (target.src !== track.thumbnailUrlBackup && track.thumbnailUrlBackup) {
                    target.src = track.thumbnailUrlBackup;
                  } else {
                    setFailedArtUrl(track.thumbnailUrl ?? null);
                  }
                }}
              />
            ) : (
              <Music size={42} strokeWidth={1.75} className="text-white/35" />
            )}

            {isLoading && (
              <div
                className="absolute inset-0 flex items-center justify-center z-10"
                style={{ background: 'rgba(0,0,0,0.5)' }}
              >
                <Loader2 size={28} color="#fff" className="animate-spin" />
              </div>
            )}
          </div>
        </div>

        {/* Track Title + Artist */}
        <div className="relative z-1 w-full text-center shrink-0 mt-3 px-1">
          <div className="text-[15px] font-semibold text-white truncate tracking-[-0.015em] leading-snug">
            {track.title}
          </div>
          <div className="text-[13px] font-medium text-[var(--apple-gray-2)] truncate mt-0.5 tracking-[-0.01em] leading-snug">
            {track.artist}
          </div>
        </div>

        {/* Bottom Scrubber + Controls */}
        <div className="relative z-1 w-full shrink-0 mt-auto">
          {/* Scrubber */}
          <div
            ref={barRef}
            onPointerDown={onPD}
            onPointerMove={onPM}
            onPointerUp={onPU}
            className="relative w-full h-5 cursor-pointer"
            style={{ touchAction: 'none' }}
          >
            <div
              className="absolute left-0 right-0 top-[9px] h-[3px] rounded-full"
              style={{ background: 'rgba(255,255,255,0.22)' }}
            />
            <div
              className="absolute left-0 top-[9px] h-[3px] rounded-full bg-white"
              style={{ width: pct }}
            />
            <div
              className="absolute top-[10.5px] w-3 h-3 rounded-full bg-white"
              style={{
                left: pct,
                boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
                transform: 'translate(-50%, -50%)',
              }}
            />
          </div>

          {/* Time labels */}
          <div className="flex justify-between text-[11px] font-medium text-[var(--apple-gray)] tabular-nums leading-none mt-0.5">
            <span>{fmt(currentTime)}</span>
            <span>-{fmt(rem)}</span>
          </div>

          {/* Controls row: shuffle · queue counter · heart · repeat */}
          <div className="relative flex items-center justify-between mt-2 h-8">
            <button
              type="button"
              aria-label="Toggle shuffle"
              onClick={onToggleShuffle}
              style={{
                ...btn,
                color: isShuffled ? 'var(--apple-blue)' : 'var(--apple-gray)',
                width: 32,
                height: 32,
                marginLeft: -8,
              }}
            >
              <Shuffle size={16} strokeWidth={2} />
            </button>

            <span className="absolute left-1/2 -translate-x-1/2 text-[11px] font-medium text-[var(--apple-gray)] tabular-nums">
              {queueIndex + 1} of {queueLength}
            </span>

            <div className="flex items-center gap-1 -mr-2">
              <button
                type="button"
                aria-label="Toggle favorite"
                onClick={onToggleLike}
                style={{
                  ...btn,
                  color: isLiked ? 'var(--apple-red)' : 'var(--apple-gray)',
                  width: 32,
                  height: 32,
                }}
              >
                <Heart
                  size={16}
                  fill={isLiked ? 'currentColor' : 'none'}
                  strokeWidth={isLiked ? 0 : 2}
                />
              </button>
              <button
                type="button"
                aria-label="Toggle repeat"
                onClick={onToggleRepeat}
                style={{
                  ...btn,
                  color: repeatMode !== 'off' ? 'var(--apple-blue)' : 'var(--apple-gray)',
                  width: 32,
                  height: 32,
                  position: 'relative',
                }}
              >
                <Repeat size={16} strokeWidth={2} />
                {repeatMode === 'one' && (
                  <span
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[7px] font-extrabold"
                    style={{ color: 'var(--apple-blue)' }}
                  >
                    1
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
