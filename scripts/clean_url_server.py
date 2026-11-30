#!/usr/bin/env python3
"""Static server with clean-URL support for the courses Jekyll site.

Serves the _site directory so that /courses/25rw/3 resolves to
/courses/25rw/3.html when no extension is given (mirrors GitHub Pages clean-URL
behavior, which the plain http.server lacks), and so that podcast audio
(<audio> elements) behaves as it does on GitHub Pages:
  * audio/video extensions get the MIME type browsers expect (.m4a would
    otherwise go out as audio/mp4a-latm, which Chrome refuses to demux), and
  * byte ranges are honored (206), so players report a duration and can seek
    instead of stalling in readyState 0.

Usage: python3 clean_url_server.py <docroot> [port]
"""
import http.server
import functools
import os
import sys

# Browsers pick a demuxer from the Content-Type: audio/mp4a-latm (what Python's
# mimetypes returns for .m4a) is a legacy type Chrome/WebKit will not play.
MEDIA_TYPES = {
    '.m4a': 'audio/mp4',
    '.m4b': 'audio/mp4',
    '.aac': 'audio/aac',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg',
    '.oga': 'audio/ogg',
    '.opus': 'audio/ogg',
    '.wav': 'audio/wav',
    '.flac': 'audio/flac',
    '.mp4': 'video/mp4',
    '.m4v': 'video/mp4',
    '.webm': 'video/webm',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.json': 'application/json',
}

class CleanURLHandler(http.server.SimpleHTTPRequestHandler):
    # HTTP/1.1 keeps the connection open across the many range requests a media
    # element makes; every response sets Content-Length, as the protocol requires.
    protocol_version = 'HTTP/1.1'
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      **MEDIA_TYPES}

    def translate_path(self, path):
        # Let the base class resolve the literal file path first.
        p = super().translate_path(path)
        # If the path has no extension and a sibling .html exists, serve that.
        if os.path.isdir(p):
            # Directory: try index.html in it
            idx = os.path.join(p, 'index.html')
            if os.path.isfile(idx):
                return idx
        elif not os.path.splitext(p)[1]:
            html = p + '.html'
            if os.path.isfile(html):
                return html
        return p

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()

    def do_GET(self):
        rng = self.headers.get('Range')
        if rng and rng.startswith('bytes=') and '-' in rng:
            path = self.translate_path(self.path)
            if os.path.isfile(path):
                return self.send_partial(path, rng)
        return super().do_GET()

    def send_partial(self, path, rng):
        """Serve one byte range (206) — what <audio>/<video> needs to seek."""
        size = os.path.getsize(path)
        start_s, _, end_s = rng[len('bytes='):].partition('-')
        try:
            if start_s == '':
                length = int(end_s)
                start = max(0, size - length)
                end = size - 1
            else:
                start = int(start_s)
                end = int(end_s) if end_s else size - 1
        except ValueError:
            self.send_error(400, 'Malformed Range header')
            return
        end = min(end, size - 1)
        if start > end:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        with open(path, 'rb') as f:
            f.seek(start)
            data = f.read(end - start + 1)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

def main():
    docroot = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.getcwd())
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 4000
    os.chdir(docroot)
    handler = functools.partial(CleanURLHandler, directory=docroot)
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', port), handler)
    print(f'Serving {docroot} with clean-URL support on http://127.0.0.1:{port}/')
    httpd.serve_forever()

if __name__ == '__main__':
    main()
