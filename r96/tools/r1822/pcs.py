"""백의 안정화 감독 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다."""
from paths22 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV0,WART,WG
JV={k:v for k,v in JV0.items() if k in SG.ALL}
import os,math
GAIN=dict(S=(1.05,1.05,1.05),SA=(1.05,1.05,1.05),H=(1.17,1.19,1.19),FA=(1.13,1.13,1.13))      # 일곱 장의 평균 밝기를 한 몸으로 맞춘다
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
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
DROP={f'wpn_{v}' for v in ('S','SA','F','B')}|{f'thigh{s}_{v}' for s in 'RL' for v in('F','B','BA')}      # 곤봉은 가장 또렷한 한 자루(H)를 돌려 쓴다. 원근으로 줄어든 FA·BA 만 제 그림. 치마에 가려 거의 안 그려진 앞·뒤 허벅지는 S 의 것을 빌린다
COVER=dict(skirt=('vial','handR','foreR','wpn','handL','foreL','tat','armR','armL'),torso=('armR','armL','foreR','foreL','tat'),hips=('armR','armL','foreR','foreL','handR','handL','tat','vial'))   # 이 조각을 가로질러 가리던 것
NECK=26
BALL=dict(FR=34,FL=34,BR=34,BL=34,SAR=46,FAR=36,BAR=34)      # 어깨: 팔 조각이 몸통 원화를 이만큼 함께 가져 팔이 크게 돌아도 어깨가 둥글게 남는다
def table(v):
    J=dict(JV[v]);names=list(SG.ALL[v]);T={}
    def put(n,L,**o):
        if all(x in names for x in L):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=28,inner=1),**o))
    ring=lambda p,q:[[(p[0]+q*math.cos(t),p[1]+q*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]]
    c=J
    put('head',['head'],R=50,D=.12)
    un=[quad(mid(J['neck'],J['top'],.18),mid(J['neck'],J['chest'],.6),24,44)]
    for s in 'RL':
        if not(s=='L' and v in ('S','H')):un.append(quad(mid(J['sh'+s],J['chest'],.0),mid(J['sh'+s],J['belly'],.62),28,38))
    un.append(quad(mid(J['belly'],J['chest'],.15),mid(J['waist'],J['hip'],.55),44,44))
    put('torso',['torso'],R=76,D=.15,under=un,dark=.55)
    put('hips',['hips'],R=36,D=.08)
    put('skirt',['skirt'],R=80,D=.07,open=0,under=[quad(mid(J['hip'],J['waist'],.55),mid(J['c1'][0],J['c2'][1],.5),42,56)],dark=.75)
    a=mid(J['c1'][1],J['c2'][1]);b=mid(J['c1'][3],J['c2'][3]);put('skT',['skT'],R=60,D=.03,open=0,under=[quad(a,mid(a,b,.86),50,74 if v in('S','F','B') else 90)],dark=.46,fade=20,q=0)
    put('vial',['vial'],R=13,D=.035,open=0,dark=.7)
    put('tat',['tat'],R=16,D=.04,open=0,dark=.6)
    for s in 'RL':
        put('arm'+s,['arm'+s],R=42,D=.09,**({'ball':(*J['sh'+s],BALL[v+s])} if v+s in BALL else {}),under=[quad(mid(J['sh'+s],J['el'+s],.6),mid(J['sh'+s],J['el'+s],1.04),18,17)],dark=.5)
        put('fore'+s,['fore'+s],R=27,D=.06,under=wrist(v,s,14) if 'fore'+s in names and 'hand'+s in names else [],dark=.6)
        put('hand'+s,['hand'+s],R=20,D=.04,dark=.6,seam=ring(J['wr'+s],22))
        put('thigh'+s,['thigh'+s],R=38,D=.08,under=[quad(mid(J['hp'+s],J['kn'+s],.10),mid(J['hp'+s],J['kn'+s],.99),34,27)],dark=.5,q=0)
        put('shin'+s,['shin'+s],R=32,D=.08,under=[quad(mid(J['kn'+s],J['an'+s],.03),mid(J['kn'+s],J['an'+s],.92),21,15)],dark=.66)
        put('foot'+s,['foot'+s],R=28,D=.06,open=5,caps=[(*mid(J['an'+s],J['to'+s],.06),21),(*mid(J['an'+s],J['kn'+s],.10),19)],dark=.6)
    if v in WART:a,b=np.array(WART[v][0],float),np.array(WART[v][1],float);d=(b-a)/np.linalg.norm(b-a);put('wpn',['wpn'],R=20,D=.03,q=0,under=[quad((590,492),(648,516),13,15)] if v=='H' else [quad(tuple(a-d*14),tuple(a+d*8),12,14)],dark=.34,fade=10)
    return T
def even(m,v,q=1.7):
    """부위 사이의 계단진 금을 고르게 편다(바깥 둘레는 원화 그대로)"""
    return np.where(edt(pic(v)[...,3]>120)>3,cv2.GaussianBlur(m.astype(np.float32),(0,0),q)>.5,m)
# 앞·뒤로 내지르는 원화의 곤봉은 짧게 눌려 그려져 무엇을 하는지 안 읽힌다. 몸통만 제 결을 따라 길게 늘이고, 끝마개는 그대로 옮긴다(원근: r0 자루 쪽 반지름, r1 끝 쪽 반지름, z 쉬는 곤봉 0.6 m 와 같은 길이로 키우는 배율 — 크고 작아 보이는 것은 동작의 grow 가 맡는다)
LONG=dict(FA=dict(a=(424,385),b=(397,446),r0=24.,r1=35.,t1=27.,E=46.,q=1.10,cap=35.5,z=1.41*1.11),BA=dict(a=(690,237.7),b=(722.5,193.2),r0=17.2,r1=17.2,t0=14.,t1=38.,E=52.,q=.86,cap=17.4,z=1.80*1.11))
def tip(v):
    """늘인 뒤의 곤봉 끝 자리(칸)"""
    k=LONG[v];a,b=np.array(k['a'],float),np.array(k['b'],float);d=(b-a)/np.linalg.norm(b-a);e=b+d*(k['E']+k['cap']*k['q']);return tuple(a+(e-a)*k['z'])
def longer(v,a,own):
    k=LONG[v];A,B=np.array(k['a'],float),np.array(k['b'],float);L=np.linalg.norm(B-A);d=(B-A)/L;n=np.array([-d[1],d[0]]);H_,W_=own.shape;yy,xx=np.mgrid[:H_,:W_].astype(np.float32);xx,yy=A[0]+(xx-A[0])/k['z'],A[1]+(yy-A[1])/k['z'];t=(xx-A[0])*d[0]+(yy-A[1])*d[1];s=(xx-A[0])*n[0]+(yy-A[1])*n[1];E,q,t0,t1=k['E'],k['q'],k.get('t0',0.),k['t1'];L2=L+E
    hw=lambda u:k['r0']+(k['r1']-k['r0'])*np.clip(u/L,0,1);hw2=lambda u:k['r0']+(k['r1']*q-k['r0'])*np.clip(u/L2,0,1)
    ts=np.where(t<=t0,t,t0+(t-t0)*(t1-t0)/(L2-t0));ss=s*hw(ts)/hw2(t);sm=lambda im,X,Y,f=cv2.INTER_LINEAR:cv2.remap(im,X.astype(np.float32),Y.astype(np.float32),f,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
    X,Y=A[0]+ts*d[0]+ss*n[0],A[1]+ts*d[1]+ss*n[1];o=sm(a.astype(np.float32),X,Y);m=(np.abs(s)<=hw2(t)+.6)&(t<=L2)&(t>=-k['r0']*.98)&(sm(a[...,3].astype(np.float32),X,Y)>100)      # 몸통
    m&=~((t<0)&(np.hypot(t,s)>k['r0']+.6))
    C=B+d*E;X2,Y2=B[0]+(xx-C[0])/q,B[1]+(yy-C[1])/q;r=np.hypot(xx-C[0],yy-C[1]);c=r<=k['cap']*q;im=sm(a.astype(np.float32),X2,Y2);w=np.clip((k['cap']*q+.7-r)/1.4,0,1)[...,None];o=o*(1-w)+im*w;m|=c;o[...,3]=np.where(m,255,0)      # 끝마개
    return o,m
def level(p,hole,own,s0=5.,s1=26.):
    """메운 자리의 밝기와 빛깔을 맞닿은 원화 쪽에 맞춘다: 이음선에서 잰 차이를 메운 속으로 넓게 번지게 더한다(결은 그대로)"""
    im=p['im'].astype(np.float32);h_,w_=im.shape[:2];Y,X=np.mgrid[:h_,:w_];Y=Y+p['y0'];X=X+p['x0'];ok=(Y>=0)&(X>=0)&(Y<own.shape[0])&(X<own.shape[1]);c=lambda m:ok&m[np.clip(Y,0,own.shape[0]-1),np.clip(X,0,own.shape[1]-1)]
    H=c(hole)&(im[...,3]>60);R=c(own)&~c(hole)&(im[...,3]>120)
    if H.sum()<60 or R.sum()<60:return
    g=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);bl=lambda m:g(im[...,:3]*m[...,None],s0)/np.maximum(g(m,s0),1e-3)[...,None];sm=(H&(edt(~R)<=4))
    if sm.sum()<20:return
    D9=np.clip(bl(R)-bl(H),-70,70);w=g(sm,s1);D9=g(D9*sm[...,None],s1)/np.maximum(w,1e-4)[...,None];im[H,:3]=np.clip(im[H,:3]+D9[H],0,255);p['im']=im.astype(p['im'].dtype)
def rim(p,v,f=.52,k=.24):
    """곤봉 둘레를 둥근 기둥처럼 어둡게 하고 끝 마개를 짙게 한다: 작게 보이는 게임 화면에서도 심만 하얗게 남아 유리관으로 읽히고, 흰 외투 앞에서도 묻히지 않는다"""
    im=p['im'];d=edt(np.pad(im[...,3]>110,1))[1:-1,1:-1];R=np.percentile(d[d>0],98);u=np.clip((d-.6)/(R*f),0,1);q=k+(1-k)*u*u*(3-2*u)
    if v in('H','BA'):
        (a,b)=WG if v=='H' else JV[v]['wpn'];a,b=np.array(a,float),np.array(b,float);yy,xx=np.mgrid[:im.shape[0],:im.shape[1]];t=((xx+p['x0']-a[0])*(b-a)[0]+(yy+p['y0']-a[1])*(b-a)[1])/((b-a)@(b-a));c=np.clip((t-(.87 if v=='H' else .90))/.05,0,1);q=q*(1-.42*c)
    im[...,:3]=np.clip(im[...,:3]*q[...,None],0,255).astype(im.dtype)
EDIT={}   # {(원화, 조각): 덧붙일 설정}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
EL_=lambda e:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1))
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    ext=k.pop('ext',18);k['under']=[*k.get('under',()),*k.pop('more',())]
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v] and ext:   # 손목: 손 그림의 앞머리를 아래팔도 함께 가져 손이 돌아도 이음선이 보이지 않게
        own|=lab(v,'hand'+n[4])&(edt(~own)<=ext+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    cv=k.pop('cover',COVER.get(n,()));e=k.pop('close',44);bd=k.pop('band',4.5);own=even(own,v)
    if cv:   # 다른 조각이 가리던 자리: 둘레의 먹선까지 걷어내고, 둘러싸인 만큼만 같은 결로 잇는다
        w=np.zeros(own.shape,bool)
        for q in cv:w|=lab(v,q)
        if w.any():w=even(w,v);w=(edt(~w)<=bd)|(edt(~lab(v,'vial'))<=7);w&=~(own&(edt(~own)>10));s=own&~w;f=cv2.morphologyEx(np.pad(s,e*2).astype(np.uint8),cv2.MORPH_CLOSE,EL_(e))[2*e:-2*e,2*e:-2*e]>0;h=f&w&(edt(~s)<=60);o9=own&w&~h;own=s;k['hole']=h&(pic(v)[...,3]>60)
    bl=k.pop('ball',None)
    if bl:yy,xx=np.mgrid[:own.shape[0],:own.shape[1]];own|=lab(v,'torso')&(np.hypot(xx-bl[0],yy-bl[1])<=bl[2]);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0
    gv=k.pop('give',None)
    if gv:own|=lab(v,gv[0])&(poly(gv[1],own.shape)>.5)
    if n=='torso' and 'head' in SG.ALL[v]:hd=lab(v,'head');own|=hd&(edt(~lab(v,'torso'))<=NECK)&(edt(pic(v)[...,3]>120)>3.5)   # 두건 밑단: 목 둘레의 두건 천을 몸통도 함께 가져 고개가 기울어도 목이 벌어지지 않게
    if (bl or gv or n=='torso') and k.get('hole') is not None:k['hole']=k['hole']&~own
    if n[:4]=='foot':own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_OPEN,EL_(3))>0   # 발 옆에 붙은 땅 그림자 선을 뗀다
    a=pic(v)
    if n=='wpn' and v in LONG:a,own=longer(v,a,own);k['under']=[]
    g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06);lk=k.pop('like',None);hl=k.pop('heal',());dm=k.pop('dim',())
    if lk:   # 빛깔을 같은 결의 다른 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    p=make(a,own,name=f'{n}_{v}',**k)
    if n=='skirt' and k.get('hole') is not None:level(p,k['hole'],own)
    if n=='wpn':rim(p,v)
    for P,f in dm:   # 메운 자리가 밝게 떠 보이는 곳을 눌러 그늘로 보낸다
        im=p['im'];q=cv2.GaussianBlur(poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2]).astype(np.float32),(0,0),2.2);im[...,:3]=np.clip(im[...,:3]*(1-(1-f)*q[...,None]),0,255).astype(im.dtype)
    for P in hl:   # 메운 자리에 따라온 부스러기를 둘레 결로 지운다
        im=p['im'];q=poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5;c=im[...,:3];im[...,:3]=np.where((q&(im[...,3]>8))[...,None],cv2.inpaint(np.clip(c,0,255).astype(np.uint8),(q&(im[...,3]>8)).astype(np.uint8),4,cv2.INPAINT_TELEA),c)
    return p
