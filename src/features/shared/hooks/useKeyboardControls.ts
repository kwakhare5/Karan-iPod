import { useEffect } from 'react';

interface KeyboardControlsOptions {
  onScroll: (dir: 'cw' | 'ccw') => void;
  onSelect: () => void;
  onMenu: () => void;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  enabled?: boolean;
}

/**
 * Laptop keyboard shortcuts mapped to ClickWheel actions.
 * Keeps ArrowUp/ArrowDown/Enter/Escape usable inside search inputs so results
 * can be navigated without leaving the keyboard.
 */
export function useKeyboardControls({
  onScroll,
  onSelect,
  onMenu,
  onPlayPause,
  onNext,
  onPrev,
  enabled = true,
}: KeyboardControlsOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const inEditable = tag === 'input' || tag === 'textarea' || target?.isContentEditable;

      if (inEditable && !['ArrowUp', 'ArrowDown', 'Enter', 'Escape'].includes(e.key)) {
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          onScroll('cw');
          break;
        case 'ArrowUp':
          e.preventDefault();
          onScroll('ccw');
          break;
        case 'Enter':
          e.preventDefault();
          onSelect();
          break;
        case 'Escape':
        case 'Backspace':
        case 'm':
        case 'M':
          e.preventDefault();
          onMenu();
          break;
        case ' ':
          e.preventDefault();
          onPlayPause();
          break;
        case 'ArrowRight':
          e.preventDefault();
          onNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          onPrev();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onScroll, onSelect, onMenu, onPlayPause, onNext, onPrev]);
}
