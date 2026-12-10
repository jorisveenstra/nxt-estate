#!/bin/bash
# Echte staande dronebeelden (4K HEVC, rotatie 90) -> 1080x1920 H.264 30 fps, zonder geluid.
set -e
in="$1"; out="$2"
ffmpeg -v error -y -i "$in" -vf "scale=1080:1920:flags=lanczos,fps=30000/1001,format=yuv420p" -c:v libx264 -preset medium -crf 17 -g 30 -an -movflags +faststart "$out.tmp.mp4" && mv "$out.tmp.mp4" "$out"
