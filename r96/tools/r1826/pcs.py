"""첫 동료의 악마잔영 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다."""
from paths26 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV
import os,math
PIC={};LAB={}
# 머리 빛: 정수리의 흰 윤은 낮추고(작게 보면 벗어진 머리로 읽힌다) 얼굴 아래와 두 눈의 보라는 올린다. (정수리 가운데, 너비·높이, 두 눈, 턱)
TONE=dict(S=((437,60),(44,30),((440,90),(463,90)),(452,113)),SR=((371,127),(46,26),((360,163),(384,164)),(372,184)),SA=((519,148),(40,30),((509,187),(533,189)),(521,210)),P=((468,254),(46,34),((457,292),(482,292)),(470,318)),B=((381,121),(36,28),(),None))
def tone(v,a):
    c,r,ey,ch=TONE[v];a=a.copy();y,x=np.mgrid[:a.shape[0],:a.shape[1]].astype(np.float32);g=lambda q,rx,ry:np.exp(-(((x-q[0])/rx)**2+((y-q[1])/ry)**2))
    rgb=a[...,:3].astype(np.float32);lum=rgb@np.array((.299,.587,.114),np.float32);t=np.clip((lum-70)/110,0,1);rgb*=(1-(.27+.15*t)*np.minimum(1,1.25*g(c,*r)))[...,None]*np.array((1.0,.985,1.04),np.float32)**np.minimum(1,1.25*g(c,*r))[...,None]
    if ch:w=g(ch,13,16)[...,None];rgb=rgb*(1+.75*w)+np.array((13,8,21),np.float32)*w
    for e in ey:w=g(e,6.5,4.2)[...,None];rgb=rgb*(1+.45*w)+np.array((66,20,104),np.float32)*w
    a[...,:3]=np.clip(rgb,0,255);return a
def pic(v):
    if v not in PIC:PIC[v]=tone(v,SG.art(v))
    return PIC[v]
