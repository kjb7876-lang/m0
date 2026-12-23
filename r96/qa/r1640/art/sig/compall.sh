# compall.sh 이름... : 날것을 다시 겹친다(네 줄로 나눠)
cd /tmp/r1640/sig; export OMP_NUM_THREADS=1
for n in "$@"; do case $n in root|scythe|dial|signal|bog|blood|sword|quill) echo c1 $n;; drone|press|gate|vortex|dogtag|scroll|cables|club|sixblades|eye) echo c3 $n;; *) echo c2 $n;; esac; done | xargs -P 4 -L 1 bash -c '/tmp/r1640/venv/bin/python -W ignore $0.py $1 > out/k-$1.log 2>&1 || echo FAIL $1'
