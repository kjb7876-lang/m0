"""R1808 진흙등 거미 — 2D 원화(R1452 02) 그대로의 입체. 앞 +Z, 석등 꼭대기까지 약 1.25m, 가장 낮은 발끝 y=0"""
import os,sys;sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../r1806'))   # 조각·물감·굽기 도구는 r1806 것을 같이 쓴다
from lib import *
from sw import SW
from mo import Rx,Ry,Rz
D_=math.radians
def lerp(a,b,t):return a*(1-t)+b*t
rs=np.random.RandomState(1808);R=Rig();M=Model()
R.add('root',V(0,0,0),V(0,.1,0));R.add('body',V(0,.52,0),V(0,.52,.2),'root');R.add('mound',V(0,.62,-.04),V(0,1.0,-.10),'body');R.add('lamp',V(-.03,1.03,-.14),V(-.03,1.24,-.14),'mound')
R.add('head',V(0,.60,.34),V(0,.56,.58),'body')
for s,q in (('L',1),('R',-1)):R.add('fang'+s,V(.080*q,.54,.585),V(.03*q,.25,.70),'head')
# 다리: 뿌리(몸)·무릎·마디·발끝. 넷씩 번갈아 딛도록 이름은 앞에서 뒤로 1~4
LEG={1:(V(.22,.50,.27),V(.440,.690,.49),V(.590,.37,.690),V(.655,0,.845),.084),2:(V(.28,.52,.10),V(.590,.715,.25),V(.815,.38,.355),V(.935,0,.43),.076),
     3:(V(.28,.53,-.10),V(.61,.735,-.23),V(.850,.39,-.36),V(.975,0,-.45),.074),4:(V(.21,.52,-.30),V(.45,.71,-.58),V(.61,.38,-.82),V(.69,0,-.985),.078)}
def leg(s,i):q=1 if s=='L' else -1;a,b,c,d,r=LEG[i];m=V(q,1,1);return a*m,b*m,c*m,d*m,r
for s in 'LR':
    for i in (1,2,3,4):
        a,b,c,d,r=leg(s,i);R.add(f'a{s}{i}',a,b,'body');R.add(f'b{s}{i}',b,c,f'a{s}{i}');R.add(f'c{s}{i}',c,d,f'b{s}{i}')
# ================= 물감 =================
def tone(*st):
    """세로 자리마다 다른 재질·밝기를 덧칠: (중심 v, 폭 v, 색, 세기)"""
    def f(o,H,W,hm,wm,r):
        v=((np.arange(H)+.5)/H)[:,None];n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=1.2,sigmaY=3.5);n=n/(n.std()+1e-6)*.10
        for c,w,col,k in st:
            d=(np.abs(v-c)/w+n);m=np.clip(1.35-d,0,1)[...,None]*k;l=(o@np.array([.3,.59,.11]))[...,None];o=o*(1-m)+np.array(col,np.float32)*(l/np.median(l))**.55*m
        return o
    return f
def hairs(o,H,W,hm,wm,r):
    """다리 털: 아래로 누운 짧은 획과 흰 점"""
    m=np.zeros((H,W),np.float32);sy,sx=H/hm,W/wm
    for _ in range(int(hm*wm/.000050)):
        y,x=r.rand()*H,r.rand()*W;L=r.uniform(.010,.022)*sy;dx=r.uniform(-.004,.004)*sx;v=1. if r.rand()<.42 else -1.
        cv2.line(m,(int(x),int(y)),(int(x+dx),int(y+L)),float(v),1,cv2.LINE_AA)
    k=1+.16*np.clip(m,-1,1);o=o*k[...,None]
    for _ in range(int(hm*wm/.0034)):
        y,x=int(r.rand()*H),int(r.rand()*W);cv2.ellipse(o,(x,y),(max(1,int(.0022*sx)),max(1,int(.0036*sy))),0,0,360,(184,164,148),-1,cv2.LINE_AA)
    return o
def seq(*f):
    def g(o,*a):
        for q in f:o=q(o.astype(np.float32).copy(),*a)
        return o
    return g
