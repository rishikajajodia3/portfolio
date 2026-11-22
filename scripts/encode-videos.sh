#!/usr/bin/env bash
# Encodes ./raw-videos/*.mp4 into web versions in ./public/videos/
# 720p H.264, no audio, faststart, <5 MB (two-pass, bitrate derived from duration), plus a poster jpg.
# Usage: bash scripts/encode-videos.sh
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/videos
TARGET_KB=4600   # leave headroom under 5 MB
for name in resqnet pulseops craneiq; do
  src="raw-videos/$name.mp4"
  [ -f "$src" ] || { echo "skip: $src not found"; continue; }
  out="public/videos/$name.mp4"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  kbps=$(awk -v d="$dur" -v t="$TARGET_KB" 'BEGIN { b = int(t*8/d); if (b > 2500) b = 2500; print b }')
  echo "== $name: ${dur}s -> ${kbps}k"
  vf="scale=-2:720:flags=lanczos,fps=30,format=yuv420p"
  passlog="$(mktemp -u)"
  ffmpeg -y -v error -i "$src" -an -vf "$vf" -c:v libx264 -preset slow -b:v "${kbps}k" -pass 1 -passlogfile "$passlog" -f mp4 /dev/null
  ffmpeg -y -v error -i "$src" -an -vf "$vf" -c:v libx264 -preset slow -b:v "${kbps}k" -maxrate "$((kbps*2))k" -bufsize "$((kbps*4))k" \
    -pass 2 -passlogfile "$passlog" -profile:v high -movflags +faststart "$out"
  rm -f "$passlog"*
  # poster: a frame a few seconds in (avoids black intro frames)
  ffmpeg -y -v error -ss 3 -i "$src" -frames:v 1 -vf "scale=-2:720:flags=lanczos" -q:v 4 "public/videos/$name.jpg"
  ls -lh "$out" "public/videos/$name.jpg"
done
