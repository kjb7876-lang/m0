"""대수문장 06 조각: 나눈 번호 그림 → 관절 조각. 다른 조각이 가리던 자리는 같은 원화의 결로 메우고, 뒤통수·등 망토는 원화의 비늘과 자락을 한 장씩 떠서 기와처럼 다시 얹는다."""
from paths35 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV
import os,math,hashlib,pickle
GAIN=dict(S=1.,W=1.02,SR=1.0,SA=1.0,F=.90,FA=.90,BA=.88,BR=.88,FR=.90)
PIC={};LAB={}
RING=[(522,224),(522,241),(508,244),(494,256),(485,276),(483,300),(487,316),(482,332),(468,332),(454,300),(454,268),(468,244),(495,228)]
RELAB=dict(S=[('skirt','wpn',[(470,563),(522,563),(533,559),(547,557),(561,560),(572,564),(638,566),(638,579),(572,578),(561,581),(547,583),(533,581),(522,578),(470,578)]),('head','moon',[(538,112),(556,116),(564,124),(560,132),(548,126),(540,122)])],
  FA=[('head','moon',RING),('head','moon',[(543,230),(559,236),(559,252),(543,246)])])
def pic(v):
    if v not in PIC:
        a=SG.art(v)
        if v!='S':a=SG.sharp(a,.6,1.3)
        a=a.copy();a[...,:3]=np.clip(a[...,:3]*GAIN.get(v,1.),0,255);PIC[v]=a
    return PIC[v]
def lab(v,n):
    if v not in LAB:
        z=np.load(OUT9+f'/{v}_lab.npz');A,L=[str(x) for x in z['n']],z['l'].copy()
        for a,b,P in RELAB.get(v,()):
            if b not in A:A.append(b)
            L[(L==A.index(a))&(poly(P,L.shape)>.5)]=A.index(b)
        LAB[v]=(A,L)
    A,L=LAB[v];return L==A.index(n) if n in A else np.zeros(L.shape,bool)
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def ring(c,r0,w,a0,a1,taper=(0.,0.),n=26):
    """고리 조각: a0→a1(도, 반시계), 두께 w 가 양끝에서 taper 만큼 가늘어진다"""
    t=np.linspace(0,1,n);a=np.radians(a0+(a1-a0)*t);h=w*np.minimum(1,np.minimum(taper[0]+(1-taper[0])*t/.45,taper[1]+(1-taper[1])*(1-t)/.45))/2;o=[(c[0]+(r0+q)*math.cos(x),c[1]-(r0+q)*math.sin(x)) for x,q in zip(a,h)];i=[(c[0]+(r0-q)*math.cos(x),c[1]-(r0-q)*math.sin(x)) for x,q in zip(a,h)];return o+i[::-1]
def cres(a0=52,a1=296,R=66.5,w=17.5,c=(535,181),n=60):
    """초승달: 왼쪽이 가장 두껍고 양끝이 뾰족하다"""
    t=np.linspace(0,1,n);a=np.radians(a0+(a1-a0)*t);h=w*np.sin(np.pi*t)**.72;o=[(c[0]+R*math.cos(x),c[1]-R*math.sin(x)) for x in a];i=[(c[0]+(R-q)*math.cos(x),c[1]-(R-q)*math.sin(x)) for x,q in zip(a,h)];return o+i[::-1]
def even(m,v,q=1.6):return np.where(edt(pic(v)[...,3]>120)>3,cv2.GaussianBlur(m.astype(np.float32),(0,0),q)>.5,m)
EL_=lambda e:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1))
def level(p,hole,own,s0=5.,s1=26.):
    """메운 자리의 밝기와 빛깔을 맞닿은 원화 쪽에 맞춘다"""
    im=p['im'].astype(np.float32);h_,w_=im.shape[:2];Y,X=np.mgrid[:h_,:w_];Y=Y+p['y0'];X=X+p['x0'];ok=(Y>=0)&(X>=0)&(Y<own.shape[0])&(X<own.shape[1]);c=lambda m:ok&m[np.clip(Y,0,own.shape[0]-1),np.clip(X,0,own.shape[1]-1)]
    H=c(hole)&(im[...,3]>60);R=c(own)&~c(hole)&(im[...,3]>120)
    if H.sum()<60 or R.sum()<60:return
    g=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s);bl=lambda m:g(im[...,:3]*m[...,None],s0)/np.maximum(g(m,s0),1e-3)[...,None];sm=(H&(edt(~R)<=4))
    if sm.sum()<20:return
    D9=np.clip(bl(R)-bl(H),-70,70);w=g(sm,s1);D9=g(D9*sm[...,None],s1)/np.maximum(w,1e-4)[...,None];im[H,:3]=np.clip(im[H,:3]+D9[H],0,255);p['im']=im.astype(p['im'].dtype)
