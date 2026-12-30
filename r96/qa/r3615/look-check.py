# R3615 소품 그림 재기(PIL 만): 옛 그림과 새 그림을 같은 자로 잰다. 잘림·흰 테·찌꺼기 / 잔결 대비 / 밝고 어두운 폭 / 뒤집은 그림 / 그림자 모양
import json,sys,statistics as st
from PIL import Image,ImageChops,ImageFilter,ImageOps
base=sys.argv[1];D=json.load(sys.stdin);out={};cache={}
def crop(q):
    at,sx,sy,sw,sh=q[:5]
    if at not in cache:cache[at]=Image.open(base+'/'+at).convert('RGBA')
    im=cache[at];return (sx>=0 and sy>=0 and sx+sw<=im.width and sy+sh<=im.height),im.crop((int(sx),int(sy),int(sx+sw),int(sy+sh)))
def bits(a):
    W,H=a.size;k=max(1,max(W,H)//110);m=a.resize((max(1,W//k),max(1,H//k)),Image.BOX).point(lambda v:255 if v>90 else 0);w,h=m.size;M=m.load();seen=set();S=[]
    for y in range(h):
        for x in range(w):
            if not M[x,y] or (x,y) in seen:continue
            n=0;q=[(x,y)];seen.add((x,y))
            while q:
                i,j=q.pop();n+=1
                for u in(i-1,i,i+1):
                    for v in(j-1,j,j+1):
                        if 0<=u<w and 0<=v<h and M[u,v] and (u,v) not in seen:seen.add((u,v));q.append((u,v))
            S.append(n)
    t=sum(S) or 1;return sum(1 for n in S if n<t*.012)
def look(c):
    """속(테 3px 안쪽)만: 잔결 = 흐린 것과의 차이 평균, 폭 = 밝기 5~95% 차이"""
    a=c.getchannel('A').point(lambda v:255 if v>=250 else 0).filter(ImageFilter.MinFilter(5));g=c.convert('RGB').convert('L');d=ImageChops.difference(g,g.filter(ImageFilter.GaussianBlur(1.6)));m=a.tobytes();G=[v for v,k in zip(g.tobytes(),m) if k];E=[v for v,k in zip(d.tobytes(),m) if k]
    if len(G)<60:return None
    G.sort();n=len(G);return sum(E)/len(E)+.2,G[int(n*.95)]-G[int(n*.05)]+4,sum(G)/n
for k,q in D.items():
    fit,c=crop(q['new']);f0,o=crop(q['old']);r=out[k]={'fit':fit}
    if q['mir']:r['fit']=fit and crop(q['mir'])[0]
    a=c.getchannel('A');W,H=c.size;P=a.load();RGB=c.convert('RGB').load()
    def run(y):
        b=n=0
        for x in range(W):n=n+1 if P[x,y]>200 else 0;b=max(b,n)
        return b/W
    r['cut']=max(run(0),run(H-1)) if W>40 else 0;r['bits']=bits(a);r['bits0']=bits(o.getchannel('A'))
    rim=[RGB[x,y] for y in range(0,H,2) for x in range(0,W,2) if 30<P[x,y]<200];body=[RGB[x,y] for y in range(0,H,3) for x in range(0,W,3) if P[x,y]>=250];white=lambda L:sum(1 for v in L if min(v)>228)/max(1,len(L));r['halo']=max(0,white(rim)-white(body))
    A,B=look(c),look(o)
    if not A or not B:A=B=(1.4,1.15,1) if not A else (A[0],A[1],A[2]);B=(A[0]/1.4,A[1]/1.15,A[2])
    r['detail'],r['range'],r['mean']=A;r['detail0'],r['range0'],r['mean0']=B;r['mirror']=None
    if q['mir']:
        m=ImageOps.mirror(crop(q['mir'])[1]).resize(c.size);d=ImageChops.difference(m.convert('RGB').convert('L'),c.convert('RGB').convert('L')).tobytes();w=[v for v,x,y in zip(d,a.tobytes(),m.getchannel('A').tobytes()) if x>200 and y>200];r['mirror']=sum(w)/max(1,len(w))
    r['cast']=None
    if q['cast']:
        _,s=crop(q['cast']);v=s.getchannel('A');T=v.tobytes();n=len(T);on=[i for i,x in enumerate(T) if x>70];w,h=v.size;disc=0
        if on:
            X=[i%w for i in on];Y=[i//w for i in on];x0,x1,y0,y1=min(X),max(X)+1,min(Y),max(Y)+1;cx,cy,rx,ry=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2;S=set(on);both=uni=0
            for y in range(y0,y1):
                for x in range(x0,x1):
                    e=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1;z=y*w+x in S;both+=e and z;uni+=e or z
            disc=both/uni if uni else 0
        r['cast']={'fill':len(on)/n,'disc':disc}
print(json.dumps(out))
