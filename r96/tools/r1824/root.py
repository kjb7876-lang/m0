"""중독을 부르는 주사기 환영체 — 원화 조각 인형(카드). 묶음: 1 S 콘셉트, 2 SA 화살처럼 뻗기, 3 F, 4 FA 덮치기, 5 B, 6 BA. 주사기는 콘셉트에서 뜬 한 자루(유리·밀대·약물·뒤 고리 네 겹)를 모든 보기에 빌려 쓰고, 덮칠 때(FA)만 그 원화의 굵은 주사기를 쓴다."""
from paths24 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,syr as SY,pickle,os,io,time,json
from joints import V as JV
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
class Thin(Card):
    KZ=.34      # 조각의 볼록함은 빛(결 방향)에만 다 쓰고, 실제 두께는 이만큼으로 눌러 층의 앞뒤가 분명하게
    def plate(s,n,v,slot,z,W,**k):
        i=len(s.M.P);q=s.D[n];super().plate(n,v,slot,z,W,**k)
        if len(s.M.P)==i:return
        P3=s.M.P[-1];w=s.M.W[-len(P3):];h=P3[:,2]-z;d=h*(1-s.KZ);m={b:s.mat(v,b) for b in {x for y in w for x in y}};L=np.array([0.,math.tan(EL)])
        for i,x in enumerate(w):   # 얇아진 만큼 올려 두었던 몫도 되돌린다(뼈가 도는 각도까지 셈해서)
            A=np.zeros((2,2))
            for b,k_ in x.items():A+=k_*R2(m[b][0])
            P3[i,:2]-=np.linalg.solve(A,L*d[i])
        P3[:,2]-=d
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};J=JV['S']
at=Atlas(2048,2048,3);C=Thin(VW,at);B=C.bone;R=C.R
# f/b: S·F 의 주사기만 따로 — 손에 쥐었을 때는 몸 앞(f), 떨어뜨린 뒤에는 옷 뒤(b)
SLOT=dict(S=1,SA=2,F=3,FA=4,B=5,BA=6,Sf=7,Ff=8,Sb=9,Fb=10);TAIL=['k0','k1','k2','k3','k4','k5'];BACK=['b0','b1','b2']
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
PAR=dict(hips='root',chest='hips',head='chest',beak='head',armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',syr='chest')
def body(j):
    o=dict(hips=(j['hip'],j['waist']),chest=(j['waist'],j['neck']),head=(j['neck'],j['top']))
    for n in PAR:
        if n not in o:o[n]=j[n]
    a=np.array(j['hip'],float);d=a-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(a),tuple(a+d*50*j['PX']/400));return o
b0=body(J)
for n,p in PAR.items():B(n,*b0[n],p)
B('sk',*b0['sk'],'hips')
SEG=dict(rb1=4,rb2=3,k0=2,k1=3,k2=4,k3=5,k4=3,k5=3,b0=2,b1=3,b2=3,sR=2,sL=2,cp=2);CP=dict(rb1='head',rb2='head',sR='armR',sL='armL',cp='chest')
for n,s in SEG.items():C.chain(n,J[n],CP.get(n,'sk'),seg=s)
S0=R.J['syr'].copy();AX=nz(R.T['syr'][:2]-S0[:2]);U_=lambda s:np.r_[S0[:2]+AX*s,0.];LEN=np.linalg.norm(VW['S'](SY.J0+SY.U0*400)-VW['S'](SY.J0))/1.   # 축 400칸(콘셉트 1 m)의 카드 길이
R.add('plg',S0,S0+np.r_[AX*.2,0.],'syr');NEED=458/400*LEN;R.add('tip',U_(NEED),U_(NEED+.1),'syr')
C.pt['S']['plg']=(S0[:2],S0[:2]+AX*.2);C.pt['S']['tip']=(U_(NEED)[:2],U_(NEED+.1)[:2])
for v,j in JV.items():
    if v=='S':continue
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));o=body(j)
    for n in SEG:o[n]=j[n]
    C.paint(v,**o);a,p=C.mat(v,'syr');q=p+R2(a)@(AX*NEED*j['zoom']);C.pt[v]['tip']=(q,q+R2(a)@(AX*.1))
