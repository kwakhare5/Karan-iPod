import { useState, useCallback, useMemo, useEffect } from 'react';
import { Artist, Playlist, Track } from '@shared/types';
import { searchSongs, Song } from '@features/music/api/musicApi';

const PLAYLISTS_STORAGE_KEY = 'ipod_playlists_v2';

function readStoredPlaylists(): Playlist[] {
  try {
    const raw = localStorage.getItem(PLAYLISTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredPlaylists(playlists: Playlist[]) {
  try {
    localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(playlists));
  } catch (err) {
    console.warn('[iPod Library]: Failed to persist playlists', err);
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useLibrary = () => {
  const [libraryArtists, setLibraryArtists] = useState<Artist[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>(readStoredPlaylists);
  const [librarySongs, setLibrarySongs] = useState<Track[]>([]);

  const [globalSearchResults, setGlobalSearchResults] = useState<Track[]>([]);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [isGlobalSearchLoading, setIsGlobalSearchLoading] = useState(false);
  const [globalSearchError, setGlobalSearchError] = useState<string | null>(null);

  const sortedArtists = useMemo(() => {
    return [...libraryArtists].sort((a, b) => a.name.localeCompare(b.name));
  }, [libraryArtists]);

  const sortedSongs = useMemo(() => {
    return [...librarySongs].sort((a, b) => a.title.localeCompare(b.title));
  }, [librarySongs]);

  const fetchLibrary = useCallback(async () => {
    try {
      const cachedSongs = localStorage.getItem('ipod_library_songs');
      const initialSongs = cachedSongs ? JSON.parse(cachedSongs) : [];
      if (Array.isArray(initialSongs) && initialSongs.length > 0) {
        setLibrarySongs(initialSongs);
      }

      const cachedArtists = localStorage.getItem('ipod_library_artists');
      const initialArtists = cachedArtists ? JSON.parse(cachedArtists) : [];
      if (Array.isArray(initialArtists) && initialArtists.length > 0) {
        setLibraryArtists(initialArtists);
      }

      setPlaylists(readStoredPlaylists());

      fetch('/top_artists.json')
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setLibraryArtists(data);
            localStorage.setItem('ipod_library_artists', JSON.stringify(data));
          }
        })
        .catch((err) => console.warn('[iPod Library]: Failed to load artists', err));

      fetch('/top_songs.json')
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setLibrarySongs(data);
            localStorage.setItem('ipod_library_songs', JSON.stringify(data));
          }
        })
        .catch((err) => console.warn('[iPod Library]: Failed to load songs', err));
    } catch (e) {
      console.error('[iPod Library Error]: Failed to fetch library', e);
    }
  }, []);

  const createPlaylist = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setPlaylists((prev) => {
      const next: Playlist[] = [...prev, { id: generateId(), name: trimmed, songIds: [] }];
      writeStoredPlaylists(next);
      return next;
    });
  }, []);

  const renamePlaylist = useCallback((id: string, oldName: string) => {
    const name = prompt('Rename Playlist:', oldName)?.trim();
    if (!name || name === oldName) return;
    setPlaylists((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, name } : p));
      writeStoredPlaylists(next);
      return next;
    });
  }, []);

  const deletePlaylist = useCallback((id: string, onSuccess?: () => void) => {
    if (!confirm('Are you sure you want to delete this playlist?')) return;
    setPlaylists((prev) => {
      const next = prev.filter((p) => p.id !== id);
      writeStoredPlaylists(next);
      return next;
    });
    if (onSuccess) onSuccess();
  }, []);

  const addToPlaylist = useCallback((playlistId: string, track: Track) => {
    setPlaylists((prev) => {
      const next = prev.map((p) => {
        if (p.id !== playlistId) return p;
        const songIds = p.songIds.includes(track.videoId)
          ? p.songIds
          : [...p.songIds, track.videoId];
        return { ...p, songIds };
      });
      writeStoredPlaylists(next);
      return next;
    });
  }, []);

  // Fast debounced search (220ms) with AbortController to discard stale responses
  useEffect(() => {
    const query = globalSearchQuery.trim();
    if (query.length < 2) {
      setGlobalSearchResults([]);
      setGlobalSearchError(null);
      setIsGlobalSearchLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsGlobalSearchLoading(true);
      setGlobalSearchError(null);
      try {
        const results = await searchSongs(query, controller.signal);
        if (controller.signal.aborted) return;

        const tracks: Track[] = results.map((item: Song) => ({
          videoId: item.id,
          title: item.title,
          artist: item.artist,
          duration: item.duration,
          thumbnailUrl: item.thumbnail,
          thumbnailUrlBackup: item.thumbnailBackup,
          album: 'Unknown',
        }));

        const uniqueTracks = Array.from(new Map(tracks.map((t) => [t.videoId, t])).values());
        setGlobalSearchResults(uniqueTracks);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error('Global search failed', err);
        setGlobalSearchResults([]);
        setGlobalSearchError('Could not load search results. Please try again.');
      } finally {
        if (!controller.signal.aborted) {
          setIsGlobalSearchLoading(false);
        }
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [globalSearchQuery]);

  return {
    libraryArtists,
    playlists,
    librarySongs,
    sortedArtists,
    sortedSongs,
    fetchLibrary,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addToPlaylist,
    globalSearchQuery,
    setGlobalSearchQuery,
    globalSearchResults,
    setGlobalSearchResults,
    isGlobalSearchLoading,
    globalSearchError,
  };
};
