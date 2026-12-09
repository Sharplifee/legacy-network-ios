#!/bin/bash
# poster frames for every video, first-page covers for every PDF (small webp)
cd /home/claude/lprism
B=https://d119pue9tv2lcq.cloudfront.net/mediapool
vid() { h="$1"; o="img/v/${h%%.*}.webp"; [ -s "$o" ] && return; timeout 90 ffmpeg -nostdin -loglevel error -ss 5 -i "$B/$h" -frames:v 1 -vf "scale=480:-2" -q:v 70 "$o" 2>/dev/null || timeout 90 ffmpeg -nostdin -loglevel error -i "$B/$h" -frames:v 1 -vf "scale=480:-2" "$o" 2>/dev/null; [ -s "$o" ] || echo "VFAIL $h"; }
pdf() { h="$1"; o="img/d/${h%%.*}.webp"; [ -s "$o" ] && return; t=$(mktemp -d); timeout 120 curl -s -o "$t/a.pdf" "$B/$h" && timeout 60 pdftoppm -f 1 -l 1 -r 90 -png "$t/a.pdf" "$t/p" && convert "$t"/p*.png -resize 800x800 -quality 72 "$o"; rm -rf "$t"; [ -s "$o" ] || echo "DFAIL $h"; }
export -f vid pdf; export B
grep -v -i placeholder tools/videos.txt | cut -d'|' -f2 | xargs -P 10 -I{} bash -c 'vid {}'
grep '\.pdf|' tools/docs.txt | cut -d'|' -f2 | xargs -P 8 -I{} bash -c 'pdf {}'
echo ALLDONE