q=VW['FA']((885,756));C.pt['FA']['tip']=(q,q+np.array([.088,-.048]))      # 덮칠 때는 그 원화의 바늘 끝
# ================= 그림 =================
SC=dict(S=.86,SA=.86,F=.94,FA=.86,B=.92,BA=.90,Y=.92)
def scale(n):
    p,v=n.rsplit('_',1);return SC[v]*(1.12 if p=='head' else 1.15 if p=='beak' else .66 if p=='skB' else .9 if p in('torso',) else 1.)
def lift(im,g=.84,top=1.5,fog=.030):   # 어두운 천을 올린다: 게임의 어두운 방에서 2D 그림의 그늘(가장 어두운 열에 하나 = 20)만큼은 남아 검은 덩어리로 뭉치지 않게. 밝은 두건·붕대는 거의 그대로
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);w=(.85*np.clip(1.25-L/.13,0,1))[...,None];c=c*(1-w)+L[...,None]*np.array([1.10,.98,.86],np.float32)*w      # 가장 어두운 곳(두건 속·소매 밑)은 빛깔 맞춤 때 옮은 푸른 기를 지우고 원화처럼 갈색 어둠으로
    k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.03)/.06,0,1)*np.clip((.62-L)/.30,0,1);f=fog*np.clip(1-L/.22,0,1);o=im.copy();o[...,:3]=np.clip((c*k[...,None]+f[...,None]*np.array([1.06,.99,.92],np.float32))*255+.5,0,255).astype(im.dtype);return o
def vivid(im,g=1.28,s=1.18):   # 유리 속 약물: 어두운 방에서도 빛깔로 먼저 읽히게 밝기와 빛깔을 올린다
    c=im[...,:3].astype(np.float32);L=(c@np.array([.30,.59,.11],np.float32))[...,None];o=im.copy();o[...,:3]=np.clip((L+(c-L)*s)*g,0,255).astype(im.dtype);return o
def strip(n,a,b,w,L=110,prof=None):
    """원화 a(뿌리)→b(끝) 를 세로로 편 천 조각 한 장: 떨어지는 해진 자락"""
    p=D[n];a=np.array(a,float)-[p['x0'],p['y0']];b=np.array(b,float)-[p['x0'],p['y0']];d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=int(round(w*2*L/l));y,x=np.mgrid[0:L,0:W_].astype(np.float32);P_=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(p['im'].astype(np.float32),P_[...,0].astype(np.float32),P_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);m=np.clip(c[...,3]/255*1.6-.3,0,1);v=(y+.5)/L;u=np.abs((x+.5)/W_*2-1);r=np.interp(v,*(prof or ([0,.10,.45,.8,1.],[.15,.75,.95,.6,.04])));m=m*np.clip((r-u)*W_*.5+.5,0,1);return np.clip(c[...,:3],0,255),m
def drop(L=72):
    """약물 방울: 유리 속 약물의 빛깔을 물방울 모양으로 뜬다"""
    p=D['liq_Y'];im=p['im'];a=im[...,3]>240;ys,xs=np.where(a);y0,y1=np.percentile(ys,[18,82]).astype(int);x0,x1=np.percentile(xs,[20,80]).astype(int);c=im[y0:y1,x0:x1,:3];W_=int(L*.62);c=cv2.resize(c,(W_,L),interpolation=cv2.INTER_AREA).astype(np.float32);y,x=np.mgrid[0:L,0:W_].astype(np.float32);v=(y+.5)/L;u=(x+.5)/W_*2-1
    r=np.where(v<.62,(v/.62)**1.35*.94,np.sqrt(np.clip(1-((v-.62)/.38)**2,0,1))*.94);m=np.clip((r-np.abs(u))*W_*.5+.5,0,1);h=np.exp(-(((u+.30)/.22)**2+((v-.62)/.13)**2));k=(.80+.55*np.clip(1-((u+.1)**2+((v-.66)/.5)**2),0,1))[...,None];return np.clip(c*k*1.15+h[...,None]*np.array([90,105,40.]),0,255),m
