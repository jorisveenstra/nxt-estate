#!/usr/bin/env bash
# Rendert alle 15 video's: body-segment één keer per body, hook-segment per variant (alleen beeld),
# audio-mix per video uit de volledige compositie, daarna ffmpeg concat (-c copy) + mux, faststart.
# Gebruik: bash scripts/render.sh [chromium-pad]
set -euo pipefail
cd "$(dirname "$0")/.."
BX=${1:-${REMOTION_BROWSER:-}}
OPT=(--log=error --offthreadvideo-cache-size-in-bytes=800000000)
[ -n "$BX" ] && OPT+=(--browser-executable="$BX")
mkdir -p out/seg out/audio out/final
run() { npx remotion render "$@" "${OPT[@]}"; }
pids=()
limit() { while [ "$(jobs -rp | wc -l)" -ge 2 ]; do sleep 2; done; }
# bodies één voor één (geheugen), daarna hooks twee tegelijk; bestaande segmenten worden overgeslagen
for b in 1 2 3; do [ -s out/seg/body$b.mp4 ] || run Seg-Body$b out/seg/body$b.mp4 --muted --crf=24 --concurrency=3; done
for b in 1 2 3; do for h in 1 2 3 4 5; do [ -s out/seg/b${b}h${h}.mp4 ] && continue; limit; run Seg-Body$b-Hook$h out/seg/b${b}h${h}.mp4 --muted --crf=24 --concurrency=2 & done; done
wait
for b in 1 2 3; do for h in 1 2 3 4 5; do
  run Body$b-Hook$h out/audio/b${b}h${h}.wav --codec=wav --props="{\"body\":$b,\"hook\":$h,\"visuals\":false}"
done; done
for b in 1 2 3; do for h in 1 2 3 4 5; do
  printf "file '%s'\nfile '%s'\n" "$PWD/out/seg/b${b}h${h}.mp4" "$PWD/out/seg/body$b.mp4" > out/seg/list-b${b}h${h}.txt
  ffmpeg -v error -y -f concat -safe 0 -i out/seg/list-b${b}h${h}.txt -i out/audio/b${b}h${h}.wav \
    -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart \
    "out/final/CCN - Body $b Hook $h.mp4"
done; done
