#!/bin/bash
# svh.sh <spec> <out> <cell> <cols> "clip yaw span cy cx t1,t2" … : sv.sh 와 같되 영웅 크기 인형과 바닥선을 겹쳐 그린다(닿는 자리 맞추기)
s=$1;o=$2;c=$3;n=$4;shift 4;cd /tmp/gt;GLB=/$s/k0.glb node strips_h.mjs /tmp/bk/out/$s/$o.jpg $c $n "$@"
