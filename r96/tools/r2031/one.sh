# 짓고 줄이고 저장소·촬영 사본에 넣고 검사: bash one.sh <칸> <라운드 r2031> <glb 이름>
cd /tmp/w; bash b.sh $1 --anim ${4:-14} && bash pack.sh $1 && mkdir -p /home/user/m0/r96/runtime-text/assets/$2 && cp gt/$1/out.glb /home/user/m0/r96/runtime-text/assets/$2/$3.glb && bash site.sh /home/user/m0 && [ -f /home/user/m0/r96/qa/$2/$2-cpu-check.cjs ] && (cd /home/user/m0; node r96/qa/$2/$2-cpu-check.cjs)
