"""prune36.py 원래.glb 동작.json : 원래 그 동작에 없던 표 가운데 뼈의 선 자리 그대로인 것을 뺀다(다른 동작과 정하는 뼈가 같아야 한다)"""
import json,struct,sys,numpy as np
d=open(sys.argv[1],'rb').read();L=struct.unpack_from('<I',d,12)[0];j=json.loads(d[20:20+L]);N={n.get('name'):n for n in j['nodes'] if 'mesh' not in n}
allc={}
for a in j['animations']:
    for c in a['channels']:allc.setdefault((j['nodes'][c['target']['node']]['name'],c['target']['path']),set()).add(a['name'])
J=json.load(open(sys.argv[2]))
for c,v in J['clips'].items():
    for b,e in v['tr'].items():
        for k,p in(('p','translation'),('q','rotation')):
            if k not in e or c in allc.get((b,p),()):continue
            x=np.array(e[k],float);r=np.array(N[b].get(p,[0,0,0] if k=='p' else [0,0,0,1]),float)
            m=float(np.abs(x-r).max()) if k=='p' else float(np.degrees(2*np.arccos(np.clip(np.abs(x@r),0,1))).max())
            if m<(.0015 if k=='p' else .6) or not allc.get((b,p)):del e[k];continue   # 어느 동작도 정하지 않는 뼈는 끊겼을 때 어긋난 채 남으므로 정하지 않는다
            if m<(.0015 if k=='p' else .6):del e[k]
            else:print(c,b,p,'달라짐',round(m,4),'이 표를 가진 동작',len(allc.get((b,p),())),'/',len(j['animations']))
    v['tr']={b:e for b,e in v['tr'].items() if e}
json.dump(J,open(sys.argv[2],'w'))