def chips(o,H,W,hm,wm,r):
    """다리에 말라붙은 주황빛 흙 조각"""
    m=np.zeros((H,W),np.uint8);sh=np.zeros((H,W),np.uint8)
    for _ in range(max(2,int(hm*wm/.012))):
        y,x=r.uniform(.12,.72)*H,r.rand()*W;n=8;a=np.sort(r.rand(n))*6.283;q=np.stack([x+np.cos(a)*r.uniform(.009,.020,n)*W/wm,y+np.sin(a)*r.uniform(.011,.026,n)*H/hm],1).astype(np.int32);cv2.fillPoly(m,[q],255,cv2.LINE_AA);cv2.fillPoly(sh,[q+[0,int(.004*H/hm)+1]],255,cv2.LINE_AA)
    a=(m/255.)[...,None];s_=(sh/255.)[...,None]*(1-a);l=(o@np.array([.3,.59,.11]))[...,None];return (o*(1-.55*s_))*(1-a)+np.array([182,140,108.])*(l/np.median(l))**.6*a
def scr(o,H,W,hm,wm,r):
    """집게: 세로 결과 밝은 긁힘"""
    m=np.zeros((H,W),np.float32)
    for _ in range(46):
        y,x=r.rand()*H*.8,r.rand()*W;L=r.uniform(.02,.06)*H/hm;cv2.line(m,(int(x),int(y)),(int(x+r.uniform(-.006,.006)*W/wm),int(y+L)),float(r.choice([-1.,-1.,1.])),1,cv2.LINE_AA)
    return o*(1+.30*np.clip(m,-1,1))[...,None]
WH=(240,226,208);DK=(66,46,40)
def flakes(o,H,W,hm,wm,r):
    """갈라진 흙: 굵은 금과 조각마다 다른 밝기, 금 아래쪽 밝은 턱"""
    n=max(6,int(hm*wm/.0052));p=r.rand(n,2)*[hm,wm];yy,xx=np.mgrid[0:H,0:W];yy=yy*hm/H;xx=xx*wm/W;ph=r.rand(8)*6.3
    yy=yy+.006*np.sin(xx*95+ph[0])+.003*np.sin(xx*230+ph[1]);xx=xx+.006*np.sin(yy*88+ph[2])+.003*np.sin(yy*210+ph[3])
    d=np.stack([np.hypot(yy-a,xx-b) for a,b in p],-1);i=np.argsort(d,-1)[...,:2];e=np.take_along_axis(d,i,-1);w=e[...,1]-e[...,0];k=.90+.20*r.rand(n)[i[...,0]]
    md=np.median(o.reshape(-1,3),0);o=o*.42+md*.58
    line=np.clip(1-w/.0050,0,1);lip=np.clip(1-np.abs(w-.011)/.006,0,1)*.12;return o*(k*(1-.70*line)+lip)[...,None]
P_mud=lambda g=1.,rim=.35:Paint(['mud1','mud3'],len_=.40,wid=.17,grain=.05,sat=.80,gain=g*.90,rim=rim,rimw=.010,fn=flakes)
P_wall=lambda g=1.:Paint(['wall1','wall2','wall1'],tint=(1.02,.98,.93),sat=.72,len_=.20,wid=.16,grain=.07,line=.35,gain=g,rim=.35,rimw=.008)
P_str=lambda g=1.:Paint(['strH1','strH2'],len_=.26,wid=.46,grain=.05,gain=g,rim=.30,rimw=.008)
P_belly=lambda g=1.:Paint('belly',len_=.30,wid=.14,grain=.08,line=.3,gain=g)
P_fur=lambda g=1.:Paint(['fur2','crown'],len_=.17,wid=.09,grain=.08,line=.5,gain=g)
P_hair=lambda g=1.:Paint(['white'],len_=.10,wid=.03,grain=.05,line=.25,gain=g)
# ================= 몸통 =================
MS=1.12
def ring(y,cx,cz,a,b,nu,sd,jag=0.,tilt=0.):
    r=np.random.RandomState(sd);th=np.linspace(-np.pi,np.pi,nu+1);k=1+.06*np.sin(3*th+sd)+.04*np.sin(5*th+2*sd)+jag*(r.rand(nu+1)-.5);k[-1]=k[0];p=np.stack([cx+np.sin(th)*a*k*MS,np.zeros(nu+1),cz+np.cos(th)*b*k*MS],1);p[:,1]=y+p[:,0]*tilt+jag*.12*(r.rand(nu+1)-.5)+.016*np.sin(2*th+.8)+.010*np.sin(5*th+1.7);p[-1]=p[0];return p