import hashlib,pickle
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()
VER='g2'
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):import inspect;src=inspect.getsource(fn)
    st=lambda f:os.stat(f).st_mtime_ns if os.path.exists(f) else 0
    h=hashlib.md5(CODE+repr((VER+(repr(LONG[v]) if n=='wpn' and v in LONG else '')+('b' if n in COVER else '')+('L' if n=='skirt' else 'R5' if n=='wpn' else '')+(repr(RELAB[v]) if v in RELAB else '')+(f'n{NECK}' if n=='torso' else ''),v,n,L,GAIN.get(v),COVER.get(n),st(OUT9+f'/{v}_lab.npz'),sorted((a,b if not callable(b) else src) for a,b in k.items()))).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def need(q):return f'{q[1]}_{q[0]}' not in DROP
def whole(n,p):
    """큰 덩어리에서 떨어져 나온 작은 조각(6% 아래)을 뗀다: 걸을 때 허공에 뜬다"""
    if n in ('skirt','skT','torso','hips'):
        a=p['im'][...,3];_,L,z,_=cv2.connectedComponentsWithStats((a>50).astype(np.uint8),connectivity=8);z=z[:,cv2.CC_STAT_AREA];m=z[1:].max();big=np.isin(L,[i for i in range(1,len(z)) if z[i]>=(.06 if n!='skT' else .22)*m]);a[~(cv2.dilate(big.astype(np.uint8),np.ones((5,5),np.uint8))>0)]=0
    return p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[q for q in ((v,n) for v in (vs or JV) for n in table(v)) if need(q)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':whole(n,D[f'{n}_{v}']) for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
