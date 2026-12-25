"""망각 묘지기 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다."""
from paths34 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV0,BASE
import os,math
PROPS=dict(CW=('wpn',441.),CM=('wpn',441.),CG=('glo',441.),CN=('glo',441.),D=('shd',473.),FD=('shd',353.),BD=('shd',330.))      # 소품: 조각 이름, 1m 의 칸 수
JV={k:v for k,v in JV0.items() if k not in BASE};JV['SAm']={k:tuple((1023-q[0],q[1]) for q in v) if isinstance(v[0],tuple) else (1023-v[0],v[1]) for k,v in JV['SA'].items() if isinstance(v,(tuple,list))}|dict(PX=372.,cx=1023-510,gy=970)
JV['Fm']={k:(1023-JV['F'][k][0],JV['F'][k][1]) for k in('hpL','knL','anL','toL')}|dict(PX=372.,cx=1023-505,gy=970)
JV['W2']=dict(PX=372.,cx=530,gy=970,hpL=(612,560),knL=(650,662),anL=(608,775),toL=(655,825))
GAIN={}
PIC={};LAB={};RELAB={}
def pic(v):
    if v not in PIC:a=SG.art(v);a[...,:3]=np.clip(a[...,:3]*np.array(GAIN.get(v,(1,1,1)),np.float32),0,255);PIC[v]=a
    return PIC[v]
def lab(v,n):
    if v not in LAB:
        z=np.load(OUT9+f'/{v}_lab.npz');A,L=[str(x) for x in z['n']],z['l'].copy()
        for a,b,P in RELAB.get(v,()):L[(L==A.index(a))&(poly(P,L.shape)>.5)]=A.index(b)
        LAB[v]=(A,L)
    a,l=LAB[v];return l==a.index(n) if n in a else np.zeros(l.shape,bool)