def spray(L=150):
    """바늘 끝에서 터지는 약물: 유리 속 약물의 빛깔로 그린 물보라 한 장(가운데는 맺힌 방울, 둘레로 튀는 방울과 줄기)"""
    rs=np.random.RandomState(11);y,x=(np.mgrid[0:L,0:L].astype(np.float32)+.5)/L*2-1;r=np.hypot(x,y);g9=.50*np.exp(-(r/.38)**2)+.50*np.exp(-(r/.10)**2);iv=.5-np.sin(np.arcsin(np.clip(1-2*g9,-1,1))/3);a=np.where(g9>.012,.10+.5*iv,g9*8);c=np.zeros((L,L,3),np.float32)+np.array([92,205,30.],np.float32);c+=np.exp(-(r/.16)**2)[...,None]*np.array([110,50,70.],np.float32)
    for i in range(34):
        t=rs.rand()*6.283;d=.24+.64*rs.rand()**.8;s=(.012+.030*rs.rand())*(1.2-.55*d);e=2.+4.2*rs.rand();dx,dy=math.cos(t),math.sin(t);u=(x-dx*d)*dx+(y-dy*d)*dy;w=-(x-dx*d)*dy+(y-dy*d)*dx;q=np.clip(1.25-np.hypot(u/(s*e),w/(s*(1-.35*np.clip(u/(s*e),-1,1)))),0,1);a=np.maximum(a,q);h=np.exp(-(((u+s*.5)/(s*.9))**2+((w+s*.3)/(s*.45))**2));c+=(q*h)[...,None]*np.array([120,45,90.],np.float32)
    return np.clip(c,0,255),np.clip(a,0,1)*np.clip((1-r)/.12,0,1)
D['liq_Y']={**D['liq_Y'],'im':vivid(D['liq_Y']['im'])}
def brown():
    """자락 뿌리의 메운 자리에 끝의 초록이 옮아 허리까지 푸르게 보이던 것을 원화처럼 갈색으로 되돌린다(초록은 원화대로 자락 끝에만)"""
    for v,(y0,y1) in dict(F=(640,745),B=(650,760)).items():
        for n in TAIL+['skB','torso']:
            if f'{n}_{v}' not in D:continue
            p=D[f'{n}_{v}'];im=p['im'].copy();c=cv2.cvtColor(np.ascontiguousarray(im[...,:3]).clip(0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);w=np.clip((y1+(70 if n=='skB' else 0)-p['y0']-np.arange(len(im),dtype=np.float32)[:,None])/(y1-y0),0,1)*np.clip((130-c[...,1])/2.5,0,1)
            c[...,1]+=w*(129.6-c[...,1]);c[...,2]+=w*(133.8-c[...,2]);im[...,:3]=cv2.cvtColor(np.clip(c+.5,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB);D[f'{n}_{v}']={**p,'im':im}
brown()
FE=dict(fe0=(*strip('k3_S',(372,880),(392,978),17),.44),fe1=(*strip('k2_S',(275,712),(206,778),17),.38),fe2=(*strip('k1_S',(300,632),(219,686),14),.30),fe3=(*strip('sfR_S',(300,300),(254,338),14),.24),fe4=(*strip('k4_S',(618,640),(648,742),13),.28),fe5=(*strip('k2_S',(262,730),(214,800),10),.17),fe6=(*strip('k1_S',(330,600),(262,650),9),.14),dr=(*drop(),.135),dr1=(*drop(60),.095),dr2=(*drop(48),.065))
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
def hue_(v,D0,bins=np.arange(8,250,14)):
    import pcs as Q
    L=[]
    for n,p in D0.items():
        if n.rsplit('_',1)[1]!=v or n[:2] in('be','ha','fo','sy','ar','rb'):continue
        a=p['im'];m=(a[...,3]>230)&(p['u']<.5);c=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB)[m].astype(np.float32);L.append(c[c[:,1]>124.5])
    L=np.vstack(L);o=[]
    for b in bins:
        q=L[np.abs(L[:,0]-b)<12];o.append(np.median(q[:,1:],0) if len(q)>150 else [np.nan]*2)
    o=np.array(o);k=~np.isnan(o[:,0]);return np.stack([np.interp(bins,bins[k],gaussian_filter(o[k,j],1.,mode='nearest')) for j in(0,1)],1)
GAIN=dict(SA=1.20,F=.96,FA=.92,B=1.15,BA=1.20)      # 보기마다 다른 천의 밝기를 옆모습에 맞춘다(그려서 잰 값)
BN=np.arange(8,250,14);HS=hue_('S',D)
for v in('SA','F','FA','B','BA'):
    H9=HS-hue_(v,D);print(v,'색조 차이',np.round(np.abs(H9).mean(0),1))
    for n,p in D.items():
        if n.rsplit('_',1)[1]!=v or n.startswith(('beak','syr')):continue
        a=p['im'];c=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);w=np.clip((c[...,1]-121.5)/4,0,1)*(.85 if n[:2] not in('ha','fo','ar') else .5)
        for j in(0,1):c[...,1+j]+=np.interp(c[...,0],BN,H9[:,j])*w
        c[...,0]+=c[...,0]*(GAIN[v]-1)*(1-np.clip(c[...,0]/185,0,1)**1.4)*1.15*(1. if n[:2] not in('ha','fo','ar') else .5)
        a[...,:3]=cv2.cvtColor(np.clip(c,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB)
SPR=spray();at.put('spray',SPR[0].astype(np.uint8),SPR[1],lo=6)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,**k):
    q=f'{n}_{v}'
    if q in D:C.plate(q,v,SLOT[v],z,W,**{**dict(gs=24*JV[v]['PX']/400+2),**k})
