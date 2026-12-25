"""R2404 테마 재해(오물·역병·혼란·환각·공포·시간·과부하·낙인) 시트. 기체는 fluid.py 로 계산하고, 팔·머리카락·사슬·눈은 빛 받은 줄기(limb)로 그린다. 외부 그림 없음, 임시본.
/tmp/bv/bin/python themes.py <출력> [이름,…]   SPEC 은 disaster-art-r2403.js 의 표와 같아야 한다"""
import os,sys,math
from disasters import *
from fluid import Gas,render
from simfx import ink,face,haunt,up2,weave
MUCK=[(0,'#050603'),(.25,'#15180a'),(.5,'#383d15'),(.76,'#75762c'),(1,'#c9c06e')]; PUS=[(0,'#0b0705'),(.22,'#33210f'),(.45,'#6d5a22'),(.72,'#b3a04a'),(1,'#ece0a0')]; GORE=[(0,'#070203'),(.25,'#2a0709'),(.5,'#6a1013'),(.76,'#b3231f'),(1,'#f0a48c')]; BRUISE=[(0,'#07050b'),(.28,'#1f1830'),(.55,'#51436e'),(.8,'#9a8bb4'),(1,'#e9e2ee')]; HAIR=[(0,'#040308'),(.4,'#15101f'),(.68,'#3f3558'),(.88,'#8c7fa8'),(1,'#d9d0e4')]; BRASS=[(0,'#0a0704'),(.25,'#2d2110'),(.5,'#6e5426'),(.76,'#b89650'),(1,'#f2e2ae')]; SKIN=[(0,'#0a0807'),(.3,'#2c2622'),(.55,'#6d6257'),(.8,'#b5a894'),(1,'#ece2cf')]
IRON=[(0,'#060505'),(.35,'#231d1b'),(.6,'#54453d'),(.85,'#9a8574'),(1,'#e2d3bf')]
def limb(C,x,y,P,R,pal,al=1.,seed=0,rough=.18,lit=1.,wet=0.,grain=1.):
    """빛 받은 줄기 하나: P 점들, R 굵기. 왼쪽 위가 밝다"""
    P=np.asarray(P,float); R=np.asarray(R,float)
    if al<=.01 or R.max()<.002: return
    X0,Y0=x[0],y[:,0]; m=R.max()*1.5+.02; c0,c1=np.searchsorted(X0,P[:,0].min()-m),np.searchsorted(X0,P[:,0].max()+m); r0,r1=np.searchsorted(Y0,P[:,1].min()-m),np.searchsorted(Y0,P[:,1].max()+m)
    if c1<=c0 or r1<=r0: return
    S=(slice(r0,r1),slice(c0,c1)); X,Y=x[S],y[S]; best=np.full(X.shape,-9.); nx=np.zeros(X.shape); ny=np.zeros(X.shape); arc=np.zeros(X.shape); L=0.
    for (a,b),(c,e),ra,rb in zip(P[:-1],P[1:],R[:-1],R[1:]):
        dx,dy=c-a,e-b; l=math.hypot(dx,dy)+1e-9; k=np.clip(((X-a)*dx+(Y-b)*dy)/l/l,0,1); ex,ey=X-a-k*dx,Y-b-k*dy; r=np.maximum(ra+(rb-ra)*k,1e-4); v=1-np.hypot(ex,ey)/r; w=v>best; best=np.where(w,v,best); nx=np.where(w,ex/r,nx); ny=np.where(w,ey/r,ny); arc=np.where(w,L+k*l,arc); L+=l
    n=(noise(900+seed,arc*3.2*(.35 if grain<1 else 1),nx*.35+.5,7,oct=3)-.5)*grain; d=best+n*rough; px=1/(X0[1]-X0[0]); aa=1/max(1.5,R.max()*px)
    z=np.sqrt(np.clip(1-nx*nx-ny*ny,0,1)); v=np.clip((-.55*nx-.6*ny+.58*z)*.62*lit+.2+n*.5,0,1); K=Cell(1,1); K.rgb,K.a=C.rgb[S],C.a[S]; K.over(ramp(v,pal),smooth(-aa*.3,aa*1.3,d)*al)
    if wet: K.over(hexc(pal[-1][1]),smooth(.9,.985,-.5*nx-.52*ny+.69*z+n*.12)*smooth(0,.2,d)*al*wet)
    C.rgb[S],C.a[S]=K.rgb,K.a
def splash(C,x,y,u,f,pal,seed,n,cy,vx,vy,w0,g=2.6,span=.42,lit=1.):
    """살점과 물이 터져 나가는 왕관: 줄기마다 제 궤적을 따라 늘어나고, 끝은 굵은 방울, 뿌리는 가늘어지며 끊긴다"""
    R=np.random.default_rng(seed); S=[(-math.pi*(.04+.92*(j+R.uniform(.1,.9))/n),R.uniform(.55,1.),R.uniform(.55,1.25),R.uniform(0,.07)) for j in range(n)]
    for j,(a,v,w,d) in sorted(enumerate(S),key=lambda k:-abs(math.sin(k[1][0]))*k[1][1]):
        u1=max(0,u-d); ta=1-(1-min(1,u1*1.9))**2.2; tb=max(0,ta-span*(.6+.5*v)-.25*u); T=np.linspace(tb,ta,12); h=ta-tb
        if h<.03: continue
        X=math.cos(a)*v*vx*T+.03*np.sin(T*14+j)*T; Y=cy*(1-.4*u)+math.sin(a)*v*vy*T+g*.5*T*T*(.35+u)*vy*.6; k=(T-tb)/h; p=k**.7*.75+.25+.9*np.exp(-((k-.93)/.1)**2)*.55+.18*np.sin(k*17+j); W=w0*w*p*(1-.45*u)*np.minimum(1,(1-k)*7+.45)
        limb(C,x,y,np.stack([X,Y],1),W,pal,f,seed+j,.34,lit*(.72+.36*(j%3)/2),.6,1.1)
        if u>.25:
            for q in range(2): e=ta+.07+.07*q; ex=math.cos(a)*v*vx*e; ey=cy*(1-.4*u)+math.sin(a)*v*vy*e+g*.5*e*e*(.35+u)*vy*.6; m=w0*w*(.4-.13*q)*(1-.4*u); limb(C,x,y,[(ex,ey),(ex-math.cos(a)*m*1.6,ey+m*(1.8-3*u))],[m,m*.2],pal,f,j,.15,lit,.6)
def bez(p,q,r,n=12): t=np.linspace(0,1,n)[:,None]; p,q,r=map(np.array,(p,q,r)); return (1-t)**2*p+2*t*(1-t)*q+t*t*r
def arm(C,x,y,bx,by,ang,l,w,pal,al,seed,curl=0.):
    """늘어난 팔: 마디가 꺾이고 손가락이 길다"""
    R=np.random.default_rng(seed+77); e=(bx+math.cos(ang+curl*.6)*l*.55,by+math.sin(ang+curl*.6)*l*.55); h=(e[0]+math.cos(ang-curl)*l*.45,e[1]+math.sin(ang-curl)*l*.45); limb(C,x,y,bez((bx,by),(2*e[0]-(bx+h[0])/2,2*e[1]-(by+h[1])/2),h,12),np.linspace(w,w*.62,12),pal,al,seed); a=ang-curl
    for j,o in enumerate((-.75,-.32,.02,.36,.95)):
        f=a+o*.8; q=l*(.2 if j in (1,2,3) else .15)*R.uniform(.85,1.2); k=f+(.55 if o<0.1 else -.5)*R.uniform(.5,1.2); s=(h[0]+math.cos(a+o*1.2)*w*.7,h[1]+math.sin(a+o*1.2)*w*.7); m=(s[0]+math.cos(f)*q*.6,s[1]+math.sin(f)*q*.6); limb(C,x,y,[s,m,(m[0]+math.cos(k)*q*.6,m[1]+math.sin(k)*q*.6)],[w*.3,w*.24,w*.07],pal,al,seed+j+1,.1)