MOVE=dict(S=[('hairL','armL',[(353,97),(359,97),(367,104),(377,109),(388,118),(397,131),(392,134),(386,129),(370,120),(340,121),(334,125),(331,131),(322,137),(316,133),(318,119),(328,117),(345,115),(352,111)]),('hairL','armL',[(299,142),(320,144),(317,176),(306,175),(304,160),(299,150)]),('head','armL',[(391,123),(398,130),(405,144),(411,159),(403,162),(396,142),(390,131)])])      # 머리카락 조각에 딸려 온 어깨 갑옷 테는 어깨로
def lab(v,n):
    if v not in LAB:
        z=np.load(OUT9+f'/{v}_lab.npz');N=[str(x) for x in z['n']];l=z['l'].copy()
        for a,b,q in MOVE.get(v,()):m=np.zeros(l.shape,np.uint8);cv2.fillPoly(m,[np.round(np.array(q)*16).astype(np.int32)],1,shift=4);l[(m>0)&(l==N.index(a))]=N.index(b)
        LAB[v]=(N,l)
    a,l=LAB[v];return l==a.index(n)
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다. 손목이 꺾여도 틈으로 바닥이 비치지 않는다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
GRIP=dict(S=((516,356),(566,428)),SR=((500,24),(384,64)),SA=((502,424),(502,492)))      # 손에 가려진 칼자루
DROP={'wpn_P','wpn_B'}      # 짧게 그려진 두 자루는 S 의 또렷한 칼로 바꾼다
def table(v):
    J=dict(JV[v]);k=J['PX']/400.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    def put(n,L,**o):
        if all(x in names for x in L):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=26*k+6,inner=1),**o))
    ring=lambda p,q:[[(p[0]+r(q)*math.cos(t),p[1]+r(q)*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]]
    put('head',['head'],R=r(52),D=.12)
    h=J['h0'];put('hairL',['hairL'],R=r(40),D=.05,open=0,dark=.7,under=[quad(mid(J['neck'],J['top'],.55),h[0],r(24),r(22)),quad(h[0],h[1],r(20),r(11)),quad(h[1],h[2],r(10),r(6))])
    h=J['h1'];put('hairR',['hairR'],R=r(40),D=.05,open=0,dark=.7,under=[quad(mid(J['neck'],J['top'],.5),h[0],r(20),r(16)),quad(h[0],h[1],r(14),r(8)),quad(h[1],h[2],r(8),r(5))])
    un=[quad(mid(J['neck'],J['top'],.24),mid(J['neck'],J['chest'],.7),r(26),r(46)),quad(mid(J['belly'],J['chest'],.35),mid(J['waist'],J['hip'],.6),r(44),r(48))]      # 머리 밑 목, 허리띠 밑 배
    if v in ('S','SR','SA'):un.append(quad(mid(J['shL'],J['chest'],.05),mid(J['shL'],J['belly'],.6),r(30),r(38)))
    if v=='B':un.append(quad(mid(J['neck'],J['top'],.2),J['belly'],r(36),r(40)))
    put('torso',['torso'],R=r(80),D=.13,under=un,dark=.55)
    put('hips',['hips'],R=r(46),D=.08,dark=.7)
    # 앞자락(허벅지를 덮은 밝은 천)과 양옆·뒤 자락
    if v in ('S','SR','SA'):put('skF',['skF'],R=r(60),D=.06,open=0,under=[quad(mid(J['hpL'],J['waist'],.32),mid(J['hpL'],J['knL'],.4),r(30),r(44)),quad(mid(J['hpL'],J['knL'],.6),mid(J['knL'],J['anL'],.30),r(46),r(34))],dark=.40)
    elif v=='P':put('skF',['skF'],R=r(50),D=.05,open=0,under=[quad(mid(J['hip'],J['waist'],.3),J['c4'][1],r(40),r(40))],dark=.6)
    put('skB',['skB'],R=r(60),D=.05,open=0,under=[quad(mid(J['hip'],J['waist'],.1),J['c2'][0],r(30),r(46)),quad(mid(J['hip'],J['hpL'],.6),J['c3'][0],r(44),r(50)),quad(J['c3'][0],J['c3'][1],r(44),r(34))] if v!='B' else [quad(mid(J['hip'],J['waist'],.3),J['cb'][0],r(56),r(70))],dark=.62)
    put('skL',['skL'],R=r(50),D=.05,open=0,under=[quad(mid(J['c2'][0],J['hip'],.5),J['c2'][1],r(36),r(34)),quad(mid(J['c3'][0],J['hip'],.4),J['c3'][1],r(36),r(28))],dark=.62)
    put('skR',['skR'],R=r(50),D=.06,open=0,under=[quad(mid(J['c0'][0],J['hip'],.55),J['c0'][1],r(34),r(38)),quad(mid(J['c0'][1],J['hpR'],.45),mid(J['c0'][2],J['knR'],.45),r(40),r(26))] if v!='P' else [quad((640,430),J['c0'][1],r(12),r(10))],dark=.62)
    if 'cp' in J:put('capL',['capL'],R=r(40),D=.04,open=0,under=[quad(mid(J['shL'],J['elL'],.35 if v!='P' else .1),J['cp'][0],r(16),r(13)),quad(mid(J['shL'],J['elL'],.8 if v!='P' else .3),J['cq'][0],r(16),r(12)),quad(J['cp'][0],J['cp'][1],r(10),r(6))],dark=.62)
    if 'cr' in J:put('capR',['capR'],R=r(40),D=.04,open=0,under=[quad(mid(J['shR'],J['elR'],.1),J['cr'][0],r(16),r(12))],dark=.62)
    for s in 'RL':
        put('arm'+s,['arm'+s],R=r(44),D=.09,under=[quad(mid(J['sh'+s],J['el'+s],.55),mid(J['sh'+s],J['el'+s],1.05 if v!='B' else 1.12),r(19),r(17))]+([quad(mid(J['shR'],J['chest'],.45),mid(J['shR'],J['elR'],.55),r(24),r(20))] if s=='R' and v in ('S','SR') else []),dark=.5)
        un=[]
        if 'fore'+s in names:un=wrist(v,s,14) if 'hand'+s in names else [quad(mid(J['el'+s],J['wr'+s],.7),mid(J['wr'+s],J['tp'+s],.4),r(13),r(10))];un=un+([quad(mid(J['el'+s],J['wr'+s],-.16),mid(J['el'+s],J['wr'+s],.3),r(12),r(14))] if (s=='R' and v=='S') or v=='B' else [])
        put('fore'+s,['fore'+s],R=r(28),D=.06,under=un,dark=.6)
        put('hand'+s,['hand'+s],R=r(20),D=.04,dark=.6,seam=ring(J['wr'+s],20))
        put('thigh'+s,['thigh'+s],R=r(44),D=.08,under=[quad(mid(J['hp'+s],J['kn'+s],-.15),mid(J['hp'+s],J['kn'+s],.96),r(28),r(26))],dark=.6)
        put('shin'+s,['shin'+s],R=r(32),D=.08,under=[quad(mid(J['kn'+s],J['an'+s],-.1 if s=='R' and v in ('S','SR') else .05),mid(J['kn'+s],J['an'+s],1.02),r(19),r(15))],dark=.7)
        put('foot'+s,['foot'+s],R=r(26),D=.06,open=3,caps=[(*mid(J['an'+s],J['kn'+s],.04),r(16))],dark=.6)
    a,b=np.array(J['wpn'][0],float),np.array(J['wpn'][1],float);d=(b-a)/np.linalg.norm(b-a);put('wpn',['wpn'],R=r(20),D=.026,open=0,q=0,under=[quad(*GRIP.get(v,(tuple(a-d*r(26)),tuple(a+d*r(44)))),r(6),r(6))],dark=.5)
    return T
EDIT={}   # {(원화, 조각): 덧붙일 설정}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    ext=k.pop('ext',16)
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v] and ext:   # 손목: 손 그림의 앞머리를 아래팔도 함께 가져 손이 돌아도 이음선이 보이지 않게
        own|=lab(v,'hand'+n[4])&(edt(~own)<=ext*JV[v]['PX']/400+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    a=pic(v);g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06);lk=k.pop('like',None)
    if lk:   # 빛깔을 같은 결의 또렷한 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    return make(a,own,name=f'{n}_{v}',**k)
