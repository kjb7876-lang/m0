# par3.sh MODULES OUT [names]: 넷으로 나눠
cd /tmp/w; for i in 0 1 2 3; do I=$i OF=4 OMP_NUM_THREADS=2 venv/bin/python r17/r3615.py "$@" 2>&1 | grep -E --line-buffered 'NEW|FAIL|Error|line' > /tmp/par.$i.log & done; wait; cat /tmp/par.*.log | grep -vc NEW; cat /tmp/par.*.log | grep -c NEW