def eyeball(C,x,y,cx,cy,s,open_,iris,al=1.,look=(0,0),slit=False,hot=0.,seed=0,lid=SKIN,tilt=0.,lash=True):
    """축축한 눈: 겹진 살꺼풀, 핏줄 선 흰자, 결이 있는 홍채"""
    if s<.012 or al<.02: return
    c,q=math.cos(tilt),math.sin(tilt); X=((x-cx)*c+(y-cy)*q)/s; Y=(-(x-cx)*q+(y-cy)*c)/s; m=(np.abs(X)<1.7)&(np.abs(Y)<1.4)
    if not m.any(): return
    n=noise(940+seed,X*.6,Y*.6,6)-.5; arch=np.clip(1-X*X,0,1); up=-(.62*open_)*arch**.7; dn=(.4*open_)*arch**.8; fold=np.minimum(Y-(up-.36*arch**.5-.05),(dn+.26*arch**.5+.05)-Y)+n*.1; sh=np.clip(.42+n*.9-np.abs(Y-(up+dn)/2)*.12-X*.15-Y*.35,0,1); C.over(ramp(sh,lid),smooth(0,.09,fold)*smooth(1.32,1.05,np.abs(X))*al)
    for k in (1,2): C.over(hexc(lid[0][1]),smooth(.045,.008,np.abs(Y-(up-.13*k*arch**.5)+n*.05))*smooth(1.1,.8,np.abs(X))*al*.75); C.over(hexc(lid[0][1]),smooth(.04,.008,np.abs(Y-(dn+.1*k*arch**.5)+n*.05))*smooth(.95,.7,np.abs(X))*al*.6)
    ins=np.minimum(Y-up,dn-Y); w=smooth(0,.03,ins); r0=np.hypot(X,Y); v=np.clip(.86-r0*.42-smooth(.2,0,Y-up)*.5+n*.12,0,1); C.over(ramp(v,[(0,'#1a0f0c'),(.4,'#7d6a58'),(.8,'#d9cdb4'),(1,'#f3ecd8')]),w*al); t=np.arctan2(Y,X); ve=1-np.abs(2*noise(950+seed,t*2.2,r0*.5,6)-1); C.over(hexc('#8e1514'),smooth(.9,.985,ve)*smooth(.3,.8,r0)*w*al*(.7+.3*hot))
    lx,ly=look; R=np.hypot(X-lx,Y-ly)/.4; f=noise(960+seed,np.arctan2(Y-ly,X-lx)*3.2,R*.35,7,oct=3); C.over(ramp(np.clip(f*.8+.38*smooth(.3,.7,R)-smooth(.8,1,R)*.8+hot*.2,0,1),iris),smooth(1.02,.95,R)*w*al); p=np.hypot((X-lx)/(.09 if slit else .16),(Y-ly)/(.35 if slit else .16)); C.over(hexc('#020101'),smooth(1.1,.9,p)*w*al); C.over(hexc('#ffffff'),smooth(1.1,.6,np.hypot((X-lx+.13)/.07,(Y-ly+.15)/.055))*w*al*.95); C.over(hexc('#0a0504'),smooth(.05,.0,np.abs(ins))*smooth(1.08,.95,np.abs(X))*al*.95)
    if lash:
        for j in range(11):
            a=-.85+j*.17; b=-(.62*open_)*(1-a*a)**.7; wx=cx+(a*c-b*q)*s; wy=cy+(a*q+b*c)*s; g=-math.pi/2+a*.8+tilt; limb(C,x,y,[(wx,wy),(wx+math.cos(g)*s*.17,wy+math.sin(g)*s*.17),(wx+math.cos(g+a*.7)*s*.32,wy+math.sin(g+a*.7)*s*.32)],[s*.03,s*.022,s*.006],[(0,'#030202'),(1,'#2a201d')],al,seed+j,.05)
def under(C,G,pal0,g=1.7,a=.75):
    G.rgb=C.rgb+G.rgb*(1-C.a[...,None]); G.a=C.a+G.a*(1-C.a); return G.grow(g,pal0,a).image()
def pool(C,x,y,r,t,p,pal,rad,seed,al=.9,spin=1):
    ed=noise(seed,np.cos(t)*.6+4,np.sin(t)*.6+4,5,oct=4)-.5; m=smooth(rad,rad*.86,r+ed*.32); wb=noise(seed+1,x*.35+3,y*.7+3,5,oct=3)-.5; ph=t*3-np.log(r+.12)*4.6+p*TAU*spin+wb*3; s=.5+.5*np.cos(ph); C.over(ramp(np.clip(.14+.3*s**2+wb*.3+smooth(.12,0,np.abs(r+ed*.32-rad*.9))*.25,0,1),pal),m*al); C.over(ramp(np.full_like(x,.88),pal),smooth(.94,.995,s)*m*smooth(.05,.2,r)*al*.5*smooth(.35,.6,noise(seed+2,x*.6+9,y*1.2,5)))