def syringe(v,Z,parts=('syb','plg','liq','col'),slot=None,dz=0.):
    """콘셉트에서 펴서 뜬 주사기 네 겹을 뼈 syr·plg 에 단다. 약물은 뒤 끝만 밀대를 따라가 눌리며 줄어든다"""
    zm=JV[v]['zoom'];av=C.mat(v,'syr')[0];VS_=VW['S']
    for n in parts:
        z=Z[n]+dz;q=D[n+'_Y'];Q,h,F,uv=grid(q,16 if n!='liq' else 12);st=Q+np.array([q['x0']-SY.SX,q['y0']-SY.SY],float);px=np.asarray(SY.J0)+st[:,:1]*np.asarray(SY.U0)+st[:,1:]*np.asarray(SY.N0);G=(VS_(px)-S0[:2])*zm;z_=z+h*.34;N9=z+h;G=G+(R2(-av)@np.stack([np.zeros(len(G)),z_*math.tan(EL)])).T;P3=np.c_[S0[:2]+G,z_]
        if n=='liq':
            s=st[:,0];s0,s1=s.min()+6,190.;k=np.clip((s1-s)/(s1-s0),0,1);w=[{'plg':float(a),'syr':float(1-a)} if 0<a<1 else {'plg':1.} if a>=1 else {'syr':1.} for a in k]
        else:w=[{'plg' if n=='plg' else 'syr':1.}]*len(P3)
        N=normals(np.c_[P3[:,:2],N9],F)
        if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
        C.M.add(P3,F,at.uv(n+'_Y',uv[:,0],uv[:,1]),w,N,(1.,)*3,0.,f'{n}_{v}',slot=SLOT[slot or v])
# 깊이 순서(보는 쪽이 +)
ZS=dict(rb1=.106,rb2=.109,skB=0.,k4=.012,k5=.018,k1=.024,k0=.030,k3=.036,k2=.044,torso=.058,slvL=.100,foreL=.128,sfL=.136,slvR=.104,head=.112,beak=.162,syb=.172,plg=.182,liq=.190,col=.198,foreR=.208,handL=.218,handR=.218,sfR=.228)
ZA=dict(ZS,k1=.040,k2=.034,k3=.026,k4=.045,k5=.018,armL=.092,slvR=.202,foreR=.198)
ZF=dict(ZS,k3=.044,k1=.022,k2=.030,k4=.026,k5=.034,k0=.014,slvL=.104,foreL=.208,sfL=.228,syb=.246,plg=.254,liq=.260,col=.266,handL=.282,handR=.282)      # 앞모습: 주사기를 두 소매 앞에 둔다. 앞뒤는 쉬는 자리의 층으로만 갈리므로(boss-paint) 동작에서 앞으로 내밀어도 소매를 넘지 못한다
ZFA=dict(ZF,syr=.176,handL=.218,handR=.218,head=.120,beak=.166,foreL=.200,foreR=.200,sfL=.230,sfR=.230)
ZB=dict(skB=0.,k3=.040,k1=.034,k2=.046,k4=.022,k5=.030,k0=.016,syb=-.060,plg=-.052,liq=-.044,col=-.036,handL=-.020,foreL=-.012,handR=-.022,foreR=.070,slvL=.092,slvR=.092,torso=.066,rb1=.142,rb2=.146,head=.118)
ZBA=dict(ZB,armB=.052)
ZT={}   # 뼈마다 대표 깊이: 내려다보는 만큼 올려 둔 몫을 동작에서 되돌릴 때 쓴다
for v_,Z_ in dict(S=ZS,SA=ZA,F=ZF,FA=ZFA,B=ZB,BA=ZBA).items():
    y_=Z_.get('syr',Z_['syb']);ZT[v_]=dict(hips=Z_['torso'],chest=Z_['torso'],head=Z_['head'],beak=Z_.get('beak',Z_['head']),syr=y_,plg=y_,tip=y_,**{a+h:Z_.get(b+h,Z_['torso']) for h in 'RL' for a,b in (('arm','slv'),('fore','fore'),('hand','hand'))})
