"""R1810 피로 꿰맨 전령 — 2D 원화(R1395 053) 그대로의 입체. 앞 +Z, 키 약 1.7m. 한 몸에 머리 셋, 붉은 끈, 겹겹이 해진 천"""
from lib import *
from sw import SW
D_=math.radians
def lerp(a,b,t):return a*(1-t)+b*t
R=Rig();M=Model();rs=np.random.RandomState(1810)
# ================= 뼈대 =================
R.add('root',V(0,0,0),V(0,.1,0));R.add('hips',V(0,.90,-.01),V(0,1.0,-.01),'root');R.add('spine',V(0,1.0,-.01),V(0,1.14,.0),'hips');R.add('chest',V(0,1.14,.0),V(0,1.34,.0),'spine')
R.add('neck',V(0,1.36,.01),V(0,1.45,.04),'chest');R.add('head',V(0,1.45,.04),V(0,1.66,.06),'neck')
HS=.205;ZS=.085   # 곁머리 앞뒤 어긋남: 왼쪽은 앞, 오른쪽은 뒤
for s,q in (('L',1),('R',-1)):
    R.add('hd'+s,V(.185*q,1.335,.005+.045*q),V(.205*q,1.53,.03+ZS*q),'chest')
    R.add('clav'+s,V(.05*q,1.32,.0),V(.165*q,1.295,.0),'chest');R.add('arm'+s,V(.165*q,1.295,.0),V(.255*q,1.055,-.02),'clav'+s);R.add('fore'+s,V(.255*q,1.055,-.02),V(.320*q,.835,.05),'arm'+s);R.add('hand'+s,V(.320*q,.835,.05),V(.335*q,.74,.07),'fore'+s)
    R.add('fg'+s+'0',V(.335*q,.745,.075),V(.345*q,.665,.09),'hand'+s);R.add('fg'+s+'1',V(.345*q,.665,.09),V(.335*q,.585,.085),'fg'+s+'0')
    R.add('cf'+s,V(.275*q,.985,.0),V(.33*q,.80,.03),'fore'+s)
    R.add('thigh'+s,V(.080*q,.88,-.01),V(.105*q,.49,.035),'hips');R.add('shin'+s,V(.105*q,.49,.035),V(.115*q,.095,-.025),'thigh'+s);R.add('foot'+s,V(.115*q,.095,-.025),V(.125*q,.03,.085),'shin'+s);R.add('toe'+s,V(.125*q,.03,.085),V(.13*q,.02,.16),'foot'+s)
NS=6;SKA=[2*math.pi*i/NS for i in range(NS)]
def skirt(a,v,off=0.):
    """허리(v 0) → 자락 끝(v 1). 왼쪽 뒤가 더 길다"""
    s,c=math.sin(a),math.cos(a);sx=np.interp(v,[0,.15,.5,1,1.3],[.108,.140,.182,.215,.23]);sz=np.interp(v,[0,.15,.5,1,1.3],[.090,.118,.150,.180,.19]);return V(s*(sx+off),1.015-(.34+.09*max(0,s)-.02*c)*v,-.012+c*(sz+off))
for i,a in enumerate(SKA):p=[skirt(a,v) for v in (.10,.52,1.)];R.add(f'sk{i}0',p[0],p[1],'hips');R.add(f'sk{i}1',p[1],p[2],f'sk{i}0')
def Wsk(a,v):
    t=(a/(2*math.pi)*NS)%NS;i=int(t);f=float(smooth(t-i));ch=lambda j:ramp(v,[(.02,'spine'),(.12,'hips'),(.38,f'sk{j}0'),(.62,f'sk{j}0'),(.95,f'sk{j}1')]);return mix((1-f,ch(i%NS)),(f,ch((i+1)%NS)))
