#!/bin/bash
# 6~8부 보스 새 3D 도구를 제자리(/tmp)에 놓는다. 이미 있는 폴더는 건드리지 않는다.
set -e; H=$(cd "$(dirname "$0")" && pwd); T=$H/..
put(){ [ -e "$2" ] && { echo "그대로 둠 $2"; return; }; mkdir -p "$2"; cp -r "$1"/. "$2"/; echo "놓음 $2"; }
put "$H/kit/my" /tmp/my; put "$H/kit/pup" /tmp/pup; [ -e /tmp/pup/gcut.py ] || cp "$T/r1592/gcut.py" /tmp/pup/
mkdir -p /tmp/kn4 /tmp/b; for f in kit.py mo.py; do [ -e /tmp/kn4/$f ] || cp "$T/r1590/$f" /tmp/kn4/; done; [ -e /tmp/b/up.py ] || cp "$H/kit/up.py" /tmp/b/
for p in 68:r1921 69:r1922 70:r1923 71:r1924 72:r1925 75:r1928 76:r1929; do n=${p%%:*}; r=${p#*:}
  if [ -e /tmp/b$n/root.py ]; then echo "그대로 둠 /tmp/b$n"; else mkdir -p /tmp/b$n/{art,w,out,ov,cache}; cp "$T/$r"/*.py /tmp/b$n/; [ -e "$T/$r/src.json" ] && cp "$T/$r/src.json" /tmp/b$n/; echo "놓음 /tmp/b$n"; fi; done
echo "미리보기 화면(/tmp/gt)과 npx gltf-transform 은 r96/tools/r1590 안내를 따른다."
