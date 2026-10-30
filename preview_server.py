"""Local-only preview server, independently launched by start_preview.py."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class PreviewHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        super().end_headers()


if __name__ == '__main__':
    directory = Path(__file__).resolve().parent / 'preview'
    handler = partial(PreviewHandler, directory=str(directory))
    server = ThreadingHTTPServer(('127.0.0.1', 8765), handler)
    server.serve_forever()
