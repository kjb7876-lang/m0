# 짓고 큰 그림·게임 크기 그림을 한 번에: bash v1.sh <칸> <옆 각> <눈높이> ["장면들"]
cd /tmp/w; bash b.sh $1 --anim 16; D=${4:-"Idle,0,$2,18,480,200;Idle,0,0,14,480,200;Idle,0,-$2,18,480,200;Idle,0,180,18,480,200;Walk,.3,$2,18,480,200;Attack,.5,$2,18,480,170;Attack,.4,$2,18,480,200;Death,1,$2,18,480,200"}; (bash q.sh $1 "$D" q 4 >/dev/null & bash gs.sh $1 $2 $3 >/dev/null & wait); bash vv.sh $1
