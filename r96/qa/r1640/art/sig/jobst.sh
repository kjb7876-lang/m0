cd /tmp/r1640/sig; xargs -P ${P:-3} -L 1 bash -c 'AGAIN=1 OMP_NUM_THREADS=1 /tmp/r1640/venv/bin/python -W ignore ren.py $0 $1 $2 > out/j-$1.log 2>&1'
