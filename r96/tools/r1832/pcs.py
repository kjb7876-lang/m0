"""대수문장 04 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 메운다."""
from paths32 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV,WG
import os,math
GAIN=dict(S=(1.10,1.09,1.08),SR=(1.14,1.13,1.12),SA=(1.11,1.10,1.09),F=(1.0,1.0,1.0),FR=(1.05,1.05,1.05),FA=(.93,.93,.93),B=(1.0,1.0,1.0),BR=(1.02,1.02,1.02),BA=(1.02,1.02,1.02))      # 아홉 장의 평균 밝기를 한 몸으로 맞춘다
PIC={};LAB={};RELAB={}      # RELAB: {원화:[(옛 부위, 새 부위, 다각형)]} 잘못 나뉜 자리를 옮긴다
def pic(v):
    if v not in PIC:a=SG.sharp(SG.art(v),.55,1.3);a[...,:3]=np.clip(a[...,:3]*np.array(GAIN.get(v,(1,1,1)),np.float32),0,255);PIC[v]=a
    return PIC[v]
def lab(v,n):
    if v not in LAB:
        z=np.load(OUT9+f'/{v}_lab.npz');A,L=[str(x) for x in z['n']],z['l'].copy()
        for a,b,P in RELAB.get(v,()):L[(L==A.index(a))&(poly(P,L.shape)>.5)]=A.index(b)
        LAB[v]=(A,L)
    a,l=LAB[v];return l==a.index(n) if n in a else np.zeros(l.shape,bool)
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def ring(p,q):return [(p[0]+q*math.cos(t),p[1]+q*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
DROP={f'{p}_{v}' for v in ('S','SA','F','FR','B','BR','BA','SR') for p in('wpn',)}|{f'{p}L_FA' for p in('thigh','shin','foot')}      # 철퇴는 가장 온전한 한 자루(W)를 돌려 쓰고, 다가오며 커 보이는 FA 만 제 그림
COVER=dict(skirt=('handR','foreR','wpn','armR','handL','foreL','penR','penL','padR'),pan=('handR',),torso=('armR','armL','foreR','foreL','handR','handL','wpn'))   # 이 조각을 가로질러 가리던 것
NECK=22
def table(v):
    J=JV[v];names=list(SG.ALL[v]);T={};k9=J['PX']/350.
    def put(n,L,**o):
        if all(x in names for x in L):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.60,fade=26,inner=1),**o))
    put('head',['head'],R=44,D=.09)
    un=[quad(mid(J['neck'],J['top'],.10),mid(J['neck'],J['chest'],.8),26*k9,46*k9)]
    for s in 'RL':
        if v in('F','FR','B','FA','BA','BR') or (s=='R' and v!='SA'):un.append(quad(mid(J['sh'+s],J['chest'],-.02),mid(J['sh'+s],J['belly'],.72),30*k9,40*k9))
    if v=='FR':un.append(quad(mid(J['chest'],J['belly'],.4),mid(J['belly'],J['hip'],.95),62*k9,56*k9))
    put('torso',['torso'],R=70,D=.12,under=un,dark=.50)
    put('skirt',['skirt'],R=70,D=.06,open=0,under=[quad(mid(J['hip'],J['waist'],.8),mid(J['c1'][0],J['c2'][1],.6),46*k9,58*k9)] if v[0]!='F' else [],dark=.72)
    put('pan',['pan'],R=60,D=.05,open=0,dark=.72,under=[quad((J['waist'][0],J['waist'][1]-6),mid(J['hip'],J['c1'][1],.4),60*k9,54*k9)])
    for s in 'RL':
        put('pad'+s,['pad'+s],R=36,D=.08,dark=.6);put('pen'+s,['pen'+s],R=8,D=.02,open=0,q=0)
        put('arm'+s,['arm'+s],R=34,D=.07,under=[quad(mid(J['sh'+s],J['el'+s],-.22),mid(J['sh'+s],J['el'+s],.55),27*k9,28*k9),quad(mid(J['sh'+s],J['el'+s],.55),mid(J['sh'+s],J['el'+s],1.08),24*k9,19*k9)],dark=.52)
        put('fore'+s,['fore'+s],R=28,D=.06,under=(wrist(v,s,14) if 'fore'+s in names and 'hand'+s in names else [])+[ring(J['el'+s],21*k9)],dark=.60)
        put('hand'+s,['hand'+s],R=20,D=.04,dark=.6)
        a,b,c=J['hp'+s],J['kn'+s],J['an'+s]
        put('thigh'+s,['thigh'+s],R=46,D=.09,under=[quad(mid(a,b,-.05),mid(a,b,.75),44*k9,46*k9),quad(mid(a,b,.75),mid(a,b,1.10),44*k9,34*k9)],dark=.52)
        put('shin'+s,['shin'+s],R=40,D=.08,under=[quad(mid(b,c,-.10 if v!='B' else -.55),mid(b,c,1.02),34*k9 if v!='B' else 26,30*k9)],dark=.56)
        put('foot'+s,['foot'+s],R=32,D=.07,open=5,under=[ring(mid(c,b,.06),30*k9)],dark=.56)
    if v=='FA':a,b=np.array((573,497),float),np.array((505,728),float);d=(b-a)/np.linalg.norm(b-a);put('wpn',['wpn'],R=60,D=.10,under=[quad(tuple(a-d*26),tuple(a+d*30),13,17)],dark=.5,fade=16)
    return T
