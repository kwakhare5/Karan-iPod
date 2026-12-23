import React from 'react';
import { useClickWheel } from '@shared/hooks/useClickWheel';
import { CHASSIS_SPEC } from '@shared/chassis.constants';

interface ClickWheelProps {
  onScroll: (direction: 'cw' | 'ccw') => void;
  onMenu: () => void;
  onSelect: () => void;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  enabled?: boolean;
}

/** Crisp solid hardware-style glyphs matched to MENU cap height (~14–16px). */
const PrevGlyph = () => (
  <svg width="20" height="12" viewBox="0 0 20 12" fill="currentColor" aria-hidden="true">
    <rect x="0" y="1" width="2" height="10" rx="0.5" />
    <path d="M10.5 1.2a.75.75 0 0 0-1.15-.63L2.6 5.37a.75.75 0 0 0 0 1.26l6.75 4.8a.75.75 0 0 0 1.15-.63V1.2Z" />
    <path d="M19.5 1.2a.75.75 0 0 0-1.15-.63l-6.75 4.8a.75.75 0 0 0 0 1.26l6.75 4.8a.75.75 0 0 0 1.15-.63V1.2Z" />
  </svg>
);

const NextGlyph = () => (
  <svg width="20" height="12" viewBox="0 0 20 12" fill="currentColor" aria-hidden="true">
    <rect x="18" y="1" width="2" height="10" rx="0.5" />
    <path d="M.5 1.2A.75.75 0 0 1 1.65.57l6.75 4.8a.75.75 0 0 1 0 1.26l-6.75 4.8A.75.75 0 0 1 .5 10.8V1.2Z" />
    <path d="M9.5 1.2a.75.75 0 0 1 1.15-.63l6.75 4.8a.75.75 0 0 1 0 1.26l-6.75 4.8A.75.75 0 0 1 9.5 10.8V1.2Z" />
  </svg>
);

const PlayPauseGlyph = () => (
  <svg width="20" height="12" viewBox="0 0 20 12" fill="currentColor" aria-hidden="true">
    <path d="M1.2 1.15a.75.75 0 0 1 1.14-.64l7.2 4.85a.75.75 0 0 1 0 1.28l-7.2 4.85A.75.75 0 0 1 1.2 10.85V1.15Z" />
    <rect x="12.5" y="1" width="2.4" height="10" rx="0.6" />
    <rect x="16.6" y="1" width="2.4" height="10" rx="0.6" />
  </svg>
);

export const ClickWheel = React.memo<ClickWheelProps>(
  ({ onScroll, onMenu, onSelect, onPlayPause, onNext, onPrev, enabled = true }) => {
    const { wheelRef, handleMouseDown, handleTouchStart } = useClickWheel({
      onScroll,
      onSelect,
      onBack: onMenu,
      onForward: onNext,
      enabled,
    });

    const WHEEL_SIZE = CHASSIS_SPEC.wheelSize; // 252px
    const CENTER_SIZE = 88; // 82px ring width all around
    const EDGE_INSET = 20; // Symmetrical cardinal inset

    const buttonClass =
      'absolute z-10 flex items-center justify-center text-[#9F9DB0] active:text-[#7C7A8D] transition-colors duration-75 outline-none touch-manipulation cursor-pointer';

    return (
      <div
        ref={wheelRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="relative select-none rounded-full"
        style={{
          width: `${WHEEL_SIZE}px`,
          height: `${WHEEL_SIZE}px`,
          pointerEvents: 'auto',
          touchAction: 'none',
        }}
      >
        {/* Wheel Surface */}
        <div
          className="absolute inset-0 rounded-full overflow-hidden active:brightness-95 transition-all"
          style={{
            background: '#F6FAFB',
            boxShadow:
              '0px 1px 2px rgba(0,0,0,0.1), 0px 4px 8px rgba(0,0,0,0.08), 0px 8px 16px rgba(0,0,0,0.06)',
          }}
        />

        {/* MENU (Top) */}
        <button
          type="button"
          aria-label="Menu"
          onClick={(e) => {
            e.stopPropagation();
            onMenu();
          }}
          className={`${buttonClass} left-1/2 -translate-x-1/2`}
          style={{
            top: `${EDGE_INSET}px`,
            width: '72px',
            height: '40px',
          }}
        >
          <span
            style={{
              fontSize: '15px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              lineHeight: 1,
            }}
          >
            MENU
          </span>
        </button>

        {/* PREV (Left) */}
        <button
          type="button"
          aria-label="Previous track"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className={`${buttonClass} top-1/2 -translate-y-1/2`}
          style={{
            left: `${EDGE_INSET}px`,
            width: '44px',
            height: '44px',
          }}
        >
          <PrevGlyph />
        </button>

        {/* NEXT (Right) */}
        <button
          type="button"
          aria-label="Next track"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className={`${buttonClass} top-1/2 -translate-y-1/2`}
          style={{
            right: `${EDGE_INSET}px`,
            width: '44px',
            height: '44px',
          }}
        >
          <NextGlyph />
        </button>

        {/* PLAY/PAUSE (Bottom) */}
        <button
          type="button"
          aria-label="Play or pause"
          onClick={(e) => {
            e.stopPropagation();
            onPlayPause();
          }}
          className={`${buttonClass} left-1/2 -translate-x-1/2`}
          style={{
            bottom: `${EDGE_INSET}px`,
            width: '72px',
            height: '40px',
          }}
        >
          <PlayPauseGlyph />
        </button>

        {/* CENTER BUTTON (Select) */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onPointerUp={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full z-30 active:brightness-95 outline-none cursor-pointer"
          style={{
            width: `${CENTER_SIZE}px`,
            height: `${CENTER_SIZE}px`,
            background: 'linear-gradient(135deg, #E8E8E8 0%, #D1D1D1 100%)',
            boxShadow: 'inset 0px 1px 2px rgba(255,255,255,0.8), 0px 1px 3px rgba(0,0,0,0.1)',
            border: 'none',
          }}
          aria-label="Select"
        />
      </div>
    );
  },
);
