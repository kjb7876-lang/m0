"""대수문장 05 조각: 나눈 번호 그림 → 관절 조각. 아래에 깔리는 조각은 위에 덮인 이웃의 원화 결을 그대로 조금 물고 들어가(벌어져도 같은 결), 머리·손·팔 밑은 제 결로 메운다."""
from paths33 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
from joints import V as JV
import os,math,functools,hashlib,pickle
cv2.setNumThreads(1)
VS=['S','SR','SA','F','FR','FA','B','BA'];PIC={};LAB={}
# 빛깔 맞춤: 콘셉트(c0)의 또렷한 명암에 시트의 조금 따뜻한 보라를 섞은 한 기준으로 모은다. (평균, 폭)
T0=dict(S=((56.7,132.9,125.5),(39.9,3.9,3.9),0.),SR=((72.1,135.2,125.2),(40.7,3.8,3.3),.55),SA=((76.,135.4,124.7),(41.6,3.6,3.2),.55),F=((62.5,137.1,122.7),(39.,5.2,4.3),.45),FR=((66.8,138.,122.7),(43.9,6.3,4.8),.45),FA=((73.8,139.2,121.7),(45.3,6.3,5.1),.45),B=((64.3,133.8,124.9),(35.3,3.4,3.1),.45),BA=((67.,134.2,124.7),(36.2,3.5,3.1),.45))
TG=((67.,135.6,123.8),(43.,5.2,4.4))
def tone(a,v):
    m0,s0,sh=T0[v];c=np.clip(a[...,:3],0,255).astype(np.uint8);L=cv2.cvtColor(c,cv2.COLOR_RGB2LAB).astype(np.float32);k=np.clip(np.array(TG[1])/np.array(s0),.8,1.25);M=(L-np.array(m0,np.float32))*k+np.array(TG[0]);o=a.copy();q=cv2.cvtColor(np.clip(M,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB).astype(np.float32)
    if sh:q=q+(q-cv2.GaussianBlur(q,(0,0),1.2))*sh
    o[...,:3]=np.clip(q,0,255);return o
def pic(v):
    if v not in PIC:PIC[v]=tone(SG.art(v),v)
    return PIC[v]
def labs(v):
    if v not in LAB:z=np.load(OUT9+f'/{v}_lab.npz');LAB[v]=([str(x) for x in z['n']],z['l'].copy())
    return LAB[v]
def lab(v,n):a,l=labs(v);return l==(a.index(n) if n in a else 250)
# 앞뒤 차례(뒤 → 앞)
ORDER=dict(
 S=['t1','hkL','st2','st3','cr1','cr2','cr3','base','hkR','skB','st1','hdR','mG','mC','mE','mF','mB','mD','mA','hdL','torso','col','head'],
 SR=['t1','cr1','cr2','cr3','st3','hkR','base','mB','skB','st2','st1','mE','mC','hdL','mA','head'],
 SA=['t1','t3','cr1','cr2','base','skB','st2','st1','mC','mB','mD','mA','torso','head','gr'],
 F=['t1','t2','cr1','cr2','cr3','cr4','st2','st4','base','skB','st1','st3','mE','mG','hkL','hkR','mB','mF','hdL','mA','torso','col','head'],
 FR=['t1','t2','cr1','cr3','base','skB','st1','st3','mB','mF','mA','torso','hkL','hkR','head'],
 FA=['t1','t2','cr1','cr3','base','skB','hkR','st1','st3','mF','mB','mA','torso','gr','head'],
 B=['cr1','cr2','cr3','cr4','hkL','hkR','t1','t2','st2','st4','base','skB','st1','st3','mE','mG','hdL','mB','mF','torso','mA','col','head'],
 BA=['cr1','hkL','hkR','t3','t2','t1','base','gr','skB','hdL','mE','mG','st1','mB','mD','mA','torso','head'])
HARD={'head','torso','hdL','hdR','hkL','hkR','gr','cr1','cr2','cr3','cr4','st1','st2','st3','st4'}      # 이 조각들에 덮인 자리는 베끼지 않고 제 결로 메운다
BAND=dict(skB=58,base=44,t1=26,t2=26,t3=22,hkL=22,hkR=24,gr=42,st1=40,st2=36,st3=40,st4=36,hdL=10,hdR=12,torso=26,head=0,col=22)
TOP={('S','hdR'):16}
EDIT={}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
@functools.lru_cache(None)
def table(v):
    k=JV[v]['PX']/335.;T={};r=lambda x:x*k
    for n in ORDER[v]:
        if n[:2]=='cr' and v!='S':continue      # 수정은 가장 또렷한 콘셉트의 셋을 모든 보기에 빌려 쓴다
        o=dict(PX=JV[v]['PX'],open=0,q=1,dark=.66,fade=30*k,ink=.30,rimw=.5,sat0=1.,desat=.08,maxl=125.,R=r(46),D=.055,back=.012)
        if n=='head':o.update(R=r(52),D=.09,q=0,ink=.5)
        elif n[:2]=='cr':o.update(R=r(26),D=.05,q=0,ink=.5)
        elif n=='torso':o.update(R=r(44),D=.07)
        elif n[:2] in('hk','hd','gr'):o.update(R=r(26 if n!='gr' else 40),D=.05 if n!='gr' else .08,ink=.5)
        elif n[:2]=='st' or n in('t1','t2','t3'):o.update(R=r(22),D=.035,ink=.45)
        elif n=='skB':o.update(R=r(90),D=.08,dark=.55)
        elif n=='base':o.update(R=r(80),D=.09,dark=.55)
        T[n]=o
    return T
def get(v,n):
    k=dict(table(v)[n]);k.update(EDIT.get((v,n),{}));a=pic(v);A9=a[...,3]>200;own=lab(v,n);U=ORDER[v];i=U.index(n);b=k.pop('band',BAND.get(n,30))*JV[v]['PX']/335.;k9=k.pop('also',());H=np.zeros(own.shape,bool);sk=k.pop('skip',())
    for m in k9:own=own|lab(v,m)
    if b:
        near=edt(~own)<b
        for m in U[i+1:]:
            if m in sk or m in k9:continue
            q=near&lab(v,m)&A9
            if m in HARD:H|=q
            else:own=own|q
    f=k.pop('fill',None)
    if f:
        for P in f:H|=(poly(P,own.shape)>.5)&A9
    h=k.pop('mask',None)
    if h is not None:z=lab(v,n)|H;z=z&(poly(h,own.shape)>.5) if h!=1 else z;k['hard']=np.clip(gaussian_filter(z.astype(np.float32),1.2)*2-.5,0,1)
    if H.any():
        L,m=cc(H|own);t=np.bincount(L.ravel());t[0]=0;H&=L==t.argmax();H=cv2.morphologyEx(H.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))>0
        if H.any():k['hole']=H
    return make(a,own,name=f'{n}_{v}',**k)
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()+b'k5a'
def one(q):
    v,n=q;k={**table(v)[n],**EDIT.get((v,n),{})};h=hashlib.md5(CODE+repr((v,n,sorted((a,repr(b)) for a,b in k.items()),SG.ALL[v],T0[v],TG,ORDER[v],BAND.get(n,30),sorted(HARD))).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or VS) for n in table(v)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