# ---------------- 등판과 뒤통수: 원화에서 뜬 비늘·자락 한 장씩을 기와처럼
def strip(v,a,b,w,L=120,seed=0,prof='leaf',keep=False):
    """원화 a(뿌리)→b(끝)를 세로로 편 비늘 한 장"""
    im=pic(v);a=np.array(a,float);b=np.array(b,float);d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=max(12,int(round(w*2*L/l)));y,x=np.mgrid[0:L,0:W_].astype(np.float32);P_=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(im.astype(np.float32),P_[...,0].astype(np.float32),P_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);m=np.clip(c[...,3]/255*1.6-.3,0,1);vv=(y+.5)/L;u=np.abs((x+.5)/W_*2-1)
    r=np.interp(vv,*dict(leaf=([0,.12,.42,.75,.9,1.],[.62,.90,1.,.62,.30,.02]),cape=([0,.15,.6,.82,.93,1.],[.72,.92,1.,.74,.40,.03]),plate=([0,.2,.6,.85,1.],[.80,1.,.96,.62,.05]))[prof]);rs=np.random.RandomState(seed);k=np.interp(np.arange(L),np.linspace(0,L-1,17),rs.rand(17));k2=np.interp(np.arange(L),np.linspace(0,L-1,17),rs.rand(17));s=np.where((x+.5)/W_<.5,k[y.astype(int),],k2[y.astype(int)])
    r=r*(1-.20*s*np.clip(vv*1.6,0,1));q=(r-u)*W_*.5;m=m*np.clip(q+.5,0,1);ink=np.clip(1-q/2.6,0,1)[...,None];bad=(c[...,3]<200);cc=c[...,:3]
    if bad.any():cc=cv2.inpaint(np.clip(cc,0,255).astype(np.uint8),bad.astype(np.uint8),3,cv2.INPAINT_TELEA).astype(np.float32);m=np.clip(q+.5,0,1)
    cc=cc*(1-.72*ink)+INK*.72*ink;return cc,m
def lay(dst,st,A,B,W,gain=1.,root=.42,shade=.5,flip=False):
    c,m=st;c=c[:,::-1] if flip else c;m=m[:,::-1] if flip else m;L,W_=m.shape;A=np.array(A,float);B=np.array(B,float);d=B-A;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);H,X=dst.shape[:2];x0,x1=int(max(min(A[0],B[0])-W-8,0)),int(min(max(A[0],B[0])+W+9,X));y0,y1=int(max(min(A[1],B[1])-W-8,0)),int(min(max(A[1],B[1])+W+9,H));yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);t=((xx-A[0])*d[0]+(yy-A[1])*d[1])/l;s=((xx-A[0])*e[0]+(yy-A[1])*e[1])/W
    mx=((s+1)/2*W_-.5).astype(np.float32);my=(t*L-.5).astype(np.float32);C=cv2.remap(c.astype(np.float32),mx,my,cv2.INTER_AREA if l<L*.6 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);M=cv2.remap(m.astype(np.float32),mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0);k=root+(1-root)*np.clip(t/.55,0,1)**.8;C=C*(gain*k)[...,None]
    R=dst[y0:y1,x0:x1];sh=cv2.GaussianBlur(M,(0,0),4.)*shade;sh=np.roll(sh,3,0);R[...,:3]*=(1-sh*(R[...,3]>0))[...,None];a=M[...,None];R[...,:3]=R[...,:3]*(1-a)+C*a;R[...,3]=np.maximum(R[...,3],M*255)
