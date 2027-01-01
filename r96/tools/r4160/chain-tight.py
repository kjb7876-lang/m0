# chain-tight.py 모델.glb 사슬번호,… w c max : 공격용 사슬을 더 팽팽하게(치는 순간 사슬 끝이 그린 자리보다 늦게 오지 않게). 모델을 제자리에서 고친다
import json,struct,sys
p,ix,w,c,mx=sys.argv[1:6];b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);rest=b[20+n:]
def f(o):
    if isinstance(o,dict):
        if isinstance(o.get('chains'),list):return o['chains']
        for v in o.values():
            r=f(v)
            if r:return r
    elif isinstance(o,list):
        for v in o:
            r=f(v)
            if r:return r
ch=f(j['scenes'])
for i in map(int,ix.split(',')):ch[i].update(w=float(w),c=float(c),max=float(mx))
s=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode();s+=b' '*(-len(s)%4);o=b'glTF'+struct.pack('<II',2,20+len(s)+len(rest))+struct.pack('<I',len(s))+b'JSON'+s+rest;open(p,'wb').write(o)