def even(m,v,q=1.7):
    """부위 사이의 계단진 금을 고르게 편다(바깥 둘레는 원화 그대로)"""
    return np.where(edt(pic(v)[...,3]>120)>3,cv2.GaussianBlur(m.astype(np.float32),(0,0),q)>.5,m)
def level(p,hole,own,s0=5.,s1=26.):
    """메운 자리의 밝기와 빛깔을 맞닿은 원화 쪽에 맞춘다: 이음선에서 잰 차이를 메운 속으로 넓게 번지게 더한다(결은 그대로)"""
    im=p['im'].astype(np.float32);h_,w_=im.shape[:2];Y,X=np.mgrid[:h_,:w_];Y=Y+p['y0'];X=X+p['x0'];ok=(Y>=0)&(X>=0)&(Y<own.shape[0])&(X<own.shape[1]);c=lambda m:ok&m[np.clip(Y,0,own.shape[0]-1),np.clip(X,0,own.shape[1]-1)]
    H=c(hole)&(im[...,3]>60);R=c(own)&~c(hole)&(im[...,3]>120)
    if H.sum()<60 or R.sum()<60:return
    g=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);bl=lambda m:g(im[...,:3]*m[...,None],s0)/np.maximum(g(m,s0),1e-3)[...,None];sm=(H&(edt(~R)<=4))
    if sm.sum()<20:return
    D9=np.clip(bl(R)-bl(H),-70,70);w=g(sm,s1);D9=g(D9*sm[...,None],s1)/np.maximum(w,1e-4)[...,None];im[H,:3]=np.clip(im[H,:3]+D9[H],0,255);p['im']=im.astype(p['im'].dtype)
EDIT={}   # {(원화, 조각): 덧붙일 설정}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
EL_=lambda e:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1))
def get(v,n):
    if v=='W':
        import wpiece as WP
        o,m=WP.build();o=WP.hands(o);o[...,:3]=np.clip(o[...,:3]*np.array(GAIN['SR'],np.float32),0,255);return make(o,m,name='wpn_W',PX=352.,R=46,D=.08,open=0,sat0=1.,desat=.06)
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    ext=k.pop('ext',14);k['under']=[*k.get('under',()),*k.pop('more',())]
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v] and ext:   # 손목: 손 그림의 앞머리를 아래팔도 함께 가져 손이 돌아도 이음선이 보이지 않게
        own|=lab(v,'hand'+n[4])&(edt(~own)<=ext+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    cv=k.pop('cover',COVER.get(n,()));e=k.pop('close',44);bd=k.pop('band',4.5);own=even(own,v)
    if cv:   # 다른 조각이 가리던 자리: 둘레의 먹선까지 걷어내고, 둘러싸인 만큼만 같은 결로 잇는다
        w=np.zeros(own.shape,bool)
        for q in cv:w|=lab(v,q)
        if w.any():w=even(w,v);w=(edt(~w)<=bd);w&=~(own&(edt(~own)>10));s=own&~w;f=cv2.morphologyEx(np.pad(s,e*2).astype(np.uint8),cv2.MORPH_CLOSE,EL_(e))[2*e:-2*e,2*e:-2*e]>0;h=f&w&(edt(~s)<=60);own=s;k['hole']=h&(pic(v)[...,3]>60)
    gv=k.pop('give',None)
    if gv:own|=lab(v,gv[0])&(poly(gv[1],own.shape)>.5)
    if n=='torso':hd=lab(v,'head');own|=hd&(edt(~lab(v,'torso'))<=NECK)&(edt(pic(v)[...,3]>120)>3.5)   # 투구 밑단을 몸통도 함께 가져 고개가 기울어도 목이 벌어지지 않게
    if (gv or n=='torso') and k.get('hole') is not None:k['hole']=k['hole']&~own
    if n[:4]=='foot':own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_OPEN,EL_(3))>0   # 발 옆에 붙은 땅 그림자 선을 뗀다
    a=pic(v);g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06);hl=k.pop('heal',());dm=k.pop('dim',())
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    p=make(a,own,name=f'{n}_{v}',**k)
    if n in('skirt','torso','pan') and k.get('hole') is not None:level(p,k['hole'],own)
    for P,f in dm:   # 메운 자리가 밝게 떠 보이는 곳을 눌러 그늘로 보낸다
        im=p['im'];q=cv2.GaussianBlur(poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2]).astype(np.float32),(0,0),2.2);im[...,:3]=np.clip(im[...,:3]*(1-(1-f)*q[...,None]),0,255).astype(im.dtype)
    for P in hl:   # 메운 자리에 따라온 부스러기를 둘레 결로 지운다
        im=p['im'];q=poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5;c=im[...,:3];im[...,:3]=np.where((q&(im[...,3]>8))[...,None],cv2.inpaint(np.clip(c,0,255).astype(np.uint8),(q&(im[...,3]>8)).astype(np.uint8),4,cv2.INPAINT_TELEA),c)
    return p
