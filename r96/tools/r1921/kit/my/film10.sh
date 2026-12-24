#!/bin/bash
# film10.sh 이름표 지역 보스id 꼬리표 [포트] : film9 과 같되, 두 화면의 보스 배율(size 첫째·둘째 값)이 같을 때만 찍는다.
#  배율은 지역의 일반 몹을 본 뒤에 커져 화면마다 다르게 열릴 수 있다(R1435) → 다르면 큰 쪽 지역값(ZN)으로 두 화면을 다시 연다
export KID=$1 ZONE=$2 BOSS="$3" ZN=${ZN:-2.3} SW_URL=${SW_URL:-http://127.0.0.1:4421/m0/} SPOT; T=$4; P=${5:-4761}; Q=$((P+1)); cd /tmp/w
up(){ bash dstart2.sh $1 $2 1280 720 2; for i in $(seq 1 400); do grep -q "ready\|Error" s-$1.log && break; sleep 1.5; done; }
pair(){ local k; for k in 1 2 3 4; do up $P 2d & up $Q new3d & wait
 local r; r=$(python3 -I - s-$P.log s-$Q.log <<'PY'
import sys,re,json
v=[]
for f in sys.argv[1:]:
    m=re.search(r'^size (\[.*\])$',open(f).read(),re.M)
    if not m:print('none');sys.exit()
    a=json.loads(m[1]);z=list(json.loads(a[4])['z'].values());v.append((a[0],a[1],max(z)))
a,b=v;print('same' if abs(a[0]/b[0]-1)<.03 and abs(a[2]-b[2])<.02 else 'diff %.4f'%max(a[2],b[2]))
PY
); echo "$(date -u +%T) $1 try $k ZN $ZN $r"; [ "$r" = same ] && return 0; bash kp.sh $P; bash kp.sh $Q; sleep 2; case $r in diff*) ZN=${r#diff };; esac; done; return 1; }
shoot(){ rm -rf $2; bash film4.sh $1 $2 $3 "$(cat $4)" > f-$1.log 2>&1; for i in $(seq 1 3000); do grep -q '"done":1' $2/log.json 2>/dev/null && break; [ -s $2/err.txt ] && break; sleep 2; done; cp s-$1.log $2/size.log; bash kp.sh $1; }
W=${ONLY9:-sf}
case $W in *s*) pair side && { shoot $P ${T}2s 18.6 hd5_side.json & shoot $Q ${T}3s 18.6 hd5_side.json & wait; };; esac; date -u +%T
case $W in *f*) pair front && { shoot $P ${T}2f 10.4 hd_front.json & shoot $Q ${T}3f 10.4 hd_front.json & wait; };; esac; date -u +%T; echo film10 done
