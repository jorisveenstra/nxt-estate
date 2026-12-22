"""ElevenLabs-client met vergrendeld grootboek: elke betaalde aanvraag wordt vóór verzending vastgelegd en
nooit blind herhaald. De sleutel wordt door de netwerkproxy toegevoegd en staat dus nergens in dit project."""
import fcntl, json, subprocess, time, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEDGER = ROOT / "scripts/generaties.json"
API = "https://api.elevenlabs.io"
hook = None  # optioneel: callback(category, model, request_id, headers, **extra) voor verbruiksrapportage


def ledger(name=None, **kw):
    with open(LEDGER, "a+", encoding="utf8") as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        f.seek(0)
        t = f.read()
        d = json.loads(t) if t else {}
        if name:
            d.setdefault(name, {}).update(kw)
            f.seek(0); f.truncate()
            json.dump(d, f, ensure_ascii=False, indent=1)
        return d.get(name, {}) if name else d


def raw(path, body=None, data=None, ctype="application/json", timeout=400):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else data,
                                 headers={"Content-Type": ctype} if (body is not None or data) else {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read(), dict(r.headers)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code} {path}: {e.read()[:500].decode(errors='replace')}") from None


def betaald(name, category, path, body, **extra):
    """Eén keer versturen; bij onduidelijke uitkomst stoppen in plaats van opnieuw betalen."""
    st = ledger(name)
    if st.get("status"):
        raise SystemExit(f"{name}: bestaat al ({st['status']}), niet opnieuw versturen")
    ledger(name, status="verstuurd", category=category, model=body["model_id"], tijd=time.time())
    try:
        out, h = raw(path, body)
    except RuntimeError as e:
        ledger(name, status="geweigerd", fout=str(e))
        raise
    h = {k.lower(): v for k, v in h.items()}
    rid = h.get("request-id") or h.get("x-request-id")
    ledger(name, status="ontvangen", request_id=rid, character_cost=h.get("character-cost"), song_id=h.get("song-id"))
    if hook:
        hook(category, body["model_id"], rid, h, **extra)
    return out, h


def asset(path):
    r = subprocess.run(["curl", "-sS", "--fail-with-body", API + "/v1/assets", "-F", f"asset=@{path}", "--form-string", f"name={Path(path).name}"], capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stdout[:400] + r.stderr[:200])
    return json.loads(r.stdout)["asset_id"]


def wacht(kind, gid, tot=540):
    t0, w = time.time(), 8
    while time.time() - t0 < tot:
        r = json.loads(raw(f"/v1/flows/{kind}/{gid}")[0])
        if r["status"] in ("completed", "failed"):
            return r
        time.sleep(w)
    return r


def haal(url, uit):
    subprocess.run(["curl", "-sSf", "-K", "-", "-o", str(uit)], input=f'url = "{url}"\n', text=True, check=True)