def cloak():
    """등: 아래에서 위로 보라 자락 두 줄, 잎 비늘 네 줄(옆으로 갈수록 바깥을 향해 눕는다)"""
    d=np.zeros((1024,1024,4),np.float32);cp=[strip('S',a,b,w,seed=i,prof='cape') for i,(a,b,w) in enumerate((((470,398),(362,512),15),((402,575),(322,700),20),((384,610),(292,760),20),((506,585),(508,700),15),((432,425),(358,548),14)))];lf=[strip('S',a,b,w,seed=9+i) for i,(a,b,w) in enumerate((((500,350),(388,421),15),((497,293),(424,337),14),((500,266),(444,285),12),((488,333),(424,362),13)))]
    def row(src,xs,y0,ln,W,fan,gain,root,cx=546,cv=0.,sd=0,**k):
        n=len(xs);o=sorted(range(n),key=lambda i:-abs(xs[i]-cx))
        for i in o:
            u=(xs[i]-cx)/80.;a=math.radians(fan*u);y=y0+cv*u*u;l=ln*(1+.10*math.sin(i*2.3+sd));lay(d,src[(i*2+sd)%len(src)],(xs[i],y),(xs[i]+l*math.sin(a),y+l*math.cos(a)),W,gain*(1+.06*math.sin(i*1.7+sd)),root,flip=xs[i]>cx,**k)
    row(cp,[462,488,514,540,566,592,618,640],420,250,27,15,.92,.30,cv=-14,sd=1);row(cp,[470,500,530,560,590,622],392,165,26,19,1.0,.34,cv=-12,sd=3)
    row(lf,[452,478,505,532,560,588,616,640],352,92,24,34,.96,.40,cv=-10,sd=0);row(lf,[462,490,518,546,574,602,628],318,82,23,36,1.0,.42,cv=-8,sd=2);row(lf,[474,500,528,556,584,610],288,72,21,36,1.02,.45,cv=-4,sd=1);row(lf,[500,524,548,572,596],262,58,18,34,1.0,.5,cv=4,sd=3)
    return d
def nape():
    """투구 뒤통수: 콘셉트 투구의 뒤로 젖혀진 깃을 거울로 이어 양옆으로 펼치고, 가운데 등마루는 깃 판을 내려 덮는다(부리와 눈은 보이지 않는다)"""
    a=pic('S');m=even(lab('S','head'),'S');d=np.zeros_like(a);X=540;yy,xx=np.mgrid[:1024,:1024];L=m&(xx<=X);d[L]=a[L];d[...,3]=np.where(L,a[...,3],0);r=np.zeros_like(a);w=60;r[:,X:X+w]=d[:,X-w:X][:,::-1];k=r[...,3]>0;k&=d[...,3]<=60;d[k]=r[k]
    sp=m&(np.abs(xx-538)<=14+np.clip((yy-100)*.03,0,6))&(yy<176);d[sp]=a[sp];sk=m&(xx>=553)&(yy<182)&(xx<586);k=sk&(d[...,3]<120);d[k]=a[k]
    s=[strip('S',a_,b_,w,seed=30+i,prof='plate') for i,(a_,b_,w) in enumerate((((512,224),(521,284),10),((546,236),(553,290),10),((566,190),(508,158),9),((562,200),(498,198),8)))]
    def row(xs,y0,ln,W,fan,gain,sd,root=.40):
        for i in sorted(range(len(xs)),key=lambda i:-abs(xs[i]-X)):
            u=(xs[i]-X)/30.;an=math.radians(fan*u);lay(d,s[(i+sd)%len(s)],(xs[i],y0-3*u*u),(xs[i]+ln*math.sin(an),y0-3*u*u+ln*math.cos(an)*(1-.08*abs(u))),W,gain,root,flip=xs[i]>X,shade=.6)
    row([508,519,530,540,550,561,572],218,66,10,8,.95,0);row([517,540,563],196,62,11,26,1.05,2);row([529,551],180,58,11,18,1.1,3);row([540],166,66,9,0,1.2,2,.55);c=d[...,:3];g=c.mean(-1,keepdims=True);d[...,:3]=(g+(c-g)*.85)*.92;return d