def skin(Rs,W,paint,cen,tag,dens=1.):
    P=np.array(Rs);O=P-np.array(cen,float);return M.add(P,W,paint,O,True,dens,tag)
Wm=lambda p,i,j:ramp(p[1],[(.50,'body'),(.68,'mound')])
nu=36;tl=.20
# 배 밑
skin([ring(.33,0,-.04,.02,.02,nu,1),ring(.335,0,-.04,.17,.22,nu,1),ring(.40,0,-.03,.30,.36,nu,2),ring(.50,0,-.02,.365,.42,nu,3),ring(.60,0,-.02,.375,.43,nu,4)][::-1],Wm,P_belly(.82),(0,.55,0),'belly')
# 지층: 층마다 아래로 조금 벌어지는 띠, 사이에 어두운 턱
LAY=[(.455,.560,.375,.430,.375,.430),(.535,.635,.405,.460,.395,.448),(.610,.700,.412,.464,.392,.440),(.675,.765,.402,.448,.375,.420),(.740,.830,.385,.428,.350,.396),(.800,.890,.362,.404,.325,.366),(.860,.940,.334,.372,.292,.328),(.910,.985,.300,.334,.252,.282),(.955,1.022,.258,.288,.205,.230),(.995,1.050,.208,.232,.150,.168)]
SC=[((150,112,92),.95),((214,160,122),1.06),((168,152,146),1.0),((196,120,82),1.0),((176,160,152),1.04),((206,160,128),1.0),((172,150,138),1.02),((198,136,102),1.0),((180,162,150),1.04),((208,166,134),1.04)]
def wash(col):
    c=np.array(col,np.float32)
    def f(o,H,W,hm,wm,r):
        l=(o@np.array([.3,.59,.11]))[...,None];m=float(np.median(l));o=o*.45+c*(l/m)*(m/float(c@np.array([.3,.59,.11])))*.55
        yy,xx=np.mgrid[0:H,0:W];yy=yy*hm/H;xx=xx*wm/W;ph=r.rand(4)*6.3;q=yy+.007*np.sin(xx*31+ph[0])+.004*np.sin(xx*73+ph[1])+.002*np.sin(xx*160+ph[2]);t=q/.021+ph[3];b=(np.floor(t)*.618+ph[0])%1;e=t%1
        return o*(.90+.19*b+.14*np.clip(1-e/.16,0,1)-.62*np.clip((e-.78)/.22,0,1))[...,None]
    return f
for n_,(y0,y1,a0,b0,a1,b1) in enumerate(LAY):
    cz=-.03-.012*n_;col,gg=SC[n_];pt=Paint(['strH1','strH2'],len_=.13,wid=.50,grain=.06,gain=gg*1.06,sat=.74,rim=.55,rimw=.012,line=.10,fn=wash(col))
    skin([ring(y1+.012,.0,cz,a1*.82,b1*.82,nu,30+n_,.03,tl),ring(y1,.0,cz,a1,b1,nu,30+n_,.05,tl),ring(lerp(y0,y1,.5),0,cz,(a0+a1)/2*1.03,(b0+b1)/2*1.03,nu,30+n_,.05,tl),ring(y0+.004,0,cz,a0*1.045,b0*1.045,nu,40+n_,.17,tl),ring(y0+.018,0,cz,a0*.86,b0*.86,nu,40+n_,.06,tl)],Wm,pt,(0,.50+.055*n_,-.03),'strata')
