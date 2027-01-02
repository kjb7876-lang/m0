# 고치기 전과 뒤를 이어 붙인 소리 있는 영상(기본 공격 4.5초씩). 기록에도 눌러 적는다: R4700FILM
# bash film.sh <영웅,영웅> <out 폴더>   적은 MODE=mob MAX=3 MSEC=5 SEC=15 LEN=24 bash film.sh <지역> <out 폴더>
set -e; D="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$2"; L=""
for m in off on; do INIT="{\"storyworld.r4700.strike\":\"$m\"}" FILM=1 LEN=${LEN:-12} LOG_DATA=0 VW=800 VH=452 node "$D/probe.mjs" "${MODE:-hero}" "$1" "$2/$m.json"; done
i=0; : > "$2/list.txt"
for h in ${1//,/ }; do for m in off on; do d="$2/$m.json.$h"; a=$(cat "$d/at.txt"); i=$((i+1))
 ffmpeg -v error -y -framerate 30 -i "$d/%04d.jpg" -f f32le -ar 24000 -ac 1 -ss "$a" -i "$d/L.f32" -f f32le -ar 24000 -ac 1 -ss "$a" -i "$d/R.f32" -filter_complex "[1:a][2:a]join=inputs=2:channel_layout=stereo,volume=2.5[a];[0:v]drawbox=x=0:y=0:w=iw:h=6:color=$([ $m = off ] && echo red || echo lime):t=fill,format=yuv420p[v]" -map '[v]' -map '[a]' -c:v libx264 -crf 27 -t ${SEC:-4.5} -c:a aac -b:a 96k "$2/$i.mp4"; echo "file '$i.mp4'" >> "$2/list.txt"; done; done
ffmpeg -v error -y -f concat -safe 0 -i "$2/list.txt" -c copy "$2/film.mp4"; ls -l "$2/film.mp4"; base64 -w 12000 "$2/film.mp4" | sed 's/^/R4700FILM /'
