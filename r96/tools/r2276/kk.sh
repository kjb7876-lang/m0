# 기계 몹 짓고 보기: bash kk.sh <작업칸> [각도;…] → <작업칸>/a1.png
cd /tmp/m; export M0=/home/user/m0; cp /tmp/mkit/{mech,artx,coat}.py kit/; rm -f $1/t/raw.glb; bash b.sh $1 --anim 14 > $1/b.log 2>&1; [ -f $1/t/raw.glb ] || { tail -8 $1/b.log | cut -c1-400; exit 1; }
grep "floor\|모자람" $1/b.log | grep -v "{}" | cut -c1-240; tail -1 $1/b.log | cut -c1-200
bash q.sh $1 "${2:-Idle,0,90,8,480,200;Idle,0,45,16,480,200;Idle,0,0,16,480,200;Idle,0,-90,8,480,200;Idle,0,180,16,480,200;Idle,0,135,30,480,200;Attack,.4,90,10,480,180;Attack,.5,90,10,480,180;Death,1,60,20,480,180}" a1 ${3:-3} 2>&1 | tail -1| cut -c1-220
