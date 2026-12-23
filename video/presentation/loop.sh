#!/usr/bin/env bash
# Cuts the silent 15-second loop from renders/portico.mp4: an MP4, and an animated WebP for the README.
set -euo pipefail
cd "$(dirname "$0")"
ff="${HYPERFRAMES_FFMPEG_PATH:-ffmpeg}"
cut() { echo "[0:v]trim=$1:$2,setpts=PTS-STARTPTS,fps=30,settb=1/30[$3];"; }
x="xfade=transition=fade:duration=0.25:offset"
graph="$(cut 11 14 a)$(cut 17.5 19.5 b)$(cut 22.2 26.2 c)$(cut 29.2 32.2 d)$(cut 41.4 45.4 e)
[a][b]$x=2.75[ab];[ab][c]$x=4.5[abc];[abc][d]$x=8.25[abcd];[abcd][e]$x=11[v]"
"$ff" -y -loglevel error -i renders/portico.mp4 -filter_complex "$graph" -map "[v]" -an \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart renders/portico-loop.mp4
"$ff" -y -loglevel error -i renders/portico-loop.mp4 -vf "fps=15,scale=960:-2:flags=lanczos" -an \
  -c:v libwebp_anim -quality 72 -compression_level 5 -loop 0 ../../docs/screenshots/loop.webp
