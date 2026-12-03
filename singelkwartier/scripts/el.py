"""Kleine ElevenLabs-client voor Singelkwartier.

Authenticatie: de cloudomgeving injecteert xi-api-key via een netwerk-secret voor api.elevenlabs.io.
Lokaal kan ELEVENLABS_API_KEY (of ~/.elevenlabs) worden gebruikt. Er staat nooit een sleutel in deze repo.

Elke betaalde aanvraag schrijft direct een provenance-regel (request-id, character-cost, model, ...)
naar scripts/provenance.jsonl, zodat het verbruik exact gerapporteerd kan worden en er nooit
blind een tweede (betaalde) aanvraag gedaan wordt na een onzekere uitkomst.
"""
import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROV = ROOT / "scripts/provenance.jsonl"
API = "https://api.elevenlabs.io"


def _key():
    k = os.environ.get("ELEVENLABS_API_KEY")
    p = Path.home() / ".elevenlabs"
    if not k and p.exists():
        for regel in p.read_text().splitlines():
            if regel.startswith("ELEVENLABS_API_KEY="):
                k = regel.split("=", 1)[1].strip()
    return k or "injected-by-proxy"  # cloud: proxy vervangt deze waarde


def log_prov(entry):
    entry = {"ts": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), **entry}
    with PROV.open("a", encoding="utf8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")
        f.flush()
        os.fsync(f.fileno())


def request(method, path, body=None, headers=None, raw=None, timeout=600):
    h = {"xi-api-key": _key(), **(headers or {})}
    data = raw
    if body is not None:
        data = json.dumps(body).encode()
        h["Content-Type"] = "application/json"
    req = urllib.request.Request(API + path, data=data, headers=h, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, dict(r.headers.items()), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers.items()), e.read()


def kept_headers(h):
    keep = ("request-id", "character-cost", "history-item-id", "song-id", "x-character-count", "current-concurrent-requests")
    return {k.lower(): v for k, v in h.items() if k.lower() in keep}


def multipart(fields, files):
    bnd = "----sk" + os.urandom(8).hex()
    out = b""
    for k, v in fields.items():
        out += f"--{bnd}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode()
    for k, (name, data, ctype) in files.items():
        out += f"--{bnd}\r\nContent-Disposition: form-data; name=\"{k}\"; filename=\"{name}\"\r\nContent-Type: {ctype}\r\n\r\n".encode() + data + b"\r\n"
    out += f"--{bnd}--\r\n".encode()
    return out, {"Content-Type": f"multipart/form-data; boundary={bnd}"}
