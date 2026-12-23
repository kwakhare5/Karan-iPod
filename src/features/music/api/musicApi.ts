import { API_BASE_URL } from '@shared/constants';

export interface Song {
  id: string; // YouTube Video ID
  title: string;
  artist: string;
  thumbnail: string;
  thumbnailBackup?: string;
  duration: number;
}

interface BackendSong {
  videoId: string;
  title: string;
  artist: string;
  thumbnailUrl: string;
  thumbnailUrlBackup?: string;
  duration: number;
}

const searchCache = new Map<string, Song[]>();

export async function searchSongs(query: string, signal?: AbortSignal): Promise<Song[]> {
  const normalized = query.trim().toLowerCase();
  if (normalized.length < 2) return [];

  const cached = searchCache.get(normalized);
  if (cached) return cached;

  const res = await fetch(`${API_BASE_URL}/api/search?q=${encodeURIComponent(query.trim())}`, {
    signal,
  });

  if (!res.ok) {
    throw new Error(`Search request failed (HTTP ${res.status})`);
  }

  const data = (await res.json()) as { results?: BackendSong[]; error?: string };
  if (data.error) {
    throw new Error(data.error);
  }

  const results = (data.results || []).map((item) => ({
    id: item.videoId,
    title: item.title,
    artist: item.artist,
    thumbnail: item.thumbnailUrl,
    thumbnailBackup: item.thumbnailUrlBackup,
    duration: item.duration,
  }));

  searchCache.set(normalized, results);
  return results;
}
