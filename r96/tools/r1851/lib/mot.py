"""자세를 짧은 글로 적어 동작을 굽는 틀.
자세 글: 'x=.05 y=-.03 hi=-3 ch=-4 he=5 aR=-34,-6,-22 aL=10,8 fR=.1,.2,-10' — 각도는 도(+ 반시계 = 오른쪽을 보는 몸이 뒤로 젖혀지는 쪽), 자리는 m.
원화마다 그려진 자세가 0 이고 적은 값만큼 더 움직인다. 안 적은 값은 0."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/kn4','/tmp/b2/lib']
from hum import *
HIT=.86;REL=.98
AB=dict(hi='hips',sp='spine',ch='chest',nk='neck',he='head',wp='wpn')
def ps(s):
    if isinstance(s,dict):return {k:np.atleast_1d(np.asarray(v,float)) for k,v in s.items()}
    o={}
    for w in s.split():
        k,v=w.split('=');v=[float(x) for x in v.split(',')]
        if k in('aR','aL'):
            for n,x in zip(('arm','fore','hand'),v):o[n+k[1]]=x
            if len(v)>3:o['wpn']=v[3]
        elif k in('lR','lL'):
            for n,x in zip(('th','sh','ft'),v):o[n+k[1]]=x
        elif k in('fR','fL'):o['foot'+k[1]]=(v+[0]*4)[:4]
        elif k in('pR','pL'):o['pin'+k[1]]=(v+[0]*4)[:4]
        else:o[AB.get(k,k)]=v[0] if len(v)==1 else v
    return {k:np.atleast_1d(np.asarray(v,float)) for k,v in o.items()}
def keys(L):
    """[(시각,'자세 글')…] → t 의 함수. 이름은 이 묶음에 한 번이라도 나온 것 모두, 빠진 때는 0"""
    Q=[(t,ps(s)) for t,s in L];w={}
    for _,d in Q:
        for k,v in d.items():w[k]=max(w.get(k,1),len(v))
    return keyed([(t,{k:np.r_[d.get(k,np.zeros(0)),np.zeros(n-len(d.get(k,())))] for k,n in w.items()}) for t,d in Q])
def soft(L,arms='RL',k=.3):
    """옷자락 뒤에서 나온 손(뒤에서 본 그림): 어깨 대신 팔꿈치로 돌려 손목이 옷 밖으로 빠지지 않게 한다"""
    import re
    def g(m):
        v=[float(x) for x in m[2].split(',')]+[0,0,0]
        return m[0] if m[1] not in arms else f'a{m[1]}={v[0]*k:.1f},{v[1]+v[0]*(1-k):.1f},{v[2]:.1f}'
    return [(t,re.sub(r'\ba([RL])=([-\d.,]+)',g,s)) for t,s in L]
def tick(t,at,w=.06,T=None):
    d=t-at
    if T:d=(d+T/2)%T-T/2
    return math.exp(-(d/w)**2)
def tab(L,t):
    """[(시각,값…)] 부드러운 표"""
    return track([(a,b) for a,b in L],t)
def make(K,H,T,segs,ex=None,loop=False,fps=30,**m):
    """segs: [(시작, 원화, [보일 묶음], [(시각,'자세 글')…] 또는 함수 t→dict)…]. ex(t,i) → 더할 값"""
    F=[q[3] if callable(q[3]) else keys(q[3]) for q in segs];U=[(q[0],q[1],q[2]) for q in segs];arts=[q[1] for q in segs]
    def fn(t,i):
        c={k:np.atleast_1d(np.asarray(v,float)) for k,v in F[i](t).items()}
        if ex:c=add(c,ex(t,i))
        return H.legs(arts[i],c) if H and ('thR' in H.K.base[arts[i]]) else c
    c,x=bake(K,T,U,fn,loop=loop,fps=fps,lag=False);x.update(m)
    if loop:x['loop']=True;x.pop('cut',None)
    return c,x
def wave(n,amp,per,T,ph=0.,lag=.9,bias=None,k=8):
    """사슬 하나를 물결로 휘게 하는 bend 표: n 마디, amp 도(마디마다 목록 가능), per 한 고리에 도는 횟수"""
    A=amp if hasattr(amp,'__len__') else [amp]*n;B=bias or [0]*n;N=max(4,int(k*per));return [[round(T*i/N,4),*[round(B[j]+A[j]*S_(PI2*per*i/N+ph-j*lag),2) for j in range(n)]] for i in range(N+1)]
