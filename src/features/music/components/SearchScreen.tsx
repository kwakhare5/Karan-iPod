import React, { useEffect, useRef } from 'react';
import { StatusBar } from '@shared/components/StatusBar';
import { Search, Loader2, Music, X } from 'lucide-react';
import { Track } from '@shared/types';

interface SearchScreenProps {
  selectedIndex: number;
  isPlaying: boolean;
  hasActiveTrack: boolean;
  onSelectResult: (track: Track, results: Track[]) => void;
  results: Track[];
  isLoading: boolean;
  error?: string | null;
  onSearch: (query: string) => void;
  query: string;
}

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
export const SearchScreen: React.FC<SearchScreenProps> = ({
  selectedIndex,
  isPlaying,
  hasActiveTrack,
  onSelectResult,
  results,
  isLoading,
  error,
  onSearch,
  query,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isUserScrolling = useRef(false);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Handle direct user scroll on the container (touch/mouse scroll)
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    let scrollTimeout: ReturnType<typeof setTimeout> | null = null;

    const handleScroll = () => {
      isUserScrolling.current = true;
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isUserScrolling.current = false;
      }, 200);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, []);

  // Sync scroll with selectedIndex - skip if user is actively scrolling
  useEffect(() => {
    const container = scrollRef.current;
    const selectedItem = itemRefs.current[selectedIndex];

    if (!container || !selectedItem) return;

    // Skip auto-scroll if user is actively scrolling
    if (isUserScrolling.current) return;

    const containerHeight = container.clientHeight;
    const itemTop = selectedItem.offsetTop;
    const itemHeight = selectedItem.offsetHeight;
    const scrollTop = container.scrollTop;

    // Only scroll if item is completely out of view with some margin
    const margin = 10;
    const isItemAboveView = itemTop < scrollTop - margin;
    const isItemBelowView = itemTop + itemHeight > scrollTop + containerHeight + margin;

    if (isItemAboveView) {
      container.scrollTop = Math.max(0, itemTop);
    } else if (isItemBelowView) {
      container.scrollTop = Math.min(
        container.scrollHeight - containerHeight,
        itemTop + itemHeight - containerHeight,
      );
    }
  }, [selectedIndex, results.length]);

  return (
    <div className="w-full h-full bg-white flex flex-col">
      <StatusBar
        title="Search"
        isPlaying={isPlaying}
        hasActiveTrack={hasActiveTrack}
        theme="light"
      />

      <div className="flex-1 flex flex-col overflow-hidden w-full">
        {/* Search Input - Clean iPod Style */}
        <div className="w-full bg-white border-b border-[var(--apple-gray-5)] px-3 py-2 shrink-0 relative z-10">
          <div className="flex items-center bg-[var(--apple-bg-secondary)] rounded-lg h-9">
            <Search
              size={16}
              strokeWidth={2.25}
              className="text-[var(--apple-gray)] ml-2.5 shrink-0"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search songs..."
              className="w-full h-full px-2.5 bg-transparent text-[15px] text-[var(--apple-label)] placeholder-[var(--apple-gray-2)] focus:outline-none font-medium"
            />
            {isLoading && (
              <Loader2
                size={16}
                className="animate-spin text-[var(--apple-blue)] mr-2.5 shrink-0"
              />
            )}
            {query && !isLoading && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  onSearch('');
                  inputRef.current?.focus();
                }}
                className="mr-2 text-[var(--apple-gray)] hover:text-[var(--apple-label)] transition-colors shrink-0 cursor-pointer"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>

        {/* Results List */}
        <div
          ref={scrollRef}
          className="w-full flex-1 overflow-y-auto min-h-0 ipod-scrollbar relative z-0"
        >
          {results.length > 0 ? (
            <div className="w-full pb-4 divide-y divide-[var(--apple-gray-5)]">
              {results.map((track, index) => {
                const active = selectedIndex === index;
                return (
                  <div
                    key={`${track.videoId}-${index}`}
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    className={`flex items-center gap-3 px-3 py-2 min-h-[48px] cursor-pointer transition-colors duration-75 ${
                      active
                        ? 'bg-[var(--apple-blue)] text-white'
                        : 'bg-white text-[var(--apple-label)] hover:bg-[var(--apple-bg-secondary)]'
                    }`}
                    onClick={() => onSelectResult(track, results)}
                  >
                    <div className="w-9 h-9 rounded-md bg-[var(--apple-gray-5)] shrink-0 overflow-hidden flex items-center justify-center border border-black/5">
                      {track.thumbnailUrl ? (
                        <img
                          src={track.thumbnailUrl}
                          alt=""
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            if (
                              target.src !== track.thumbnailUrlBackup &&
                              track.thumbnailUrlBackup
                            ) {
                              target.src = track.thumbnailUrlBackup;
                            } else {
                              target.style.display = 'none';
                            }
                          }}
                        />
                      ) : (
                        <Music size={16} className="text-[var(--apple-gray)]" />
                      )}
                    </div>
                    <div className="flex-1 flex flex-col justify-center min-w-0">
                      <div
                        className={`font-semibold text-[16px] tracking-[-0.015em] truncate leading-tight ${
                          active ? 'text-white' : 'text-[var(--apple-label)]'
                        }`}
                      >
                        {track.title || 'Unknown Song'}
                      </div>
                      <div
                        className={`text-[13px] truncate mt-0.5 tabular-nums ${
                          active ? 'text-white/90' : 'text-[var(--apple-gray)]'
                        }`}
                      >
                        {track.artist || 'Unknown Artist'}{' '}
                        {track.duration > 0 && `• ${formatDuration(track.duration)}`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center text-[var(--apple-red)] px-6 text-center h-full">
              <p className="text-[13px] font-medium">{error}</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-[var(--apple-gray)] px-6 text-center h-full">
              <Search size={40} strokeWidth={1.5} className="mb-3 opacity-25" />
              <p className="text-[13px] font-medium">Search for songs, artists, or albums</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