# ================= 물감 =================
EDGE=(206,184,148)
def veins(k=.5,n_=3,c=(140,124,100)):
    """천에 도드라진 밝은 힘줄: 비스듬히 흐르다 갈라지는 줄"""
    def f(o,H,W,hm,wm,r):
        m=np.zeros((H,W),np.float32);px=H/hm
        for _ in range(max(1,int(round(n_*wm/.12)))):
            x=r.rand()*W;y=-5.;pts=[(x,y)];d=r.normal()*.35
            while y<H+5:d=np.clip(d+r.normal()*.22,-.8,.8);y+=.018*px;x+=d*.018*px;pts.append((x,y))
            q=np.array(pts,np.float32);cv2.polylines(m,[np.round(q*8).astype(np.int32)],False,1.,1,cv2.LINE_AA,3)
            if r.rand()<.8:
                j=r.randint(len(q)//3,len(q));b=[q[j]];s=r.choice([-1,1])
                for _k in range(6):b.append(b[-1]+np.array([s*.013*px,.014*px],np.float32))
                cv2.polylines(m,[np.round(np.array(b)*8).astype(np.int32)],False,.8,1,cv2.LINE_AA,3)
        sh=np.roll(m,(1,1),(0,1));m=cv2.GaussianBlur(m,(0,0),.7)*1.3;o=o*(1-.35*np.clip(sh,0,1))[...,None];m=np.clip(m,0,1)[...,None]*k;return o*(1-m)+np.array(c,np.float32)*m
    return f
def folds(k=.26,sl=0.):
    def f(o,H,W,hm,wm,r):
        x=((np.arange(W)+.5)/W*wm)[None]+sl*((np.arange(H)+.5)/H*hm)[:,None];q=0
        for f_,a in ((48,.55),(103,.35),(190,.18)):q=q+a*np.sin(x*f_+r.rand()*6.3+.6*np.sin((np.arange(H)/H*5+r.rand()*6))[:,None])
        return o*(1+k*q)[...,None]
    return f
def torn(k=.8,w=.010,edge=EDGE):
    def f(o,H,W,hm,wm,r):
        yy=((H-1-np.arange(H)+.5)/H*hm)[:,None];xx=(np.minimum(np.arange(W)+.5,W-np.arange(W)-.5)/W*wm)[None];n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=1.,sigmaY=3.);n/=n.std()+1e-6;d=np.minimum(yy,xx*1.6+.004)*(1+.3*n);m=np.exp(-(d/w)**2)[...,None]*k;dk=np.exp(-((d-w*2.6)/(w*1.1))**2)[...,None];o=o*(1-.40*dk);return o*(1-m)+np.array(edge,np.float32)*(.9+.10*n[...,None])*m
    return f
def facet(k=.36):
    """큰 천 한 장을 밝은 면과 어두운 면으로 가르는 등성이. 왼쪽 위에서 빛이 온다"""
    def f(o,H,W,hm,wm,r):
        u=((np.arange(W)+.5)/W)[None];v=((np.arange(H)+.5)/H)[:,None];p=r.uniform(.42,.62)+r.uniform(-.10,.10)*v+.03*np.sin(v*7+r.rand()*6);d=u-p;q=np.where(d<0,1+k*(.55+.45*np.clip(1+d/.45,0,1)),1-k*(1.10-.55*np.clip(d/.45,0,1)));q=q*(1+.16*(v-.45));rg=np.exp(-(d/.030)**2)[...,None]*.50*np.clip(1.15-v,0,1)[...,None]
        return o*q[...,None]*(1-rg)+np.array((214,192,156),np.float32)*rg
    return f
def seq(*f):
    def g(o,*a):
        for q in f:o=q(o.astype(np.float32).copy(),*a)
        return o
    return g
def flat(c,k=.75):   # 원화 조각의 결만 쓰고 색은 한 톤으로 모은다
    def f(o,H,W,hm,wm,r):l=(o@np.array([.3,.59,.11],np.float32))[...,None];return np.array(c,np.float32)*(l/max(20,np.median(l)))**k
    return f
CLO=(95,81,67);CLB=(110,95,78)
def P_cl(g=1.,k=.88,vk=.22,c=CLO,sl=0.,fk=.12,nv_=.7,fc=.36):return Paint(['hood1','leg1'],len_=.40,wid=.22,grain=.02,line=.04,gain=1.,fn=seq(flat(np.array(c)*g*1.10,.45),folds(fk,sl),facet(fc),veins(vk,nv_),torn(k,.012)))
P_in=lambda g=.45:Paint('leg1',len_=.3,wid=.14,grain=.05,fn=flat(np.array(CLO)*g,.4))
P_hand=lambda g=1.:Paint('hand',len_=.10,wid=.05,around=1,grain=.06,line=.35,fn=flat(np.array((68,58,51))*g,.6))
P_cord=Paint('hand',len_=.05,wid=.03,around=1,grain=.05,fn=flat((122,34,27),.6),ao=.7)
def swirl(k=.7,c=(170,150,120)):
    """소매·구두의 덩굴 무늬: 말려 들어가는 밝은 줄"""
    def f(o,H,W,hm,wm,r):
        m=np.zeros((H,W),np.float32);px=H/hm;n=max(3,int(hm*wm/.0022))
        for _ in range(n):
            cx,cy=r.rand()*W,r.rand()*H;t=np.linspace(0,5.5,26);R_=(.002+.0036*t)*px*(.6+.5*r.rand());ph=r.rand()*6;s=r.choice([-1,1]);q=np.stack([cx+R_*np.cos(ph+s*t),cy+R_*np.sin(ph+s*t)*.9],1);cv2.polylines(m,[np.round(q*8).astype(np.int32)],False,1.,1,cv2.LINE_AA,3)
        m=np.clip(cv2.GaussianBlur(m,(0,0),.6)*1.2,0,1)[...,None]*k;return o*(1-m)+np.array(c,np.float32)*m
    return f
