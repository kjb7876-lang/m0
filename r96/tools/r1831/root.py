"""대수문장 02 — 원화 조각 인형(카드). 묶음: 0 광배(늘 보임), 1 S 서기, 2 W 걷기, 3 SR 낮은 준비(무릎 꿇은 K 도 같은 조각), 4 SA 찌르기, 5 F, 6 FR, 7 FA, 8 B, 9 BR, 10 BA, 11 지팡이, 12 뒤에서 본 약통, 13 S 의 발"""
from paths31 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time,json
from joints import V as JV,CV
t0=time.time()
if os.environ.get('FAST'):      # 조각을 새로 다듬지 않고 가장 최근 것으로 동작만 빨리 본다
    import glob as G9;D={}
    for f in sorted(G9.glob(OUT9+'/cache/*.pkl'),key=os.path.getmtime):n=os.path.basename(f).rsplit('_',1)[0];D[n]=f
    D={f'{n}_{v}':PCS.whole(n,pickle.load(open(D[f'{n}_{v}'],'rb'))) for v in PCS.JP for n in PCS.table(v) if f'{n}_{v}' in D}
else:D=PCS.allp()
print('조각',len(D),round(time.time()-t0,1),'초')
VIS=('S','W','SR','SA','F','FR','FA','B','BR','BA');SLOT={v:i+1 for i,v in enumerate(VIS)};SLOT.update(K=3,H=0,P=11,T=12,Sf=13)
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};VW['C']=View(CV['PX'],CV['cx'],CV['gy'])
def cut(n,poly):
    p=dict(D[n]);im=p['im'].astype(np.float32).copy();m=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(m,[np.round(np.array(poly,float)-[p['x0'],p['y0']]).astype(np.int32)],255,cv2.LINE_AA);im[...,3]*=1-m/255.;p['im']=im;D[n]=p
if 'gown_FA' in D:cut('gown_FA',[(255,640),(478,520),(500,520),(488,546),(470,563),(430,583),(380,612),(330,641),(296,664),(255,684)])
def patch(n,poly,dx,dy,al=None):
    """홈이나 얼룩을 바로 옆 결로 덮는다(원화 칸)"""
    if n not in D:return
    p=dict(D[n]);im=p['im'].astype(np.float32).copy();h,w=im.shape[:2];m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.round(np.array(poly,float)-[p['x0'],p['y0']]).astype(np.int32)],255,cv2.LINE_AA);m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),.9)[...,None];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);c=cv2.remap(im,xx+dx,yy+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);a=np.maximum(im[...,3:],0)/255;k=np.where(a<.6,(m>.35).astype(np.float32),m);im[...,:3]=im[...,:3]*(1-k)+c[...,:3]*k;im[...,3:]=np.maximum(im[...,3:],np.minimum(c[...,3:],255*(m>.35)));p['im']=im;D[n]=p
patch('tail_SA',[(252,640),(296,627),(318,622),(322,640),(258,658)],6,20);patch('shinL_SR',[(264,866),(310,862),(314,896),(292,906),(266,896)],30,-34)
if 'slvR_W' in D:D['slvR_W']=PCS.whole('slvR',{**D['slvR_W'],'im':D['slvR_W']['im'].copy()},.35)
def prune(n,r=5):
    """실처럼 가는 자락 끝을 걷는다: 늘어날 때 끊겨 허공의 점이 되고, 게임 크기에서는 어차피 한 점보다 가늘다"""
    if n not in D:return
    p=dict(D[n]);im=p['im'].astype(np.float32).copy();a=(im[...,3]>110).astype(np.uint8);k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r,r));o=cv2.morphologyEx(a,cv2.MORPH_OPEN,k);o=cv2.dilate(o,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r+2,r+2)));im[...,3]*=(cv2.GaussianBlur(o.astype(np.float32),(0,0),.7)>.4);p['im']=im;D[n]=PCS.whole(n.rsplit('_',1)[0],p,.06)
for n in list(D):
    if n.rsplit('_',1)[0] in('tail','slvR','man'):prune(n,9 if n.startswith('tail_') and n[5:] not in('F','FR','FA') else 5)
