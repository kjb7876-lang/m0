#!/bin/bash
# new.sh NN : 새 보스 작업 폴더 /tmp/bNN 을 68번 틀로 만든다
set -e; N=$1; D=/tmp/b$N; [ -n "$N" ] && [ ! -e $D/root.py ] || { echo "번호가 없거나 $D 가 이미 있음"; exit 1; }
mkdir -p $D/{art,w,out,ov,cache}; ln -sfn $D/out /tmp/gt/b$N
for f in pcs root boss_mo; do sed "s#/tmp/b68#$D#g;s#/tmp/k68/w#$D/w#g;s#/tmp/k68/art#$D/art#g" /tmp/b68/$f.py > $D/$f.py; done
cat > $D/seg.py <<P
"""원화 나누기 씨앗(원화 칸 좌표, 1280 그림판). 이름=[([(x,y),…],반지름),…]"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4']
from segrun import run,art_of
ART='$D/art/';A=ART;OUT='$D/w'
S=dict(
 head=[([(640,300),(640,360)],30)],
 torso=[([(640,460),(640,620)],50)],
)
ALL=dict(S=S);SIZE={k:k+'.png' for k in ALL}
def art(v,up=1):return art_of(A,v)
if __name__=='__main__':run(ALL,ART,OUT)
P
cat > $D/joints.py <<P
"""원화마다 뼈 자리(칸). PX 1 m 의 칸 수, cx 몸 가운데, gy 바닥 줄. 뼈=(관절, 끝), 사슬=[꺾은선]"""
def j(PX,cx,gy,**k):return dict(PX=PX,cx=cx,gy=gy,**k)
V=dict(
S=j(480.,640,1200,hip=(640,700),waist=(640,640),belly=(640,560),chest=(640,440),neck=(640,400),top=(640,260)),
)
P
echo '{"S":["파일",0,6]}' > $D/src.json; echo "$D 준비됨"