def rag(surf,wf,a0,v0,v1,w,off,paint,sd,nu=9,nv=7,lean=0.,flare=.02,tag='rag',jag=.5,top=.9):
    r=np.random.RandomState(sd);u=np.linspace(-1,1,nu);u0=r.uniform(-.35,.35);L=1-.50*np.abs(u-u0)**1.1;z=np.where((np.arange(nu)+r.randint(2))%2==0,0,-1.)*r.uniform(.10,.24,nu)*jag*2;L=np.clip(L+z,.25,1.05);P=np.zeros((nv,nu,3));O=np.zeros_like(P);Wl=[]
    for i,t in enumerate(np.linspace(0,1,nv)):
        row=[]
        for j in range(nu):
            v=v0+(v1-v0)*t*L[j];sh=(top+(1-top)*math.sin(min(1,t*2)*math.pi/2))*(1-.40*max(0,t-.45)/.55*(1 if L[j]<.8 else .7));a=a0+(u0*(1-sh)+u[j]*sh)*w*.5+lean*t*t;b=.016*math.sin((u[j]*2.2+sd)*1.7)*(.3+t);p=surf(a,v,off+flare*t*t+b-.022*abs(u[j])**2);P[i,j]=p;O[i,j]=p-surf(a,v,-.05);row.append(wf(a,v))
        Wl.append(row)
    M.add(P,Wl,paint,O,False,1.,tag);return P
# ================= 몸통 =================
TR=[(1.40,.055,.055,.01),(1.35,.110,.085,.005),(1.29,.160,.108,.0),(1.20,.138,.110,.0),(1.10,.108,.092,-.006),(1.02,.098,.084,-.010),(.94,.122,.100,-.012),(.84,.115,.095,-.012)]
ys=[t[0] for t in TR][::-1];ip=lambda y,k:float(np.interp(y,ys,[t[k] for t in TR][::-1]))
def body(a,y,off=0.):return V(math.sin(a)*(ip(y,1)+off),y,ip(y,3)+math.cos(a)*(ip(y,2)+off))
WY=lambda y:ramp(-y,[(-1.22,'chest'),(-1.08,'spine'),(-.95,'hips')])
def wrapf(o,H,W,hm,wm,r):   # 몸을 비스듬히 감아 도는 천 주름
    v=(np.arange(H)/H*hm)[:,None];u=(np.arange(W)/W)[None];q=v*46+np.sin(u*6.283+1.)*3.2;n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),4);n/=n.std()+1e-6;s=(q/6.283+.12*n)%1;k=.62+.66*s**1.5;e=np.exp(-((s-.95)/.05)**2)[...,None]*.6;return o*k[...,None]*(1-e)+np.array(EDGE,np.float32)*.92*e
loft(M,[(V(0,y,z),a,b,X,Z) for y,a,b,z in TR],lambda t:WY(np.interp(t*7,range(8),[q[0] for q in TR])),Paint(['hood1','leg1'],len_=.34,wid=.16,grain=.05,line=.08,fn=seq(flat(np.array(CLO)*.92),wrapf)),nu=18,nv=15,tag='torso',dens=1.2,disp=lambda th,v:1+.045*np.sin(v*30+np.sin(th+1)*2.5))
# 어깨 숄: 가슴·등까지 뾰족하게 내려온다
def shawl(a,v,off=0.):
    s,c=math.sin(a),math.cos(a);y=1.415-.25*v-.035*abs(s)*v;sx=np.interp(v,[0,.25,.5,1,1.3],[.075,.150,.195,.200,.19]);sz=np.interp(v,[0,.25,.5,1,1.3],[.070,.105,.125,.128,.12]);return V(s*(sx+off),y,.005+c*(sz+off))