import core as CO;CO.cores(D)
for n in list(D):      # 어두운 지역에서 회색으로 죽던 자주 보석: 보석 자리만 빛깔을 짙게
    if n.startswith('wpn'):
        p=dict(D[n]);im=p['im'].astype(np.float32).copy();c=im[...,:3];g=np.clip((np.minimum(c[...,0],c[...,2])-c[...,1]*1.12)/26,0,1);g=cv2.GaussianBlur(g,(0,0),1.6)[...,None];y=(c@np.array([.30,.59,.11],np.float32))[...,None];im[...,:3]=np.clip(c*(1-g)+(y+(c-y)*1.55)*np.array([1.10,.92,1.12])*g,0,255);p['im']=im;D[n]=p
ZH=.235;UP=math.tan(EL)
exec(open(HERE9+'/rig.py').read())
# ================= 그림 =================
SC=dict(S=.74,W=.64,SR=.66,SA=.66,F=.74,FR=.62,FA=.64,B=.68,BR=.58,BA=.58,C=.80)
def scale(n):
    p,v=n.rsplit('_',1);k=SC[v];return min(1.,k*(.80 if p=='tail' else 1.22 if p in('head','spk') else 1.1 if p in('tk','man','gA','gB') else 1.))
def lift(im,g=.90,top=1.4):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
def staff():
    """c0 의 지팡이: 살짝 굽은 자루를 곧게 펴고, 게임 크기에서도 실선으로 사라지지 않게 자루만 1.3배 굵게"""
    p=dict(D['wpn_C']);im=p['im'];h,w=im.shape[:2];cy=np.array([270,362,436,517,614,703,799,888,936],float);cx=np.array([729,717,705.5,696,684,673,662.6,655,651],float);a,b=np.array([728.,270.]),np.array([651.,936.]);yy,xx=np.mgrid[0:h,0:w].astype(np.float32);Y=yy+p['y0'];X=xx+p['x0'];ln=a[0]+(Y-a[1])/(b[1]-a[1])*(b[0]-a[0]);bow=np.interp(Y,cy,cx);t=np.clip((Y-300)/60,0,1);k=1+.30*t;sx=np.where(Y>270,(X-ln)/k+ln+(bow-ln)*t,X);lim=np.where(Y>690,5.2,np.where(Y>395,8.,99.));lim=np.where((Y>300)&(Y<395),7.6,lim)
    al=im[...,3:]/255;c=cv2.remap(np.dstack([im[...,:3]*al,im[...,3]]),(sx-p['x0']).astype(np.float32),yy,cv2.INTER_LINEAR);A=c[...,3:]/255;d=np.abs(sx-np.where(Y>270,ln+(bow-ln)*t,X));A=A*np.clip((lim-d)/1.2+.5,0,1)[...,None];p['im']=np.dstack([np.clip(c[...,:3]/np.maximum(c[...,3:]/255,.02)*np.array([1.18,1.14,1.10]),0,255),A*255]).astype(np.float32);return p
D['wpn_C']=staff()
def rim():
    """광배 테: c0 의 가까운 테에 새겨진 눈금을 펴서 한 조각으로"""
    a=PCS.pic('C');p,q=np.array([541.,130.5]),np.array([600.,152.]);d=q-p;L=np.linalg.norm(d);d/=L;n=np.array([-d[1],d[0]]);v,u=np.mgrid[0:40,0:150]/np.array([39.,149.])[:,None,None];bow=-1.6*4*u*(1-u)*0;X=(p[0]+d[0]*u*L+n[0]*(v*13-6.5+bow)).astype(np.float32);Y=(p[1]+d[1]*u*L+n[1]*(v*13-6.5+bow)).astype(np.float32);c=cv2.remap(a[...,:3],X,Y,cv2.INTER_CUBIC);e=np.clip(np.minimum(v,1-v)*9,0,1)[...,None];c=c*.62+c.mean((0,1),keepdims=True)*.38;c=np.clip(c*np.array([.80,.70,.60])+np.array([2,0,0]),0,255);return c*(.62+.38*e),np.ones(c.shape[:2])
