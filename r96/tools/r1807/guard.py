"""R1807 악마화 나무의 침식 근위 — 2D 원화(R1395 046) 그대로의 입체.
짓는 동안은 채찍 팔이 +X(거울 자리)이고, 파일을 쓸 때 좌우를 뒤집어 원화처럼 오른팔(-X)로 만든다. 앞 +Z, 키 약 1.9m"""
from lib import *
from sw import SW,HEAD
from mo import Rx,Ry,Rz
S_=.0053;D_=math.radians
def pf(x,y,z=0.):return V(-(x-268)*S_,(488-y)*S_,z)
def lerp(a,b,t):return a*(1-t)+b*t
rs=np.random.RandomState(1807);R=Rig();M=Model()
R.add('root',V(0,0,0),V(0,.1,0));R.add('hips',V(0,.98,-.02),V(0,1.08,-.02),'root');R.add('spine',V(0,1.08,-.02),V(0,1.22,-.01),'hips');R.add('chest',V(0,1.22,-.01),V(0,1.44,.0),'spine')
R.add('neck',V(-.05,1.43,.05),V(-.125,1.52,.17),'chest');R.add('head',V(-.135,1.54,.20),V(-.18,1.54,.38),'neck')
R.add('clavL',V(.05,1.40,.0),V(.20,1.40,.02),'chest');R.add('armL',V(.20,1.40,.02),V(.40,1.11,.02),'clavL');R.add('foreL',V(.40,1.11,.02),V(.49,.86,.06),'armL');R.add('handL',V(.49,.86,.06),V(.50,.80,.08),'foreL')
R.add('clavR',V(-.07,1.38,.0),V(-.25,1.35,.03),'chest');R.add('armR',V(-.25,1.35,.03),V(-.36,1.11,.01),'clavR');R.add('foreR',V(-.36,1.11,.01),V(-.42,.94,.09),'armR');R.add('handR',V(-.42,.94,.09),V(-.41,.86,.13),'foreR')
FG={'a':(V(.455,.82,.09),V(.400,.68,.135),V(.352,.55,.105),.027),'b':(V(.475,.80,.10),V(.435,.62,.145),V(.392,.44,.095),.030),'c':(V(.50,.80,.10),V(.500,.61,.13),V(.478,.42,.07),.030),'d':(V(.53,.81,.07),V(.560,.63,.09),V(.550,.46,.03),.027),'e':(V(.53,.83,.03),V(.590,.70,.02),V(.612,.55,-.03),.023)}
for k,(a,b,c,r) in FG.items():m=lerp(b,c,.5);R.add('f'+k+'0',a,b,'handL');R.add('f'+k+'1',b,m,'f'+k+'0');R.add('f'+k+'2',m,c,'f'+k+'1')
LG={'L':(V(.100,.96,-.02),V(.190,.55,.075),V(.235,.125,-.02)),'R':(V(-.105,.96,-.02),V(-.200,.55,.075),V(-.230,.125,-.02))}
for s,q in (('R',-1),('L',1)):
    h,k,a=LG[s];R.add('thigh'+s,h,k,'hips');R.add('shin'+s,k,a,'thigh'+s);R.add('foot'+s,a,V(a[0]+.01*q,.03,.10),'shin'+s);R.add('toe'+s,V(a[0]+.01*q,.03,.10),V(a[0]+.015*q,.02,.2),'foot'+s)
R.add('cwA0',V(.12,1.44,-.05),V(.20,1.84,-.12),'chest');R.add('cwA1',V(.20,1.84,-.12),V(.36,1.60,-.44),'cwA0')
R.add('cwB0',V(-.12,1.44,-.04),V(-.17,1.76,-.10),'chest');R.add('cwB1',V(-.17,1.76,-.10),V(-.30,1.54,-.32),'cwB0')
for i,(p,q) in enumerate(((V(.0,1.22,-.17),V(.0,1.02,-.34)),(V(.0,1.02,-.13),V(.0,.80,-.24)))):R.add(f'bk{i}0',p,q,('chest','hips')[i])
# ================= 물감 =================
RT=['root1','root2','root3','root4','root5','root6']
def moss(k=.3,c=(1.0,1.03,.80)):
    def f(o,H,W,hm,wm,r):
        n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),8);n=np.clip(n/(n.std()+1e-6)-.2,0,1)[...,None]*k;return o*(1-n)+o*np.array(c)*1.12*n
    return f
def calm(k=.62,m=.20):
    def f(o,H,W,hm,wm,r):
        md=np.median(o.reshape(-1,3),0);l=(o@np.array([.3,.59,.11],np.float32))[...,None];o=o*(1-k)+md*k*(.55+.45*l/max(20.,np.median(l)))
        u=((np.arange(W)+.5)/W)[None]*6.283;v=((np.arange(H)+.5)/H*hm)[:,None];ph=r.rand()*6;q=np.sin(u*2+v*7+ph)*.6+np.sin(u*5-v*4+ph*2)*.4;q=1+.16*q-.16*np.exp(-((np.sin((u+v*5+ph)*.5))/.16)**2);o=o*q[...,None];return moss(m)(o,H,W,hm,wm,r)
    return f
