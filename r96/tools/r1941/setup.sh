#!/bin/bash
# 이 폴더의 스크립트를 스크립트들이 서로 찾는 자리(/tmp/h3, /tmp/kn4, /tmp/s84 …)에 펼친다. 이미 있는 파일은 건드리지 않는다.
cd "$(dirname "$0")" || exit 1
mkdir -p /tmp/h3 /tmp/kn4 /tmp/pup
cp -n kit/{art,cloth,hb,hum,humf,lib,voxao}.py /tmp/h3/
cp -n kit/{kit,mo}.py /tmp/kn4/
cp -n ../r1592/*.py /tmp/pup/
for n in 84 85 86 87 91 98; do mkdir -p /tmp/s$n/{art,ref,out,ov}; cp -n b$n/* /tmp/s$n/; [ -f /tmp/s$n/voxao.py ] || cp kit/voxao.py /tmp/s$n/; done