def geyser(W,H,ax,ay,N):
    """오물 분출: 끓던 검은 진창에서 팔들이 더듬어 나오고, 기둥이 터져 오른다"""
    res=[]
    for i in range(N):
        x,y,r,t=gr(W,H,ax,ay,W*.46); C=Cell(W,H); G=Cell(W,H); w=min(1,(i+1)/8); f=1-smooth(N-4,N,i+.5); pool(G,x,y,r,t,i/8,MUCK,.35+.62*w,701,.92*f); R=np.random.default_rng(3)
        if i>=8:
            # 진창에서 치솟는 큰 손: 쫙 펴졌다가 움켜쥐며 녹아 흘러내린다
            u=(i-7.5)/(N-8); rise=1-(1-min(1,u*3.4))**3; grip=float(smooth(.28,.6,u)); melt=float(smooth(.55,1,u)); hy=-1.02*rise*(1-.5*melt); sw=.1*math.sin(u*5); wx=sw*.6
            limb(C,x,y,bez((-.06,.12),(-.2*rise,-.45*rise),(wx,hy+.16),14),np.interp(np.linspace(0,1,14),[0,.2,.55,.85,1],[.24,.19,.155,.105,.13])*(1-.25*melt),MUCK,f,3,.2,.92,.8,.85)
            for j in range(5): limb(C,x,y,bez(((j-2)*.09,.1),(-.2*rise+(j-2)*.05,-.45*rise),(wx+(j-2)*.05,hy+.14),12),np.linspace(.035,.014,12),MUCK,f*.9,20+j,.2,1.05,.8,.8)
            for j,(o,l) in enumerate(((-1.45,.62),(-.66,.98),(-.18,1.12),(.32,1.04),(.86,.8))):
                sp=o*(.72-.2*grip)*rise+sw; k=(.62*grip-.3*(1-grip))*(-1 if o>.05 else 1); L=l*rise*(1-.3*grip); p=(wx+math.sin(o*.75)*.2,hy+(.1 if j==0 else -.02-.03*math.cos(o))); q=[p]
                a_=-math.pi/2+sp
                for z_,m_ in ((.42,.35),(.33,.75),(.25,.75)): a_+=k*m_*.62; q.append((q[-1][0]+math.cos(a_)*L*z_,q[-1][1]+math.sin(a_)*L*z_+melt*.05))
                Q=np.array(q); T=np.linspace(0,3,16); P=np.stack([np.interp(T,range(4),Q[:,0]),np.interp(T,range(4),Q[:,1])],1); P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
                w=.07*np.interp(T,[0,.5,1,1.5,2,2.5,3],[1.3,.7,1.15,.6,1.,.55,.2])*(1-.3*melt); limb(C,x,y,P,w,MUCK,f,j+5,.2,.98,.85,.85); limb(C,x,y,[P[-3],P[-1]+(P[-1]-P[-3])*.8],[.034,.004],PUS,f*(1-melt),j,.05,.95,.4)
                for d_ in (4,8,12):
                    g_=min(1,max(0,u*2.6-.35-d_*.03)); dl=(.12+.3*((j*3+d_)%5)/5)*g_
                    if dl>.03: limb(C,x,y,[P[d_],P[d_]+(0,dl*.7),P[d_]+(0,dl)],[.022*(1-g_*.4),.01,.026],MUCK,f,d_,.05,1.2,.8,.4)
            limb(C,x,y,[(wx-.13,hy+.12),(wx-.1,hy+.0),(wx+.06,hy-.03),(wx+.14,hy+.05),(wx+.05,hy+.16)],[.12,.12,.12,.12,.13],MUCK,f,2,.22,.95,.8,.9)
            eyeball(C,x,y,wx+.01,hy+.05,.15*rise,.95*min(1,max(0,u*5-.5))*(1-grip*.55)*(1-melt),[(0,'#0b0a04'),(.5,'#7d6a1c'),(1,'#efd56a')],f,(.1*math.sin(u*9),.15),True,0,4,MUCK,0,False)
        for j in range(8):
            a=-math.pi*(.12+.76*j/7)+R.uniform(-.1,.1); q=.5+.32*(j%2); bx,by=math.cos(a)*q,math.sin(a)*q*-.0+(.1 if j%2 else -.12)*(1 if j%3 else -.4); gu=min(1,max(0,(i-1-j*.4)/6)); L=(.42+.3*(j%3)/2)*gu*(1-.25*(i>=8))*(1-smooth(N-9,N-3,i)); arm(C if j%2 else G,x,y,bx,by,-math.pi/2+math.cos(a)*.7+.16*math.sin(i*.8+j),L,.052+.018*(j%3),MUCK,f,j*7,.35*math.sin(j*2.1+i*.35))
        if i<8:
            for j in range(7): a=R.uniform(0,TAU); k=(i/8*1.6+j*.31)%1; s=.05+.1*k; b=1-smooth(.85,1,k); X,Y=math.cos(a)*.55*w,math.sin(a)*.25*w; d=np.hypot(x-X,(y-Y+s*.4))/s; C.over(ramp(np.clip(.62-d*.45-(x-X)/s*.22-(y-Y)/s*.22,0,1),MUCK),smooth(1,.9,d)*b*.95)
        else:
            u=(i-7.5)/(N-8)
            for j in range(30):
                a=-math.pi*R.uniform(.08,.92); v=R.uniform(.7,1.5); q=u*R.uniform(1.1,1.5); X=math.cos(a)*v*q*.75; Y=math.sin(a)*v*q*1.6-.35+q*q*1.75; s=R.uniform(.018,.05)*(1-q*.3)
                if Y<.2 and q<1.4: vx,vy=math.cos(a)*v*.75,math.sin(a)*v*1.6+3.5*q; l=math.hypot(vx,vy); limb(C,x,y,[(X,Y),(X-vx/l*s*2.6,Y-vy/l*s*2.6)],[s,s*.15],MUCK,f,j,.1)
        res.append(under(C,G,'#040502'))
    return res
def sludge(W,H,ax,ay,N):
    """남은 진창: 감기는 검은 오물, 거품과 천천히 깜빡이는 눈"""
    res=[]
    for i in range(N):
        p=i/N; x,y,r,t=gr(W,H,ax,ay,W*.46); C=Cell(W,H); pool(C,x,y,r,t,p,MUCK,.97,701,.92); R=np.random.default_rng(8)
        for j in range(9): a=R.uniform(0,TAU); q=R.uniform(.25,.78); k=(p+j*.37)%1; s=(.03+.07*k)*(1 if k<.88 else .4); X,Y=math.cos(a)*q,math.sin(a)*q*.5; d=np.hypot(x-X,y-Y+s*.4)/s; C.over(ramp(np.clip(.62-d*.45-(x-X)/s*.2-(y-Y)/s*.22,0,1),MUCK),smooth(1,.88,d)*.9)
        for j,(X,Y,s) in enumerate(((-.42,-.08,.13),(.36,.12,.15),(.12,-.24,.1))): k=(p+j*.33)%1; eyeball(C,x,y,X,Y,s,.75*float(smooth(0,.2,k)*smooth(.95,.75,k))+.05,[(0,'#0b0a04'),(.5,'#6b5f1e'),(1,'#d9c766')],.95,(.12*math.sin(p*TAU+j),.05),False,0,j,MUCK,0,False)
        res.append(C.grow(1.5,'#040502',.6).image())
    return res