def P_root(g=1.,k=.10,**a):return Paint(RT,**{**dict(len_=.46,wid=.14,around=1,grain=.01,line=.16,gain=g*1.30,sat=.86,top=3.2,tint=(1.0,.99,.93),fn=calm(.80,k)),**a})
def P_str(g=1.):return Paint(['str1','str2','str3'],len_=.36,wid=.13,grain=.07,line=.65,gain=g*.92,sat=.8,fn=moss(.10))
def P_plate(g=1.,rim=.45):return Paint(['plate1','plate2','plate3','plate2'],len_=.26,wid=.12,grain=.08,line=.30,crack=.28,cell=.11,gain=g*1.05,sat=.86,rim=rim,rimw=.007,side=1.2,fn=moss(.18,(1.0,1.04,.86)))
def P_spk(g=1.):return Paint(['str2','str3','root6','plate3'],len_=.26,wid=.09,grain=.10,line=.42,gain=g,rim=.30,rimw=.006,side=1.,fn=moss(.3))
P_dark=lambda g=1.:Paint('dark',len_=.14,wid=.08,grain=.12,gain=g)
# ================= 조각 도구 =================
def root(ctrl,rad,W,seed,nu=6,nv=16,paint=None,tag='root',wob=.010,flat=1.,tip=None,dens=1.):
    r=np.random.RandomState(seed);c=np.asarray(ctrl,float);c=c+r.normal(size=c.shape)*wob*np.r_[0,np.ones(len(c)-2),0][:,None];ph=r.rand()*6
    return tube(M,c,rad,W,paint or P_root(.9+.2*r.rand()),nu=nu,nv=nv,tag=tag,flat=flat,tip=tip,dens=dens,bump=lambda th,v:1+.14*np.sin(3*th+8*v+ph)+.10*np.sin(2*th-15*v+ph*2)+.10*math.sin(23*v+ph))
def spike(p,d,n,L,w,W,seed,paint=None,nv=6,curl=-.35,tag='spike',droop=0.):
    """끝이 뾰족한 껍질 조각: 골이 진 잎처럼 휘어 내려간다"""
    r=np.random.RandomState(seed);d=nz(d);n=nz(n-d*(n@d));x=np.cross(d,n);t=np.linspace(0,1,nv);C=p+np.outer(t*L,d)+np.outer(curl*L*t**2,n)+np.outer(droop*L*t**2,V(0,-1,0));q=np.interp(t,[0,.25,.6,.85,1],[.55,1.,.72,.34,.02])*w*.5;hl=q*(1-.30*r.rand(nv));hr=q*(1-.30*r.rand(nv))
    return sheet(M,C,np.tile(x,(nv,1)),np.tile(n,(nv,1)),hl,hr,W,paint or P_spk(.86+.3*r.rand()),nc=3,bulge=.22,tag=tag)
# ================= 몸통 =================
TR=[(1.55,.055,.055,.03),(1.46,.135,.115,.0),(1.34,.190,.152,-.005),(1.20,.112,.100,-.01),(1.07,.068,.066,-.02),(.97,.092,.080,-.02),(.88,.06,.055,-.02)]
ys=[t[0] for t in TR][::-1];ip=lambda y,k:np.interp(y,ys,[t[k] for t in TR][::-1])
def body(a,y,k=1.,off=0.):return V(math.sin(a)*(ip(y,1)*k+off),y,ip(y,3)+math.cos(a)*(ip(y,2)*k+off))
WY=lambda y:ramp(-y,[(-1.30,'chest'),(-1.14,'spine'),(-1.00,'hips')])
loft(M,[(V(0,y,z),a*.66,b*.66,X,Z) for y,a,b,z in TR],lambda v:WY(np.interp(v*6,range(7),[t[0] for t in TR])),P_dark(.85),nu=12,nv=10,tag='core')
n=8
for i in range(n):
    a0=2*math.pi*(i+.25)/n;tw=(1.25 if i%2 else -.95)+.25*rs.normal();lay=1.04 if i%2 else .92;T=np.linspace(0,1,8);yy=1.54-.66*T;c=[body(a0+tw*t+.18*math.sin(5*t+i),y,lay*(1+.05*math.sin(7*t+i*2))) for t,y in zip(T,yy)]
    root(c,np.array([.026,.050,.052,.042,.034,.036,.022]),lambda t:WY(1.54-.66*t),10+i,nu=7,nv=20,tag='torso',paint=P_root(1.10 if i%2 else .96))
for i in range(6):
    a0=2*math.pi*(i+.6)/6;T=np.linspace(0,1,7);c=[body(a0+1.7*t*(1 if i%2 else -1),1.50-.58*t,.80) for t in T];root(c,[.012,.022,.024,.018,.016,.010],lambda t:WY(1.50-.58*t),30+i,nv=14,tag='torso',paint=P_root(.62))