def terrace(cx,cz,a,b,y,h,sd,nu=28,tilt=0.,dome=.012,arc=None,drop=.55,g=1.):
    """갈라진 흙 윗면 + 무너진 절벽 + 처마처럼 나온 들쭉날쭉한 끝"""
    r=np.random.RandomState(sd);j=1+.20*(r.rand(nu+1)-.5);j[1::2]-=.05;j[-1]=j[0];th=np.linspace(-np.pi,np.pi,nu+1);wob=1+.13*np.sin(2*th+sd)+.12*np.sin(3*th+2.1*sd)+.07*np.sin(5*th+sd*.7);k=j*wob
    def rr(f,dy,jit=0.):
        p=np.stack([cx+np.sin(th)*a*f*k,np.full(nu+1,y+dy),cz+np.cos(th)*b*f*k],1);p[:,1]+=(p[:,0]-cx)*tilt;
        if jit:
            e=r.rand(nu+1)*jit;e[-1]=e[0];p[:,1]-=e
        p[-1]=p[0];return p
    c=V(cx,y-.2,cz);Wt=lambda p,i,j:{'mound':1.}
    # 윗면은 부채꼴이 아니라 평면 자리로 그림이 놓이도록 격자를 세로 줄로 짠다
    m=9;P=np.zeros((m,9,3))
    for i,v in enumerate(np.linspace(-1,1,m)):
        for q,u in enumerate(np.linspace(-1,1,9)):
            x,z=u*math.sqrt(max(0,1-v*v/2)),v*math.sqrt(max(0,1-u*u/2));t=math.atan2(x,z);f=math.hypot(x,z);kk=np.interp(t,th,k);P[i,q]=V(cx+x*a*kk*1.03,y+dome*(1-f*f)+x*a*tilt+.006*math.sin(9*x+7*z+sd),cz+z*b*kk*1.03)
    M.add(P,Wt,P_mud(g,.5),np.tile(Y,(m,9,1)),dens=1.15,tag='top')
    fl=np.where(np.arange(nu+1)%2==0,.045,-.055)*(.6+.8*r.rand(nu+1));fl[-1]=fl[0]
    def ff(f,dy,q,jit=0.):p=rr(f,dy,jit);c_=np.array([cx,0,cz]);d=(p-c_)*[1,0,1];p=p+d*(fl*q)[:,None];p[-1]=p[0];return p
    skin([rr(1.03,0),rr(1.05,-.018),ff(.965,-.034,.6),ff(1.02,-h*.42,1.),ff(1.15,-h*.76,1.2),ff(1.34,-h,1.5,h*drop)],Wt,P_wall(.95*g),c,'cliff')
# 꼭대기는 갈라진 흙 한 장만 낮게, 둘레에는 층 사이로 삐져나온 낮은 턱 몇 개만 둔다(세로로 깎인 벽이 보이지 않게)
terrace(-.030,-.130,.165,.140,1.058,.055,3,nu=26,tilt=.06,dome=.020,drop=.35,g=1.0)
for x,z,a_,b_,y,h,sd,t in ((.165,.150,.120,.085,.955,.055,5,.05),(-.215,.090,.095,.090,.930,.055,11,.24),(.060,-.370,.130,.070,.930,.055,17,.12),(-.285,-.180,.070,.100,.925,.055,21,.28),(.285,-.090,.070,.090,.965,.055,14,-.08),(-.050,.235,.080,.055,.890,.045,43,.16)):terrace(x,z,a_,b_,y,h,sd,nu=16,tilt=t,dome=.014,g=.97,drop=.35)
# ================= 석등 =================
lc=V(-.03,0,-.14);WL={'lamp':1.}
def rnd(y,r,n=16):th=np.linspace(-np.pi,np.pi,n+1);p=np.stack([lc[0]+np.sin(th)*r,np.full(n+1,y),lc[2]+np.cos(th)*r],1);p[-1]=p[0];return p
def window(o,H,W,hm,wm,r):
    x=(np.arange(W)+.5)/W*4%1;v=(np.arange(H)+.5)/H;m=np.clip((.36-np.abs(x-.5))/.03,0,1)[None]*np.clip((.21-np.abs(v-.47))/.05,0,1)[:,None];fr=np.clip((.43-np.abs(x-.5))/.03,0,1)[None]*np.clip((.31-np.abs(v-.47))/.05,0,1)[:,None]
    glow=1-np.abs(x-.5)*1.3;c=np.array([255,118,18.])[None,None]*(.72+.28*glow[None,:,None])+np.array([0,95,60.])*np.clip(glow-.62,0,1)[None,:,None]*2;o=o*(1-.72*fr[...,None]);return o*(1-m[...,None])+c*m[...,None]
