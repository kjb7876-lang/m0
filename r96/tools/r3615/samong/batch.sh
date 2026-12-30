# batch.sh 초 : 그 시간만큼만 이어서 굽는다(남은 것부터)
cd /tmp/ws; export END=$(($(date +%s)+$1)); python3 -c "
import json,os;L=json.load(open('ord.json'));bad=set(open('skip.txt').read().split()) if os.path.exists('skip.txt') else set();json.dump([k for k in L if k not in bad and not os.path.exists(f'out1/{k}.png')],open('todo.json','w'))"
for i in 0 1 2 3; do I=$i OF=4 /tmp/w/venv/bin/python bake.py out1 todo.json > /tmp/bt.$i.log 2>&1 & done; wait; cat /tmp/bt.*.log | grep -c NEW; cat /tmp/bt.*.log | grep FAIL | cut -c1-160