def pustule(W,H,ax,ay,N):
    """역병 고름집: 살덩이가 부풀며 눈들이 하나씩 뜨다가 터진다"""
    B=[(0,-.34,.36),(-.38,-.16,.24),(.4,-.18,.26),(-.2,-.05,.2),(.2,-.02,.21),(.13,-.7,.2),(-.33,-.46,.13),(.6,-.03,.14),(-.6,-.02,.13)]; E=[(0,-.36,.24,1),(-.38,-.17,.15,2),(.4,-.2,.17,3),(.13,-.72,.13,4),(-.33,-.47,.08,4.6),(.19,-.02,.11,5.4)]; res=[]
    for i in range(N):
        x,y,r,t=gr(W,H,ax,ay,W*.46); C=Cell(W,H); G=Cell(W,H); u=min(1,(i+1)/8); f=1-smooth(N-4,N,i+.5); s=smooth(1,.35,r+(noise(711,t/TAU*4,r*.5,5)-.5)*.5); G.over(hexc('#0a0504'),s*.8*f*u); crack(G,x,y,np.random.default_rng(5),11,.95*u,('#120506','#4a0d10','#8c1a18','#d0685a'),f,.5,.022)
        if i<8:
            for j,(X,Y,q) in enumerate(sorted(B,key=lambda b:b[1])):
                k=min(1,max(.12,u*1.25-j*.03))*(1+.05*math.sin(i*2.4+j)); q*=k; X*=.4+.6*k; Y=Y*k; dd=np.hypot(x-X,y-Y)/q; n=noise(712+j,(x-X)/q*.7,(y-Y)/q*.7,6)-.5; C.over(ramp(np.clip(.66-dd*.42-(x-X)/q*.2-(y-Y)/q*.26+n*.5,0,1),PUS),smooth(1.02,.95,dd+n*.12)); ve=1-np.abs(2*noise(730+j,(x-X)/q*.9,(y-Y)/q*.9,4)-1); C.over(hexc('#7c1614'),smooth(.93,.99,ve)*smooth(1,.8,dd)*.8); tk=.45+.55*u; jx,jy=(x-X)/q,(y-Y)/q; C.over(ramp(np.clip(1.05-dd*.75+n*.3,0,1),[(0,'#6a4a0c'),(.5,'#d8a92a'),(1,'#ffe884')]),smooth(.86,.2,np.hypot(jx+.1,jy+.12))*.62*tk); C.over(hexc('#fff6c4'),smooth(1,.45,np.hypot((jx+.34+n*.1)/.2,(jy+.42)/.11))*.95*tk); C.over(hexc('#ffe27a'),smooth(.12,.03,np.abs(dd-.84))*smooth(.1,.7,jy*.7+jx*.5)*.55*tk)
            for j,(X,Y,q,a) in enumerate(E): eyeball(C,x,y,X*(.4+.6*u),Y*u,q*u,float(np.clip((i-a)/1.6,0,1)),[(0,'#1c0504'),(.5,'#8c1a14'),(1,'#f0a060')],float(i>=a),(-.05,.12),False,i/8,j,PUS,(j-2)*.12,False)
        else:
            C=Cell(W,H); u2=(i-7.3)/(N-7.3); R=np.random.default_rng(6); splash(C,x,y,u2,f,PUS,61,34,-.3,1.15,1.7,.058,2.,lit=.95); splash(C,x,y,u2,f,GORE,62,22,-.22,1.,1.15,.046,1.9)
            if i<11: # 터지는 순간: 찢어진 막이 왕관처럼 벌어지고 누런 고름이 사방으로 솟는다
                b=1-(i-8)/3; ex=.46+.17*(i-8); an=np.arctan2((y+.24)*1.25,x); rq=np.hypot(x,(y+.24)*1.25); nn=noise(741,an/TAU*3,.2+i*.07,9); jag=ex*(.42+.9*nn); m=smooth(jag,jag*.72,rq)*smooth(.1,-.06,y-.05*np.cos(x*9)); C.over(ramp(np.clip(1.1-rq/np.maximum(jag,1e-3)*.75+(noise(742,x*.8,y*.8,7)-.5)*.5,0,1),[(0,'#4a300a'),(.35,'#a87a1c'),(.7,'#e8c23c'),(1,'#fff2a0')]),m*(.55+.45*b)); C.over(hexc('#8c1a18'),smooth(.05,.012,np.abs(rq-jag*.86))*(y<.03)*.7*b)
                for k in range(11): a=-math.pi*(.03+.94*k/10)+R.uniform(-.1,.1); l=ex*R.uniform(.85,1.35); limb(C,x,y,bez((math.cos(a)*.16,-.2+math.sin(a)*.1),(math.cos(a)*l*.7,-.28+math.sin(a)*l*.8),(math.cos(a)*l*1.05,-.2+math.sin(a)*l*.72),8),np.linspace(.075,.022,8)*(.6+.4*b),[(0,'#2a1806'),(.35,'#9a6c16'),(.7,'#e8c23c'),(1,'#fff4b0')],.98,120+k,.3,1.2,.8)
            for j in range(9): a=-math.pi*(.02+.96*j/8); q=min(1,u2*3.2); l=.5*q; limb(C,x,y,bez((math.cos(a)*.2,-.05+.06*math.sin(a)),(math.cos(a)*(.3+.2*q),-.34*(1-.5*u2)+.2*math.sin(a)),(math.cos(a)*(.42+l),.06-.1*math.sin(a)*-1+.1*u2),10),np.linspace(.085,.01,10)*(1-.4*u2),PUS if j%2 else GORE,f,80+j,.45,.85,.5)
            for j,(a,v,s_) in enumerate(((-2.5,1.,.105),(-1.75,1.2,.15),(-1.05,1.1,.12),(-.45,1.,.09))):
                q=1-(1-min(1,u2*1.5))**2; X=math.cos(a)*v*q*.95; Y=-.32+math.sin(a)*v*q*1.0+.9*u2*u2; B=-.25+.2*u2; tail=bez((X*.25,B),(X*.75,Y-.18*(1-u2)),(X,Y),12); limb(C,x,y,tail,np.linspace(.02,.036,12),GORE,f*(1-smooth(.6,.9,u2)),90+j,.4,1.05,.7); d=np.hypot(x-X,y-Y)/s_; C.over(ramp(np.clip(.78-d*d*.35-(x-X)/s_*.2-(y-Y)/s_*.24,0,1),[(0,'#1a0d0a'),(.4,'#7d6550'),(.8,'#d8cba6'),(1,'#fff6dc')]),smooth(1,.86,d)*f); ix,iy=X+math.cos(a)*s_*.36,Y+math.sin(a)*s_*.25; e=np.hypot(x-ix,(y-iy))/s_; C.over(hexc('#a83018'),smooth(.52,.42,e)*smooth(1,.86,d)*f); C.over(hexc('#0b0303'),smooth(.26,.18,e)*smooth(1,.86,d)*f); C.over(hexc('#fff8ea'),smooth(.16,.08,np.hypot(x-ix+s_*.22,y-iy+s_*.22)/s_)*f)
        res.append(under(C,G,'#080403'))
    return res
def plague(W,H,ax,ay,N):
    """남은 병독: 뛰는 핏줄과 바닥에 깔린 누런 안개"""
    U=26; g=Gas((116,116,30),U,43); px=W*.46/2.0; n1=g.noise(18); fr=[]; rr=np.hypot(g.x,g.y)
    def src(s,dt):
        q=np.roll(n1,(int(s.t*26),int(s.t*17)),(0,1)); m=smooth(.52,.8,q)*(rr<1.45)*(s.z<.14)*(s.z>0); s.d=np.maximum(s.d,m); k=dt*U*1.3*np.exp(-((rr-1)/.7)**2); s.V[0]+=-s.y*k; s.V[1]+=s.x*k; k=dt*U*3*np.clip(rr-1.5,0,1); s.V[0]-=s.x*k; s.V[1]-=s.y*k; s.V[2]+=dt*U*2*m
    st=lambda:g.step(.03,buoy=0,weight=.8,conf=.8,cool=1,fade=1.5,drag=.7,force=src,turb=15)
    for _ in range(45): st()
    for _ in range(2*N):
        for _ in range(3): st()
        fr.append(render(g,W*2,H*2,ax,ay,px*2,sig=.13,glow=.1))
    res=[]
    for i,(li,he,a) in enumerate(weave(fr,N)):
        x,y,r,t=gr(W,H,ax,ay,W*.46); C=ink(li,he*0,a,smoke=PUS,W=W,H=H,gain=.8,cut=.2,al=.85); G=Cell(W,H); b=.5+.5*math.sin(i/N*TAU); G.over(hexc('#0a0504'),smooth(1,.4,r+(noise(711,t/TAU*4,r*.5,5)-.5)*.5)*.7); crack(G,x,y,np.random.default_rng(5),11,.95,('#120506','#4a0d10','#8c1a18' if b<.5 else '#b52a22','#d0685a'),1,.5,.022+.008*b); res.append(under(C,G,'#080403'))
    return res
def vertigo(W,H,ax,ay,N):
    """소용돌이: 검은 머리카락 다발이 감겨 올라 하늘에서 달팽이처럼 말린다. 끝에는 흩어진다"""
    res=[]; T=np.linspace(0,1,64); R=np.random.default_rng(12); K=[(R.uniform(0,TAU),R.uniform(.8,1.12),R.uniform(.02,.055),R.uniform(-.1,.1)) for _ in range(34)]
    for i in range(N):
        u=(i+.5)/N; x,y,r,t=gr(W,H,ax,ay,W*.46); C=Cell(W,H); G=Cell(W,H); gq=float(smooth(0,.55,u)); b=float(smooth(.62,1,u)); f=1-float(smooth(.8,1,u)); sp=u*5.2
        G.over(hexc('#06040a'),smooth(1,.4,r+(noise(721,t/TAU*4,r*.5,5)-.5)*.4)*.85*f*min(1,u*5)); segs_=[]
        for j,(a0,rr,w,o) in enumerate(K):
            z=T; e=np.clip((z-.66)/.34,0,1); psi=e*TAU*.98; cr=.36*(1-e*.72); rad=(rr*(1-z)**1.2*.95+.16*np.exp(-((z-.62)/.22)**2)*(1-e)+.05*(1-e))*(1+.6*b*z); an=a0+z*(4.6+3.6*gq)*1.3+sp; hz=1.28*np.minimum(z,.66)/.66*np.minimum(z/.66,1)**.35*gq*(1+.2*b); X=np.cos(an)*rad+(.36-cr*np.cos(psi))*(e>0)*gq*.9; Y=np.sin(an)*rad*.5-hz-cr*np.sin(psi)*(e>0)*gq*.9+o*.1*z*(1-e); segs_.append((j,X,Y,np.sin(an),w*(1-z*.55)))
        for back in (1,0):
            for j,X,Y,s,w in segs_:
                m=s<0 if back else s>=0; k=0
                while k<len(X)-1:
                    if m[k]:
                        e=k
                        while e<len(X)-1 and m[e]: e+=1
                        q=slice(k,e+1)
                        if e-k>=1: limb(C,x,y,np.stack([X[q],Y[q]],1),w[q]*(1-.4*b),HAIR if j%6 else SKIN,f*(1-b*.4),j,.05,.6 if back else 1.0)
                        k=e
                    k+=1
        res.append(under(C,G,'#050308'))
    return res
