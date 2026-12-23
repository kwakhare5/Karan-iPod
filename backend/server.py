import json
import os
import time
import uuid

from flask import Flask, jsonify, request
from flask_cors import CORS
from ytmusicapi import YTMusic

app = Flask(__name__)
CORS(app)

# Lazily initialize YTMusic so startup stays fast on cold-start hosts.
_ytmusic_instance = None
_search_cache = {}


def get_ytmusic():
    global _ytmusic_instance
    if _ytmusic_instance is None:
        _ytmusic_instance = YTMusic()
    return _ytmusic_instance


# ================================================
#                  SEARCH
# ================================================


@app.route('/api/search')
def search():
    q = request.args.get('q', '').strip()
    if not q:
        return jsonify({'results': []})

    if q in _search_cache:
        return jsonify({'results': _search_cache[q]})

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
            songs.append({
                'videoId': vid,
                'title': r.get('title', ''),
                'artist': artists[0].get('name', 'Unknown'),
                'duration': r.get('duration_seconds', 0) or 0,
                'thumbnailUrl': thumbs[-1].get('url', ''),
                'thumbnailUrlBackup': thumbs[0].get('url', ''),
            })

        final_results = songs[:10]
        _search_cache[q] = final_results
        return jsonify({'results': final_results})
    except Exception as e:
        print(f"[Search Error] {e}")
        return jsonify({'results': [], 'error': str(e)}), 500


# ================================================
#              PLAYLISTS & LIBRARY
# ================================================

PLAYLISTS_FILE = 'public/playlists.json'


def load_playlists():
    if not os.path.exists(PLAYLISTS_FILE):
        return []
    try:
        with open(PLAYLISTS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return []


def save_playlists(playlists):
    os.makedirs(os.path.dirname(PLAYLISTS_FILE), exist_ok=True)
    with open(PLAYLISTS_FILE, 'w', encoding='utf-8') as f:
        json.dump(playlists, f, indent=2, ensure_ascii=False)


def _read_json_file(path):
    if os.path.exists(path):
        with open(path, 'r', encoding='utf-8') as f:
            return jsonify(json.load(f))
    return jsonify([])


@app.route('/api/playlists', methods=['GET', 'POST'])
def handle_playlists():
    playlists = load_playlists()
    if request.method == 'GET':
        return jsonify(playlists)

    name = (request.json or {}).get('name')
    if not name:
        return jsonify({'error': 'Name required'}), 400
    new_playlist = {
        'id': str(uuid.uuid4()),
        'name': name,
        'songIds': [],
    }
    playlists.append(new_playlist)
    save_playlists(playlists)
    return jsonify(new_playlist)


@app.route('/api/playlists/<playlist_id>/add', methods=['POST'])
def add_to_playlist(playlist_id):
    playlists = load_playlists()
    song_id = (request.json or {}).get('songId')
    if not song_id:
        return jsonify({'error': 'songId required'}), 400
    for p in playlists:
        if p['id'] == playlist_id:
            if song_id not in p.get('songIds', []):
                p.setdefault('songIds', []).append(song_id)
            save_playlists(playlists)
            return jsonify(p)
    return jsonify({'error': 'Playlist not found'}), 404


@app.route('/api/playlists/<playlist_id>', methods=['PUT', 'DELETE'])
def update_or_delete_playlist(playlist_id):
    playlists = load_playlists()
    if request.method == 'DELETE':
        playlists = [p for p in playlists if p['id'] != playlist_id]
        save_playlists(playlists)
        return jsonify({'success': True})

    name = (request.json or {}).get('name')
    if not name:
        return jsonify({'error': 'Name required'}), 400
    for p in playlists:
        if p['id'] == playlist_id:
            p['name'] = name
            save_playlists(playlists)
            return jsonify(p)
    return jsonify({'error': 'Playlist not found'}), 404


@app.route('/api/genres')
def get_genres():
    try:
        if os.path.exists('public/genres.json'):
            return _read_json_file('public/genres.json')
        songs_path = 'public/top_songs.json'
        if os.path.exists(songs_path):
            with open(songs_path, 'r', encoding='utf-8') as f:
                songs = json.load(f)
            genres = sorted({s.get('genre') for s in songs if s.get('genre')})
            return jsonify([{'id': g, 'name': g} for g in genres])
        return jsonify([])
    except Exception:
        return jsonify([])


@app.route('/api/library/artists')
def get_library_artists():
    return _read_json_file('public/top_artists.json')


@app.route('/api/library/songs')
def get_library_songs():
    return _read_json_file('public/top_songs.json')


# ================================================
#              STATUS & STATIC JSON
# ================================================


@app.route('/')
def api_status():
    return jsonify({
        'status': 'online',
        'message': "Karan's iPod API v2.0.0",
        'endpoints': {
            'search': '/api/search?q=query',
            'playlists': '/api/playlists',
            'genres': '/api/genres',
            'ping': '/api/ping',
        },
    })


@app.route('/api/ping')
def ping():
    return jsonify({'status': 'ok', 'timestamp': time.time(), 'v': '2.0.0'})


@app.route('/favicon.ico')
def favicon():
    return '', 204


@app.route('/top_songs.json')
def serve_top_songs():
    return _read_json_file('public/top_songs.json')


@app.route('/top_artists.json')
def serve_top_artists():
    return _read_json_file('public/top_artists.json')


@app.route('/<path:path>')
def serve_catch_all(path):
    return jsonify({'error': 'Not Found', 'path': path}), 404


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"Starting iPod backend v2.0.0 on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=False)
