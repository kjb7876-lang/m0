#!/bin/sh
# 찍은 장면을 한 장으로: sheet.sh 폴더 출력.jpg [칸수]
ffmpeg -v error -y -pattern_type glob -i "$1/f-*.jpg" -vf "scale=480:-1,tile=${3:-5}x${4:-5}" -frames:v 1 -q:v 3 "$2"
