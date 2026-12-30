# pub.sh DATA zones… : 묶음 만들고 게임에 넣고 검사
cd /tmp/w; N=$1; shift; venv/bin/python mk3615.py out1 $N "$@" | tail -20; cd /home/user/m0; python3 scripts/sync-r99.py props-3d-r3615.js props-3d-r3615-$N.js $(cd r96/runtime-text; ls assets/r3615/*) index.html | tail -1; node r96/qa/r3615/r3615-cpu-check.cjs 2>&1 | grep "^FAIL\|실패\|통과" | cut -c1-900