import hashlib,pickle
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):import inspect;src=inspect.getsource(fn)
    mv=[m for m in MOVE.get(v,()) if m[0] in L or m[1] in L];h=hashlib.md5(CODE+repr(('fc2',v,n,L,sorted((a,b if not callable(b) else src) for a,b in k.items()),SG.ALL[v],os.path.getmtime(ART9+f'/{v}.png'))+((mv,) if mv else ())).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def need(q):return f'{q[1]}_{q[0]}' not in DROP
def whole(n,p):
    """자락·머리카락에서 떨어져 나온 작은 천 조각(큰 덩어리의 12% 아래)을 뗀다. 서 있을 때는 다른 조각에 가려 있다가 움직일 때 허공에 뜬다"""
    if n in ('capL','capR','skB','skL','skR','skF','hairL','hairR'):
        a=p['im'][...,3];_,L,z,_=cv2.connectedComponentsWithStats((a>.02).astype(np.uint8),connectivity=8);z=z[:,cv2.CC_STAT_AREA];m=z[1:].max()
        for i in range(1,len(z)):
            if z[i]<.12*m:a[L==i]=0
        for th in (110,130,150,170):      # 흐린 실로만 이어진 끝도 뗀다
            _,L,z,_=cv2.connectedComponentsWithStats((a>th).astype(np.uint8),connectivity=4);z=z[:,cv2.CC_STAT_AREA];b=1+z[1:].argmax();near=cv2.dilate((L==b).astype(np.uint8),np.ones((5,5),np.uint8))>0
            for i in range(1,len(z)):
                if i!=b and z[i]<.12*m:a[(cv2.dilate((L==i).astype(np.uint8),np.ones((7,7),np.uint8))>0)&~near]=0
    return p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[q for q in ((v,n) for v in (vs or JV) for n in table(v)) if need(q)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':whole(n,D[f'{n}_{v}']) for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
