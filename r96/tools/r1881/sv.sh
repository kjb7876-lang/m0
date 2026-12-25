#!/bin/bash
# sv.sh <spec> <out> <cell> <cols> "clip yaw span cy cx t1,t2" … : 고른 장면만 크게 보기
s=$1;o=$2;c=$3;n=$4;shift 4;cd /tmp/gt;GLB=/$s/k0.glb node strips.mjs /tmp/bk/out/$s/$o.jpg $c $n "$@"