# ---------------- 표
GR=[(428,565),(476,565),(476,577),(428,577)];GL=[(634,567),(680,568),(680,580),(634,579)]
COVER=dict(skirt=('wpn','handR','handL','foreR','foreL','armR','armL','torso','capL','knee'),torso=('armR','armL','foreR','foreL','wpn','handR','handL'),capR=('armR','foreR','handR','wpn'),capL=('armL','foreL','handL','wpn'))
OUT=dict(S=['wpn'],W=[],SR=[],F=[],FA=['wpn'],BA=[],SA=[])
# 수정 줄이 매달린 잔가지는 뿔(몸통 조각)에 남기고, 줄은 가지 끝 매듭에서부터 흔들린다
TWIG=dict(S=[('strA',[(398,144),(422,144),(422,158),(398,158)]),('strB',[(630,155),(658,165),(658,183),(644,185),(630,180)])],F=[('strA',[(430,262),(456,258),(456,284),(446,280),(430,280)]),('strB',[(652,262),(674,268),(674,287),(656,287)])],SA=[('strA',[(477,314),(497,314),(497,337),(477,337)]),('strB',[(684,387),(699,387),(699,411),(686,411)])])
def table(v):
    J=JV[v];T={};put=lambda n,L,**o:T.__setitem__(n,(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=28,inner=1),**o)));h=J['hip'];s=J['PX']/380.
    up=[(h[0]-54*s,h[1]+34*s),(h[0]-46*s,h[1]-50*s),(h[0]+4*s,h[1]-64*s),(h[0]+58*s,h[1]-50*s),(h[0]+66*s,h[1]+34*s)]
    if v=='F':up[0]=(h[0]-60*s,h[1]+76*s);up[-1]=(h[0]+66*s,h[1]+76*s)
    if v in('S','SA','F'):
        put('torso',['torso'],R=70,D=.11,twig=TWIG.get(v,[]));put('capR',['capR'],R=60,D=.06,open=0,under=[quad(mid(J['cR'][0],J['cR'][1],-.25),mid(J['cR'][0],J['cR'][1],.6),26,30)] if v!='F' else [[(478,432),(512,428),(530,470),(522,540),(505,600),(492,680),(478,752),(446,790),(424,730),(428,640),(420,560),(446,480)]],dark=.5)
        if v!='SA':put('capL',['capL'],R=50,D=.05,open=0,under=[[(588,300),(605,300),(612,360),(622,425),(648,475),(668,535),(690,600),(676,628),(650,612),(632,545),(608,490),(590,400)]] if v=='S' else [[(606,436),(640,426),(668,470),(692,545),(710,620),(722,700),(716,760),(690,768),(668,705),(652,640),(640,570),(622,500)]],dark=.5)
    if v=='S':
        put('head',['head'],R=46,D=.10);put('moon',['moon'],R=9,D=.02,q=0,dark=.98,fade=90,open=0,under=[cres()],rimw=.6,moon=1,sat0=1.,desat=0.)
        put('wpn',['wpn'],R=16,D=.03,q=0,open=0,under=[GR,GL],drop=[[(352,530),(352,561),(522,561),(533,557),(561,557),(572,561),(690,565),(690,530)],[(352,579),(524,579),(535,585),(560,585),(572,580),(690,582),(690,625),(352,625)],[(268,592),(352,586),(352,640),(268,640)],[(690,584),(770,592),(770,640),(690,640)]],ucopy=[([(424,558),(482,558),(482,584),(424,584)],(51,0),1.),([(630,558),(684,558),(684,588),(630,588)],(-62,-2),1.)],rimw=.55);put('pdA',['pdA'],R=9,D=.02,open=0,under=[quad((306.5,577),(306.5,597),2.4,2.0)],drop=[[(319,560),(400,560),(400,680),(319,680)]]);put('pdB',['pdB'],R=9,D=.02,open=0,under=[quad((726,577),(726,597),2.4,2.0)]);put('strA',['strA'],R=13,D=.03,open=0,grow=2.4,caps=[(408,154,4.2)]);put('strB',['strB'],R=13,D=.03,open=0,grow=2.4,caps=[(649,181,4.2)],drop=[[(626,150),(664,150),(664,176),(645,178),(640,186),(626,186)]])
    if v=='FA':
        put('head',['head'],R=60,D=.12,PX=JV['FH']['PX']);a,b=np.array((240,371.)),np.array((928,688.));g=lambda t:tuple(a+(b-a)*t);n9=(b-a)/np.linalg.norm(b-a);n9=np.array([-n9[1],n9[0]]);band=lambda t0,t1,lo,hi:[tuple(np.array(g(t0))+n9*lo),tuple(np.array(g(t1))+n9*lo),tuple(np.array(g(t1))+n9*hi),tuple(np.array(g(t0))+n9*hi)];put('wpn',['wpn'],R=26,D=.05,q=0,open=0,under=[quad(g(.30),g(.45),9,10),quad(g(.56),g(.66),11,12)],ucopy=[(quad(g(.28),g(.47),20,20),(-84,-38),1.),(quad(g(.55),g(.67),22,22),(54,25),1.)],rimw=.6,drop=[band(.205,.452,15,90),band(.205,.452,-90,-13),band(.572,.715,17,95),band(.572,.715,-95,-15)]);put('knee',['knee'],R=30,D=.09,under=[quad((560,600),(562,700),26,28)],dark=.5)
    put('skirt',['skirt']+(['capR'] if v=='W' else []),R=80,D=.07,open=0,under=[up],dark=.6)
    for x in 'RL':
        a='arm'+x;f='fore'+x;hn='hand'+x
        if v=='S':put(a,[a],R=30,D=.07,under=[quad(mid(J['sh'+x],J['el'+x],-.06),mid(J['sh'+x],J['el'+x],1.02),20,19)],dark=.55)
        if v=='SA' and x=='R':put(a,[a],R=30,D=.07,under=[quad(mid(J['sh'+x],J['el'+x],.0),mid(J['sh'+x],J['el'+x],.8),19,19)],dark=.55)
        if f in SG.ALL[v] and v in('S','SA') and 'el'+x in J:put(f,[f],R=24,D=.06,under=[quad(mid(J['el'+x],J['wr'+x],-.05),mid(J['el'+x],J['wr'+x],1.12),14,11)],dark=.6)
        elif v=='F':put(f,[a],R=26,D=.07,under=[quad(mid(J['el'+x],J['wr'+x],-.1),mid(J['el'+x],J['wr'+x],1.12),15,12)],dark=.6)
        if hn in SG.ALL[v] and v in('S','SA','F','FA') and not(v=='SA' and x=='L'):put(hn,[hn],R=18,D=.04,dark=.6)
        put('shin'+x,['shin'+x],R=26,D=.07,under=[quad(mid(J['kn'+x],J['an'+x],.02 if (v,x)==('FA','L') else -.75 if v=='BA' else -.36),mid(J['kn'+x],J['an'+x],1.0),(19 if (v,x)==('FA','L') else 23)*s/.887,15*s/.887)],dark=.55);put('foot'+x,['foot'+x],R=24,D=.06,open=3,caps=[(*mid(J['an'+x],J['soL' if x=='L' else 'soR'][0],.06),15*s/.887)],dark=.6)
    return T
