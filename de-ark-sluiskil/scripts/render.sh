#!/usr/bin/env bash
# Rendert alle 15 video's (3 bodies x 5 hooks), 1080x1920, 30 fps.
# 1. Body-b<b> één keer per body, Hook-b<b>-h<h> per hook (Remotion, zonder geluid)
# 2. ffmpeg concat (-c copy) hook + body; bij mislukte stream-copy opnieuw encoderen
# 3. voice-over (eleven_v4) + kerstmuziek (ElevenLabs music_v1, geduckt onder de stem) eronder, faststart
# Gebruik: bash scripts/render.sh   (CHROME=/pad/naar/chrome-headless-shell om de browser te kiezen)
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=out; PARTS=out/parts; mkdir -p "$PARTS"
BROWSER=()
[ -n "${CHROME:-}" ] && BROWSER=(--browser-executable="$CHROME")
R() { npx remotion render "$1" "$2" --codec=h264 --crf=24 --muted --concurrency=3 --offthreadvideo-cache-size-in-bytes=800000000 "${BROWSER[@]}" --log=error; }

jobs=()
for b in 1 2 3; do jobs+=("Body-b$b $PARTS/body-b$b.mp4"); done
for b in 1 2 3; do for h in 1 2 3 4 5; do jobs+=("Hook-b$b-h$h $PARTS/hook-b$b-h$h.mp4"); done; done
# Eén render tegelijk met 3 workers en begrensde videocache (geheugen; 2 tegelijk liep tegen de OOM-killer)
for j in "${jobs[@]}"; do
  set -- $j
  [ -s "$2" ] && continue
  R "$1" "$2.tmp.mp4"
  mv "$2.tmp.mp4" "$2"
done

# Muziekbed één keer normaliseren
[ -s "$PARTS/kerst-norm.wav" ] || ffmpeg -v error -y -i public/muziek/kerst.mp3 -af loudnorm=I=-27:TP=-3:LRA=11 -ar 48000 "$PARTS/kerst-norm.wav"

for b in 1 2 3; do for h in 1 2 3 4 5; do
  name="De Ark Sluiskil - Body $b Hook $h"
  final="$OUT/$name.mp4"
  [ -s "$final" ] && continue
  list="$PARTS/list-b$b-h$h.txt"
  printf "file '%s'\nfile '%s'\n" "$(realpath $PARTS/hook-b$b-h$h.mp4)" "$(realpath $PARTS/body-b$b.mp4)" > "$list"
  joined="$PARTS/joined-b$b-h$h.mp4"
  if ! ffmpeg -v error -y -f concat -safe 0 -i "$list" -c copy "$joined"; then
    ffmpeg -v error -y -f concat -safe 0 -i "$list" -c:v libx264 -crf 24 -pix_fmt yuv420p "$joined"
  fi
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$joined")
  fo=$(python3 -c "print(max(0,$dur-2.2))")
  ffmpeg -v error -y -i "$joined" -i "public/vo/b${b}h${h}.wav" -i "$PARTS/kerst-norm.wav" -filter_complex \
    "[2]atrim=0:$dur,asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=$fo:d=2.2[m];[1]apad,atrim=0:$dur,asplit[v1][v2];[m][v1]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=450:makeup=1[md];[md][v2]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -t "$dur" -movflags +faststart "$final.tmp.mp4"
  mv "$final.tmp.mp4" "$final"
  echo "klaar: $final"
done; done
