#!/usr/bin/env bash
# Rendert elke body één keer en per variant alleen de hook (stil), plakt hook + body met
# ffmpeg -c copy en mixt daarna voice-over (eleven_v4) + muziek (ElevenLabs music_v1, ge-duckt).
# Gebruik: bash scripts/render.sh [browser-executable]
set -euo pipefail
cd "$(dirname "$0")/.."
BROWSER=${1:-${REMOTION_BROWSER:-}}
BFLAG=(); [ -n "$BROWSER" ] && BFLAG=(--browser-executable="$BROWSER")
mkdir -p out/seg out/final
FPS=30
render() { npx remotion render "$1" "out/seg/$1.mp4" --muted --concurrency=2 --crf=24 --offthreadvideo-cache-size-in-bytes=1200000000 "${BFLAG[@]}" --log=error; }
export -f render; export BFLAG
COMPS=$(python3 -c "
import json; t=json.load(open('src/timing.json'))
print(' '.join(['Body-b'+b for b in t['bodies']] + ['Hook-'+k for k in t['hooks']]))")
pids=(); for c in $COMPS; do
  if [ ! -s "out/seg/$c.mp4" ]; then render "$c" & pids+=($!); fi
  if [ ${#pids[@]} -ge 2 ]; then wait "${pids[0]}"; pids=("${pids[@]:1}"); fi
done
for p in "${pids[@]}"; do wait "$p"; done

dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
for k in $(python3 -c "import json;print(' '.join(json.load(open('src/timing.json'))['hooks']))"); do
  b=${k:1:1}; h=${k:3:1}; out="out/final/Body $b Hook $h.mp4"
  [ -s "$out" ] && continue
  hv="out/seg/Hook-$k.mp4"; bv="out/seg/Body-b$b.mp4"
  hd=$(dur "$hv"); bd=$(dur "$bv")
  printf "file '%s'\nfile '%s'\n" "$PWD/$hv" "$PWD/$bv" > "out/seg/$k.txt"
  ffmpeg -v error -y -f concat -safe 0 -i "out/seg/$k.txt" -c copy "out/seg/$k-video.mp4"
  total=$(python3 -c "print($hd+$bd)")
  # Muziekstem (57 s) hergebruiken; bij een langere tijdlijn iets trager afspelen (toonhoogte gelijk)
  ml=$(dur public/music/muziek-uplifting.mp3)
  tempo=$(python3 -c "print('atempo=%.4f,' % min(1.0, ($ml-0.05)/($total+0.1)) if $total+0.1 > $ml-0.05 else '')")
  ffmpeg -v error -y -i "out/seg/$k-video.mp4" -i "public/vo/$k-hook.wav" -i "public/vo/b$b-body.wav" -i public/music/muziek-uplifting.mp3 -filter_complex "
    [1]aresample=48000,apad,atrim=0:$hd[h];[2]aresample=48000,apad,atrim=0:$bd[bb];[h][bb]concat=n=2:v=0:a=1,loudnorm=I=-16:TP=-2:LRA=11,aresample=48000,asplit[vo][sc];
    [3]aresample=48000,${tempo}atrim=0:$total,volume=0.22,afade=t=in:d=0.4,afade=t=out:st=$(python3 -c "print(max(0,$total-1.8))"):d=1.8[m];
    [m][sc]sidechaincompress=threshold=0.015:ratio=6:attack=15:release=400[md];
    [vo][md]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$out"
  echo "$out $(dur "$out")"
done