def _eye(real):
    def fn(W,H,ax,ay,N):
        """환각의 눈. 진짜 = 핏빛 홍채에 찢어진 동공, 가짜 = 보랏빛에 둥근 동공(뜻은 예전과 같다)"""
        res=[]; ir=[(0,'#180304'),(.45,'#8f1412'),(.8,'#e0512c'),(1,'#ffc48a')] if real else [(0,'#0c0814'),(.5,'#5b4780'),(1,'#c9b8e4')]
        for i in range(N):
            x,y=grid(W,H,cx=ax,cy=ay,unit=W*.46); C=Cell(W,H); R=np.random.default_rng(4); op=(.14,.2,.16,.1,.24,.2,.5,1.12,1.02,1.,1.,.9,.7,.5,.3,.1)[i]; f=1-float(smooth(11,16,i+.5)); hot=float(smooth(6,8,i)) if real else 0
            for j in range(12):
                a=j/12*TAU+.2; L=R.uniform(.62,.95)*(1+.1*math.sin(i*1.3+j)); p0=(math.cos(a)*.4,math.sin(a)*.24); p2=(math.cos(a+.35)*L,math.sin(a+.35)*L*.62); limb(C,x,y,bez(p0,(math.cos(a-.2)*L*.7,math.sin(a-.2)*L*.5),p2,9),np.linspace(.06,.006,9),GORE if real else BRUISE,f*.95,j,.12)
            eyeball(C,x,y,0,0,.6,op,ir,f,(.05*math.sin(i*2.7) if i<9 else 0,.1),real,hot,3 if real else 5,GORE if real else BRUISE); 
            if i>=11:
                n=noise(771,x,y-(i-11)*.06,6); k=float(smooth(10.5,16,i+.5)); m=1-smooth(k*1.1-.16,k*1.1,n)*0-smooth(1-k*1.15,1-k*1.15+.1,n); C.a=C.a*np.clip(m,0,1); C.rgb=C.rgb*np.clip(m,0,1)[...,None]
            res.append(C.grow(1.7,'#060203' if real else '#050308',.75).image())
        return res
    return fn
def gaze(W,H,ax,ay,N):
    """진짜 눈의 시선이 내리꽂힌다: 핏빛 기둥이 실핏줄로 갈라지며 땅을 찢는다"""
    res=[]
    for i in range(N):
        u=(i+.5)/N; x,y,r,t=gr(W,H,ax,ay,W*.46); C=Cell(W,H); G=Cell(W,H); f=1-smooth(.45,1,u); hh=H*ay/(W*.46); k=np.clip(-y/hh,0,1); n=noise(781,k*2-u*3,x*.5,7)-.5; w=(.2+.16*np.exp(-((k)/.12)**2))*(1-.75*float(smooth(.25,.9,u))); d=1-np.abs(x+n*.14)/np.maximum(w*(1-.35*k),.001); C.over(ramp(np.clip(d*.85+n*.8,0,1),GORE),smooth(0,.35,d+n*.6)*smooth(.06,-.02,y)*f)
        R=np.random.default_rng(9)
        for j in range(9): a=R.uniform(-1,1); z=np.linspace(0,1,14); X=a*(.12+.5*(1-z)**3)+.07*np.sin(z*11+j+u*8); limb(C,x,y,np.stack([X,-z*hh*.96],1),.02*(1-z*.5)*(1-u*.6),GORE,f,j,.1)
        crack(G,x,y,np.random.default_rng(17),12,1.0*min(1,.4+u*3),('#120304','#5a0d0e','#d8322a','#ffb09a'),f,.5,.026); G.over(hexc('#0a0304'),smooth(.9,.2,r)*.6*f)
        for j in range(18): a=-math.pi*R.random(); v=R.uniform(.5,1.1); q=u; X=math.cos(a)*v*q; Y=math.sin(a)*v*q*.9+q*q*.8; s=.03*(1-q*.6); limb(C,x,y,[(X,Y),(X-math.cos(a)*s*2,Y-(math.sin(a)*.9+1.6*q)*s*2)],[s,s*.2],GORE,f,j,.1)
        res.append(under(C,G,'#060203'))
    return res
def _heart(C,x,y,s,b,seed,scream,al=1.):
    """핏줄이 엉킨 심장. 뛸 때마다 가운데가 비명 지르는 얼굴로 벌어진다"""
    for a,l,w in ((-2.2,.75,.13),(-1.75,.95,.16),(-1.2,.8,.12),(-.75,.62,.09)): limb(C,x,y,bez((math.cos(a)*s*.35,math.sin(a)*s*.4),(math.cos(a)*s*l*.8,math.sin(a)*s*l),(math.cos(a+.5)*s*l*1.15,math.sin(a+.4)*s*l*1.1),9),np.linspace(w,w*.6,9)*s,GORE,al,seed+int(a*10),.14)
    X,Y=x/s,y/s; n=noise(790,X*.6,Y*.6,6)-.5; q=np.minimum.reduce([np.hypot((X+.27),(Y+.16))/.56,np.hypot((X-.3),(Y+.1))/.54,np.hypot(X*1.15-.02,(Y-.3))/.6,np.hypot((X-.06)*1.7,(Y-.62))/.5]); d=1-q/(1+.05*b)+n*.1; lit=np.clip(.5-X*.26-Y*.34+n*.7-smooth(.16,0,d)*.2,0,1); C.over(ramp(lit,GORE),smooth(0,.05,d)*al); ve=1-np.abs(2*noise(791,X*.75,Y*.75,5)-1); C.over(hexc('#f07a5e' if b>.4 else '#8c1a18'),smooth(.92,.99,ve)*smooth(.03,.12,d)*al*(.5+.5*b)); C.over(hexc('#fbe0cf'),smooth(1,.4,np.hypot((X+.34)/.16,(Y+.36)/.09))*al*.7)
    if scream>.02: k,m=face(X,Y,0,.12,.62,793,.35+1.0*scream); C.over(hexc('#0a0102'),k*smooth(0,.06,d)*al*min(1,scream*1.6)); C.over(hexc('#f2a088'),m*smooth(0,.06,d)*al*.45*scream)
def heart(W,H,ax,ay,N):
    res=[]
    for i in range(N):
        p=i/N; b=math.sin(p/.25*math.pi) if p<.25 else .6*math.sin((p-.375)/.25*math.pi) if .375<p<.625 else 0; x,y=grid(W,H,cx=ax,cy=ay,unit=W*.46); C=Cell(W,H); _heart(C,x,y,.66*(1+.09*b),b,1,.25+.75*b); 
        for j in range(5): k=(p+j*.2)%1; limb(C,x,y,[(.1*math.sin(j*2.3)+.18*(j-2),.55+.45*k),(.1*math.sin(j*2.3)+.18*(j-2),.5+.38*k)],[.028*(1-k*.6),.008],GORE,1-k,j,.05)
        res.append(C.grow(1.8,'#070203',.8).image())
    return res
