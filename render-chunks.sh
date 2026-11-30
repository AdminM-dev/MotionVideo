#!/bin/sh
# Rendu par tranches de 400 images (un navigateur neuf par tranche), puis assemblage et voix.
cd "$(dirname "$0")"
HS=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p out/chunks
: > out/chunks/list.txt
TOTAL=2559
START=0
N=0
while [ $START -lt $TOTAL ]; do
  END=$((START + 399)); [ $END -ge $TOTAL ] && END=$((TOTAL - 1))
  F=out/chunks/part$N.mp4
  TRY=0
  until [ -s "$F" ] || [ $TRY -ge 3 ]; do
    npx remotion render src/index.ts Story "$F" --frames=$START-$END --muted --browser-executable=$HS --concurrency=2 --timeout=120000 --log=error >> render-chunks.log 2>&1 || true
    TRY=$((TRY + 1))
  done
  [ -s "$F" ] || { echo "exit 1 (tranche $N)" >> render-chunks.log; exit 1; }
  echo "file 'part$N.mp4'" >> out/chunks/list.txt
  START=$((END + 1)); N=$((N + 1))
done
ffmpeg -loglevel error -y -f concat -safe 0 -i out/chunks/list.txt -c copy out/chunks/video.mp4 &&
ffmpeg -loglevel error -y -i out/chunks/video.mp4 -i public/voix.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/presentation-v1.mp4 &&
echo "exit 0" >> render-chunks.log || echo "exit 1 (assemblage)" >> render-chunks.log