EDIT={}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
NECK=24
def get(v,n):
    if v=='B':
        if n=='clk':d=cloak();p=make(d,d[...,3]>110,PX=380.,R=70,D=.09,q=0,open=0,ink=.4,name='clk_B');return p
        d=nape();return make(d,d[...,3]>110,PX=380.,R=60,D=.12,q=0,open=0,ink=.4,name='head_B')
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));a=pic(v);own=np.zeros(a.shape[:2],bool)
    for q in L:own|=lab(v,q)
    k['under']=[*k.get('under',()),*k.pop('more',())];cv=k.pop('cover',COVER.get(n,()));e=k.pop('close',44);bd=k.pop('band',4.);own=even(own,v)
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v]:own|=lab(v,'hand'+n[4])&(edt(~own)<=14);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0
    if cv:
        w=np.zeros(own.shape,bool)
        for q in cv:w|=lab(v,q)
        if w.any():w=even(w,v);w=edt(~w)<=bd;w&=~(own&(edt(~own)>9));s=own&~w;f=cv2.morphologyEx(np.pad(s,e*2).astype(np.uint8),cv2.MORPH_CLOSE,EL_(e))[2*e:-2*e,2*e:-2*e]>0;h=f&w&(edt(~s)<=60);own=s;k['hole']=h&(a[...,3]>60)
    if n=='torso':own|=lab(v,'head')&(edt(~lab(v,'torso'))<=NECK)&(edt(a[...,3]>120)>3.5);k['hole']=k['hole']&~own if k.get('hole') is not None else None
    for q,P in k.pop('twig',()):own=own|(lab(v,q)&(poly(P,own.shape)>.5))
    if n[:4]=='foot':own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_OPEN,EL_(3))>0
    mo=k.pop('moon',0);g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06);hl=k.pop('heal',());dm=k.pop('dim',())
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    if mo:own&=poly(cres(),own.shape)>.5
    if n[:4] in('shin','foot') and v=='S' or n[:4]=='shin':c=cv2.GaussianBlur(a[...,:3],(0,0),1.6);own&=~((c[...,2]>c[...,1]+13)&(c[...,0]>c[...,1]+7)&(c.mean(-1)>34));own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_OPEN,EL_(2))>0
    p=make(a,own,name=f'{n}_{v}',**k)
    if n=='wpn' and v=='S':   # 비스듬히 보여 왼쪽이 길던 봉을 좌우 같은 길이로: 돌려 쥐어도 같은 봉이 된다
        im=p['im'];hh=p['h'];uu=p['u'];X0,W9=p['x0'],im.shape[1];Lm=292.5;kl,kr=328/Lm,257/Lm;xs=np.arange(int(547-Lm-6),int(547+Lm+7));src=np.where(xs<547,547+(xs-547)*kl,547+(xs-547)*kr)-X0;mx=np.repeat(src[None].astype(np.float32),im.shape[0],0);my=np.repeat(np.arange(im.shape[0],dtype=np.float32)[:,None],len(xs),1);rm=lambda q:cv2.remap(q.astype(np.float32),mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0);A9=rm(im[...,3]);C9=rm(im[...,:3]*im[...,3:]/255)/np.maximum(A9[...,None]/255,1e-3);p.update(im=np.dstack([np.clip(C9,0,255),A9]).astype(np.float32),h=rm(hh),u=rm(uu),x0=int(xs[0]))
    if mo:
        im=p['im'];c=im[...,:3];g=c@np.array([.30,.59,.11],np.float32);g=cv2.GaussianBlur(g,(0,0),.6);yy,xx=np.mgrid[:im.shape[0],:im.shape[1]];an=np.degrees(np.arctan2(181-(yy+p['y0']),(xx+p['x0'])-535))%360;f=np.clip(1-np.abs(an-165)/150,.0,1)**.6;g=np.clip(g*.75+26+34*f,14,210);im[...,:3]=np.clip(g[...,None]*np.array([1.10,.80,1.30],np.float32),0,255)
    if n in('skirt','capR','capL') and k.get('hole') is not None:level(p,k['hole'],own)
    for P,f in dm:im=p['im'];q=cv2.GaussianBlur(poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2]).astype(np.float32),(0,0),2.2);im[...,:3]=np.clip(im[...,:3]*(1-(1-f)*q[...,None]),0,255).astype(im.dtype)
    for P in hl:im=p['im'];q=poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5;c=im[...,:3];im[...,:3]=np.where((q&(im[...,3]>8))[...,None],cv2.inpaint(np.clip(c,0,255).astype(np.uint8),(q&(im[...,3]>8)).astype(np.uint8),4,cv2.INPAINT_TELEA),c)
    return p