def heartburst(W,H,ax,ay,N):
    """심장이 터진다: 검붉은 김이 비명 지르는 얼굴로 솟고 핏줄이 땅으로 뻗는다"""
    res=[]
    for i in range(N):
        u=(i+.7)/N; f=1-float(smooth(.65,1,u)); C=Cell(W,H); G=Cell(W,H); x,y,r,t=gr(W,H,ax,ay,W*.46); G.over(hexc('#0a0304'),smooth(1,.3,r+(noise(713,t/TAU*4,r*.5,5)-.5)*.4)*.8*f); crack(G,x,y,np.random.default_rng(21),13,1.0*min(1,.4+u*3),('#120304','#5a0d0e','#b3231f','#ff9a86'),f,.5,.026); R=np.random.default_rng(8)
        splash(C,x,y,u,f,GORE,71,38,-.36,1.15,1.8,.062,2.,lit=.8)
        for j in range(8): a=-math.pi*(.03+.94*j/7); q=min(1,u*3); limb(C,x,y,bez((math.cos(a)*.12,-.12),(math.cos(a)*(.35+.3*q),-.62*q-.1*math.sin(u*9+j)),(math.cos(a)*(.4+.55*q),-.1+.25*u-.35*(j%2)*q),14),np.linspace(.075,.012,14)*(1-.35*u),GORE,f,60+j,.3,1.1,.8)
        z=.52*(1+.35*u); K=Cell(W,H); X=x; Y=y+.42+.1*u; _heart(K,X,Y,z,1,1,1.); tear=noise(717,X*.9,Y*.9,5,oct=4); K.a*=smooth(u*1.25-.12,u*1.25+.0,tear+.12)*f; K.rgb*=(smooth(u*1.25-.12,u*1.25+.0,tear+.12)*f)[...,None]; C.over_cell(K) if hasattr(C,'over_cell') else (C.rgb.__imul__((1-K.a)[...,None]),C.rgb.__iadd__(K.rgb),C.a.__imul__(1-K.a),C.a.__iadd__(K.a))
        splash(C,x,y,u,f,GORE,72,20,-.2,1.05,1.,.05,1.9,lit=1.1)
        res.append(under(C,G,'#070203'))
    return res
def dial(C,x,y,cx,cy,s,sq,h1,h2,al,crackk=0.,back=True,rim=False):
    """금 간 놋쇠 눈금판"""
    X,Y=(x-cx)/s,(y-cy)/s/sq; r=np.hypot(X,Y); n=noise(801,X*.8,Y*.8,6)-.5; t=np.arctan2(Y,X)
    K=26; br=np.random.default_rng(41); kk=((t/TAU)%1)*K+.35*(noise(803,r*.9,t/TAU*2,6)-.5); ki=np.floor(kk).astype(int)%K; bite=np.where(br.random(K)<.55,br.uniform(.06,.24,K),br.uniform(0,.025,K)) if rim else np.zeros(K); bite=bite*(1+.6*np.cos(np.arange(K)/K*TAU-.75)); gone=smooth(-.012,.012,r-(1-bite[ki])+(noise(804,X*1.1,Y*1.1,8)-.5)*.05); al0=al; al=al*(1-gone) if rim else al
    if back: C.over(ramp(np.clip(.3+n*.7-r*.12-X*.1-Y*.12,0,1),SKIN),smooth(1,.985,r)*al*.92)
    v=np.clip(.5-X*.35-Y*.35+n*.7,0,1); C.over(ramp(v,BRASS),smooth(.075,.055,np.abs(r-.96))*al); C.over(ramp(v,BRASS),smooth(.018,.008,np.abs(r-.8))*al*.9)
    for k in range(12): a=k*TAU/12; u=X*math.cos(a)+Y*math.sin(a); w=-X*math.sin(a)+Y*math.cos(a); C.over(hexc('#d8bd7c'),smooth(.03 if k%3 else .05,.015 if k%3 else .03,np.abs(w))*smooth(.6 if k%3 else .54,.62 if k%3 else .56,u)*smooth(.78,.76,u)*al)
    if rim:
        C.over(hexc('#e8d3a0'),smooth(.05,.0,np.abs(gone-.5))*(r<1.02)*al0*.7) # 깨진 단면의 밝은 모서리
        for j in range(K): # 떨어져 나간 조각이 바깥으로 흩어져 떠 있다
            if bite[j]>.05:
                for m_ in range(3): a_=(j+br.uniform(.1,.9))/K*TAU; ro=1+br.uniform(-.1,.16); z_=br.uniform(.02,.09)*(1+bite[j]); shard(C,x,y,cx+math.cos(a_)*ro*s,cy+math.sin(a_)*ro*s*sq+.012,a_+br.uniform(-1,1),-z_*.8,z_,z_*.45,('#0d0a07','#4a3a20','#a8874a','#f0dca6') if m_ else ('#0b0a0b','#2b2726','#6a5f58','#b7a899'),.95,j+m_)
    if crackk>0: cr=np.random.default_rng(5); d=dist_segs(X,Y,sum([segs(0,(.1,.05),(math.cos(a)*.98,math.sin(a)*.98),3,.14,.6,cr,1.) for a in (.4,1.6,2.9,4.1,5.3)],[])); C.over(hexc('#050303'),smooth(.03,.008,d)*smooth(1,.97,r)*al*crackk)
    for a,l,w in ((h1,.5,.05),(h2,.74,.032)): e=(cx+math.cos(a)*l*s,cy+math.sin(a)*l*s*sq); limb(C,x,y,[(cx-math.cos(a)*.14*s,cy-math.sin(a)*.14*s*sq),(cx,cy),e],[w*s*.9,w*s*1.1,w*s*.25],[(0,'#3a0a08'),(.6,'#a8281c'),(1,'#ffc09a')],al0,3,.05)
def stasis(W,H,ax,ay,N):
    """멈춘 시간: 빗방울·깨진 유리·돌·톱니가 공중에 못 박힌 듯 떠 있고, 땅의 눈금판에서 바늘만 앞뒤로 떤다"""
    res=[]; R=np.random.default_rng(14); D=sorted([(R.uniform(0,TAU),math.sqrt(R.uniform(.03,1))*.95,R.uniform(.12,1.35),int(R.choice([0,0,0,1,2,2,3,3,4],1)[0]) if _%2 else 2,R.uniform(0,TAU),R.uniform(.7,1.3)) for _ in range(64)],key=lambda q:math.sin(q[0])*q[1])
    for i in range(N):
        p=i/N; x,y,r,t=gr(W,H,ax,ay,W*.46); C=Cell(W,H); G=Cell(W,H); dial(G,x,y,0,0,.98,.5,2.2+.32*math.sin(p*TAU),-.9-p*TAU,.86,1.,rim=True); G.over(hexc('#050404'),smooth(.55,1.,r)*smooth(1.02,.98,r)*.35)
        for j,(a,q,z,kd,ro,s) in enumerate(D):
            w=.012*math.sin(p*TAU+j); X=math.cos(a)*q+w; Y=math.sin(a)*q*.5-z*(1-.35*q)-.03*math.sin(p*TAU+j*2.1); d=np.hypot((x-math.cos(a)*q)/(.05*s),(y-math.sin(a)*q*.5)/(.022*s)); G.over(hexc('#030202'),smooth(1.2,.4,d)*.5); gl=.75+.25*math.sin(p*TAU+j*1.7)
            if kd in (0,1): limb(C,x,y,[(X,Y+.035*s),(X,Y-.06*s)],[.022*s,.003],[(0,'#10181a'),(.4,'#48646a'),(.75,'#a9c4c4'),(1,'#f6fbf4')],.95,j,.02,1.2)
            elif kd==2: shard(C,x,y,X,Y,ro,-.06*s,.08*s,.035*s,('#0b1314','#3b5458','#9dbcbc','#f4faf6'),.95*gl,j)
            elif kd==3: shard(C,x,y,X,Y,ro,-.05*s,.055*s,.042*s,ROCK,.98,j)
            else:
                rr=np.hypot(x-X,(y-Y)*(1+.5*abs(math.sin(ro))))/(.1*s); an=np.arctan2(y-Y,x-X)+ro; m=smooth(1,.92,rr-.16*(np.cos(an*8)>0))*(1-smooth(.16,.12,np.abs(rr-.46))*(np.cos(an*4)>-.2)); C.over(ramp(np.clip(.55-(x-X)*5-(y-Y)*6,0,1),BRASS),m*.98)
        res.append(under(C,G,'#070503',1.5,.6))
    return res