# ================= 다리: 엮인 뿌리가 발가락까지 한 줄로 =================
for s,q in (('L',1),('R',-1)):
    h,k,a=LG[s];th,sh,ft,to='thigh'+s,'shin'+s,'foot'+s,'toe'+s;m=5;AX=np.array([h+V(-.045*q,.08,0),lerp(h,k,.45)+V(.022*q,0,.012),k+V(-.012*q,.03,.012),lerp(k,a,.45)+V(.020*q,0,-.016),a+V(0,.01,0)]);RA=[.060,.100,.074,.070,.066]
    tube(M,AX,[.030,.022,.026,.012,.022],lambda t:ramp(t,[(.04,'hips'),(.16,th),(.44,th),(.58,sh),(.92,sh),(1.02,ft)]),P_dark(.85),nu=8,nv=11,tag='legcore')
    toes=[(-52,.225,.034),(-14,.300,.041),(26,.290,.040),(72,.230,.034),(168,.180,.034)]
    for i in range(m):
        ta,tl,tr=toes[i];ta=D_(ta*q);end=ta;tw=(4.6 if i%2 else -3.9);T=np.linspace(0,1,10);lay=1.06 if i%2 else .84;c=[]
        for t in T:
            C=cat(AX,np.array([t*4]))[0];r_=np.interp(t*4,range(5),RA)*lay;r_*=1+.13*math.sin(15*t+i*2.3);g=end-tw*(1-t)+.35*math.sin(9*t+i*1.7);c.append(C+V(math.sin(g)*r_,0,math.cos(g)*r_*1.04))
        d=V(math.sin(ta),0,math.cos(ta));o=V(a[0],0,a[2]);side=V(d[2],0,-d[0]);w_=.025*math.sin(i*2.1)
        c+=[o+d*.115+Y*.062,o+d*(.115+.45*(tl-.115))+side*w_+Y*.040,o+d*tl+side*w_*.4+Y*.012];n_=len(c)
        rr=np.interp(np.linspace(0,1,n_),[0,.15,.45,.70,.82,.93,1],[.022,.039,.034,.031,tr*.96,tr*.62,.005])
        yc=np.array([p[1] for p in c]);fz=max(0,d[2])
        def W(t,yc=yc,n_=n_,fz=fz):
            y=cat(yc[:,None],np.array([t*(n_-1)]))[0,0];w=ramp(-y,[(-.99,'hips'),(-.90,th),(-.62,th),(-.46,sh),(-.20,sh),(-.09,ft)])
            return w if t<.86 or fz<.3 else mix((1-.8*fz*float(smooth((t-.86)/.12)),w),(.8*fz*float(smooth((t-.86)/.12)),{to:1.}))
        root(c,rr,W,100+i+20*(q>0),nu=7,nv=30,tag='legroot',wob=.006,paint=P_root(1.06 if i<4 else .95))
    for i in range(5):   # 정강이와 허벅지에서 삐져나온 가시
        y_=(.80,.66,.44,.33,.24)[i];g=D_((140,-150,170,-120,120)[i]);C=lerp(h,k,(.96-y_)/.41) if y_>.55 else lerp(k,a,(.55-y_)/.425);d=V(math.sin(g),0,math.cos(g));spike(C+d*.07,d*.55+V(0,-1,0),d,.13,.055,{th if y_>.55 else sh:1.},150+i+10*(q>0))
for s,q in (('L',1),('R',-1)):   # 허리에서 허벅지로 넘어가는 뿌리
    h,k,a=LG[s];th='thigh'+s
    for i,g0 in enumerate((-20,35,85,130,-160)):
        g=D_(g0*q);d=V(math.sin(g),0,math.cos(g));g2=g+.9*(1 if i%2 else -1);d2=V(math.sin(g2),0,math.cos(g2))
        root([body(g*.6,1.16,.85),body(g,1.03,.95),h+V(0,-.02,0)+d*.070,h+V(.012*q,-.14,.02)+d2*.100,h+V(.012*q,-.27,.05)+d2*.080],[.010,.020,.026,.024,.006],lambda t:ramp(t,[(.05,'spine'),(.28,'hips'),(.45,'hips'),(.75,th)]),170+i+10*(q>0),nv=16,tag='hiproot')
# ================= 채찍 팔 =================
sL,eL,wL=R.J['armL'],R.J['foreL'],R.J['handL'];axis=np.array([V(.09,1.42,-.02),sL+V(.0,.01,0),lerp(sL,eL,.5)+V(.012,0,0),eL+V(.006,0,0),lerp(eL,wL,.5),wL,V(.50,.80,.08)]);AR=np.array([.070,.098,.088,.078,.074,.066,.052]);AW=lambda t:ramp(t,[(.02,'chest'),(.14,'clavL'),(.27,'armL'),(.42,'armL'),(.56,'foreL'),(.76,'foreL'),(.90,'handL')])
tube(M,axis,AR*np.array([.55,.5,.36,.30,.22,.22,.35]),AW,P_dark(.85),nu=8,nv=13,tag='armcore')
_,A2,U2=frames(cat(axis,np.linspace(0,6,40)))
def armpt(t,ang,k=1.):
    i=int(round(np.clip(t*39,0,39)));c=cat(axis,np.array([t*6]))[0];r=np.interp(t*6,range(7),AR)*k;return c+(A2[i]*math.cos(ang)+U2[i]*math.sin(ang))*r
fk_=list(FG)
for i in range(8):
    f=fk_[i%5];a,b,c_,r=FG[f];thin=i>=5;off=V(0,0,0) if not thin else V(*(np.random.RandomState(i).normal(size=3)*.022))+V(0,.03,-.03)
    out=a-lerp(eL,wL,.85);i_=int(.86*39);ang1=math.atan2(out@U2[i_],out@A2[i_]);tw=(4.2 if i%2 else -3.6);lay=1.04 if i%2 else .80;T=np.linspace(0,.86,9);pts=[armpt(t,ang1-tw*(1-t/.86)+.2*math.sin(7*t+i),lay*(1+.05*math.sin(9*t+i))) for t in T]
    e=lerp(b,c_,.8 if thin else 1.)+off;pts+=[a+off*.5,lerp(a,b,.5)+off*.7+V(0,0,.010),b+off,lerp(b,c_,.55)+off+V(0,0,.008),e];n_=len(pts);k=.62 if thin else 1.
    rr=np.interp(np.linspace(0,1,n_),[0,.15,.38,.60,.74,.88,1],[.024,.037,.031,r*1.02,r*.92,r*.56,.004])*k
    root(pts,rr,(lambda t,f=f:AW(t/.545*.86) if t<.545 else ramp(t,[(.545,'handL'),(.66,'f'+f+'0'),(.76,'f'+f+'0'),(.84,'f'+f+'1'),(.94,'f'+f+'2')])),200+i,nv=30,tag='whip',wob=.004,paint=P_root(1.10 if not thin else 1.),dens=1.1)