import hashlib,pickle
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()
VER='k1'
def one(q):
    v,n=q;st=lambda f:os.stat(f).st_mtime_ns if os.path.exists(f) else 0
    if v=='W':h=hashlib.md5(CODE+repr((VER,st(HERE9+'/wpiece.py'),GAIN['SR'])).encode()).hexdigest()
    else:
        L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};h=hashlib.md5(CODE+repr((VER,repr(RELAB.get(v)),NECK if n=='torso' else 0,v,n,L,GAIN.get(v),COVER.get(n),st(OUT9+f'/{v}_lab.npz'),sorted((a,b) for a,b in k.items()))).encode()).hexdigest()
    f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def calm(n,p):
    """메운 속(가려져 있던 자리)에 가슴 빛이나 밝은 테가 되풀이되면 무늬처럼 읽힌다: 어두운 쇠빛으로 눌러 둔다"""
    if n not in('torso','armR','armL','foreR','foreL','thighL','thighR','shinL','shinR'):return p
    im=p['im'].astype(np.float32);u=cv2.GaussianBlur(p['u'].astype(np.float32),(0,0),1.6)[...,None];c=im[...,:3];L=c@np.array([.30,.59,.11],np.float32);b=np.clip((c[...,2]-L-14)/26,0,1)[...,None];d=np.minimum(L,74)[...,None]*np.array([.90,.86,1.0],np.float32)*(.72 if n=='torso' else .92);k=u*(np.maximum(b,.55 if n=='torso' else .25));im[...,:3]=c*(1-k)+d*k;p['im']=im;return p
def need(q):return f'{q[1]}_{q[0]}' not in DROP
def whole(n,p):
    """큰 덩어리에서 떨어져 나온 작은 조각(6% 아래)을 뗀다: 걸을 때 허공에 뜬다"""
    if n in ('skirt','torso','pan','head','padR','padL','armR','armL','foreR','foreL','handR','handL'):
        a=p['im'][...,3];_,L,z,_=cv2.connectedComponentsWithStats((a>50).astype(np.uint8),connectivity=8);z=z[:,cv2.CC_STAT_AREA];m=z[1:].max();big=np.isin(L,[i for i in range(1,len(z)) if z[i]>=.06*m]);a[~(cv2.dilate(big.astype(np.uint8),np.ones((5,5),np.uint8))>0)]=0
    if n[:3]=='pen':      # 시계추 곁에 그려진 가는 끈은 고리가 덮개에 가려져 있어, 추가 흔들리면 허공에 뜬 막대가 된다: 추 한 덩어리만 남긴다
        a=p['im'][...,3]
        if p.get('n','')=='penL_S' or (n=='penL' and p['x0']==716 and p['im'].shape[1]==50):a[:,:22]=0
        _,L,z,_=cv2.connectedComponentsWithStats((a>50).astype(np.uint8),connectivity=8);z=z[:,cv2.CC_STAT_AREA];a[~(cv2.dilate((L==1+z[1:].argmax()).astype(np.uint8),np.ones((5,5),np.uint8))>0)]=0
    return p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[q for q in ((v,n) for v in (vs or JV) for n in table(v)) if need(q)]+[('W','wpn')]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':calm(n,whole(n,D[f'{n}_{v}'])) for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7,W=int(sys.argv[4]) if len(sys.argv)>4 else 2000);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