def Wsh(a,v):s=math.sin(a);k=float(smooth((abs(s)-.6)/.35))*float(smooth((v-.3)/.5))*.6;return mix((1-k,{'chest':1.}),(k,{'clavL' if s>0 else 'clavR':1.}))
aa=np.linspace(-np.pi,np.pi,21);vv=np.linspace(0,.62,6);P=np.array([[shawl(a,v,-.008) for a in aa] for v in vv]);M.add(P,lambda p,i,j:Wsh(aa[j],vv[i]),P_cl(.80,.2),np.array([[V(math.sin(a),.4,math.cos(a)) for a in aa] for v in vv]),True,.8,'shawlin')
for i,(a,v0,v1,w,off,g) in enumerate([(88,.0,1.10,92,.004,1.02),(-88,.0,1.10,92,.004,1.06),(180,.0,1.50,104,.010,1.04),(132,.0,.95,80,.018,1.10),(-132,.0,.95,80,.018,1.0),(34,.0,1.22,88,.012,1.12),(-34,.0,1.34,88,.018,1.16)]):rag(shawl,Wsh,D_(a),v0,v1,D_(w),off,P_cl(g),300+i,nu=7,tag='shawl',jag=.22)
# ================= 치마 =================
aq=np.linspace(-np.pi,np.pi,19);vq=np.linspace(.05,.62,5);P=np.array([[skirt(a,v,-.022) for a in aq] for v in vq]);M.add(P,lambda p,i,j:Wsk(aq[j],vq[i]),P_in(.42),np.array([[V(math.sin(a),.1,math.cos(a)) for a in aq] for v in vq]),True,.5,'skin')
sd=400
for n,v0,lo,hi,off,g,ph in ((6,.10,.92,1.18,.0,.90,0.),(6,-.04,.62,.86,.020,1.08,.5)):
    for i in range(n):
        a=(i+ph+.2*(rs.rand()-.5))*2*math.pi/n;sd+=1;rag(skirt,Wsk,a,v0,lo+(hi-lo)*rs.rand(),1.55*2*math.pi/n,off,P_cl(g*(.92+.16*rs.rand()),sl=.35),sd,nu=7,lean=.16,flare=.045,tag='skirt',jag=.26)
# ================= 다리: 비스듬히 감긴 헐렁한 바지 =================
def legw(ph):
    def f(o,H,W,hm,wm,r):
        v=(np.arange(H)/H*hm)[:,None];u=(np.arange(W)/W)[None];q=v*34+np.sin(u*6.283+ph)*3.9;n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),4);n/=n.std()+1e-6;s=(q/6.283+.10*n)%1;e=np.exp(-((s-.95)/.045)**2)[...,None]*.75;return o*(.46+1.0*s**1.5)[...,None]*(1-e)+np.array(EDGE,np.float32)*.90*e
    return f
for s,q in (('L',1),('R',-1)):
    h,k,a=R.J['thigh'+s],R.J['shin'+s],R.J['foot'+s];th,sh,ft='thigh'+s,'shin'+s,'foot'+s;ph=1.2*q
    loft(M,[(lerp(h,k,-.06),.076,.082,X,Z),(lerp(h,k,.25),.069,.076,X,Z),(lerp(h,k,.65),.052,.059,X,Z),(lerp(h,k,1.),.049,.056,X,Z),(lerp(k,a,.25),.045,.052,X,Z),(lerp(k,a,.60),.032,.037,X,Z),(lerp(k,a,.92),.027,.031,X,Z)],lambda v:ramp(v,[(.02,'hips'),(.14,th),(.42,th),(.60,sh),(.95,sh),(1.05,ft)]),Paint(['leg1','leg3'],len_=.30,wid=.16,grain=.05,line=.08,fn=seq(flat(np.array(CLO)*.98),legw(ph))),nu=14,nv=25,tag='leg',dens=1.25,disp=lambda t_,v,ph=ph:1+.085*(((v*34*.80+np.sin(t_+np.pi+ph)*3.9)/6.283)%1-.4)*1.3)
    def lp(a_,v,off=0.,h=h,k=k,a=a):
        p=lerp(h,k,v) if v<1 else lerp(k,a,v-1);rr=float(np.interp(v,[0,.6,1,1.5,2],[.076,.057,.052,.037,.029]));return p+V(math.sin(a_)*(rr+off),0,math.cos(a_)*(rr*1.05+off))
    WL=lambda a_,v,th=th,sh=sh:ramp(v,[(.80,th),(1.18,sh)])
    for i,(a_,v0,v1,w,g) in enumerate(((25,.66,1.20,140,1.12),(-130,.74,1.22,140,1.0))):rag(lp,WL,D_(a_*q),v0,v1,D_(w),.004,P_cl(g*.98,sl=.4),500+i+20*(q>0),nu=7,nv=6,flare=.012,lean=.45*q,tag='legrag',jag=.4)
    # 구두: 뾰족한 코, 굽, 덩굴 무늬
    dx=nz(V(.10*q,0,1));sx=V(dx[2],0,-dx[0]);b0=a*V(1,0,1);bz=[(-.062,.020,.030,.070),(-.050,.036,.046,.080),(-.010,.041,.052,.088),(.030,.042,.042,.070),(.075,.044,.030,.053),(.120,.040,.023,.043),(.165,.026,.016,.034),(.195,.006,.007,.028)]
    loft(M,[(b0+dx*z+Y*c,w,hh,sx,Y) for z,w,hh,c in bz],lambda v:ramp(v,[(.52,ft),(.72,'toe'+s)]),Paint('leg1',len_=.12,wid=.1,grain=.04,fn=seq(flat((88,74,58)),swirl(.80))),nu=12,nv=15,tag='shoe',dens=1.5)
    zz=np.array([-.066,-.060,-.012,-.008,.02,.08,.13,.17,.198]);hw=np.interp(zz,[-.066,-.05,0,.08,.13,.17,.198],[.024,.036,.036,.044,.040,.026,.006]);yb=np.array([.0,.0,.0,.012,.012,.0,.0,.004,.012])
    P=np.zeros((9,5,3));O=np.zeros_like(P)
    for i,(z,w) in enumerate(zip(zz,hw)):
        for j,(u,top) in enumerate(((-1,1),(-1.02,0),(0,0),(1.02,0),(1,1))):P[i,j]=b0+dx*z+sx*(u*w)+Y*(yb[i]+top*(.034-yb[i]*.6));O[i,j]=sx*u+V(0,-.6,0)
    M.add(P,lambda p,i,j:ramp(zz[i],[(.06,ft),(.12,'toe'+s)]),P_in(.38),O,tag='sole',dens=.7)