for i,(t,g) in enumerate(((.30,200),(.42,150),(.52,230),(.62,170),(.72,215))):
    g=D_(g);p=armpt(t,g,.9);d=nz(p-cat(axis,np.array([t*6]))[0]);spike(p,d*.6+V(.1,-1,-.1),d,.15-.012*i,.05,AW(t),230+i)
# ================= 짧은 팔과 갈퀴 손 =================
sR,eR,wR=R.J['armR'],R.J['foreR'],R.J['handR'];ax2=np.array([V(-.10,1.40,.0),sR,lerp(sR,eR,.5)-V(.01,0,0),eR,lerp(eR,wR,.5),wR,wR+V(.005,-.07,.035)]);A3=np.array([.060,.080,.066,.062,.068,.058,.044]);AWR=lambda t:ramp(t,[(.02,'chest'),(.14,'clavR'),(.28,'armR'),(.42,'armR'),(.56,'foreR'),(.78,'foreR'),(.90,'handR')])
tube(M,ax2,A3*.72,AWR,P_dark(.85),nu=8,nv=12,tag='armcore');_,B2,C2=frames(cat(ax2,np.linspace(0,6,40)))
for i in range(6):
    a0=2*math.pi*i/6;tw=3.2 if i%2 else -2.7;lay=1.03 if i%2 else .84;T=np.linspace(0,1,8);pts=[]
    for t in T:j=int(round(t*39));c=cat(ax2,np.array([t*6]))[0];r=np.interp(t*6,range(7),A3)*lay;g=a0+tw*t;pts.append(c+(B2[j]*math.cos(g)+C2[j]*math.sin(g))*r)
    root(pts,[.018,.029,.027,.029,.028,.022],AWR,260+i,nv=18,tag='armR',paint=Paint(['claw','root3','claw'],len_=.30,wid=.09,around=1,grain=.09,line=.5,gain=1.0,fn=moss(.3)))
hd=nz(V(.10,-.80,.45))
for i,(o,l) in enumerate(((-.045,.17),(-.015,.20),(.018,.19),(.048,.15))):
    p=wR+hd*.03+X*o;root([p,p+hd*.07+V(o*.3,0,.022),p+hd*.13+V(o*.2,0,.030),p+hd*l+V(0,-.012,-.028)],[.026,.027,.021,.004],{'handR':1.}.copy and (lambda t:{'handR':1.}),280+i,nu=6,nv=11,tag='claw',wob=.002,paint=Paint('claw',len_=.2,wid=.06,around=1,grain=.08,line=.4,gain=1.05))
p=wR+hd*.02+V(.045,0,.01);root([p,p+V(.035,-.04,.045),p+V(.030,-.09,.085)],[.022,.020,.004],lambda t:{'handR':1.},288,nv=8,tag='claw',wob=.002,paint=Paint('claw',len_=.2,wid=.06,around=1,gain=1.05))
# ================= 어깨 껍질 덮개 =================
def cowl(pr,W,seed,nu=17,nv=13,jag=.34,tag='cowl',g=1.,fr=.6):
    """pr: 줄마다 (u=0,.5,1) 세 점. 어깨에서 솟아 꼭대기를 넘고 뒤·바깥으로 처진다"""
    r=np.random.RandomState(seed);Q=np.array(pr,float);us=np.linspace(0,1,nu);L=np.stack([cat(q,us*2) for q in Q]);jj=1-jag*r.rand(nu);jj[1::2]*=.80;jj[0]*=.9;P=np.zeros((nv,nu,3));k=len(Q)-1
    for j in range(nu):
        t=np.linspace(0,1,nv);lim=k*(.62+.38*jj[j]);P[:,j]=cat(L[:,j],t*lim)
    cen=P.mean((0,1))-V(0,.30,0);O=P-cen
    P=P+nz(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)))*(np.sin(np.arange(nu)*1.9+seed)[None,:,None]*.016*np.linspace(.3,1,nv)[:,None,None])
    def split(i0,i1,paint,tg,off):
        q=P[i0:i1];N=nz(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)))[i0:i1];N=N*np.sign((N*O[i0:i1]).sum());M.add(q+N*off,lambda p,i,j:W((i+i0)/(nv-1)),paint,O[i0:i1],tag=tg)
    e=round(nv*fr);split(0,e,P_str(.98*g),tag,0.);split(e-2,nv,P_plate(.90*g),tag+'top',.010)      # 솟는 줄기 / 지붕 껍질
    split(e-3,nv-1,P_dark(1.7),tag+'in',-.012)
    return P
WA=lambda v:ramp(v,[(.05,'chest'),(.35,'cwA0'),(.60,'cwA0'),(.95,'cwA1')]);WB=lambda v:ramp(v,[(.05,'chest'),(.35,'cwB0'),(.60,'cwB0'),(.95,'cwB1')])
def trim_(pr,fx,ky=1.,y0=1.40):   # 바깥 끝을 당겨 날개로 보이지 않게, 작은 쪽은 낮게
    return [[V(p[0]*(1-(1-fx)*c/2*min(1,i/2)),y0+(p[1]-y0)*(ky if i else 1),p[2]) for c,p in enumerate(q)] for i,q in enumerate(pr)]
def lean(pr,a,y0=1.40,z0=-.08):   # 구부정한 자세에서 제자리로 오도록 미리 뒤로 젖혀 짓는다
    o=V(0,y0,z0);return [[o+powr_(a,min(1,i/2))@(p-o) for p in q] for i,q in enumerate(pr)]
powr_=lambda a,k:Rx(-a*k)
def fan(rows,ax,cup=.05):
    """줄마다 (가운데, 폭): 가운데가 바깥으로 볼록한 부채의 세 점"""
    ax=nz(V(*ax));C=np.array([r[0] for r in rows],float);T=nz(np.gradient(C,axis=0));o=[]
    for c,t,(_,w) in zip(C,T,rows):n=nz(np.cross(ax,t));n=n if n[2]<0 or n[1]>0 else -n;o.append([c-ax*w*.5,c+n*cup*w/.3,c+ax*w*.5])
    return o