LY=.028
rd=lambda y,r,n=16:rnd(y+LY,r,n)
skin([rd(1.118,.078),rd(1.110,.100),rd(1.070,.103),rd(1.030,.099),rd(1.008,.084)],WL,Paint('lbody',len_=.11,wid=.10,grain=.06,gain=1.5,fn=window,ao=.35),lc+V(0,1.09,0),'lampbody',2.4)
skin([rd(1.128,.112),rd(1.122,.120),rd(1.112,.120),rd(1.106,.095)],WL,Paint('lbody',len_=.05,wid=.10,grain=.06,gain=1.3),lc+V(0,1.14,0),'lampring',1.6)
skin([rd(1.180,.022),rd(1.170,.050),rd(1.150,.090),rd(1.130,.126),rd(1.120,.133),rd(1.117,.085)],WL,Paint('roof',len_=.12,wid=.07,grain=.10,crack=.5,cell=.028,gain=.74,rim=.25),lc+V(0,1.12,0),'lamproof',1.8)
skin([rd(1.222,.003,8),rd(1.216,.016,8),rd(1.200,.022,8),rd(1.186,.017,8),rd(1.176,.024,8)],WL,Paint('roof',len_=.1,wid=.08,grain=.08,gain=.70),lc+V(0,1.22,0),'knob',1.4)
# 흙더미를 위로 더 세운다: 허리(.60) 위로 갈수록 늘린다
MK=.24
for p in M.parts:
    if p['tag'] in ('strata','cliff','top'):y=p['P'][...,1];y+=MK*np.maximum(0,y-.60)
    elif p['tag'].startswith('lamp') or p['tag']=='knob':p['P'][...,1]+=MK*(1.03-.60)
for q in (R.J,R.T):q['lamp']=q['lamp']+V(0,MK*(1.03-.60),0)
# ================= 다리 =================
def tuft(p,d,n,L,w,W,g=1.,white=True,nv=3,curl=.25):
    d=nz(d);n=nz(n-d*(n@d));x=np.cross(d,n);t=np.linspace(0,1,nv);C=p+np.outer(t*L,d)-np.outer(curl*L*t**2,n);h=np.array([1.,.7,.03])*w*.5;return sheet(M,C,np.tile(x,(nv,1)),np.tile(n,(nv,1)),h,h,W,P_hair(g) if white else P_fur(g),nc=2,bulge=0,tag='tuft')
for s in 'LR':
    for i in (1,2,3,4):
        a,b,c,d,r=leg(s,i);r*=1.12;A,B,C=f'a{s}{i}',f'b{s}{i}',f'c{s}{i}';rr_=np.random.RandomState(100*i+(s=='L'));up=nz(V((b-a)[0],0,(b-a)[2]))
        # 허벅지: 몸에서 굵게 나와 무릎 위로 둥글게
        k=b+V(0,.018,0);c1=[a-up*.05,lerp(a,k,.35)+V(0,.012,0),lerp(a,k,.75)+V(0,.022,0),k,k+up*.045-V(0,.030,0)]
        tube(M,c1,[r*1.02,r*1.12,r*1.08,r*1.02,r*.80],lambda t,A=A,B=B:ramp(t,[(.02,'body'),(.18,A),(.78,A),(1.02,B)]),Paint(['leg3'],len_=.17,wid=.12,around=1,grain=.08,line=.25,gain=.74,fn=seq(hairs,tone((.60,.030,WH,.58),(.71,.030,WH,.46),(.655,.018,DK,.5)))),nu=12,nv=14,tag='coxa',up=np.cross(up,Y))
        out=lerp(b,c,.5)+up*.035
        tube(M,[b+V(0,.006,0)-up*.01,lerp(b,c,.22)+up*.040,out+up*.012,lerp(b,c,.80)+up*.024,c],[r*.84,r*1.10,r*1.10,r*.96,r*.86],lambda t,B=B,C=C:ramp(t,[(.90,B),(1.03,C)]),Paint(['leg3'],tint=(1.02,.99,.96),sat=.95,len_=.20,wid=.13,around=1,grain=.07,line=.15,gain=.84,fn=seq(hairs,chips,tone((.95,.045,WH,.58),(.885,.012,DK,.45),(.30,.10,(190,140,104),.25),(.62,.08,(190,140,104),.3)))),nu=12,nv=15,tag='tibia',up=np.cross(up,Y))
        e=d+V(0,.004,0);j3=lerp(c,d,.60)
        tube(M,[c-(c-b)*.03,lerp(c,j3,.35)+up*.012,j3+up*.006],[r*.66,r*.76,r*.64],lambda t,C=C:{C:1.},Paint(['low','leg3'],len_=.16,wid=.11,around=1,grain=.08,line=.25,gain=.78,fn=seq(hairs,tone((.94,.05,WH,.34)))),nu=11,nv=8,tag='low',up=np.cross(up,Y))
        tube(M,[j3-(j3-c)*.04+up*.006,lerp(j3,d,.45)+up*.012,e],[r*.50,r*.42,.003],lambda t,C=C:{C:1.},Paint('claw',len_=.18,wid=.09,around=1,grain=.06,line=.2,gain=1.0),nu=9,nv=8,tag='claw',up=np.cross(up,Y))
        for n_,(p,dr,rad,bn,m) in enumerate(((b,nz(c-b),r*1.0,B,7),(c,nz(d-c),r*.78,C,6))):   # 마디마다 흰 털
            x=nz(np.cross(dr,X if abs(dr[0])<.8 else Z));y=np.cross(dr,x)
            for q in range(m):
                g=2*math.pi*(q+.5*rr_.rand())/m;o=x*math.cos(g)+y*math.sin(g);tuft(p+o*rad*.86-dr*.012*(n_==1),dr*1.+o*.42,o,.055+.02*rr_.rand(),.030,{bn:1.},.80)
        for q in range(5):    # 바깥쪽 잔가시
            t=.18+.15*q;p=lerp(b,c,t);o=nz(up*(.6+.8*rr_.rand())+np.cross(up,Y)*(rr_.rand()-.5)*2.2);tuft(p+up*.025+o*r*.92,nz(c-b)*.8+o*.65,o,.040,.020,{B:1.},.90,False)