# ================= 팔: 위팔 두 층 소매, 종 모양 소맷부리 =================
def tubeW(s):return lambda t:ramp(t,[(.02,'chest'),(.16,'clav'+s),(.28,'arm'+s),(.50,'arm'+s),(.66,'fore'+s)])
for s,q in (('L',1),('R',-1)):
    S_,E_,Wr=R.J['arm'+s],R.J['fore'+s],R.J['hand'+s]
    tube(M,[V(.09*q,1.325,.0),S_+V(0,.012,0),lerp(S_,E_,.5)+V(.010*q,0,0),E_,lerp(E_,Wr,.45)],[.070,.068,.058,.050,.044],tubeW(s),P_cl(.94,.2,sl=.5),nu=10,nv=13,tag='arm')
    def slv(a_,v,off=0.,S_=S_,E_=E_,Wr=Wr,q=q):
        """소매 겉: v 0 어깨 → 1 팔꿈치 → 1.8 손목"""
        p=lerp(S_,E_,v) if v<1 else lerp(E_,Wr,v-1);d=nz(E_-S_) if v<1 else nz(Wr-E_);x=nz(np.cross(d,Z));y=np.cross(x,d);rr=float(np.interp(v,[0,.5,.9,1.15,1.5,1.85,2.1],[.066,.058,.054,.050,.068,.112,.120]));return p+(x*math.sin(a_)+y*math.cos(a_))*(rr+off)
    WU=lambda a_,v,s=s:ramp(v,[(.05,'clav'+s),(.25,'arm'+s),(.80,'arm'+s),(1.10,'fore'+s),(1.30,'fore'+s),(1.75,'cf'+s)])
    for i,(a_,v0,v1,w,off,g) in enumerate(((100,.0,.80,200,.006,1.10),(-80,.0,.74,200,.008,1.06),(20,.50,1.08,210,.004,1.04),(-160,.50,1.12,210,.004,1.0))):rag(slv,WU,D_(a_),v0,v1,D_(w),off,P_cl(g),600+i+20*(q>0),nu=7,nv=6,flare=.036,tag='sleeve',jag=.24)
    # 종 모양 소맷부리: 덩굴 무늬, 톱니 끝
    r=np.random.RandomState(660+(q>0));n=20;ac=np.linspace(0,2*np.pi,n+1);jj=1-.26*r.rand(n+1);jj[1::2]*=.90;jj[-1]=jj[0];vc=np.linspace(1.0,1.74,7);P=np.array([[slv(a_,1.0+(v-1.0)*(jj[j]**(2*(i/6)**2)),.004+.006*math.sin(3*a_+q)*(i/6)) for j,a_ in enumerate(ac)] for i,v in enumerate(vc)]);P[:,-1]=P[:,0];cen=np.array([lerp(E_,Wr,v-1) for v in vc])[:,None]
    M.add(P,lambda p,i,j:WU(0,vc[i]),Paint(['leg1'],len_=.3,wid=.14,grain=.05,fn=seq(flat(np.array(CLB)*1.02),folds(.18),swirl(.62),torn(.9,.011))),P-cen,True,1.5,'cuff');Q=np.array([[lerp(P[i,j],cen[i,0],k) for j in range(n+1)] for i,k in ((6,.06),(5,.12),(3,.35),(2,.9))]);M.add(Q,lambda p,i,j:WU(0,vc[(6,5,3,2)[i]]),P_in(.86),cen[[6,5,3,2]]-Q,True,.6,'cuffin')
    # 손: 마른 손등과 갈퀴 손가락
    d=nz(R.T['hand'+s]-Wr);sd_=nz(np.cross(d,V(q,0,.25)));nn=np.cross(sd_,d)
    tube(M,[lerp(E_,Wr,.55),Wr,Wr+d*.045,Wr+d*.095],[.022,.018,.028,.027],lambda t,s=s:ramp(t,[(.3,'fore'+s),(.6,'hand'+s)]),P_hand(1.05),nu=8,nv=8,flat=.62,tag='palm',up=nn)
    for i,o in enumerate((-.030,-.010,.011,.031)):
        L=(.150,.172,.165,.135)[i];b=Wr+d*.082+sd_*o;c=[b,b+d*L*.36+sd_*o*.55+nn*.014*q*0+V(0,0,.010),b+d*L*.70+sd_*o*.9+V(-.006*q,0,.006),b+d*L+sd_*o*.8+V(-.018*q,0,-.014)];tube(M,c,[.0105,.0105,.0085,.0070,.0015],lambda t,s=s:ramp(t,[(.0,'hand'+s),(.18,'fg'+s+'0'),(.45,'fg'+s+'0'),(.62,'fg'+s+'1')]),P_hand(1.0+.1*(i%2)),nu=6,nv=11,tag='finger',bump=lambda th,v:1+.22*np.exp(-((v-.36)/.05)**2)+.18*np.exp(-((v-.68)/.05)**2))
    b=Wr+d*.030-sd_*.026*1;c=[b,b+d*.035-sd_*.030+V(-.006*q,0,.012),b+d*.075-sd_*.040+V(-.014*q,0,.020),b+d*.105-sd_*.030+V(-.018*q,0,.020)];tube(M,c,[.013,.012,.010,.002],lambda t,s=s:{'hand'+s:1.},P_hand(1.05),nu=6,nv=8,tag='finger')