AP=V(.050,1.700,-.060)
def capxyz(a,r):
    """버섯 갓 하나: a 방위(0 = 앞), r 0~1. 큰 쪽은 채찍 팔(+X) 쪽, 앞 챙은 얼굴 위로 나온다"""
    c,s=math.cos(a),math.sin(a);e=((max(s,0)*.500)**2+(max(-s,0)*.440)**2+(max(c,0)*.330)**2+(max(-c,0)*.420)**2)**.5
    dr=.030*max(c,0)+.150*max(-c,0)**1.0+(.105*max(s,0)+.165*max(-s,0));p=AP+V(s*e*r,.075*s*r-dr*r**2.6+(.020*math.sin(3*a+.7)+.010*math.sin(7*a))*r-.030*math.exp(-(r/.22)**2),c*e*r);return p
def CW(p,r):
    f=float(smooth((p[0]+.16)/.36));k=float(smooth((r-.45)/.6));b=max(0,.55-r)
    return mix((b,{'chest':1.}),((1-b)*f*(1-k),{'cwA0':1.}),((1-b)*f*k,{'cwA1':1.}),((1-b)*(1-f)*(1-k),{'cwB0':1.}),((1-b)*(1-f)*k,{'cwB1':1.}))
def twin(q,LP,BS,Wf,seed,tw,g=1.,nf=9,nb=7):
    """나팔처럼 벌어져 솟은 줄기 부채(BS → LP)와 그 끝을 덮은 처마. LP 는 처마 마루(안쪽 꼭대기 → 바깥 뒤 끝), BS 는 등과 어깨의 밑동"""
    r=np.random.RandomState(seed);F=lambda p:V(p[0]*q,p[1],p[2]);LP=np.array([F(p) for p in LP]);BS=np.array([F(p) for p in BS]);n=17;u=np.linspace(0,1,n);L=cat(LP,u*(len(LP)-1));B0=cat(BS,u*(len(BS)-1));cen=V(.0,1.42,-.05)
    out=np.array([nz(V(q*.50,.0,-.87)) for _ in u]);bow=lambda v:.055*np.sin(np.pi*min(1,max(0,v))**.8)
    def fan(uu,v,off=0.):
        a=cat(L,np.array([uu*(n-1)]))[0];b=cat(B0,np.array([uu*(n-1)]))[0];p=b+(a-b)*v+V(q*.50,-.35,-.87)*bow(v);return p-V(q*.50,0,-.87)*off
    vv=np.linspace(0,1,9);P=np.array([[fan(x,v)+V(-q*.50,0,.87)*(.012*math.sin(j*2.3+seed)*v) for j,x in enumerate(u)] for v in vv]);O=np.tile(V(-q*.50,.1,.87),(9,n,1))
    M.add(P,lambda p,i,j:Wf(vv[i]),P_str(1.05*g),O,tag='fan');M.add(P-O*.022,lambda p,i,j:Wf(vv[i]),P_str(.92*g),-O,tag='fanback')
    for side,m_,o_ in ((1,nf,.016),(-1,nb,-.036)):      # 밑동에서 처마 밑까지 부챗살처럼 벌어지는 뿌리
        for i in range(m_):
            x=(i+.5)/m_+.02*r.normal();T=np.linspace(0,1,6);c=[fan(np.clip(x+(.04*math.sin(6*t+i)),0,1),-.10+1.06*t,o_) for t in T];root(c,np.array([.016,.024,.022,.018,.014,.007])*(1.12 if i%2 else .92),lambda t:Wf(t),seed*10+i+50*(side<0),nu=5,nv=11,tag='rib',wob=.004,paint=P_root((1.06 if i%2 else .90)*g))
    # 처마: 마루를 따라 접힌 큰 껍질. 앞 처마는 부채 앞으로, 뒤 처마는 뒤로 처진다
    jf=1-.30*r.rand(n);jf[1::2]*=.70;jb=1-.26*r.rand(n);jb[1::2]*=.74;tp=np.interp(u,[0,.10,.50,.85,1],[.42,.92,1.,.80,.34]);sv=np.linspace(-1,1,13);P=np.zeros((13,n,3));O=np.zeros_like(P);T=nz(np.gradient(L,axis=0));fr=V(-q*.50,0,.87)
    for j in range(n):
        nn=nz(np.cross(T[j],fr));nn=nn if nn[1]>0 else -nn
        for i,z in enumerate(sv):
            w=tw*tp[j]*(jf[j] if z>0 else jb[j]*1.70)*(abs(z)**1.0);k=1. if abs(z)<.6 else 1.;P[i,j]=L[j]+nn*(.034-(.74*w*abs(z)**1.7 if z>0 else 1.12*w*abs(z)**1.35))+fr*z*w*((1.02-.20*abs(z)) if z>0 else (.84-.30*abs(z)))+T[j]*(.10*w*z*z*(u[j]-.35)*2)+T[j]*(.010*math.sin(5*z+j));O[i,j]=nn+fr*z*1.1
    P=P+nz(O)*(np.sin(np.arange(n)*1.8+seed)[None,:,None]*.010*np.abs(sv)[:,None,None])
    M.add(P,lambda p,i,j:Wf(1.05),P_cap(1.16*g,.85),O,tag='roof');M.add(P-nz(O)*.020,lambda p,i,j:Wf(1.05),P_dark(1.35),-O,tag='roofin')
    for z_,m_ in ((12,7),(0,7)):      # 처마 끝에서 뾰족하게 늘어진 자락
        for i in range(m_):
            j=int(round((i+.5)/m_*(n-1)));p=P[z_,j]*.35+P[abs(z_-3),j]*.65;d=nz(P[z_,j]-P[abs(z_-3),j]);nr=nz(O[abs(z_-2),j]);spike(p,d+V(0,-.45,0)+T[j]*.30,nr,tw*(.50+.35*r.rand())*tp[j]+.03,.085,Wf(1.05),seed*30+i+z_,P_cap((.90+.16*r.rand())*g,.7),nv=5,curl=.10,tag='eave')
    for i in range(9):       # 처마 위에 겹친 껍질
        x=.08+.84*(i%5)/4+.05*r.normal();sd_=1 if i<5 else -1;j=int(round(np.clip(x,0,1)*(n-1)));p=P[6+sd_*1,j];d=nz(P[6+sd_*5,j]-P[6+sd_*1,j])+T[j]*.25;nr=nz(O[6+sd_*3,j]);spike(p+nr*.014,d,nr,tw*(.80+.35*r.rand())*tp[j]+.03,.15,Wf(1.05),seed*20+i,P_cap((1.02+.18*r.rand())*g,.8),nv=6,curl=-.30,tag='scale')