def suit(v,Z):
    sk=lambda *c:['sk']+[n for i in c for n in C.pc[i]]
    P('skB',v,Z['skB'],sk(*BACK),rel=5,p=3,eps=14,fz=.03,gs=30*JV[v]['PX']/400+2)
    for n in TAIL:P(n,v,Z[n],sk(n),rel=3,p=3.4,eps=9,fz=.012)
    P('torso',v,Z['torso'],['hips','chest']+C.pc['cp'],rel=5,p=3,fz=.03,rad=dict(cp0=.45,cp1=.60))
    P('head',v,Z['head'],{'head':1.},gs=18)
    P('beak',v,Z.get('beak',0),{'beak':1.},gs=12)
    for n in('rb1','rb2'):P(n,v,Z[n],['head']+C.pc[n],rel=1,p=5,eps=5,gs=12)
    for s in 'RL':
        W=['arm'+s,'fore'+s]+C.pc['s'+s];o=dict(rel=3,p=3,eps=9,rad={'fore'+s:.45})
        P('slv'+s,v,Z.get('slv'+s,.08),W,fz=.13 if v+s=='BR' else .062 if v!='SA' else .02,**o,**(dict(gs=9) if v+s=='BR' else dict(gs=13) if v=='B' else {}))      # 소매 끝선이 팔뚝을 가르는 자리는 촘촘히(성기면 손이 네모나게 잘려 보인다)
        if v+s=='BR':N9=C.M.N[-1];N9[:,:2]*=.42;C.M.N[-1]=nz(N9)      # 속천을 깊이 물린 비탈이 흰 줄로 빛나지 않게 결 방향을 눕힌다
        if 'sf'+s in Z:P('sf'+s,v,Z['sf'+s],W,**o)
        P('fore'+s,v,Z['fore'+s],{'fore'+s:1.},gs=14,fz=.01);P('hand'+s,v,Z['hand'+s],{'hand'+s:1.},gs=11)
    if v=='SA':P('armL',v,Z['armL'],['armL','foreL','handL'],rel=2,p=4,eps=6,gs=14)
    if v=='BA':P('armB',v,Z['armB'],['armR','foreR','handR'],rel=2,p=4,eps=6,gs=14)
    if v=='FA':P('syr',v,Z['syr'],{'syr':1.},gs=16)
    elif v in('S','F'):syringe(v,Z,slot=v+'f');syringe(v,Z,slot=v+'b',dz=-.215 if v=='S' else -.29)
    else:syringe(v,Z)
def under(v,n,W,z,dx=0,dy=0,flip=False,tint=.52):
    """같은 원화의 자락을 옆으로 옮기거나 뒤집어 어둡게 한 겹 더: 자락 사이로 밋밋한 속이 아니라 해진 천이 보이게"""
    q=D[f'{n}_{v}'];o=(2*JV[v]['hip'][0]-2*q['x0']-q['im'].shape[1]+dx,dy) if flip else (dx,dy);w=['sk']+[x for i in W for x in C.pc[i]]
    c=int(D[f'skB_{v}']['y0']+16*JV[v]['PX']/400-q['y0']-dy);m=f'{n}_{v}'      # 치마 뿌리보다 위로 솟은 몫은 잘라 둔다: 옷이 접혀 내려앉을 때 두건 뒤로 검은 톱니가 비어져 나오지 않게
    if c>0:m=f'{n}u{c}{"f" if flip else ""}_{v}';im=q['im'].copy();im[:c,:,3]=0;D[m]={**q,'im':im};at.box[m]=at.box[f'{n}_{v}']
    C.plate(m,v,SLOT[v],z,w,gs=26*JV[v]['PX']/400+2,rel=3,p=3.4,eps=9,fz=.01,flip=flip,off=o,tint=tint,name=f'u{n}_{v}');C.M.TI[-1][:,:3]*=np.array([1.03,.985,.955])      # 자락 사이로 비치는 속겹은 원화의 그늘처럼 조금 따뜻하게