def echo(W,H,ax,ay,N):
    """되감긴 자리: 허공의 눈금판에서 바늘이 거꾸로 돌고, 다 돌면 유리처럼 깨진다"""
    res=[]; R=np.random.default_rng(15); S=[(R.uniform(0,TAU),R.uniform(.1,.9),R.uniform(0,TAU),R.uniform(.5,1.2)) for _ in range(34)]
    for i in range(N):
        x,y,r,t=gr(W,H,ax,ay,W*.46); C=Cell(W,H); G=Cell(W,H); cy=-1.32; w=min(1,(i+1)/3); u=max(0,(i-9.5)/(N-10)); f=1-float(smooth(.5,1,u)); G.over(hexc('#060403'),smooth(.8,.2,r)*.7*f*w)
        if i<10: h2=-math.pi/2-(i+.5)/10*TAU; dial(C,x,y,0,cy,.62*(1+.06*(i>7)),1,h2/3-1,h2,w,min(1,i/9))
        else:
            k=1-(1-u)**2
            for j,(a,q,ro,s) in enumerate(S): X=math.cos(a)*(q*.6+k*.45*s); Y=cy+math.sin(a)*(q*.6+k*.45*s)+k*k*1.0*(.4+q*.6); shard(C,x,y,X,Y,ro+k*3*(1 if j&1 else -1),-.1*s*(1-k*.4),.13*s*(1-k*.4),.06*s*(1-k*.4),('#0a0704','#5a4420','#b89650','#f6e8b8') if j%3 else ('#0b1010','#4e5a58','#aebbb4','#f8fbf4'),f,j)
            d=1-np.abs(x+(noise(802,y*1.2,u*2,6)-.5)*.1)/(.09*(1-u)+.004); C.over(ramp(np.clip(d,0,1),GORE),smooth(0,.4,d)*smooth(-1.9,-1.4,y)*smooth(.05,-.02,y)*f); crack(G,x,y,np.random.default_rng(23),10,.95*min(1,.5+u*3),('#0a0704','#5a4420','#b89650','#f6e8b8'),f,.5,.024)
        res.append(under(C,G,'#070503'))
    return res
def cable(W,H,ax,ay,N):
    """늘어진 검은 전선: 녹슨 매듭에 붉은 숨이 기어간다. 가로로 놓고 돌려 쓴다"""
    res=[]
    for i in range(N):
        x,y=grid(W,H,cx=0,cy=ay,unit=W); C=Cell(W,H); z=np.linspace(.0,1,40)
        for j,(o,w) in enumerate(((0,.013),(.018,.009),(-.016,.008))): limb(C,x,y,np.stack([z,o*np.cos(z*TAU*2+j)+.02*np.sin(z*math.pi)*(j-1)],1),np.full(40,w),IRON,1,j,.2)
        for k in range(4): q=((k+i/N)/4); d=np.hypot((x-q)/.03,(y)/.018); C.over(ramp(np.clip(1-d*.6,0,1),GORE),smooth(1.2,.3,d)*.95)
        res.append(C.grow(1.5,'#040202',.8).image())
    return res
def arc(W,H,ax,ay,N):
    """방전: 찢어지는 검붉은 번개 다발. 속만 하얗게 탄다. 가로로 놓고 돌려 쓴다"""
    res=[]
    for i in range(N):
        x,y=grid(W,H,cx=0,cy=ay,unit=W); C=Cell(W,H); R=np.random.default_rng(300+i); L=[]; hw=H/W*.5
        for j in range(3): L+=segs(0,(0.0,0),(1.0,0),4,hw*.5 if j else hw*.3,.8 if j else 1.2,R,1.)
        for j in range(9): q=R.uniform(.08,.92); a=R.uniform(.5,1.2)*(1 if j&1 else -1); l=R.uniform(.05,.12); L+=segs(0,(q,0),(q+math.cos(a)*l,np.clip(math.sin(a)*l,-hw*.85,hw*.85)),2,.02,.5,R,1.)
        d=dist_segs(x,y,L); e=smooth(0,.012,x)*smooth(1,.988,x); C.over(hexc('#0a0203'),smooth(.03,.008,d)*e*.9); C.over(hexc('#7a1012'),smooth(.02,.006,d)*e); C.over(hexc('#e83c26'),smooth(.0105,.004,d)*e); C.over(hexc('#fff0dc'),smooth(.0045,.0012,d)*e); res.append(C.grow(1.2,'#0a0203',.6).image())
    return res
def stake(W,H,ax,ay,N):
    """녹슨 쇠말뚝: 식은 것(0~1)과 달아오른 것(2~3)"""
    res=[]
    for i in range(N):
        x,y,r,t=gr(W,H,ax,ay,W*.46); C=Cell(W,H); G=Cell(W,H); G.over(hexc('#050303'),smooth(.8,.2,r)*.8); limb(C,x,y,[(.04,.04),(.0,-.9),(-.05,-1.9)],[.2,.16,.12],IRON,1,3,.2); [limb(C,x,y,[(-.24,-1.7+k*.22),(0,-1.64+k*.22),(.24,-1.7+k*.22)],[.07,.08,.07],IRON,1,k+9,.2) for k in range(3)]
        if i>1: n=noise(811+i,x,y,6); C.over(ramp(np.clip(n*1.3,0,1),GORE),smooth(.42,.7,n)*C.a*.95); [limb(C,x,y,[(0,-1.7),(math.cos(a)*.35,-1.7+math.sin(a)*.3),(math.cos(a+.4)*.7,-1.7+math.sin(a+.4)*.6)],[.05,.03,.006],[(0,'#7a1012'),(.5,'#e83c26'),(1,'#fff0dc')],1,40+k+i,.1) for k,a in enumerate(np.arange(6)/6*TAU+i)]
        res.append(under(C,G,'#040202'))
    return res
def _hexseg(s,ro,sq=1.): P=[(math.cos(ro+k*TAU/6)*s,math.sin(ro+k*TAU/6)*s*sq) for k in range(6)]; return [(P[a],P[b]) for a,b in ((0,2),(2,4),(4,0),(1,3),(3,5),(5,1))]
def chainlink(C,x,y,p,q,n,w,al,seed,pal=IRON):
    for k in range(n):
        a,b=(k+.05)/n,(k+.95)/n; A=(p[0]+(q[0]-p[0])*a,p[1]+(q[1]-p[1])*a+math.sin(a*math.pi)*.05); B=(p[0]+(q[0]-p[0])*b,p[1]+(q[1]-p[1])*b+math.sin(b*math.pi)*.05); L=math.hypot(B[0]-A[0],B[1]-A[1])+1e-6; nx,ny=-(B[1]-A[1])/L*w,(B[0]-A[0])/L*w
        if k%2: limb(C,x,y,[A,B],[w*.45,w*.45],pal,al,seed+k,.15)
        else: M=((A[0]+B[0])/2,(A[1]+B[1])/2); [limb(C,x,y,[A,(M[0]+nx*g,M[1]+ny*g),B],[w*.42]*3,pal,al,seed+k,.15) for g in (1.1,-1.1)]
