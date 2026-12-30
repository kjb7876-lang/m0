# b17.sh 이름… : R3617 소품 굽기(out17)
cd /tmp/ws; python3 -c "
import json,sys;J=json.load(open('jobs.json'));L=sys.argv[1:]
for k in L:J[k]=['sc17']
json.dump(J,open('jobs.json','w'));json.dump(L,open('j17.json','w'))" $*
for i in 0 1 2 3; do F=1 I=$i OF=4 /tmp/w/venv/bin/python bake.py out17 j17.json > /tmp/b17.$i.log 2>&1 & done; wait; grep -h "NEW\|FAIL" /tmp/b17.?.log