# ================= 머리 셋 =================
def maskp(o,H,W,hm,wm,r):
    """감은 눈, 콧등에서 이마로 갈라지는 밝은 줄, 뾰족한 턱"""
    u=((np.arange(W)+.5)/W-.5)[None]*2;v=((np.arange(H)+.5)/H)[:,None];n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),3);n/=n.std()+1e-6;k=1.0+.30*np.exp(-((u)/.16)**2)*(v>.30)+.22*np.exp(-((v-.18)/.12)**2-((u)/.5)**2)-.34*np.abs(u)**2.2+.05*n
    e=np.abs(u);el=.445+.055*np.cos((e-.40)*4.4)*1.;lid=np.exp(-((v-el)/.021)**2)*(e>.13)*(e<.70);soc=np.exp(-((v-(el-.045))/.050)**2)*np.exp(-((e-.40)/.24)**2);chk=np.exp(-((v-.60)/.07)**2-((e-.42)/.18)**2);bro=np.exp(-((v-(.335-.10*(e-.2)))/.020)**2)*(e>.06)*(e<.72)
    k=k-.22*np.exp(-((e-.13)/.05)**2)*(v>.42)*(v<.70)+.16*chk+.18*soc;c=np.array((108,97,86),np.float32)*k[...,None];c=c*(1-.88*lid[...,None])*(1-.30*bro[...,None])
    g=np.exp(-((e-np.clip((.30-v)*1.1,0,1)-.015)/.030)**2)*(v<.34)*(v>.04)+np.exp(-(e/.035)**2)*(v>.30)*(v<.80)*.7;g=np.clip(g,0,1)[...,None]*.32;c=c*(1-g)+np.array((168,152,128),np.float32)*g
    lip=np.exp(-((v-.795)/.012)**2)*(e<.20);ed=np.exp(-((1-e)/.10)**2)[...,None];return c*(1-.5*lip[...,None])*(1-.45*ed)
def veil(o,H,W,hm,wm,r):
    """머리를 덮은 천: 가운데 솔기에서 잎맥처럼 비스듬히 내려오는 골 몇 줄, 골 사이는 매끈한 면"""
    u=((np.arange(W)+.5)/W)[None];v=((np.arange(H)+.5)/H)[:,None];d=np.abs(u-.5)*2;ph=r.rand();b=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),9);b/=b.std()+1e-6
    s_=(v*4.2-d*2.3+ph+.05*b+.25*np.sin(d*5+ph*6))%1;k=.80+.44*s_**1.3;e=np.exp(-((s_-.95)/.045)**2)[...,None]*.60*np.clip((v-.08)/.1,0,1)[...,None];o=o*(k*(1+.05*b)*(1+.10*np.cos((u-.36)*6.283)))[...,None];return o*(1-e)+np.array((206,186,152),np.float32)*e