def names(v):lab(v,'head');return LAB[v][0]
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
DROP={'shinL_SAm','footL_SAm','footR_F','shinR_F'}      # 지팡이에 가린 앞모습 오른다리는 왼다리를 뒤집어 쓴다
COVER=dict(skirt=('wpn','handR','foreR','armR','shd','handL','armL','cape'),torso=('armR','foreR','handR','shd','wpn'),armR=('wpn','handR'))      # 이 조각을 가로질러 가리던 것
def cov(v,n):return ('wpn',) if n=='cape' and v in('S','SR') else COVER.get(n)      # 옆모습만: 창대가 지나던 망토 자리도 이어 칠한다
NECK=24
ALL9=[[(2,2),(1021,2),(1021,1021),(2,1021)]]
def table(v):
    J=dict(JV[v]) if v in JV else {};nm=names(v);T={}
    def put(n,L,**o):
        if all(x in nm for x in L):T[n]=(L,dict(dict(PX=J.get('PX',372.),open=1,q=1,dark=.62,fade=28,inner=1),**o))
    if v in PROPS:n,p=PROPS[v];put(n,[n],PX=p,R=16 if n!='shd' else 60,D=.03 if n!='shd' else .06,open=0,q=0,inner=0,sat0=1.);return T
    if v=='W2':
        put('thighL',['thighL'],R=38,D=.08,under=[quad(mid(J['hpL'],J['knL'],.0),mid(J['hpL'],J['knL'],1.02),36,31)],dark=.6,q=0);return T
    if v=='FA':put('wpn',['wpn'],R=16,D=.03,open=0,q=0,inner=0,sat0=1.)      # 앞으로 내려찍는 원화의 큰 초승달은 그대로 쓴다
    ring=lambda p,q:[[(p[0]+q*math.cos(t),p[1]+q*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]]
    if 'neck' in J:
        put('head',['head'],R=50,D=.12)
        un=[quad(mid(J['neck'],J['top'],.16),mid(J['neck'],J['chest'],.6),24,44),quad(mid(J['belly'],J['chest'],.15),mid(J['waist'],J['hip'],.62),48,50)]
        for s_ in 'RL':un.append(quad(mid(J['sh'+s_],J['chest'],.0),mid(J['sh'+s_],J['belly'],.62),24,36))
        put('torso',['torso'],R=76,D=.14,under=un,dark=.55,seam=ALL9)
        put('skirt',['skirt'],R=80,D=.07,open=0,under=[quad(mid(J['hip'],J['waist'],.72),mid(J['c1'][0],J['c2'][1],.5),44,58)],dark=.72,seam=ALL9)
        if 'cp' in J:put('cape',['cape'],R=40,D=.05,open=0,under=[quad(J['cp'][0],mid(J['cp'][0],J['cp'][1],.5),22,26)],dark=.6,seam=ALL9)
    for s_ in 'RL':
        if 'sh'+s_ in J and 'el'+s_ in J:
            put('arm'+s_,['arm'+s_],R=36,D=.08,under=[quad(mid(J['sh'+s_],J['el'+s_],.2),mid(J['sh'+s_],J['el'+s_],1.02),19,17)] if v in('SA','SG','SAm') else [],dark=.55)
            put('fore'+s_,['fore'+s_],R=24,D=.06,under=wrist(v,s_,14) if 'fore'+s_ in nm and 'hand'+s_ in nm else [],dark=.6,caps=[(*J['el'+s_],15)] if v in('SA','SG','SAm') else ())
            put('hand'+s_,['hand'+s_],R=18,D=.04,dark=.6)
        if 'kn'+s_ in J:
            put('thigh'+s_,['thigh'+s_],R=38,D=.08,under=[quad(mid(J['hp'+s_],J['kn'+s_],.5),mid(J['hp'+s_],J['kn'+s_],.98),30,28)],dark=.5,q=0)
            big=v in('FR','FA') and s_=='R';put('shin'+s_,['shin'+s_],R=32,D=.08,under=[quad(mid(J['kn'+s_],J['an'+s_],.02),mid(J['kn'+s_],J['an'+s_],.92),*((29,24) if big else (21,16)))],dark=.62)
            put('foot'+s_,['foot'+s_],R=28,D=.06,open=3,caps=[(*mid(J['an'+s_],J['to'+s_],.06),26 if big else 20),(*mid(J['an'+s_],J['kn'+s_],.08),24 if big else 18)],dark=.6)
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
def face(p,v):
    """두건 속 푸른 가면빛: 조각에서는 꺼진 얼굴로 어둡게 두고, 빛나는 얼굴은 따로 떼어(msk) 덧단다. 쓰러질 때 그 빛만 줄어들며 꺼진다"""
    im=p['im'].astype(np.float32);x,y=JV[v]['msk'][0];yy,xx=np.mgrid[:im.shape[0],:im.shape[1]];xx=xx+p['x0'];yy=yy+p['y0'];L=im[...,:3]@np.array([.3,.59,.11],np.float32);c=np.clip((im[...,2]-im[...,0]-10)/22,0,1)*np.clip((L-34)/40,0,1)*np.clip((44-np.hypot((xx-x)*1.25,yy-y))/8,0,1)
    m=(c>.35).astype(np.uint8);k,l,z,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)));
    if k<2:return
    g=np.isin(l,[i for i in range(1,k) if z[i,4]>=.25*z[1:,4].max()]);w=cv2.GaussianBlur((edt(~g)<=2.2).astype(np.float32),(0,0),1.1);p['msk']=dict(a=w,im=im.copy());d=L[...,None]*np.array([.30,.33,.40],np.float32);im[...,:3]=im[...,:3]*(1-w[...,None])+d*w[...,None];p['im']=im
def lamp(p,v,name):
    """떼어 둔 얼굴빛 조각: 작은 화면에서도 한눈에 보이게 조금 밝힌다"""
    q=p['msk'];w=q['a'];im=q['im'].copy();ys,xs=np.where(w>.05);y0,y1,x0,x1=max(ys.min()-3,0),ys.max()+4,max(xs.min()-3,0),xs.max()+4;c=im[...,:3];L=c@np.array([.3,.59,.11],np.float32);u=np.clip((L-40)/110,0,1)[...,None];c=c*1.10+u*np.array([22,48,54],np.float32);im[...,:3]=np.clip(c,0,255);im[...,3]=np.clip(w*1.5,0,1)*255
    if v[0]=='F':im[...,3]*=np.clip((JV[v]['msk'][0][1]+18.5-p['y0']-np.arange(im.shape[0]))/2.5,0,1)[:,None]      # 턱 밑에 따로 떨어진 빛 조각은 뺀다
    return dict(p,n=name,x0=p['x0']+x0,y0=p['y0']+y0,im=im[y0:y1,x0:x1],h=p['h'][y0:y1,x0:x1],u=p['u'][y0:y1,x0:x1]*0)