# ================= 머리 =================
WHd=lambda p,i,j:ramp(p[2],[(.26,'body'),(.38,'head')])
HR=[(.24,.71,.02,.02),(.25,.71,.22,.15),(.33,.70,.250,.172),(.44,.665,.245,.176),(.54,.635,.210,.152),(.600,.610,.155,.118),(.635,.595,.02,.02)]
nh=18;P=[]
for z,y,a,b in HR:
    th=np.linspace(-np.pi,np.pi,nh+1);p=np.stack([np.sin(th)*a,y+np.cos(th)*b*np.where(np.cos(th)<0,.95,.86),np.full(nh+1,z)],1);p[-1]=p[0];P.append(p)
P=cat(np.array(P).reshape(len(P),-1),np.linspace(0,len(P)-1,13)).reshape(13,nh+1,3);M.add(P,WHd,Paint(['crown','white','crown'],fn=hairs,len_=.16,wid=.09,around=2,grain=.10,line=.55,gain=.86,tint=(1,.92,.86)),P-np.array([0,.62,.40]),True,1.3,'head')
def surf(th,z):
    zz=np.array([h[0] for h in HR]);y,a,b=(np.interp(z,zz,[h[k] for h in HR]) for k in (1,2,3));n=V(math.sin(th)/a,math.cos(th)/b,0);n=nz(nz(n)+V(0,0,1.1*smooth((z-.38)/.2)));return V(math.sin(th)*a,y+math.cos(th)*b*(.95 if math.cos(th)<0 else .86),z),n
r=np.random.RandomState(5)
for k in range(120):   # 얼굴 둘레의 거친 털: 이마·볼·턱
    th=D_(r.uniform(-150,150));z=r.uniform(.36,.605);p,n=surf(th,z)
    if abs(th)<D_(70) and z>.52 and r.rand()<.7:continue
    d=n*.75+V(0,-.25,.55)+V(math.sin(th)*.5,0,0);tuft(p-n*.008,d,n,.075+.05*r.rand(),.034,WHd(p,0,0),.95+.2*r.rand(),white=r.rand()<.45,curl=.15)
def eyep(o,H,W,hm,wm,rr):
    v,u=np.mgrid[0:H,0:W]/np.array([H,W]).reshape(2,1,1);o=np.full((H,W,3),(17,12,12),np.float32);h=np.exp(-((u-.42)/.07)**2-((v-.36)/.09)**2)[...,None];q=np.exp(-((u-.60)/.10)**2-((v-.66)/.12)**2)[...,None];return o*(1-h)+np.array([250,240,225.])*h+np.array([88,58,40.])*q*.6
