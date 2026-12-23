from http.server import BaseHTTPRequestHandler
import json
from urllib.parse import parse_qs, urlparse

from ytmusicapi import YTMusic

_ytmusic_instance = None
_search_cache = {}


def get_ytmusic():
    global _ytmusic_instance
    if _ytmusic_instance is None:
        _ytmusic_instance = YTMusic()
    return _ytmusic_instance


class handler(BaseHTTPRequestHandler):
    def _send_json(self, status_code, payload, cache_seconds=0):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        if cache_seconds > 0:
            self.send_header(
                'Cache-Control',
                f'public, s-maxage={cache_seconds}, stale-while-revalidate=86400',
            )
        else:
            self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        params = parse_qs(parsed.query)
        q = (params.get('q', [''])[0] or '').strip()

        if len(q) < 2:
            self._send_json(200, {'results': []}, cache_seconds=300)
            return

        cache_key = q.lower()
        if cache_key in _search_cache:
            self._send_json(200, {'results': _search_cache[cache_key]}, cache_seconds=3600)
            return

        try:
            results = get_ytmusic().search(q, filter='songs', limit=15)
            songs = []
            for r in results:
                if r.get('resultType') != 'song':
                    continue
                vid = r.get('videoId')
                if not vid:
                    continue

                artists = r.get('artists', [{}])
                thumbs = r.get('thumbnails', [{}])
                songs.append(
                    {
                        'videoId': vid,
                        'title': r.get('title', ''),
                        'artist': artists[0].get('name', 'Unknown'),
                        'duration': r.get('duration_seconds', 0) or 0,
                        'thumbnailUrl': thumbs[-1].get('url', ''),
                        'thumbnailUrlBackup': thumbs[0].get('url', ''),
                    }
                )

            final_results = songs[:10]
            _search_cache[cache_key] = final_results
            self._send_json(200, {'results': final_results}, cache_seconds=3600)
        except Exception as e:
            self._send_json(500, {'results': [], 'error': str(e)})