c_,m_=rim();at.put('rim',c_.astype(np.uint8),m_)
def slash():
    """지팡이가 지나간 자리: 자루와 보석의 빛깔을 길게 끌고 결마다 다른 길이로 갈라지게(새 그림을 만들지 않는다)"""
    im=D['wpn_C']['im'].astype(np.float32);x0,y0=D['wpn_C']['x0'],D['wpn_C']['y0'];a,b=np.array([718.,354.]),np.array([800.,150.]);d=b-a;L=np.linalg.norm(d);d/=L;n=np.array([-d[1],d[0]]);H_,W_=200,64;rs=np.random.RandomState(5);u=np.linspace(.0,1.,W_);P9=np.zeros((W_,3),np.float32);A9=np.zeros(W_,np.float32)
    for s in np.linspace(-16,16,17):
        x=(a[0]+d[0]*u*L+n[0]*s-x0).astype(np.float32)[None];y=(a[1]+d[1]*u*L+n[1]*s-y0).astype(np.float32)[None];c=cv2.remap(im,x,y,cv2.INTER_LINEAR)[0];P9+=c[:,:3]*c[:,3:]/255;A9+=c[:,3]/255
    P9/=np.maximum(A9[:,None],1.);k=np.interp(np.arange(W_),np.linspace(0,W_-1,15),rs.rand(15));k2=np.interp(np.arange(W_),np.linspace(0,W_-1,31),rs.rand(31));v=np.linspace(0,1,H_)[:,None];e=np.sin(np.pi*np.linspace(.02,.98,W_))**.55;ln=.45+.55*(.6*k+.4*k2);m=e*np.clip((ln-v)/.30,0,1)*(.55+.45*k2);c=np.repeat(P9[None],H_,0)*1.15+16;return np.clip(c,0,255),np.clip(m,0,1)
def thin(n,v,x0,pad=1.6):
    p=dict(D[n]);im=p['im'].astype(np.float32).copy();h,w=im.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X,Y=xx+p['x0'],yy+p['y0'];S=np.array(PCS.STF[v],float);d=np.full((h,w),1e9,np.float32)
    for a,b in zip(S[:-1],S[1:]):
        u=b[:2]-a[:2];t=np.clip(((X-a[0])*u[0]+(Y-a[1])*u[1])/max(u@u,1e-6),0,1);r=a[2]+(b[2]-a[2])*t+pad;d=np.minimum(d,np.hypot(X-a[0]-t*u[0],Y-a[1]-t*u[1])-r)
    k=np.clip(.5-d,0,1);k=np.where(X>x0,1.,k);im[...,3]*=k;p['im']=im;D[n]=p
if 'wpn_FA' in D:print('FA 지팡이 줄',PCS.STF['FA'][:3],PCS.STF['FA'][-2:],D['wpn_FA']['x0'],D['wpn_FA']['im'].shape);thin('wpn_FA','FA',672)
c_,m_=slash();at.put('slash',c_.astype(np.uint8),m_,lo=60)
def half(n,xc):
    p=dict(D[n]);k=int(xc-p['x0']);p.update({z:p[z][:,:k].copy() for z in('im','h','u')});xs=np.nonzero((p['im'][...,3]>8).any(0))[0];p.update({z:p[z][:,:xs.max()+3] for z in('im','h','u')});D[n]=p
