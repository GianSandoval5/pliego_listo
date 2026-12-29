"""Comprueba el adaptador de la app sobre una base de laboratorio temporal."""
from pathlib import Path
import os
import re
import shutil
import socket
import subprocess
import tempfile
import time
import urllib.request

ROOT = Path(__file__).resolve().parents[1]


def check():
    executable = shutil.which(os.environ.get("MOBILELAB_BIN", "mobilelab"))
    if executable is None:
        raise SystemExit("Configura MOBILELAB_BIN o añade mobilelab al PATH")
    cli = str(Path(executable).resolve())
    with tempfile.TemporaryDirectory(prefix="pliego-") as tmp:
        folder = Path(tmp)
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        host = f"http://127.0.0.1:{port}"
        config = (ROOT / "mobilelab.yaml").read_text()
        config, changed = re.subn(r"(?m)^  port: \d+$", f"  port: {port}", config)
        if changed != 1:
            raise ValueError("Se requiere un solo puerto de pruebas")
        config = re.sub(r"(?m)^  host: .+$", "  host: 127.0.0.1", config)
        (folder / "mobilelab.yaml").write_text(config)
        for path in ("mobilelab/data.yaml", "mobilelab/seeds/jobs.json"):
            dest = folder / path
            dest.parent.mkdir(exist_ok=True, parents=True)
            shutil.copyfile(ROOT / path, dest)
        subprocess.run(["node", "node_modules/typescript/bin/tsc", "-p",
                        "tool/tsconfig.json", "--outDir", str(folder / "out")],
                       cwd=ROOT, check=True)
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        for phase in ["write", "read", "deleted"]:
            proc = subprocess.Popen([cli, "start", "--headless"],
                                    cwd=folder, stdout=subprocess.DEVNULL)
            try:
                deadline = time.monotonic()+20
                while True:
                    if proc.poll() is not None or time.monotonic() > deadline:
                        raise RuntimeError("El CLI no inició en el puerto aislado")
                    try:
                        with opener.open(host + "/api/jobs", timeout=1) as r:
                            if r.status == 200:
                                break
                    except OSError:
                        time.sleep(.1)
                subprocess.run(["node", str(folder / "out/tool/integration.js"),
                                host, phase], check=True, timeout=45, cwd=folder,
                               env=dict(os.environ, NO_PROXY="127.0.0.1", no_proxy="127.0.0.1"))
                if not (folder / "mobilelab/data.db").is_file():
                    raise RuntimeError("Falta la base SQLite aislada")
            finally:
                proc.terminate()
                try:
                    proc.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait()
        print("CRUD y dos reinicios verificados en SQLite")


if __name__ == "__main__":
    check()
