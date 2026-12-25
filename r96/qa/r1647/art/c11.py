# R1650 배경에 묻히던 여섯(장화·모래낫·부서진 시계·뼈 갈비·얼음 난파·쇠숫자)을 다시 겹친다: 둘레에 얇은 빛, 속 명암, 얼음 밑 젖은 자리
import re; from c9 import *
def rimlit(col,k=.7,w=3.2,at=(-.55,-.84),inner=0.0): # 왼쪽 위에서 드는 빛이 몸 가장자리에 얇게 얹힌다. inner 는 속을 그만큼 어둡게(바닥과 같은 밝기인 그림)
    L=np.array(at,F); C=hexc(col)
    def go(a):
        al=a[...,3]; m=al>.5
        if not m.any(): return a
        s=N/256; d=distance_transform_edt(m)/s; g=gaussian_filter(m.astype(F),1.6*s); gy,gx=np.gradient(g); n=np.sqrt(gx*gx+gy*gy)+1e-5; dot=np.clip(-(gx*L[0]+gy*L[1])/n,-1,1); dot=np.where(n>2e-3,dot,0)
        lit=gaussian_filter((np.clip(1-(d-1.0)/w,0,1)*np.clip(dot*1.25+.12,0,1)*m).astype(F),.6*s)*k; b=a.copy(); c=b[...,:3]
        big=gaussian_filter(binary_opening(m,iterations=int(4*s)).astype(F),1.0*s); wet=np.clip((c[...,0]/np.maximum(np.maximum(c[...,1],c[...,2]),.02)-1.7)/.8,0,1); lit=lit*np.clip(big*1.3,0,1)*(1-.88*wet) # 작은 알갱이와 피에는 빛 테를 두르지 않는다(거품·찢긴 종이처럼 보인다)
        if inner: c=c*(1-inner*np.clip((d-3)/9,0,1))[...,None]
        b[...,:3]=np.clip(c+(C-c*.55)*lit[...,None],0,1); return b
    return go
def puddle(seed,x,y,rx,ry,col,a,t0,t1,t2,t3): # 바닥에 번지는 젖은 자리: 테가 울퉁불퉁하고 속에 가는 결이 있다
    r=np.random.default_rng(seed); ph=r.uniform(0,6.28,6); q=gaussian_filter(r.random((N,N)),2.2,mode='wrap'); q=(q-q.min())/(q.max()-q.min()); C=hexc(col)
    def g(f):
        k=rp(f,t0,t1)*(1-rp(f,t2,t3))
        if k<=0: return None
        z=.45+.55*rp(f,t0,t1); u=(Xg-x)/(rx*z); v=(Yg-y)/(ry*z); th=np.arctan2(v,u); e=1+.13*np.sin(3*th+ph[0])+.09*np.sin(5*th+ph[1])+.06*np.sin(9*th+ph[2]); d=np.hypot(u,v)/e
        m=np.clip((1-d)/.16,0,1)*(.72+.28*q); line=np.clip(1-np.abs(d-.90)/.07,0,1)*.5; c=C*(1+.0*m[...,None])+line[...,None]*np.array([.20,.30,.36],F)
        return np.dstack([np.clip(c,0,1),m*a*k]).astype(F)
    return g
def moat(w=2.4,k=.8,col='#07080c'): # 몸 둘레에 먹선을 조금 더 두껍게: 바닥과 밝기가 비슷한 가는 획도 모양이 먼저 읽힌다. 가장자리는 매끈하게 고르고 바깥으로 스러지게 한다
    C=hexc(col)
    def go(a):
        al=a[...,3]; m=binary_opening(al>.6,iterations=2)
        if not m.any(): return a
        s=N/256; m=gaussian_filter(m.astype(F),1.5*s)>.5; d=distance_transform_edt(~m)/s; ink=np.clip((w+.8-d)/1.6,0,1); ink=ink*ink*(3-2*ink)*k*(~m); out=al+ink*(1-al); b=a.copy(); b[...,:3]=np.where(out[...,None]>1e-4,(a[...,:3]*al[...,None]+C*(ink*(1-al))[...,None])/np.maximum(out,1e-4)[...,None],0); b[...,3]=out; return b
    return go
def but(y0,x0,keep,*ops): # 받침(y0 아래, x0 오른쪽)에는 ops 대신 keep 을 쓴다: 모래 더미에 날과 같은 빛 테가 둘러지면 검은 돌처럼 읽힌다
    def go(a):
        b=a
        for o in ops: b=o(b)
        k=keep(a); u=np.clip((Yg-y0)/5+.5,0,1)*np.clip((Xg-x0)/6+.5,0,1); return b+(k-b)*u[...,None]
    return go
def sand(col,k=.8,gain=1.5): # 제 명암은 두고 빛깔만 모래빛으로
    C=hexc(col); C=C/C.max()
    def go(a): b=a.copy(); c=b[...,:3]; l=c.max(-1); b[...,:3]=np.clip(c*(1-k)+(l**.78*gain*.62)[...,None]*C*k,0,1); return b
    return go
SRC={}
for f in ('c8.py','c9.py'):
    for l in open('/tmp/r1640/sig/'+f,encoding='utf8'):
        m=re.match(r" (\w+)=(table\(.*\)),?\s*$",l)
        if m: SRC[m[1]]=m[2]
def again(n,add,**kw): # 예전 줄을 그대로 쓰고 색 손질만 뒤에 붙인다
    s=SRC[n]; g=re.search(r",grade=(.*)\)$",s); s=s[:g.start()]+')' if g else s; old=eval(g[1]) if g else None
    if 'pre' in kw and ',pre=' not in s: s=s[:-1]+',pre=PRE)'
    return eval(s[:-1]+',grade=G)',{**globals(),'G':chain_(*([old] if old else []),*add),'PRE':kw.get('pre')})
T=dict(
 boot2=again('boot2',[con(1.16,.20),rimlit('#f6e2bf',1.15,4.6)]),
 scythe2=again('scythe2',[but(178,-20,chain_(sand('#d8bb88',.76,2.35),rimlit('#f3e6cb',.55,3.4)),con(1.30,.44),rimlit('#f3e6cb',1.12,5.0,inner=.44))]),
 dial2=again('dial2',[rimlit('#eafff4',.62,2.6,inner=.34),con(1.12,.40)]),
 ribs2=again('ribs2',[rimlit('#fff2d8',.72,2.6,inner=.30),con(1.12,.40)]),
 icewreck2=again('icewreck2',[con(1.08,.46)],pre=puddle(810,128,199,62,17,'#0d1a24',.80,1.0,9.2,19.4,23)),
 numerals2=again('numerals2',[con(1.10,.30),rimlit('#f2fbff',1.15,3.8),moat()]),
)
if __name__=='__main__': run(T)
