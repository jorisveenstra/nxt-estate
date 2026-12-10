#!/usr/bin/env bash
# v5: rendert de universele body (1x) + 15 hooks (stil, 1080x1920) naar out/parts; assembleren: python3 scripts/assembleer.py
# BROWSER=<pad naar chrome-headless-shell> bash scripts/render.sh   (controleer dat alle 16 delen 'klaar' melden)
set -e; cd "$(dirname "$0")/.."; mkdir -p out/parts
CH="${BROWSER:-}"
R() { npx remotion render "$1" "out/parts/$1.mp4" --codec h264 --crf 24 --concurrency 2 --muted ${CH:+--browser-executable=$CH} >"out/parts/$1.log" 2>&1 && echo "klaar $1" || { echo "MISLUKT $1 (zie out/parts/$1.log)"; return 1; }; }
export -f R; export CH
printf "%s\n" Body $(for b in 1 2 3; do for h in 1 2 3 4 5; do echo Hook-b${b}h$h; done; done) | xargs -P 2 -I{} bash -c 'R {}'
