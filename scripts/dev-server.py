#!/usr/bin/env python3
"""Helyi előnézet szerver: ugyanúgy kezeli a szép URL-eket, mint a Netlify (_redirects 200-as szabályai).

Használat (a projekt gyökeréből):  python3 scripts/dev-server.py   →  http://127.0.0.1:5500/
A Firebase belépés csak 127.0.0.1:5500 / localhost:5500 címről működik.
"""
import http.server
import os
import sys
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5500


def load_rewrites():
    rules = {}
    try:
        with open(os.path.join(ROOT, '_redirects'), encoding='utf-8') as f:
            for line in f:
                parts = line.split('#', 1)[0].split()
                if len(parts) >= 3 and parts[2] == '200':
                    rules[parts[0].rstrip('/') or '/'] = parts[1]
    except FileNotFoundError:
        pass
    return rules


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def rewrite(self):
        parts = urlsplit(self.path)
        target = load_rewrites().get(parts.path.rstrip('/') or '/')
        if target:
            self.path = target + (('?' + parts.query) if parts.query else '')

    def do_GET(self):
        self.rewrite()
        return super().do_GET()

    def do_HEAD(self):
        self.rewrite()
        return super().do_HEAD()


if __name__ == '__main__':
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    with http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler) as httpd:
        print(f'Előnézet: http://127.0.0.1:{PORT}/')
        httpd.serve_forever()
