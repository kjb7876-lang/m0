"""보라검천사 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import seg as SG
from piece import *
from paths96 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
cv2.setNumThreads(1)
from joints import V as JV
import os,math
PIC={};LAB={}
def pic(v):
    if v not in PIC:PIC[v]=SG.art(v)
    return PIC[v]
def lab(v,n):
    if v not in LAB:z=np.load(OUT+f'/{v}_lab.npz');LAB[v]=([str(x) for x in z['n']],z['l'])
    a,l=LAB[v];return l==a.index(n)
def labc(a):q=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);return q[...,0],q[...,1]-128,q[...,2]-128
def spot(w,g=2,o=3):w=cv2.morphologyEx(w.astype(np.uint8),cv2.MORPH_OPEN,np.ones((o,o),np.uint8));return cv2.dilate(w,np.ones((3,3),np.uint8),iterations=g)>0
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다. 손목이 꺾여도 틈으로 바닥이 비치지 않는다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
from joints import WING,LEGS
def horn(L,w):
    """마디를 따라 가늘어지는 띠(거미 다리의 가려진 뿌리와 발톱)"""
    from piece import curve
    P=np.array(curve(L,4.),float);d=np.gradient(P,axis=0);d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6);n=np.c_[-d[:,1],d[:,0]];r=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(w)),w)[:,None];return [tuple(q) for q in np.vstack([P+n*r,(P-n*r)[::-1]])[::3]]
def purple(a):
    """천과 살 조각에 묻은 보라 칼날"""
    L,A,B=labc(a);return spot((A>7)&(B<1)&(L>14),2)
def pale(a):
    """거미 다리에 걸친 흰 깃·살빛 조각"""
    L,A,B=labc(a);return spot((L>118)&(B>1)&(A<22),1)
import functools
@functools.lru_cache(None)
def table(v):
    J=dict(JV[v]);k=J['PX']/400.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    def put(n,L,**o):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=26*k+6,inner=1),**o))
    put('head',['head'],R=r(52),D=.11,under=[quad(mid(J['neck'],J['top'],.30),mid(J['neck'],J['chest'],.35),r(19),r(23))],dark=.4)
    un=[quad(J['neck'],mid(J['neck'],J['chest'],1.2),r(30),r(52)),quad(mid(J['chest'],J['belly'],.8),mid(J['belly'],J['hip'],.7),r(44),r(44))]
    for s in 'RL':
        if 'arm'+s in names:un.append(quad(mid(J['sh'+s],J['chest'],.10),mid(J['sh'+s],J['belly'],.6),r(30),r(34)))
    put('torso',['torso'],R=r(70),D=.13,under=un,dark=.6)
    put('hips',['hips'],R=r(60),D=.11,under=[quad(mid(J['waist'],J['belly'],.4),mid(J['hip'],J['waist'],.1),r(44),r(52))])
    if 'hair' in names:put('hair',['hair'],R=r(30),D=.05,dark=.7)
    if 'skF' in names:put('skF',['skF'],R=r(60),D=.05,open=0,clean=purple,under=[quad(mid(J['hip'],J['waist'],.7),J['c2'][1],r(48),r(50))],dark=.7)
    if 'skB' in names:put('skB',['skB'],R=r(60),D=.05,open=0,q=0,clean=purple,under=[quad(mid(J['hip'],J['waist'],.5),J['c2'][1],r(56),r(74)),quad(J['c2'][0],mid(J['c2'][1],J['c2'][2],.6),r(56),r(60))],dark=.62)
    for s,c in (('skR','c3' if v=='S' or v[0]=='B' else 'c1'),('skL','c1' if v[0]=='B' else 'c3')):
        if s in names:put(s,[s],R=r(50),D=.05,open=0,clean=purple,under=[quad(mid(J[c][0],J['waist'],.45),mid(J[c][0],J[c][1],.6),r(34),r(40))],dark=.7)
    for n,c in dict(ta='c3' if v=='F' else 'c0',tb='c0',tc='c1',td='c3' if v=='FA' else 'c1').items():
        if n in names:put(n,[n],R=r(24),D=.035,open=0,dark=.7,clean=purple)
    for s in 'RL':
        ring=lambda p,q:[[(p[0]+r(q)*math.cos(t),p[1]+r(q)*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]];af=not(v[0]=='S' and s=='L')   # af: 위팔이 아래팔 앞. 관절 덮개는 뒤에 깔린 쪽에만 둔다(앞쪽에 두면 공 관절처럼 보인다)
        if 'arm'+s in names:put('arm'+s,['arm'+s],R=r(32),D=.07,caps=[] if af else [(*J['el'+s],r(14))],dark=.5,seam=ring(J['el'+s],26))
        if 'fore'+s in names:put('fore'+s,['fore'+s],R=r(24),D=.05,under=wrist(v,s,14),caps=[(*J['el'+s],r(15))] if af else [],dark=.6,seam=ring(J['el'+s],26))
        if 'hand'+s in names:put('hand'+s,['hand'+s],R=r(18),D=.035,dark=.6,seam=[[(J['wr'+s][0]+r(22)*math.cos(t),J['wr'+s][1]+r(22)*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]])
        if 'thigh'+s in names:put('thigh'+s,['thigh'+s],R=r(36),D=.07,q=0,clean=purple,under=[quad(mid(J['hp'+s],J['kn'+s],.05),mid(J['hp'+s],J['kn'+s],.98),r(40),r(28))],dark=.40,soft=9.5)
        if 'shin'+s in names:put('shin'+s,['shin'+s],R=r(30),D=.065,under=[quad(mid(J['kn'+s],J['an'+s],.92),mid(J['kn'+s],J['an'+s],1.10),r(20),r(19)),*([] if v[0] in 'FB' or (v,s)==('SA','R') else [quad(mid(J['kn'+s],J['an'+s],-.10),mid(J['kn'+s],J['an'+s],.42),r(24),r(22))])],dark=.7,seam=ring(mid(J['kn'+s],J['an'+s],.2),52) if v[0] in 'FB' or (v,s)==('SA','R') else ())
        if 'foot'+s in names:put('foot'+s,['foot'+s],R=r(24),D=.05,dark=.7,seam=ring(J['an'+s],24))
    a,b=np.array(J['wpn'][0],float),np.array(J['wpn'][1],float);d=(b-a)/np.linalg.norm(b-a);put('wpn',['wpn'],R=r(26),D=.03,q=0,under=[quad(tuple(a-d*r(26)),tuple(a+d*r(40)),r(8),r(9))],dark=1.)
    if v=='S':
        put('wing',['wing'],R=60,D=.035,dark=.5,maxl=235.,rimw=.4);put('wing2',['wing2'],R=30,D=.04,dark=.7,drop=[[(340,485),(440,485),(440,560),(340,560)]],under=[quad((500,372),(575,372),22,20)])
        put('halo',['halo'],R=14,D=.03,open=0,q=0)
        K=dict(k1R=('la',14,[(500,402),(440,392),(405,372),(385,335),(350,318),(325,328),(300,352),(262,372),(222,420),(196,486)],[18,18,13,12,10,11,11,10,6,1]),
               k2R=('lb',18,[(650,412),(600,424),(555,430),(500,440),(432,447),(384,438),(335,415),(292,432),(262,482),(226,505),(212,560),(187,615),(177,660),(185,712)],[22,20,18,15,12,11,10,11,11,10,9,9,6,1]),
               k3R=('lc',12,[(520,446),(470,456),(425,474),(390,492),(350,522),(326,548),(320,592),(312,634),(317,682)],[13,12,11,9,9,9,9,8,1]),
               k4L=('ld',16,[(640,420),(690,412),(716,385),(742,330),(775,330),(800,362),(850,392),(880,420),(902,462),(920,500),(922,585)],[18,18,14,12,10,11,11,11,10,8,1]),
               k5L=('le',12,[(640,450),(690,446),(722,434),(762,422),(800,440),(834,480),(848,512),(856,570),(856,636)],[14,14,9,9,9,9,8,7,1]))
        for n,(q,w,L,W) in K.items():put(n,[q],R=w,D=.04,open=0,dark=.6,under=[horn(L,W)],clean=pale)
        T['wing'][1]['under']=[[(440,300),(490,284),(530,296),(574,316),(574,338),(530,336),(500,350),(470,364),(440,362)],[(451,263),(488,268),(488,302),(451,302)]]
    return T
EDIT={}   # {(원화, 조각): 덧붙일 설정}
exec(open(os.path.join(HERE,'edit.py')).read())
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    ext=k.pop('ext',20)
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v]:   # 손목: 손 그림의 앞머리를 아래팔도 함께 가져 손이 돌아도 이음선이 보이지 않게
        own|=lab(v,'hand'+n[4])&(edt(~own)<=ext*JV[v]['PX']/400+2)
        own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    if n=='hair':   # 머리와 맞닿은 앞머리를 머리카락도 함께 가져, 고개가 돌아도 그 사이로 바닥이 비치지 않게
        own|=lab(v,'head')&(edt(~own)<=18*JV[v]['PX']/400+2)
    if n[:4]=='shin' and (v[0] in 'FB' or (v,n)==('SA','shinR')) and 'thigh'+n[4] in SG.ALL[v]:   # 무릎: 허벅지 그림의 아랫머리를 정강이도 함께 가져 무릎이 굽어도 이음선이 보이지 않게
        own|=lab(v,'thigh'+n[4])&(edt(~own)<=(74 if v=='SA' else 24)*JV[v]['PX']/400+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    a=pic(v);g=k.pop('gain',None);sf=k.pop('soft',0);sw=k.pop('swhole',0);k.setdefault('sat0',1.);k.setdefault('desat',.06);lk=k.pop('like',None);hl=k.pop('heal',())
    if lk:   # 그늘에 든 조각의 빛깔을 같은 원화의 또렷한 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    p=make(a,own,name=f'{n}_{v}',**k)
    if sf:   # 치마 밑 그늘에 드는 허벅지: 메운 자리는 잔무늬 없이 부드러운 살결 그늘로
        m=(p['u']>.5) if not sw else p['im'][...,3]>128;im=p['im'];A_=(im[...,3:]>128).astype(np.float32);b=cv2.GaussianBlur(im[...,:3]*A_,(0,0),sf)/np.maximum(cv2.GaussianBlur(A_[...,0],(0,0),sf)[...,None],.02);w=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.)[...,None]*m[...,None];g=im[...,:3].mean(-1,keepdims=True);r=np.clip((g/np.maximum(b.mean(-1,keepdims=True),1)-.35)/.45,0,1);b=b*np.where(r<1,.85+.15*r,1.);f9=sw or .55;b=b*f9+im[...,:3]*(1-f9);im[...,:3]=im[...,:3]*(1-w)+b*w
    for P in hl:   # 메운 자리에 따라온 흰 손가락 조각을 둘레 살결로 지운다
        im=p['im'];q=poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5;c=im[...,:3];w=q&(((c.max(-1)-c.min(-1)<30)&(c.mean(-1)>58))|((c[...,0]>c[...,1]+4)&(c.max(-1)>70)));w=cv2.dilate(w.astype(np.uint8),np.ones((3,3),np.uint8),iterations=1)*q.astype(np.uint8);im[...,:3]=np.where(w[...,None]>0,cv2.inpaint(np.clip(c,0,255).astype(np.uint8),w,4,cv2.INPAINT_TELEA),c)
    return p
import hashlib,pickle
os.makedirs(OUT+'/cache',exist_ok=True);CODE=open(os.path.join(HERE,'../r1592/piece.py'),'rb').read()
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):import inspect;src=inspect.getsource(fn)
    h=hashlib.md5(CODE+repr(('mud3' if n[:4] in('fore','hand') else 'kn2' if n[:4]=='shin' else 'hr1' if n=='hair' else 'mud',v,n,L,sorted((a,b if not callable(b) else src) for a,b in k.items()),SG.ALL[v])).encode()).hexdigest();f=OUT+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or JV) for n in table(v)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
