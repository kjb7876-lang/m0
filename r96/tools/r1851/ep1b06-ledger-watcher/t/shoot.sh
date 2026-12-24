#!/bin/bash
# shoot.sh 번호 still|full 2d|3d|both [A|F|AF] : 시험 게임 자리(game.sh 가 만든 4500+번호)에서 옆(A)과 앞·뒤(F)를 찍어 /tmp/w/p번호_{2s,3s,2f,3f} 에 둔다. 다 찍으면 화면을 닫는다
#  still = 중요한 순간만(3D 만 약 2분), full = 전부(3D 만 약 7분). 화면은 온 갈래를 통틀어 셋까지만 함께 돈다(자리가 날 때까지 저절로 기다림).
#  찍은 것은 python3 /tmp/b2/film/cs.py /tmp/w/p번호_3s out.jpg 6 330 230,190,560,440  처럼 한 장에 모아 본다(자르기 상자는 그림 점).
n=$1;st=$2;which=${3:-3d};side=${4:-AF};eval "$(python3 /tmp/b2/lib/bosses.py $n sh)";[ "$st" = full ] && st=
gp=${GP:-$((4500+n))};export ZN=${ZN:-$ZN0} ZONE BOSS="$NAME" KID=$ID SW_URL=http://127.0.0.1:$gp/m0/; B=$((5000+n*10));cd /tmp/w
one(){ # 포트 mode 폴더 A|F
 while :;do for k in ${SLOTS:-1 2 3};do exec 9>/tmp/b2/film/slot$k; flock -n 9 && break 2;done; sleep 2;done
 rm -rf $3; bash dstart2.sh $1 $2 1280 720 2 9>&-; for i in $(seq 1 1100);do grep -q "ready\|Error" s-$1.log && break; sleep 1;done
 if ! grep -q ready s-$1.log;then echo "안 열림 $1"; tail -c 600 s-$1.log; bash kp.sh $1; return; fi
 bash /tmp/b2/25/t/film5.sh $1 $3 $4 $st >/dev/null; for i in $(seq 1 2400);do [ -e $3/err.txt ] && break; grep -q '"done":1' $3/log.json 2>/dev/null && break; sleep 1;done
 grep size s-$1.log|cut -c1-120; [ -e $3/err.txt ] && head -c 400 $3/err.txt; bash kp.sh $1 >/dev/null; exec 9>&-; echo "$3 $(ls $3|wc -l)장"; }
for m in 2d 3d;do [ $which = both ] || [ $which = $m ] || continue; q=${m%d}; M=$m; [ $m = 3d ] && M=new3d
 [[ $side == *A* ]] && { one $((B+(q-2)*2+1)) $M p${n}_${q}s A & }
 [[ $side == *F* ]] && { one $((B+(q-2)*2+2)) $M p${n}_${q}f F & }
done; wait