WA=lambda v:ramp(v,[(.10,'chest'),(.40,'cwA0'),(.72,'cwA0'),(1.0,'cwA1')]);WB=lambda v:ramp(v,[(.10,'chest'),(.40,'cwB0'),(.72,'cwB0'),(1.0,'cwB1')])
def P_cap(g=1.,rim=.7):return Paint(['plate1','plate2','plate3','plate2'],len_=.24,wid=.17,grain=.03,line=.12,crack=.07,cell=.12,side=1.1,gain=g*1.20,top=2.6,sat=.90,rim=rim,rimw=.012,fn=moss(.18,(1.0,1.05,.80)))
twin( 1,[(.050,1.945,-.085),(.180,1.945,-.165),(.365,1.810,-.250),(.560,1.550,-.290)],[(.015,1.400,-.040),(.050,1.380,-.105),(.105,1.340,-.130),(.150,1.290,-.120)],WA,41,.265)
twin(-1,[(.105,1.790,-.100),(.200,1.790,-.160),(.330,1.690,-.215),(.460,1.450,-.240)],[(.020,1.370,-.050),(.060,1.350,-.105),(.110,1.320,-.120),(.140,1.270,-.110)],WB,57,.195,.96,7,6)
# 구부정한 등: 갓과 목 사이를 메우는 굵은 뿌리 뭉치
for i in range(7):
    f=i/6;x=lerp(-.13,.15,f);c_=1-abs(f-.5)*1.1;root([V(x*.5,1.12,-.10),V(x*.9,1.28,-.18-.03*c_),V(x,1.42,-.18-.03*c_),V(x*.95,1.52,-.10-.02*c_),V(x*.8-.02,1.55,.02),V(x*.6-.03,1.47,.10)],[.012,.034,.042,.040,.034,.010],lambda t:WY(1.12+.43*min(1,t*1.5)) if t<.3 else {'chest':1.},640+i,nv=18,tag='hump',paint=P_root(.96+.1*(i%2)))
def hook(p,out,L,w,W,seed,rise=.55,drop=1.5,paint=None,nv=10,nc=5):
    """갈고리 껍질: 몸에서 위·바깥으로 솟았다가 끝이 아래로 꺾인다. 등은 볼록하고 안쪽은 어둡다"""
    r=np.random.RandomState(seed);out=nz(out);t=np.linspace(0,1,nv);C=p+np.outer(L*(t-.22*t**3),out)+np.outer(L*(rise*t-drop*.62*t**2.4),Y);tg=nz(np.gradient(C,axis=0));x=nz(np.cross(Y,out));N=nz(np.cross(tg,np.tile(x,(nv,1))));N=N*np.sign(N@Y+1e-9)[:,None] if N[0]@Y<0 else N
    q=np.interp(t,[0,.2,.5,.8,1],[.55,.95,1.,.58,.03])*w*.5;hl=q*(1-.32*r.rand(nv));hr=q*(1-.32*r.rand(nv));X_=np.tile(x,(nv,1))
    sheet(M,C-N*.014,X_,-N,hr*.95,hl*.95,W,P_dark(1.5),nc=nc,bulge=-.30,tag='hookin');return sheet(M,C,X_,N,hl,hr,W,paint or P_plate(.94+.12*r.rand(),.6),nc=nc,bulge=.34,tag='hook')
HK=[((.13,1.52,-.15),(.9,0,-.55),.36,.21,'A'),((.20,1.38,-.12),(1.,0,-.45),.38,.25,'c'),((.10,1.30,-.19),(.55,0,-.9),.36,.24,'c'),((.15,1.20,-.15),(.8,0,-.7),.27,.16,'c'),
    ((-.12,1.40,-.15),(-.8,0,-.65),.31,.19,'B'),((-.19,1.31,-.11),(-1.,0,-.35),.27,.17,'c'),((-.12,1.19,-.15),(-.7,0,-.8),.26,.16,'c'),((.0,1.22,-.19),(-.08,0,-1.),.28,.18,'c')]
for i,(p,o,L,w,k) in enumerate([HK[q] for q in (1,2,3,5,6)]):
    hook(V(*p),V(*o),L,w,{'A':lambda t:{'chest':1.},'B':lambda t:{'chest':1.},'c':lambda t:{'chest':.8,'bk00':.2}}[k],700+i,rise=.60-.05*(i%3))
