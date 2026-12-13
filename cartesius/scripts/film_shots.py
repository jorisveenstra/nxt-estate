"""Knipt shots uit de originele projectfilm (1280x720) en snijdt ze cover-fit bij naar 1080x1920 (geen padding).
Let op: bron is 720p; de uitsnede (405x720) wordt opgeschaald, niet native HD."""
import subprocess, sys
F = sys.argv[1]
SHOTS = {  # naam: (start, eind, horizontaal middelpunt 0..1)
    "film_stad": (0.05, 2.65, 0.45), "film_ext": (5.15, 9.02, 0.6), "film_natuur": (12.02, 13.82, 0.5), "film_pad": (17.25, 19.22, 0.42), "film_yoga": (20.28, 21.82, 0.40), "film_luchtfoto": (21.92, 24.35, 0.5),
    "film_rennen": (27.12, 29.38, 0.56), "film_tomaat": (30.32, 31.42, 0.45), "film_generaties": (33.28, 34.16, 0.52),
    "film_interieur": (42.05, 43.98, 0.32), "film_interieur2": (44.08, 44.62, 0.62), "film_stel": (47.55, 49.85, 0.5),
}
for n, (a, b, cx) in SHOTS.items():
    x = max(0, min(1280 - 405, int(1280 * cx - 202)))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-t", f"{b - a:.3f}", "-i", F, "-an", "-vf",
                    f"crop=405:720:{x}:0,scale=1080:1920:flags=lanczos,setsar=1", "-c:v", "libx264", "-crf", "16", "-preset", "medium",
                    "-pix_fmt", "yuv420p", "-r", "30", f"public/clips/{n}.mp4"], check=True)
    print(n, round(b - a, 2))