def ball(c,ax,rad,W,paint,tag,nu=10,nv=6,k=1.,dens=1.):
    ax=nz(ax);x=nz(np.cross(Y,ax));y=np.cross(ax,x);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i,e in enumerate(np.linspace(-.35,math.pi/2,nv)):   # 바깥 반구를 위아래 줄로: u 는 가로, v 는 세로
        pass
    # 눈은 앞에서 본 격자 한 장으로 볼록하게(그림의 빛점이 제자리에 온다)
    m=7;P=np.zeros((m,m,3));O=np.zeros_like(P)
    for i,v in enumerate(np.linspace(1,-1,m)):
        for j,u in enumerate(np.linspace(-1,1,m)):
            a_,b_=u*math.sqrt(1-v*v/2),v*math.sqrt(1-u*u/2);h=math.sqrt(max(0,1-min(1,a_*a_+b_*b_)));o=x*a_+y*b_+ax*h*k;P[i,j]=c+o*rad;O[i,j]=o
    return M.add(P,W,paint,O,dens=dens,tag=tag)
EY=[(.064,.640,.624,.056,.22),(.158,.655,.572,.040,.72),(.214,.692,.488,.031,1.25),(.124,.580,.606,.022,.6),(.108,.722,.572,.020,.5)]
for q in (1,-1):
    for x,y,z,rad,yw in EY:
        ax=V(math.sin(yw)*q,.18,math.cos(yw));c=V(x*q,y,z);ball(c-ax*rad*.35,ax,rad*1.28,{'head':1.},P_fur(.62),'socket',k=.45);ball(c,ax,rad,{'head':1.},Paint('claw',len_=.1,wid=.1,fn=eyep,ao=.25,grain=0),'eye',dens=1.6)
# 집게 턱: 굵게 내려와 안으로 휜다. 안쪽에 톱니
for s,q in (('L',1),('R',-1)):
    c=[V(.082*q,.565,.550),V(.106*q,.490,.625),V(.122*q,.395,.678),V(.090*q,.300,.708),V(.022*q,.232,.715)];W={'fang'+s:1.}
    tube(M,c,[.064,.090,.086,.052,.004],lambda t,W=W:ramp(t,[(.02,'head'),(.16,'fang'+s)]) if t<.16 else W,Paint(['fang'],sat=.95,tint=(1.0,.96,.93),len_=.24,wid=.13,around=1,grain=.06,line=.20,gain=.86,fn=scr),nu=12,nv=16,tag='fang',flat=.86)
    for k in range(5):
        t=1.35+.52*k;p=cat(np.array(c),np.array([t]))[0];rad=np.interp(t,range(5),[.064,.090,.086,.052,.004]);o=nz(V(-q,-.1,.15));tuft(p+o*rad*.80,o+V(0,-.35,0),V(0,.2,1),.030,.030,W,.62,False,curl=0)
    for k in range(9):   # 턱 옆 흰 수염
        p=V((.150+.022*(k%3))*q,.545-.030*(k//3),.580-.035*(k%3));tuft(p,V(.35*q,-1,.30+.1*(k%2)),V(q,.1,.6),.150-.014*(k//3),.036,{'head':1.},1.05)
if __name__=='__main__':
    import time,collections;t0=time.time();P,N,F=M.mesh();print('꼭짓점',len(P),'삼각형',len(F),'뼈',len(R.order),'키',P[:,1].max().round(3),'바닥',P[:,1].min().round(4),'폭',np.ptp(P[:,0]).round(2),np.ptp(P[:,2]).round(2));c=collections.Counter()
    for p in M.parts:c[p['tag']]+=len(p['F'])
    print(c.most_common(30));ao=ao_bake(P,N,F)
    img,D,_=build_atlas(M,SW,(2048,1024),ao=ao,gain=float(os.environ.get('GAIN','1.07')),key=nz(V(-.35,.80,.50)));Image.fromarray(img).save('paint.png');img=untone(img);clips=None
    if '--static' not in sys.argv:
        import motion;clips=motion.author(R)
    print('화소/m',round(D),write_glb('spider.glb',R,M,P,N,F,img,clips),os.path.getsize('spider.glb'),round(time.time()-t0,1))