sd=400
BKW=lambda y,back:mix((1-.6*back,WY(y)),(.6*back,{'bk00' if y>1.08 else 'bk10':1.}))
sd=400
for y_,L_,n_,sp in ((1.12,.17,4,200),(.93,.15,5,280)):
    for i in range(n_):
        g=D_(180+(i/(n_-1)-.5)*sp+6*rs.normal());p=body(g,y_+.02*rs.normal(),.98);o=V(math.sin(g),0,math.cos(g)*1.);bk=max(0,-math.cos(g));sd+=1;spike(p,o*(.55+.35*bk)+V(0,-1,0),o+V(0,.3,0),L_*(.75+.5*rs.rand()),.13,BKW(y_,bk),sd,curl=-.18+.5*bk,tag='back')
for i,(px,py,z,dx) in enumerate(((225,205,-.10,1),(214,214,-.04,1),(236,232,-.12,1),(208,226,-.14,1),(318,205,-.10,-1),(328,214,-.06,-1),(322,228,-.12,-1))):   # 두 어깨 옆 층
    p=pf(px,py,z);spike(p,V(.9*dx,-.55,-.45),V(.4*dx,1,0),.25,.12,{'clavL' if dx>0 else 'clavR':.6,'chest':.4},460+i,P_plate(.92),curl=-.30,tag='tier')
# 채찍 팔 어깨 위 껍질
def shell(c,rad,az0,az1,el0,el1,W,seed,nu=11,nv=6,jag=.3,rot=np.eye(3),paint=None):
    r=np.random.RandomState(seed);jj=r.rand(nu)*jag;jj[1::2]*=.3;P=np.zeros((nv,nu,3));O=np.zeros_like(P)
    for i in range(nv):
        v=i/(nv-1)
        for j in range(nu):az=D_(az0+(az1-az0)*j/(nu-1));el=D_(el0+(el1-el0)*v*(1-jj[j]*v));d=V(math.cos(el)*math.sin(az),math.sin(el),math.cos(el)*math.cos(az));P[i,j]=c+rot@(V(*rad)*d*(1+.10*v**3));O[i,j]=rot@d
    M.add(P,W,paint or P_plate(1.06,.6),O,tag='pauld')
def cap(c,rad,sx,tilt,lanes,W,seed,t0=125,t1=-8,w=.050,grow=1.):
    r=np.random.RandomState(seed);RZ=Rz(tilt)
    for n_,ph in enumerate(lanes):
        ph=D_(ph);te=t1+26*r.rand();th=np.radians(np.linspace(t0+12*r.rand(),te,10));d=np.stack([math.cos(ph)*np.cos(th)*sx,math.cos(ph)*np.sin(th),np.full(10,math.sin(ph))],1)@RZ.T;up=.012*(n_%2);C=c+d*(np.array(rad)+up)*(1+.10*np.linspace(0,1,10)**3)[:,None];x=np.stack([-math.sin(ph)*np.cos(th)*sx,-math.sin(ph)*np.sin(th),np.full(10,math.cos(ph))],1)@RZ.T
        h=np.interp(np.linspace(0,1,10),[0,.2,.6,.85,1],[.5,.9,1.,.75,.08])*w;sheet(M,C,x,d,h*(1-.25*r.rand(10)),h*(1-.25*r.rand(10)),(lambda t,C=C:W(cat(C,np.array([t*9]))[0],0,0)),P_plate(1.0+.12*r.rand(),.5),nc=4,bulge=.30,tag='pauld')
cap(sL+V(.005,-.015,.01),(.135,.120,.135),1,-22,(-70,-42,-14,14,42,70),lambda p,i,j:ramp(p[0],[(.12,'chest'),(.20,'clavL'),(.30,'armL')]),7)
cap(sL+V(.050,-.085,.01),(.105,.110,.115),1,-26,(-60,-28,4,36,66),lambda p,i,j:ramp(p[0],[(.16,'clavL'),(.26,'armL')]),8,t0=80,t1=-32,w=.044)
cap(sR+V(-.005,-.015,.0),(.115,.105,.115),-1,20,(-66,-34,-2,30,62),lambda p,i,j:ramp(-p[0],[(.16,'chest'),(.23,'clavR'),(.32,'armR')]),9,w=.046)
# ================= 머리: 새 부리처럼 처진 껍질 얼굴 =================
HT=[(170,298,.028,.050,.200),(177,300,.062,.088,.212),(186,302,.080,.108,.236),(196,304,.074,.100,.270),(209,304.5,.050,.076,.308),(224,304,.026,.046,.338),(240,302,.004,.008,.352)]
nu,nv=20,17;q=cat(np.array(HT,float),np.linspace(0,len(HT)-1,nv));P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);thh=np.linspace(-np.pi,np.pi,nu+1)
for i in range(nv):
    py,cx,rx,rz,z=q[i];rx*=1.10;rz*=1.06;c=pf(cx,176+(py-176)*1.10,z+.015)
    for j,a in enumerate(thh):rf=1+.24*math.exp(-(a/.24)**2)*min(1,i/6);eh=math.exp(-((abs(a)-.92)/.26)**2-((py-193)/6.)**2);rf-=.34*eh;P[i,j]=c+V(math.sin(a)*rx*(1-.34*eh),0,math.cos(a)*rz*rf);O[i,j]=V(math.sin(a),.2 if i else 2,math.cos(a))
