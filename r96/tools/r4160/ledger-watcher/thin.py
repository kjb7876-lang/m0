# thin.py 들·날.glb : 눈에 안 보이는 만큼만 줄이기(천 사슬 굽힘 표의 겹치는 줄 빼기, 3도 넘는 값은 1도 아래 자리 버리기). 그림·뼈 동작은 그대로
import json,struct,sys
f=sys.argv[1];tol=float(sys.argv[2]) if len(sys.argv)>2 else .5
b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);rest=b[20+n:]
def r(x):
    if isinstance(x,(int,float)):
        y=round(x) if abs(x)>=3 else round(x*2)/2;return int(y) if y==int(y) else y
    return x
def thin(R,tol,q):
    keep=[0];i=0
    while i<len(R)-1:
        j=len(R)-1
        while j>i+1:
            a,c=R[i],R[j];ok=True
            for k in range(i+1,j):
                u=(R[k][0]-a[0])/max(1e-9,c[0]-a[0]);u=u*u*(3-2*u)   # 게임은 부드러운 곡선으로 잇는다
                if any(abs(a[m]+(c[m]-a[m])*u-R[k][m])>tol for m in range(1,len(a))):ok=False;break
            if ok:break
            j-=1
        keep.append(j);i=j
    return [[R[k][0]]+[q(v) for v in R[k][1:]] for k in keep]
c=0
for s in J['scenes']:
    for cl in s.get('extras',{}).get('clips',{}).values():
        for k,R in cl.get('bend',{}).items():
            if all(len(x)==len(R[0]) for x in R):cl['bend'][k]=thin(R,tol,r)
j=json.dumps(J,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4)
o=struct.pack('<I',len(j))+b'JSON'+j+rest;o=b'glTF'+struct.pack('<II',2,12+len(o))+o
open(f,'wb').write(o);print(len(b),len(o))
