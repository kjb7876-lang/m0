# slots.py 모델.glb : 그림 묶음(슬롯) 번호, 뼈, 동작 길이를 읽는다
import sys,json,struct
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n])
X=None
for q in g['nodes']+g.get('scenes',[])+[g.get('asset',{})]:
    e=q.get('extras') or {}
    if 'clips' in e:X=e
def show(k,v,d=0):
    s=json.dumps(v,ensure_ascii=False);print('  '*d+k,':',s[:300])
for k,v in X.items():
    if k!='clips':show(k,v)
for c,m in X['clips'].items():show(c,m,1)