def headset(C,k,W,wn,wb,sd_,dr=1.,bz=0.):
    """C 얼굴 가운데, k 크기. 두건은 정수리에서 어깨로 흘러내리고 앞이 달걀꼴로 열린다"""
    r=np.random.RandomState(sd_);nu,nv=14,15;yy=np.interp(np.linspace(0,1,nv),[0,1],[.125,-.158]);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i,y in enumerate(yy):
        rx=float(np.interp(-y,[-.125,-.10,-.05,.0,.05,.10,.14,.158],[.022,.050,.074,.080,.070,.045,.018,.003]));zf=float(np.interp(-y,[-.125,-.08,-.02,.04,.10,.158],[.050,.078,.092,.094,.088,.066]))
        for j,u in enumerate(np.linspace(-1,1,nu+1)):
            ns=.016*math.exp(-(u/.20)**2)*float(np.interp(-y,[-.03,.0,.05,.10,.13],[0,.5,1,.6,.1]));P[i,j]=C+k*V(1.36*rx*math.sin(u*1.45)/math.sin(1.45),(y+.014)*1.24,zf*(math.cos(u*1.32)*.80+.20)*1.26+ns*1.5+.020*max(0,-y/.158)**2);O[i,j]=V(u,.0,1.)
    M.add(P,W,Paint('mask',fn=maskp,grain=0,ao=.55),O,False,2.4 if k>.9 else 2.6,'mask')
    # 두건
    HY=[.172,.162,.130,.075,.015,-.045,-.100,-.150,-.195,-.235];RX=[.004,.050,.094,.115,.116,.105,.100,.128,.178,.215];RZ=[.004,.050,.092,.110,.110,.100,.092,.104,.132,.150];OP=[0,40,68,80,84,83,78,66,44,28];nu,nv=26,19;q=cat(np.array([HY,RX,RZ,OP],float).T,np.linspace(0,9,nv));jj=.10+r.rand(nu+1)*.12;jj[::2]*=.05;P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i,(y,rx,rz,op) in enumerate(q):
        t=i/(nv-1);op=max(0,op)
        for j,f in enumerate(np.linspace(0,1,nu+1)):
            a=D_(op+(360-2*op)*f);w=1+(.022+.085*t**2)*math.sin(j*1.7+sd_)*min(1,t*3)+.05*math.sin(j*2.6+sd_)*max(0,1-abs(t-.35)/.35);p=V(math.sin(a)*rx*w,y-(jj[j]*t**4)*(1.2 if dr==1 else .55),math.cos(a)*rz*w-.004+.018*max(0,math.cos(a))*(t<.6)-bz*(.75*float(smooth((t-.42)/.26))+.25*float(smooth((t-.70)/.30)))*max(0,-math.cos(a)));p=p*V(1,1 if y>-.05 else 1,1);P[i,j]=C+k*p*V(1,1 if y>-.05 else dr,1);O[i,j]=V(math.sin(a),.35,math.cos(a))
    def hoodfn(o,H,W_,hm,wm,r_):
        u=(np.arange(W_)+.5)/W_;v=((np.arange(H)+.5)/H)[:,None];e=np.minimum(u,1-u)[None]*wm;m=np.exp(-(e/.010)**2)[...,None]*.80*(v>.10)[...,None];mid=np.exp(-((u-.5)/.012)**2)[None]*.55*(v<.75);o=o*(1+.12*np.exp(-((v-.14)/.12)**2))[...,None]*(1-.30*np.exp(-((v-.62)/.10)**2))[...,None];mid=mid[...,None]*np.ones((1,1,1));o=o*(1-mid)+np.array(EDGE,np.float32)*mid;return o*(1-m)+np.array((156,138,108),np.float32)*m
    wf=lambda p,i,j:ramp(i/(nv-1),[(.52,wn),(.80,wb)]);M.add(P,wf,Paint(['leg1'],len_=.40,wid=.30,grain=.015,line=0.,fn=seq(flat(np.array(CLO)*1.24,.05),veil,torn(.85,.012),hoodfn)),O,False,1.5 if k>.9 else 1.6,'hood')
    e_=[P[i,0] for i in range(nv-2,2,-2)]+[P[2,0]*.5+P[2,nu]*.5+V(0,.004*k,.004)]+[P[i,nu] for i in range(4,nv-1,2)];tube(M,np.array(e_)+V(0,0,.003),[.005*k,.010*k,.011*k,.012*k,.011*k,.010*k,.005*k],lambda t:wf(None,int(abs(t-.5)*2*(nv-3))+2,0),Paint('leg1',len_=.2,wid=.05,around=1,grain=.05,fn=flat(np.array(CLB)*1.25,.4)),nu=6,nv=26,tag='hoodrim')
    Q=np.array([[lerp(P[i,j],C+k*V(0,.0,-.01),f) for j in range(nu+1)] for i,f in ((3,.10),(6,.12),(9,.14),(12,.16))]);M.add(Q,lambda p,i,j:wf(None,(3,6,9,12)[i],0),P_in(.26),C-Q,False,.5,'hoodin')
