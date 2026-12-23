import React from 'react';
import { useClickWheel } from '@shared/hooks/useClickWheel';
import { CHASSIS_SPEC } from '@shared/chassis.constants';
import { SkipBack, SkipForward, Play, Pause } from 'lucide-react';

interface ClickWheelProps {
  onScroll: (direction: 'cw' | 'ccw') => void;
  onMenu: () => void;
  onSelect: () => void;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  enabled?: boolean;
}

export const ClickWheel = React.memo<ClickWheelProps>(
  ({ onScroll, onMenu, onSelect, onPlayPause, onNext, onPrev, enabled = true }) => {
    const { wheelRef, handleMouseDown, handleTouchStart } = useClickWheel({
      onScroll,
      onSelect,
      onBack: onMenu,
      onForward: onNext,
      enabled,
    });

    // Classic iPod ClickWheel palette & 4px-grid dimensions
    const WHEEL_SIZE = CHASSIS_SPEC.wheelSize; // 252px
    const CENTER_SIZE = 88; // 82px ring width all around
    const EDGE_INSET = 20; // Symmetrical inset on all 4 cardinal buttons

    const buttonClass =
      'absolute z-10 flex items-center justify-center group text-[#9F9DB0] active:text-[#7C7A8D] transition-colors duration-75 outline-none touch-manipulation cursor-pointer';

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
            width: '64px',
            height: '40px',
          }}
        >
          <span
            style={{
              fontSize: '15px',
              fontWeight: 600,
              letterSpacing: '0.05em',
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
            width: '40px',
            height: '40px',
          }}
        >
          <SkipBack size={20} strokeWidth={2} fill="currentColor" />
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
            width: '40px',
            height: '40px',
          }}
        >
          <SkipForward size={20} strokeWidth={2} fill="currentColor" />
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
            width: '64px',
            height: '40px',
          }}
        >
          <div className="flex items-center justify-center gap-0.5">
            <Play size={14} strokeWidth={2} fill="currentColor" />
            <Pause size={14} strokeWidth={2} fill="currentColor" />
          </div>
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
