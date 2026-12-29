"""Vista previa web de desarrollo. Solo expone archivos estáticos y /api/jobs."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import re
import urllib.request
import urllib.error

PUBLIC = Path(__file__).resolve().parents[1] / "web-preview"
ORIGIN = "http://127.0.0.1:8088"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC), **kwargs)

    def list_directory(self, path):
        self.send_error(404)

    def forward(self):
        if self.headers.get("Host") != "127.0.0.1:8088":
            return self.send_error(403)
        if not re.fullmatch(r"/api/jobs(?:/[A-Za-z0-9_-]{1,80})?", self.path):
            return self.send_error(404)
        if self.command != "GET" and self.headers.get("Origin") != ORIGIN:
            return self.send_error(403)
        length = self.headers.get("Content-Length", "0")
        if not length.isdigit() or len(length) > 5 or int(length) > 4096:
            return self.send_error(413)
        data = self.rfile.read(int(length)) if self.command == "PUT" else None
        req = urllib.request.Request("http://127.0.0.1:4566" + self.path,
                                     method=self.command, data=data,
                                     headers={"Content-Type": "application/json"})
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        try:
            with opener.open(req, timeout=5) as r:
                response = r.read()
                self.send_response(r.status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(response)
        except urllib.error.HTTPError as e:
            self.send_error(e.code)
        except OSError:
            self.send_error(502, "Revisa MobileLab en el puerto 4566")

    def do_GET(self):
        if self.path.startswith("/api/"):
            return self.forward()
        super().do_GET()

    do_PUT = do_DELETE = forward


if __name__ == "__main__":
    if not (PUBLIC / "index.html").is_file():
        raise SystemExit("Exporta primero Expo Web a web-preview.")
    with ThreadingHTTPServer(("127.0.0.1", 8088), Handler) as httpd:
        print(ORIGIN, flush=True)
        httpd.serve_forever()