def brand(W,H,ax,ay,N):
    """낙인: 살에 지져 새긴 육망성이 벌겋게 타며 돈다. 쇠사슬이 늘어지고 한가운데 눈이 뜬다"""
    res=[]; EM=[(0,'#1a0403'),(.3,'#7a130c'),(.62,'#e4481e'),(.85,'#ffb054'),(1,'#fff2cc')]
    for i in range(N):
        lk=max(0,i-7)/4; p=(i%8)/8 if i<8 else 0; x,y=grid(W,H,cx=ax,cy=ay,unit=W*.46); C=Cell(W,H); ro=-math.pi/2+p*TAU/6; n=noise(821,x*.8,y*.8-i*.11,6)-.5
        for k in range(3): a=math.pi/2+(k-1)*.75; chainlink(C,x,y,(math.cos(a)*.5,math.sin(a)*.5),(math.cos(a)*.98+.05*math.sin(i*TAU/8+k),math.sin(a)*.95),5,.036,1,k*10)
        r=np.hypot(x,y); C.over(ramp(np.clip(.32+n*.9,0,1),GORE),smooth(.76,.66,r+n*.16)*.92)
        for (a,b) in _hexseg(.66,ro): limb(C,x,y,[a,b],[.062,.062],[(0,'#050202'),(1,'#3a0d0a')],1,1,.5); 
        for (a,b) in _hexseg(.66,ro): limb(C,x,y,[a,b],[.036*(1+.5*lk)]*2,EM,1,2,.6,1.3+.5*lk)
        eyeball(C,x,y,0,0,.24,.35+.25*math.sin(i*TAU/8)**2+.55*lk,[(0,'#1a0403'),(.5,'#c8341a'),(1,'#ffc060')],1,(0,.05),True,1,7,GORE,0,False)
        for j in range(9): k=(p*1+j*.29)%1; a=j*2.4; limb(C,x,y,[(math.cos(a)*(.6+.1*k),math.sin(a)*.6-.5*k),(math.cos(a)*(.6+.1*k)+.02,math.sin(a)*.6-.5*k+.05)],[.018*(1-k),.004],EM,1-k,j,.05,1.6)
        res.append(C.grow(1.7,'#080202',.8).image())
    return res
def brandhit(W,H,ax,ay,N):
    """낙인이 땅에 찍힌다: 육망성으로 갈라진 땅에서 불과 사슬이 솟구친다"""
    U=30; g=Gas((108,108,92),U,51); px=W*.46/1.3; n1=g.noise(12); out=[]; seg=_hexseg(.98,-math.pi/2); dm=np.full(g.n[:2],9.)
    for (a,b),(c,e) in seg: X,Y=g.x[:,:,0],g.y[:,:,0]; dx,dy=c-a,e-b; k=np.clip(((X-a)*dx+(Y-b)*dy)/(dx*dx+dy*dy),0,1); dm=np.minimum(dm,np.hypot(X-a-k*dx,Y-b-k*dy))
    M=np.exp(-(dm/.07)**2)[:,:,None]; i=0
    def f(s,dt): q=np.roll(n1,int(s.t*70),0); k=max(0,1-s.t/.42); m=M*(s.z<.12)*(s.z>-.02)*(q>.3); s.h=np.maximum(s.h,m*1.3*k); s.d=np.maximum(s.d,m*.35); s.V[2]+=dt*U*34*m*k*(s.t<.14)
    while i<N:
        g.step(.0165,buoy=15,weight=0,conf=.9,cool=2.2,fade=1.6,drag=.6,force=f,turb=16)
        if g.t>=.05+.055*i: out.append(render(g,W*2,H*2,ax,ay,px*2,sig=.16,glow=.4)); i+=1
    res=[]
    for i,(li,he,a) in enumerate(out):
        u=(i+.5)/N; fd=1-float(smooth(.66,1,u)); C=ink(li,he,a,smoke=[(0,'#0a0404'),(1,'#4a201a')],W=W,H=H,hk=1.35,gain=.8,cut=.12,al=fd); G=Cell(W,H); x,y,r,t=gr(W,H,ax,ay,W*.46); G.over(hexc('#0a0303'),smooth(1.05,.4,r+(noise(714,t/TAU*4,r*.5,5)-.5)*.4)*.85*fd)
        for (p,q) in _hexseg(.76,-math.pi/2,.5): limb(G,x,y,[p,q],[.05,.05],[(0,'#040202'),(1,'#2a0a08')],fd,1,.5)
        for (p,q) in _hexseg(.76,-math.pi/2,.5): limb(G,x,y,[p,q],[.026*(1-u*.6)]*2,[(0,'#5a100a'),(.5,'#e4481e'),(1,'#ffe0a0')],fd*(1-u*.5),2,.6,1.4)
        for k in range(5): a=k/5*TAU+.5; up=math.sin(min(1,u*1.6)*math.pi*.62); chainlink(C if math.sin(a)>-.2 else G,x,y,(math.cos(a)*.72,math.sin(a)*.36),(math.cos(a+.25)*.5,math.sin(a)*.3-1.0*up),6,.036,fd*float(u>.04),k*10+60)
        res.append(under(C,G,'#080202'))
    return res
def vein(W,H,ax,ay,N):
    """땅을 기는 핏줄: 끝에 고름집을 달고 옆 칸으로 번져 간다. 가로로 놓고 돌려 쓴다"""
    res=[]
    for i in range(N):
        g=(i+1)/N; x,y=grid(W,H,cx=0,cy=ay,unit=W); C=Cell(W,H); z=np.linspace(0,g,30)
        for j,(o,w) in enumerate(((0,.017),(.02,.009),(-.018,.008))): limb(C,x,y,np.stack([z,(o+.012*np.sin(z*17+j*2))*np.sin(np.clip(z/g,0,1)*math.pi*.5+.4)],1),np.linspace(w,w*.6,30),GORE,1,j,.3)
        for k in range(6): q=(k+.6)/6.5; a=1 if k&1 else -1; limb(C,x,y,[(q,0),(q+.03,a*.022),(q+.045,a*.042)],[.007,.005,.0015],GORE,float(q<g),k+9,.2)
        for ex,ey,r in ((0,0,.03),(-.03,.014,.018),(-.024,-.016,.02)): d=np.hypot(x-g*.955-ex,y-ey)/r; C.over(ramp(np.clip(.7-d*.45-(x-g*.955-ex)/r*.2-(y-ey)/r*.25,0,1),PUS),smooth(1.02,.92,d))
        res.append(C.grow(1.4,'#080202',.7).image())
    return res
def chain(W,H,ax,ay,N):
    """달아오른 쇠사슬이 마디마다 뻗는다. 가로로 놓고 돌려 쓴다"""
    res=[]
    for i in range(N):
        g=(i+1)/N; x,y=grid(W,H,cx=0,cy=ay,unit=W); C=Cell(W,H); n=max(1,round(13*g)); chainlink(C,x,y,(.01,0),(.01+.97*n/13,0),n,.016,1,3); y0=C.a.copy(); m=noise(831,x*1.4-i*.05,y*3,8); C.over(ramp(np.clip(m*1.2,0,1),GORE),smooth(.45,.75,m)*(y0>.6)*.8); res.append(C.grow(1.4,'#080202',.7).image())
    return res
SPEC={'geyser':(256,384,.5,.86,24,geyser),'sludge':(288,168,.5,.52,8,sludge),'pustule':(256,256,.5,.76,16,pustule),'plague':(320,200,.5,.6,8,plague),'vertigo':(256,320,.5,.78,16,vertigo),'eye':(256,192,.5,.5,16,_eye(True)),'eyefake':(256,192,.5,.5,16,_eye(False)),'gaze':(192,352,.5,.88,10,gaze),'heart':(160,192,.5,.44,8,heart),'heartburst':(256,272,.5,.76,12,heartburst),'stasis':(384,336,.5,.7,8,stasis),'echo':(224,352,.5,.84,16,echo),
 'vein':(448,56,0,.5,8,vein),'chain':(448,56,0,.5,8,chain),'cable':(448,48,0,.5,4,cable),'arc':(448,112,0,.5,6,arc),'stake':(64,128,.5,.88,4,stake),'brand':(224,240,.5,.46,12,brand),'brandhit':(256,272,.5,.74,14,brandhit)}
if __name__=='__main__':
    import time
    for k in (sys.argv[2].split(',') if len(sys.argv)>2 else SPEC):
        t=time.time(); w,h,ax,ay,n,f=SPEC[k]; c=f(w,h,ax,ay,n); fit(c,6 if w<384 else 4,f'{sys.argv[1]}/{k}.webp'); preview(c,f'{sys.argv[1]}/_{k}.jpg',step=max(1,n//8),cols=8); print(k,os.path.getsize(f'{sys.argv[1]}/{k}.webp')//1024,'KB',round(time.time()-t),'s',flush=True)
