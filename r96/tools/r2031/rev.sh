# 심사 자료 묶기: bash rev.sh <칸> <R20NN> '<이름>' <glb 이름> [옆각 눈높이]
cd /tmp/w; O=/mnt/project-files/r2031/review/$2/; mkdir -p $O; venv/bin/python cmp.py cmpo/$1 "$3" $1 | tail -1; [ -f $1/v.jpg ] || bash v1.sh $1 ${5:-50} ${6:-12} >/dev/null 2>&1
cp /home/user/m0/r96/runtime-text/assets/$(echo $2 | tr R r)/$4.glb $O; cp cmpo/$1.jpg $O비교표.jpg; cp cmpo/$1.mp4 $O비교영상.mp4; cp $1/v.jpg $O모델.jpg; R=$(cat $1/art); [ "${R:0:1}" = / ] || R=/home/user/m0/r96/runtime-text/assets/$R; cp $R/walk_side6.webp $O원화-옆.webp 2>/dev/null; l=$(echo $2 | tr R r); sha256sum /home/user/m0/r96/runtime-text/assets/$l/$4.glb
