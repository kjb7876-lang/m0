# jobs.sh "모듈 이름" 목록을 네 줄로 나눠 그린다
cd /tmp/r1640/sig; xargs -P ${P:-4} -L 1 bash -c '/tmp/r1640/venv/bin/python -W ignore ren.py $0 $1 > out/j-$1.log 2>&1'