HC=V(-.165,1.56,.20);HK_=1.26;HO=V(-.005,-.035,.060)
P=(P-HC)*V(1.24,1.02,1.22)+HC+HO
P[:,-1]=P[:,0]
def headp(o,H,W,hm,wm,r):
    a=(np.arange(W)+.5)/W*2*np.pi-np.pi;v=np.linspace(0,nv-1,H);y=np.interp(v,range(nv),q[:,0]);cx=np.interp(v,range(nv),q[:,1]);rx=np.interp(v,range(nv),q[:,2])
    eh=np.exp(-((np.abs(a)[None]-.92)/.24)**2-((y[:,None]-193)/5.)**2)[...,None];gr=np.sin(a[None]*9+.05*(y[:,None]-190)+1.2*np.sin(y[:,None]*.11))+.5*np.sin(a[None]*17-y[:,None]*.09);out=o*1.12*(1+.26*gr[...,None])*(1-.90*eh)
    # 입: 세로로 길게 갈라진 붉은 구멍. 멀리서도 얼굴로 읽히게 또렷이
    A_=a[None];Y_=y[:,None];d=np.sqrt((A_/(1.02*np.clip(1.22-np.abs(Y_-209)/34,.22,1)))**2+((Y_-212)/25.)**2);k=np.clip((1-d)/.10,0,1)[...,None];rim=np.exp(-((d-1.06)/.10)**2)[...,None];inn=np.clip((.80-d)/.35,0,1)[...,None];teeth=(np.sin(Y_*1.55)>.45)[...,None]*np.clip(1-np.abs(d-.86)/.12,0,1)[...,None]
    hole=np.array([168,40,24.])*(1-inn)+np.array([26,7,6.])*inn;hole=hole*(1-.55*teeth);return (out*(1+.35*rim))*(1-k)+hole*k
M.add(P,{'head':1.},Paint(RT,len_=.30,wid=.09,around=3,grain=.05,line=.45,gain=2.05,sat=.76,fn=headp,ao=.5),O,True,2.6,'head')
hc=(pf(302,188,.20)-HC)*HK_+HC+HO
for i,g in enumerate((-150,-96,-62,-34,34,62,96,150)):   # 얼굴을 감싸 턱으로 모이는 뿌리 가닥
    a=D_(g);jx=[int(round((a+np.pi)/(2*np.pi)*nu))%nu]*1;c=[P[k,jx[0]]+O[k,jx[0]]*.012 for k in (1,4,7,10,13,15)];root(c,[.010,.017,.016,.015,.012,.004],lambda t:{'head':1.},860+i,nu=5,nv=14,tag='facelace',wob=.004,paint=P_root(1.18))
for i,g in enumerate((-105,-70,-35,0,35,70,105)):   # 이마에서 뒤로 넘어가는 껍질 결
    a=D_(g);p=hc+V(math.sin(a)*.088,.095*math.cos(a*.8),.02);d=V(math.sin(a)*.35+.25,-.12+.12*math.cos(a),-1.);spike(p,d,V(math.sin(a),math.cos(a)+.3,0),.25+.04*(i%2),.105,lambda t:ramp(t,[(.3,'head'),(1.1,'neck')]),500+i,P_plate(.98,.5),curl=-.20,tag='crest')
for i,(g,l) in enumerate(((-80,.10),(80,.10),(-140,.12),(140,.12),(180,.12))):
    a=D_(g);root([V(math.sin(a)*.10-.02,1.40,.02+math.cos(a)*.06),V(math.sin(a)*.085-.07,1.47,.08+math.cos(a)*.05),V(math.sin(a)*.08-.12,1.53,.17+math.cos(a)*.055),V(math.sin(a)*.065-.155,1.575,.26+math.cos(a)*.045)],[.044,.054,.048,.026],lambda t:ramp(t,[(.1,'chest'),(.5,'neck'),(.95,'head')]),520+i,nv=12,tag='neck')
for i,(x0,x1) in enumerate(((-.10,.05),(.02,-.07),(.10,-.02),(-.16,-.05),(.15,.05))):   # 가슴 앞 엇갈린 굵은 줄기
    root([V(x0*.6,1.52,.02),V(x0,1.45,.105),V(lerp(x0,x1,.35)+.02,1.36,.165),V(lerp(x0,x1,.7)-.02,1.24,.150),V(x1,1.08,.085)],[.004,.030,.036,.030,.004],lambda t:WY(1.52-.44*t),540+i,nv=15,tag='chestroot',paint=P_root(1.08))
def flip(R_,clips,P,N,F):
    for D in (R_.J,R_.T):
        for k in D:D[k]=D[k]*V(-1,1,1)
    if clips:
        for nm,(t,tr) in clips.items():
            for b,(T,Q) in tr.items():tr[b]=(None if T is None else T*V(-1,1,1),Q*np.array([1,-1,-1,1.]))
    P=P*V(-1,1,1);N=N*V(-1,1,1);return clips,P,N,F[:,[0,2,1]]
if __name__=='__main__':
    import time,collections;t0=time.time();P,N,F=M.mesh();print('꼭짓점',len(P),'삼각형',len(F),'뼈',len(R.order),'키',P[:,1].max().round(3),'바닥',P[:,1].min().round(4));c=collections.Counter()
    for p in M.parts:c[p['tag']]+=len(p['F'])
    print(c.most_common(30));ao=np.load('ao.npy') if os.environ.get('FAST') and os.path.exists('ao.npy') and len(np.load('ao.npy'))==len(P) else ao_bake(P,N,F);np.save('ao.npy',ao)
    img,D,_=build_atlas(M,SW,(2048,1024),ao=ao,gain=float(os.environ.get('GAIN','.94')),key=nz(V(.35,.80,.50)));Image.fromarray(img).save('paint.png');img=untone(img);clips=None
    if '--static' not in sys.argv:
        import motion;clips=motion.author(R)
    clips,P,N,F=flip(R,clips,P,N,F);print('화소/m',round(D),write_glb('guard.glb',R,M,P,N,F,img,clips),os.path.getsize('guard.glb'),round(time.time()-t0,1))
