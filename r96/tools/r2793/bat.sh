# bash bat.sh <이름…> : fl.txt 의 값으로 f/<이름>.glb 를 짓는다(셋씩)
cd /tmp/h; export M0=/tmp/w/wts OMP_NUM_THREADS=1
for n in "$@"; do f=$(awk -v n=$n '$1==n{print $2}' all62.txt); a=$(awk -v n=$n '$1==n{$1="";print}' fl.txt); echo "$f f/$n $a"; done | xargs -P ${PJ:-4} -L 1 /tmp/w/venv/bin/python fl.py 2>&1 | grep -v Warn