for a in (('F','k2',['b2'],-.020,-4,-14,True),('F','k5',['b0'],-.016,6,-10,True),('F','k3',['b1'],-.012,-30,-52),('F','k3',['b1','b2'],-.024,6,-82,True),('F','k1',['b2'],-.028,-24,6,True),
          ('FA','k2',['b2'],-.020,-46,-6,True),('FA','k3',['b1'],-.012,30,-58),('FA','k3',['b1','b2'],-.024,-10,-30,True),('FA','k1',['b0'],-.028,36,46),
          ('B','k2',['b2'],-.020,-14,-10,True),('B','k3',['b1'],-.012,34,-64,True),('B','k5',['b0'],-.016,12,-8,True),('B','k4',['b0'],-.028,20,6,True),('B','k3',['b1','b2'],-.024,40,-44),
          ('SA','k2',['b1'],-.012,-36,50),('SA','k3',['b0','b1'],-.020,22,-52),('SA','k1',['b0'],-.028,-34,46),('SA','k3',['b2'],-.034,-22,26),
          ('BA','k2',['b1'],-.012,-16,54),('BA','k3',['b2'],-.020,-8,-30),('BA','k1',['b0'],-.028,-30,48),('BA','k3',['b1'],-.034,-24,-62)):under(*a[:2],*a[2:4],*a[4:])
suit('S',ZS);suit('SA',ZA);suit('F',ZF);suit('FA',ZFA);suit('B',ZB);suit('BA',ZBA)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import boss_mo as MO
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;C.M.GLOW=np.zeros(len(P9));json.dump(C.M.tag,open(OUT9+'/tags.json','w'))
    ta=dict(w=7.4,c=6.4,g=0,wind=.30,gm=.25,max=40,up=.55,taper=.92,fl=.015);bk=dict(w=8.2,c=6.6,g=0,wind=.30,gm=.25,max=17,up=.60,taper=.93,fl=.015);rb=dict(w=5.6,c=4.6,g=0,wind=.50,gm=.35,max=60,up=.8,taper=.94,floor=False);sl=dict(w=9.0,c=6.0,g=0,wind=.3,gm=.2,max=26,up=.55,taper=.95);cp=dict(w=9.0,c=7.5,g=0,wind=.2,gm=.15,max=6,up=.4,taper=.95)
    CH=[*[dict(b=C.pc[n],**bk) for n in BACK],*[dict(b=C.pc[n],**ta) for n in TAIL],*[dict(b=C.pc[n],**rb) for n in('rb1','rb2')],*[dict(b=C.pc[n],**sl) for n in('sR','sL')],dict(b=C.pc['cp'],**cp)];NCH=[*BACK,*TAIL,'rb1','rb2','sR','sL','cp']
    RS={v:C.rests(v,CH) for v in MO.VIS}
    for v in('SA','FA','BA'):   # 덮치는 원화로 바뀌는 순간 자락은 그 원화의 모양에서 새로 흐른다(이어 주는 굽힘은 bend 가 맡는다)
        for i,q in RS[v].items():
            if NCH[i][:2]!='rb':q['n']=1
    K=MO.SyKin(C,JV,ZT);clips,meta=MO.all_clips(K,RS,NCH);print('동작',len(clips),round(time.time()-t0,1),'초')
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2],k=.4,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('chest',.20,13,.32),('head',-.38,15,.24))},
        card=dict(rest=RS,keep='^hips',aim=.42,wind=dict(idle=.6,walk=1.3,death=.1,burst=2.2),grow=MO.GROW),paint=dict(puppet=1,card=1),hover=dict(r=.40,a=.34,y=1.25),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    X['shed']=MO.SHED;X['suns']=dict(uv=r4([*at.uv('spray',0.,0.),*at.uv('spray',1.,1.)]),clips=MO.SUNS);X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['tip','handR','k3_4' if 'k3_4' in R.J else 'k34','k23']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