half('tail_F',560)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,slot=None,src=None,bind=None,**k):
    n,src=src if isinstance(src,tuple) else (n,src);q=f'{n}_{src or v}'
    if q not in D:return
    sv=bind or src or v;tv=slot or v;V9=tv if tv in JV else v
    if (sv!=V9) and isinstance(W,dict) and len(W)==1:   # 다른 원화에서 빌린 조각: 깊이만큼 올려 둔 몫(눈높이 18도)이 뼈가 도는 각도에 끌려가지 않게 미리 되돌린다
        b=next(iter(W));L=np.array([0,z*UP]);d=R2(C.mat(sv,b)[0]-C.mat(V9,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    C.plate(q,sv,SLOT[tv],z,W,**{**dict(gs=19,kh=.6),**k})
pc=C.pc;SF=dict(rel=4,p=3.2,eps=11)
def suit(v,Z,skip=(),src={},tint={},slot=None):
    def Q(n,W,**k):
        if n not in skip and n in Z:P(n,v,Z[n],W,slot=slot,src=src.get(n),**({'tint':tint[n]} if n in tint else {}),**k)
    Q('tube',['chest']+pc['hz'],rel=2,p=3,eps=9,gs=13);Q('tk',{'tk':1.},gs=15);[P(n,v,Z['tk']+.012,{n:1.},slot=slot,gs=12,kh=0) for n in('gA','gB') if 'tk' in Z];Q('tail',['hips']+pc['c2']+pc['c3'],**SF,gs=18)
    Q('slvR',['foreR']+pc['sl'],rel=2,p=3,eps=8,gs=14)
    for s in 'RL':
        Q('arm'+s,{'arm'+s:1.},fz=.02);Q('fore'+s,{'fore'+s:1.},fz=.015,gs=15);Q('hand'+s,{'hand'+s:1.},gs=12);Q('th'+s,['th'+s,'hips'],rel=2,fz=.02);Q('shin'+s,{'sh'+s:1.},fz=.015);Q('foot'+s,{'ft'+s:1.})
    Q('gown',['chest','spine','hips']+pc['c0']+pc['c1'],**SF,gs=18,fz=.015);Q('man',['chest']+pc['cp'],rel=4,p=3.2,eps=14,fz=.03);Q('head',{'head':1.},gs=14);Q('spk',{'sp':1.},gs=12)
# 깊이(보는 쪽이 +). 옆모습: 빈팔이 가깝고 지팡이 팔이 멀다
Z0=dict(tube=-.17,tk=-.15,armR=-.14,tail=-.12,slvR=-.095,foreR=-.08,shinL=-.075,footL=-.065,shinR=-.06,footR=-.05,gown=-.02,foreL=.055,handL=.06,armL=.078,head=.06,man=.115,spk=.262,handR=.315)
suit('S',Z0,src=dict(armR='SA'),skip=('footR',),tint=dict(armR=.72));P('footR','S',Z0['footR'],{'ftR':1.},slot='S')
suit('W',Z0,src=dict(armR='SA'),skip=('shinL','footL'),tint=dict(armR=.72))
for n,b in(('shin','sh'),('foot','ft')):P(n+'R','W',Z0[n+'L'],{b+'L':1.},slot='W',bind='Wl',tint=.80,name=n+'L_Wm',fz=.015)
ZR={**Z0,'armR':-.06,'foreR':-.045,'thR':-.045,'shinR':-.075,'footR':-.065,'shinL':-.118,'footL':-.10};suit('SR',ZR,src=dict(armR='SA'),tint=dict(shinL=.82,footL=.84,armR=.80))
ZA={**Z0,'armL':-.05,'foreL':-.06,'handL':-.045,'armR':.075,'foreR':.055,'thR':-.045,'shinR':-.075,'footR':-.065,'shinL':-.145,'footL':-.14};suit('SA',ZA,tint=dict(shinL=.82,footL=.84))
F9=dict(tube=-.17,tail=-.12,tk=-.10,slvR=-.03,shinR=-.075,footR=-.07,shinL=-.05,footL=-.045,gown=-.02,armR=.035,foreR=.045,handL=.045,foreL=.05,armL=.065,man=.095,head=.12,spk=.262,handR=.315)
q=D['tail_F'];
suit('F',F9,src=dict(armR='BA'),skip=('footR','tail'),tint=dict(armR=.8));P('tail','F',F9['tail'],['hips']+pc['c2'],**SF,gs=18);P('tail','F',F9['tail']-.01,['hips']+pc['c3'],**SF,gs=18,flip=True,off=(2*521-2*q['x0']-q['im'].shape[1],6),tint=.84,name='tailR_F')
for n,b in(('shin','sh'),('foot','ft')):P(n+'L','F',F9[n+'R'],{b+'R':1.},slot='F',bind='Fr',tint=.80,name=n+'R_Fm',fz=.015)
suit('FR',F9,src=dict(armR='BA'),tint=dict(armR=.8,footR=.85))
suit('FA',{**F9,'armR':.14,'foreR':.16,'wpn':.285},tint=dict(footR=.85));
P('man','FA',.02,{'chest':1.},src='FR',tint=.86,name='man_FAm')
_a,_c=C.mat('FA','wpn')[0],C.mat('C','wpn')[0];_L=np.array([0,.285*UP]);_d=R2(_a-_c)@_L-_L;P('wpn','FA',.285,{'wpn':1.},gs=22,off=(_d[0]*VW['FA'].PX,-_d[1]*VW['FA'].PY))
B9=dict(tube=.13,tail=-.12,slvR=-.03,shinR=-.075,footR=-.07,shinL=-.05,footL=-.045,gown=-.02,armR=.035,foreR=.045,handL=.045,foreL=.05,armL=.065,head=.055,man=.09,spk=.262,handR=.315)
suit('B',B9,src=dict(armR='BA'),skip=('footR',),tint=dict(armR=.8))
for n,b in(('shin','sh'),('foot','ft')):P(n+'L','B',B9[n+'R'],{b+'R':1.},slot='B',bind='Br',tint=.80,name=n+'R_Bm',fz=.015)
suit('BR',{**B9,'thR':-.045});suit('BA',B9,skip=('head','handR'));P('handR','BA',.315,{'handR':1.},off=(-6,6),gs=12);P('head','BA',B9['head'],{'head':1.},src='B',bind='Bh',gs=14)
for v in('S','SR','SA','F','FR'):P('med',v,.045 if v in('S','SR','SA') else .06,{'md0':1.},slot=v,src='C',bind='Cm'+v,gs=11)
P('wpn','C',.285,{'wpn':1.},slot='P',src='C',gs=26);P('wpn','C',-.135,{'wpn':1.},slot='BA',src='C',gs=26,name='wpn_BAm')      # 등을 보인 채 앞으로 뻗으면 지팡이는 몸 너머에 있다
q=D['tka_C'];TX=2*q['x0']+q['im'].shape[1]
P('tka','B',.165,{'tk':1.},slot='T',src='C',bind='Ct',gs=15);P('tka','B',.165,{'tk':1.},slot='T',src='C',bind='Cu',gs=15,flip=True,name='tkb_C')
q9=D['gA_C'];P('gA','B',.178,{'gC':1.},slot='T',src='C',bind='Ct',gs=12,kh=0);P('gA','B',.178,{'gD':1.},slot='T',src='C',bind='Cu',gs=12,kh=0,flip=True,off=(TX-2*q9['x0']-q9['im'].shape[1],0),name='gB_C')
def wheel():
    """진짜로 도는 수레바퀴 광배: 납작한 고리(윗면·바깥 벽·안쪽 벽)와 살 여섯. 쉬는 자세에서는 카드 평면에 누운 원이고, 뼈가 눕히고 돌린다"""
    J=R.J['halo'];n=48;RO,RI,HW=.240,.197,.032;ph=np.arange(n+1)*2*math.pi/n;u=np.abs(((ph/(math.pi/3))%1.)*2-1);cs,sn=np.cos(ph),np.sin(ph);z0=np.zeros(n+1);W=[{'halo':1.}]*(2*(n+1))
    def strip(r0,z_0,r1,z_1,v0,v1,N0,ti):
        A=np.c_[r0*cs,r0*sn,z0+z_0];B_=np.c_[r1*cs,r1*sn,z0+z_1];P_=np.vstack([A,B_])+J;m=n+1;F=[]
        for i in range(n):F+=[(i,i+1,m+i),(i+1,m+i+1,m+i)]
        C.M.add(P_,np.array(F),at.uv('rim',.10+.80*np.r_[u,u],np.r_[np.full(m,v0),np.full(m,v1)]),W,np.vstack([N0,N0]),(ti,)*3,0.,'halo',slot=0)
    up=np.c_[z0,z0,z0+1];out=np.c_[cs,sn,z0]
    strip(RI,0,RI,-HW,.40,.20,-out*.8+up*.6,.70);strip(RO,0,RO,-HW,.60,.80,out*.9+up*.45,.96);strip(RI,.001,RO,.001,.20,.66,up,1.16)
    hb=.034;ho=.056;strip(hb,0,hb,-HW*.7,.40,.20,-out*.8+up*.6,.66);strip(ho,0,ho,-HW*.7,.60,.80,out*.9+up*.45,.92);strip(hb,.001,ho,.001,.20,.66,up,1.12)      # 살이 모이는 가운데 고리(꼭대기 축이 지나던 구멍): 광배가 떨어졌을 때 살이 허공에 뜨지 않는다
    for k in range(6):
        a=k*math.pi/3+math.pi/6;d=np.array([math.cos(a),math.sin(a),0]);t=np.array([-d[1],d[0],0]);w=.0085;r0,r1=.05,RI+.004;P_=np.array([d*r0-t*w,d*r0+t*w,d*r1-t*w*1.3,d*r1+t*w*1.3])+J-np.array([0,0,.012]);C.M.add(P_,np.array([(0,2,1),(1,2,3)]),at.uv('rim',np.array([.1,.1,.9,.9]),np.array([.3,.5,.3,.5])),[{'halo':1.}]*4,np.repeat(up[:1],4,0),(1.0,)*3,0.,'spoke',slot=0)
wheel()
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import boss_mo as MO
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    # 유리통과 보석은 스스로 빛난다(공격 준비 때 밝아지고 쓰러지면 꺼진다): 꼭짓점 둘레의 빛깔로 고른다
    ix=np.clip((U*np.array([at.W,at.H])).astype(int),0,[at.W-1,at.H-1]);sm=cv2.blur(at.im[...,:3].astype(np.float32),(9,9));cc_=sm[ix[:,1],ix[:,0]];tags=np.concatenate([np.full(len(p),i) for i,p in enumerate(C.M.P)]);tn=[t if isinstance(t,str) else t[0] for t in C.M.tag] if len(C.M.tag)==len(C.M.P) else None
    gr=np.clip((cc_[:,1]-np.maximum(cc_[:,0],cc_[:,2])*.98)/22,0,1);ge=np.clip((np.minimum(cc_[:,0],cc_[:,2])-cc_[:,1]*1.25)/40,0,1);nm=np.array(['' if tn is None else tn[i] for i in tags]);hal9=(nm=='halo')|(nm=='spoke');GW=np.where(np.char.startswith(nm.astype(str),'tk'),gr*.30,0.)+np.where(np.char.startswith(nm.astype(str),'g')&(np.char.find(nm.astype(str),'gown')<0),.66,0.)+np.where(np.char.startswith(nm.astype(str),'wpn'),ge*.55,0.)
    GW=np.where(hal9,.20,GW)
    print('빛나는 꼭짓점',int((GW>.2).sum()),{k:int(((GW>.2)&(nm==k)).sum()) for k in set(nm[GW>.2])})
    # 보기마다 원화의 진홍이 조금씩 다르다(옆은 주홍, 앞은 자주, 뒤는 갈색 쪽) → 잰 값으로 한 빛깔에 모은다. 몸을 돌릴 때 색이 튀지 않는다
    HUE={**{k:(.985,.985,1.03) for k in(1,2,3,4)},**{k:(1.02,1.05,.955) for k in(5,6,7)},**{k:(1.01,.94,.95) for k in(8,9,10)}};SL9=C.M.slot
    for ti,sl in zip(C.M.TI,SL9):q=np.array(HUE.get(int(np.ravel(sl)[0]),(1,1,1)));ti[:,:3]=np.clip(ti[:,:3]*.76*q,0,1)
    C.M.SET=SL;C.M.GLOW=GW;json.dump(C.M.tag,open(OUT9+'/tags.json','w'));K=MO.KinK(C);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    RS={v:C.rests(v,CH) for v in (*VIS,'K')}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,14,.36),('chest',.18,14,.34),('neck',-.10,15,.30),('head',-.24,16,.28),('armR',.18,11,.26),('armL',.24,10,.26),('foreR',.12,10,.24),('foreL',.16,9,.24),('halo',.30,8,.20))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.30,grow=MO.GROW,wind=dict(idle=.55,walk=1.0,death=.15,burst=1.6)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.17,w=.12),names=dict(footL='ftL',footR='ftR'),feathers=[])
    d9=(R.T['wpn']-R.J['wpn'])/np.linalg.norm(R.T['wpn']-R.J['wpn']);uv=r4([*at.uv('slash',.03,0.),*at.uv('slash',.97,1.)]);HK=np.array(MO.TIP);l9=R2(-C.mat('C','wpn')[0])@np.array([0,.285*UP]);L9=np.array([l9[0],l9[1],.285])      # 갈고리 끝(쥔 자리에서), 자루 판이 놓인 깊이만큼의 몫
    X['blade']=dict(b='wpn',p=r4(d9*.16+L9),q=r4(HK+L9),window=.085,cap=.42,only=1,soft=dict(atk1=.35,atk2=.72,cast=.001,idle=.001,walk=.001,hit=.001,death=.001),head=[1.10,1.02,1.0],tail=[.72,.50,.56],strands=[dict(uv=uv,v=[.25,1.0],w=[.80,1.0],len=1.,a=.95),dict(uv=uv,v=[.05,.55],w=[.45,.70],len=.7,a=.45)])
    X['suns']=dict(uv=r4([*at.uv('rim',.4,.4),*at.uv('rim',.6,.6)]),clips={})
    X['reach']={'wpn':r4(HK+L9),'handR':r4(R.T['handR']-R.J['handR']),'handL':r4(R.T['handL']-R.J['handL'])}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
