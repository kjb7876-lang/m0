cd /tmp/h; export M0=/tmp/w/wts OMP_NUM_THREADS=1; for n in "$@"; do echo $n; done | xargs -P 4 -I{} sh -c '/tmp/w/venv/bin/python beast.py {} f/{} 2>&1 | grep -v Warn | tail -5 | cut -c1-400'