def hoodrag(C,k,wn,wb,sd_,n,dr=1.):
    """두건 위에 덧댄 찢긴 수의 조각: 아래로 뾰족한 조각이 겹쳐 머리카락으로 읽히지 않게 한다"""
    def hs(a_,v,off=0.):
        y=float(np.interp(v,[0,1],[.120,-.235]));rx=float(np.interp(-y,[-.162,-.130,-.075,-.015,.045,.10,.15,.195,.235],[.050,.094,.115,.116,.105,.100,.128,.178,.215]));rz=float(np.interp(-y,[-.162,-.130,-.075,-.015,.045,.10,.15,.195,.235],[.050,.092,.110,.110,.100,.092,.104,.132,.150]));return C+k*V(math.sin(a_)*(rx+.010+off/k),y,math.cos(a_)*(rz+.010+off/k)-.004)
    wf=lambda a_,v:ramp(v,[(.62,wn),(.92,wb)])
    for i in range(n):
        a=180+(i-(n-1)/2)*(200/n);rag(hs,wf,D_(a),.60+.05*(i%2),1.02+.12*((i*5)%3)/2,D_(330/n),.004+.005*(i%2),P_cl(1.10+.06*(i%2),k=.95,vk=.1),sd_+i,nu=7,nv=6,flare=.024,tag='hoodrag',jag=.22,top=.75)
HC=V(0,1.530,.035);headset(HC,1.0,{'head':1.},'head','neck',11,1.22,.070)

for s,q in (('L',1),('R',-1)):headset(V(.215*q,1.440-.012*q,.030+ZS*q),.74,{'hd'+s:1.},'hd'+s,'chest',21+(q>0));
for s,q in (('L',1),('R',-1)):   # 곁머리 두건에서 어깨 아래로 늘어진 자락
    def sf(a_,v,off=0.,q=q):return V(.205*q+math.sin(a_)*(.078+.030*v+off),1.345-.16*v,.45*ZS*q+math.cos(a_)*(.076+.024*v+off))
    for i,a_ in enumerate((60,175,-65)):rag(sf,lambda a,v,s=s:mix((1-.55*v,{'chest':1.}),(.55*v,{'arm'+s:1.})),D_(a_*q),-.10,.98+.2*(i%2),D_(132),.002,P_cl(1.08),700+i+10*(q>0),nu=7,nv=5,flare=.016,tag='sidecape',jag=.24)
# ================= 붉은 끈 =================
def cp(a,y,off=.030):return body(D_(a),y,off)
def onsh(a,v,off=.030):return shawl(D_(a),v,off)
fr=[onsh(-48,.10,.034),onsh(-30,.35,.036),onsh(-8,.62,.036),onsh(14,.92,.030),cp(26,1.135),cp(2,1.090),cp(-30,1.050),cp(-44,1.020),cp(-14,.985,.052),cp(18,.940,.072),cp(44,.900,.082),cp(75,.880,.085)]
bk=[onsh(-126,.08,.032),onsh(-150,.35,.034),onsh(-172,.66,.036),onsh(164,.98,.030),cp(150,1.120),cp(172,1.075),cp(-156,1.035),cp(-138,1.005,.034),cp(-168,.965,.060),cp(160,.925,.076),cp(130,.895,.084),cp(100,.880,.085)]
def Wc(c):
    def f(t):y=float(cat(np.array(c)[:,1:2],np.array([t*(len(c)-1)]))[0,0]);return {'chest':1.} if y>1.24 else WY(y)
    return f
for c in (fr,bk):tube(M,c,[.0150],Wc(c),P_cord,nu=6,nv=78,tag='cord',dens=1.4,bump=lambda th,v:1+.30*np.cos(v*78*np.pi))
for a_,L in ((60,.10),(80,.13)):p=cp(a_,.900,.085);tube(M,[p,p+V(.012,-L*.5,.008),p+V(.006,-L,.0)],[.008,.008,.003],lambda t:Wsk(D_(a_),.35+.2*t),P_cord,nu=5,nv=6,tag='cord')
if __name__=='__main__':
    import time,collections;t0=time.time();P,N,F=M.mesh();print('꼭짓점',len(P),'삼각형',len(F),'뼈',len(R.order),'키',P[:,1].max().round(3),'바닥',P[:,1].min().round(4));c=collections.Counter()
    for p in M.parts:c[p['tag']]+=len(p['F'])
    print(c.most_common(30));ao=np.load('ao.npy') if os.environ.get('FAST') and os.path.exists('ao.npy') and len(np.load('ao.npy'))==len(P) else ao_bake(P,N,F);np.save('ao.npy',ao)
    img,D,_=build_atlas(M,SW,(2048,1024),ao=ao,aok=(.20,1.22,1.25),gain=float(os.environ.get('GAIN','1.38')),key=nz(V(-.35,.80,.50)));Image.fromarray(img).save('paint.png');img=untone(img);clips=None
    if '--static' not in sys.argv:
        import motion;clips=motion.author(R)
    print('화소/m',round(D),write_glb('herald.glb',R,M,P,N,F,img,clips),os.path.getsize('herald.glb'),round(time.time()-t0,1))