EDIT={}   # {(원화, 조각): 덧붙일 설정}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
EL_=lambda e:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1))
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    ext=k.pop('ext',18);k['under']=[*k.get('under',()),*k.pop('more',())]
    if n[:4]=='fore' and 'hand'+n[4] in names(v) and ext:   # 손목: 손 그림의 앞머리를 아래팔도 함께 가져 손이 돌아도 이음선이 보이지 않게
        own|=lab(v,'hand'+n[4])&(edt(~own)<=ext+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    cv=k.pop('cover',cov(v,n) or ());e=k.pop('close',44);bd=k.pop('band',4.5);own=even(own,v)
    if cv:   # 다른 조각이 가리던 자리: 둘레의 먹선까지 걷어내고, 둘러싸인 만큼만 같은 결로 잇는다
        w=np.zeros(own.shape,bool)
        for q in cv:w|=lab(v,q)
        if w.any():w=even(w,v);w=(edt(~w)<=bd);w&=~(own&(edt(~own)>10));s=own&~w;f=cv2.morphologyEx(np.pad(s,e*2).astype(np.uint8),cv2.MORPH_CLOSE,EL_(e))[2*e:-2*e,2*e:-2*e]>0;h=f&w&(edt(~s)<=60);o9=own&w&~h;own=s;k['hole']=h&(pic(v)[...,3]>60)
    bl=k.pop('ball',None)
    if bl:yy,xx=np.mgrid[:own.shape[0],:own.shape[1]];own|=lab(v,'torso')&(np.hypot(xx-bl[0],yy-bl[1])<=bl[2]);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0
    gv=k.pop('give',None)
    if gv:own|=lab(v,gv[0])&(poly(gv[1],own.shape)>.5)
    if n=='torso' and 'head' in names(v):hd=lab(v,'head');own|=hd&(edt(~lab(v,'torso'))<=NECK)&(edt(pic(v)[...,3]>120)>3.5)   # 두건 밑단: 목 둘레의 두건 천을 몸통도 함께 가져 고개가 기울어도 목이 벌어지지 않게
    if (bl or gv or n=='torso') and k.get('hole') is not None:k['hole']=k['hole']&~own
    if n[:4]=='foot':own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_OPEN,EL_(3))>0   # 발 옆에 붙은 땅 그림자 선을 뗀다
    a=pic(v)
    g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06);lk=k.pop('like',None);hl=k.pop('heal',());dm=k.pop('dim',())
    if lk:   # 빛깔을 같은 결의 다른 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    p=make(a,own,name=f'{n}_{v}',**k)
    if n=='skirt' and k.get('hole') is not None:level(p,k['hole'],own)
    if n=='head' and v[0]!='B':face(p,v)
    for P,f in dm:   # 메운 자리가 밝게 떠 보이는 곳을 눌러 그늘로 보낸다
        im=p['im'];q=cv2.GaussianBlur(poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2]).astype(np.float32),(0,0),2.2);im[...,:3]=np.clip(im[...,:3]*(1-(1-f)*q[...,None]),0,255).astype(im.dtype)
    for P in hl:   # 메운 자리에 따라온 부스러기를 둘레 결로 지운다
        im=p['im'];q=poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5;c=im[...,:3];im[...,:3]=np.where((q&(im[...,3]>8))[...,None],cv2.inpaint(np.clip(c,0,255).astype(np.uint8),(q&(im[...,3]>8)).astype(np.uint8),4,cv2.INPAINT_TELEA),c)
    return p
import hashlib,pickle
os.makedirs(OUT9+'/cache',exist_ok=True);CODE=open(HERE9+'/../r1592/piece.py','rb').read()
VER='o1'
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):import inspect;src=inspect.getsource(fn)
    st=lambda f:os.stat(f).st_mtime_ns if os.path.exists(f) else 0
    h=hashlib.md5(CODE+repr((VER+''+('b' if cov(v,n) else '')+('L' if n=='skirt' else 'M3' if n=='head' else '')+(repr(RELAB[v]) if v in RELAB else '')+(f'n{NECK}' if n=='torso' else ''),v,n,L,GAIN.get(v),cov(v,n),st(OUT9+f'/{v}_lab.npz'),sorted((a,b if not callable(b) else src) for a,b in k.items()))).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def need(q):return f'{q[1]}_{q[0]}' not in DROP
def whole(n,p):
    """큰 덩어리에서 떨어져 나온 작은 조각(6% 아래)을 뗀다: 걸을 때 허공에 뜬다"""
    if n in ('skirt','torso','cape'):
        a=p['im'][...,3];_,L,z,_=cv2.connectedComponentsWithStats((a>50).astype(np.uint8),connectivity=8);z=z[:,cv2.CC_STAT_AREA];m=z[1:].max();big=np.isin(L,[i for i in range(1,len(z)) if z[i]>=.05*m]);a[~(cv2.dilate(big.astype(np.uint8),np.ones((5,5),np.uint8))>0)]=0
    return p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[q for q in ((v,n) for v in (vs or [*JV,*PROPS]) for n in table(v)) if need(q)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':whole(n,D[f'{n}_{v}']) for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