CODE=open(HERE9+'/../r1592/piece.py','rb').read();ME=open(HERE9+'/pcs.py').read();VER='c'
def one(q):
    v,n=q;st=lambda f:os.stat(f).st_mtime_ns if os.path.exists(f) else 0
    if v=='B':z=ME[ME.index('# ---------------- 등판'):ME.index('# ---------------- 표')]+repr(RELAB['S'])
    else:
        L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};z=repr((L,GAIN.get(v),COVER.get(n),st(OUT9+f'/{v}_lab.npz'),sorted((a,b) for a,b in k.items()),RELAB.get(v),NECK if n=='torso' else 0))
    h=hashlib.md5(CODE+(VER+v+n+z).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def whole(n,p,f=.05):
    if n in('skirt','torso','capR','capL'):
        a=p['im'][...,3];_,L,z,_=cv2.connectedComponentsWithStats((a>50).astype(np.uint8),connectivity=8);z=z[:,cv2.CC_STAT_AREA];m=z[1:].max();big=np.isin(L,[i for i in range(1,len(z)) if z[i]>=f*m]);a[~(cv2.dilate(big.astype(np.uint8),np.ones((5,5),np.uint8))>0)]=0
    return p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or ['S','W','SR','SA','F','FA','BA']) if v!='B' for n in table(v)]+([('B','clk'),('B','head')] if not vs or 'B' in vs else [])
    with Pool(int(os.environ.get("NP","3"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':whole(n,D[f'{n}_{v}']) for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else None);D={k:p for k,p in D.items() if len(sys.argv)<5 or any(k.startswith(x) for x in sys.argv[4].split(','))};sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
