"""R2401 심사 뒤 다시 그린 영웅 기술 셋: 헌터 R(실제 불 계산), 미카엘라 E(가시 덩굴), 네온 R(얇은 두 겹 벼락)
python3 heroskill.py <출력 폴더> [이름,…]"""
import sys,math,time
from themes import *
import skills
from skills import P,petal,plume,SILVER,drops,ringwave
PET=[(0,'#14040a'),(.4,'#5a0f1c'),(.75,'#b0243a'),(1,'#ff8fa0')]
HOTR=[(0,'#33060a'),(.16,'#8a1518'),(.36,'#dc3a1a'),(.6,'#ff7f2c'),(.82,'#ffce6e'),(1,'#fff3cf')]
def tongue(C,x,y,bx,by,h,w,lean,ph,seed,f,cut=0.):
    """불꽃 혀: 밑이 불룩하고 끝이 갈라지며 휘는 한 자락. 가운데는 밝은 심, 가장자리로 갈수록 검붉다. cut 은 밑동이 끊겨 떠오르는 정도"""
    if h<.03: return
    m=(np.abs(x-bx)<w*2.4+abs(lean)*h*1.3)&(y<by+w*.7)&(y>by-h*1.12)
    if not m.any(): return
    r0,r1=np.where(m.any(1))[0][[0,-1]]; c0,c1=np.where(m.any(0))[0][[0,-1]]; S=(slice(r0,r1+1),slice(c0,c1+1)); X,Y=x[S],y[S]; k=(by-Y)/h; kc=np.clip(k,0,1)
    n=noise(seed,(X-bx)/w*.42,k*1.25-ph*1.6,5,oct=2)-.5; n2=noise(seed+3,(X-bx)/w*.62,k*1.5-ph*2.4,6,oct=2)-.5
    q=X-bx-lean*h*kc**1.5-w*.75*np.sin(kc*5.2-ph*7+seed)*kc**1.2-n*w*2.*kc; wd=w*np.where(k<.16,np.sqrt(np.clip(1-((.16-k)/.3)**2,0,1)),np.clip(1-(kc-.16)/.84,0,1)**.72)
    fork=np.exp(-((q-w*.12*math.sin(seed))/(w*.2))**2)*smooth(.52,.95,kc)*w*.75; d=(wd-np.abs(q)-fork+n2*w*.42*(.25+kc))/w; d=np.where(k<-.3,-1,d); low=smooth(cut-.12,cut+.16,k+n*.35) if cut>0 else 1.
    v=np.clip(d*1.25*(1-.5*kc)+.12-.14*kc+n2*.35,0,1); v=v*(.3+.7*low); K=Cell(1,1); K.rgb,K.a=C.rgb[S],C.a[S]; K.over(ramp(v,HOTR),smooth(-.02,.16,d)*low*f); C.rgb[S],C.a[S]=K.rgb,K.a
def hunter_r(W,H,ax,ay,N):
    """가시살이 터진 자리: 가운데는 비고 둘레에서 불꽃 혀 여덟이 솟았다가 밖으로 눕고 끊겨 오른다"""
    res=[]; J=np.random.default_rng(12); T=sorted([(j*TAU/8+J.uniform(-.16,.16)+.2,J.uniform(.72,1.12),J.uniform(.8,1.2),j) for j in range(8)],key=lambda q:math.sin(q[0]))
    for i in range(N):
        u=(i+.5)/N; x,y,r,t=gr(W,H,ax,ay,W*.44); C=Cell(W,H); G=Cell(W,H); f=1-float(smooth(.8,1,u)); q=.3+.56*(1-math.exp(-u*8)); n=noise(341,t/TAU*4,r*.6,5)-.5; grow=1-(1-min(1,u*3.6))**2.4; die=float(smooth(.42,.98,u)); R=np.random.default_rng(5)
        G.over(hexc('#120508'),smooth(.24,.0,np.abs(r-q)+n*.2)*.55*(1-smooth(.55,1,u))); em=smooth(.1,.0,np.abs(r-q-n*.2))*smooth(.42,.62,noise(343,t/TAU*9,r*2.2,6)); G.over(hexc('#e0451c' if u<.5 else '#8a1a16'),em*.85*(1-smooth(.5,.95,u)))
        P2=('#2a060c','#8a1626','#e03a34','#ffc09a'); B=[]
        for j in range(26):
            a0=R.uniform(0,TAU); v=R.uniform(.55,1.05); e=1-(1-u)**2.2; B.append((math.cos(a0)*(.3+.68*v*e),math.sin(a0)*(.3+.68*v*e)*.5-R.uniform(.12,.55)*math.sin(min(1,u*1.2)*math.pi),R.uniform(.035,.062)*(1-.3*u)*min(1,u*6),a0+u*R.uniform(-7,7),.4+.5*abs(math.cos(a0+u*6)),j))
        for (a,h,w,j) in T:
            bx,by=math.cos(a)*q,math.sin(a)*q*.5; H_=.86*h*grow*(1-.35*die); tongue(C,x,y,bx,by-.1*die,H_,.135*w*(1-.45*die)*(.6+.4*grow),math.cos(a)*(.25+.5*u),u*2.2+j*.37,351+j*7,f,die*.95)
            if j%2==0: tongue(C,x,y,bx+.13*math.cos(a+1.4),by+.05*math.sin(a+1.4),H_*.55,.085*w*(1-.5*die),math.cos(a)*(.3+.4*u)+.2,u*2.6+j,401+j*7,f,die)
        for X,Y,s,th,sq,j in B: petal(C,x,y,X,Y,s,th,sq,P2,1-float(smooth(.72,1,u)),j)
        res.append(under(C,G,'#0c0305'))
    return res
def vine(C,x,y,turns,ph,rad,w0,u,top,seed,f,back):
    """기둥을 한 바퀴 남짓 감고 오르는 가시 덩굴: 간격·굵기가 고르지 않고 끝이 말린다"""
    R=np.random.default_rng(seed); n=46; T=np.linspace(0,1,n); T=T[T<=min(1,.12+u*2.6)]
    if len(T)<4: return
    wob=np.interp(T,np.linspace(0,1,9),R.uniform(-.09,.09,9)); a=ph+turns*TAU*(T**.82)+wob*4; rr=rad*np.interp(T,np.linspace(0,1,7),R.uniform(.75,1.15,7))*(1-.45*T); X=np.cos(a)*rr; Z=T*top*.8+wob; D=np.sin(a); W=w0*np.interp(T,np.linspace(0,1,8),R.uniform(.55,1.25,8))*(1-.72*T)*(1-.35*u)
    for k in range(0,len(T)-3,3):
        if (D[k+1]<0)!=back: continue
        s=slice(k,k+4); limb(C,x,y,np.stack([X[s],-Z[s]+D[s]*.05],1),W[s],PET,f*(.75 if back else 1),seed+k,.3,.7 if back else 1.15,.5)
        for j in (k+1,k+2):
            o=(1 if (j%2) else -1); l=W[j]*2.6; limb(C,x,y,[(X[j],-Z[j]+D[j]*.05),(X[j]+o*l,-Z[j]+D[j]*.05-l*.75)],[W[j]*.62,.002],PET,f*(.75 if back else 1),seed+j,.1,1.25,.4)
def michaela_e(W,H,ax,ay,N):
    """성광주: 위아래가 풀리는 은빛 빛살 기둥을 가시 덩굴이 한 바퀴 남짓 감고, 땅에는 크기가 제각각인 꽃잎과 빛 조각이 흩어진다"""
    res=[]; pal=P['michaela']; top=H*ay/(W*.44)
    for i in range(N):
        u=(i+.5)/N; x,y,r,t=gr(W,H,ax,ay,W*.44); C=Cell(W,H); G=Cell(W,H); f=1-float(smooth(.6,1,u)); g=1-(1-min(1,u/.35))**2.6; up=-y; n=noise(391,x*3.2,y*.3+u*1.1,7); n2=noise(392,x*7,y*.16-u*.6,8)
        G.over(ramp(np.clip(1-r/(.9*g+.01),0,1),[(0,pal[0]),(1,'#4a0c1e')]),smooth(.92*g,.1,r+(noise(393,t/TAU*4,r*.6,5)-.5)*.5)*.6*f); vine(C,x,y,1.35,2.2,.3,.05,u,top,77,f,True); vine(C,x,y,1.1,5.1,.36,.036,u,top,87,f,True)
        wd=(.27*(1-float(smooth(.12,.85,u)))**.8+.012)*(1+.55*smooth(.35,0,up)); land=min(1,.35+u*7); vis=smooth(-.1,.22,up)*smooth(top*(1-land)-.02,top*(1-land)+.3,up)*smooth(top*.99,top*.45,up)*(1-float(smooth(.5,.88,u))); q=np.abs(x+(n-.5)*.06)/wd
        C.over(ramp(np.clip(1.05-q+(n-.5)*.9,0,1),[(0,'#4a0c1e'),(.45,'#c23a5a'),(1,'#ffc4d0')]),smooth(1.5,.35,q+(n-.5)*.9)*vis*.62); C.over(ramp(np.clip(1.05-q*1.4+(n2-.5)*.7,0,1),[(0,SILVER[1]),(.45,SILVER[2]),(1,SILVER[3])]),smooth(.85,.12,q+(n2-.5)*.85)*vis*.95)
        b=smooth(.36*g,.0,np.hypot(x,y*1.8))*(1-float(smooth(.12,.42,u))); C.over(ramp(b,[(0,'#c23a5a'),(1,SILVER[3])]),b*.9); vine(C,x,y,1.35,2.2,.3,.05,u,top,77,f,False); vine(C,x,y,1.1,5.1,.36,.036,u,top,87,f,False); R=np.random.default_rng(39); P4=('#3a0a18','#a3203e','#e8607c','#ffd3dc')
        for k in range(38):
            a=R.uniform(0,TAU); v=R.uniform(.2,1.); e=1-(1-u)**2.2; q=v*e*.92; grd=k<20; h=(R.uniform(0,.25)*math.sin(math.pi*min(1,u*1.3)) if grd else R.uniform(.3,1.5)*(1-(1-u)**1.8)); s=R.uniform(.03,.1)*(1-.25*u)*min(1,u*5); tw=a+u*R.uniform(-6,6); X=math.cos(a+u*(0 if grd else 1.5))*q; Y=math.sin(a+u*(0 if grd else 1.5))*q*.5-h; al=1-float(smooth(.68,1,u))
            if k%5==0: plume(C,x,y,X,Y,s*1.6,tw*.4,al)
            elif k%5==1: shard_l(C,x,y,X,Y,s*.5,al)
            else: petal(C,x,y,X,Y,s,tw,(.3 if grd else .4)+.45*abs(math.cos(tw)),P4,al,k)
        res.append(under(C,G,pal[0]))
    return res
def shard_l(C,x,y,X,Y,s,al): d=np.abs(x-X)/s+np.abs(y-Y)/(s*2.2); C.over(hexc('#ffc4d0'),smooth(1.6,.4,d)*al*.5); C.over(hexc('#ffffff'),smooth(.8,.3,d)*al)
def neon_r(W,H,ax,ay,N):
    """보스 낙인: 흰 심에 청록 테를 두른 가는 벼락, 옆으로 스러지는 빛, 땅에 튀는 전기"""
    res=[]; pal=P['neon']; top=-(H*ay)/(W*.48)
    for i in range(N):
        u=(i+.5)/N; x,y,r,t=gr(W,H,ax,ay,W*.415); C=Cell(W,H); f=1-float(smooth(.5,1,u)); R=np.random.default_rng(500+i//2); g=min(1,.55+u*2.6); gl=smooth(.98*g,.05,r+(noise(281,t/TAU*3,r*.6,5)-.5)*.5); C.over(ramp(gl,[(0,pal[1]),(1,pal[0])]),gl*.7*f); S=[]
        for k in range(9): a=k/9*TAU+R.uniform(-.3,.3); l=g*R.uniform(.6,.97); S+=[(p,q*.5,s,v*.5,w) for p,q,s,v,w in segs(0,(0,0),(np.cos(a)*l,np.sin(a)*l),4,.13,.6,R,.7)]
        fl=[1,1,.92,.96,.75,.82,.58,.42,.3,.2,.12,.05,0,0,0,0][min(i,15)]; ed=smooth(top*.99,top*.62,y); B=segs(0,(R.uniform(-.12,.12),top-.1),(0,0),6,.075,.0,R,1.3); B2=segs(0,(R.uniform(-.3,.3),top-.1),(0,0),6,.08,1.2,R,.55); d=dist_segs(x,y,S+[q for q in B2]); D=dist_segs(x,y,B); th=.021
        hx=np.abs(x)+(noise(282,x*1.4,y*.35-u,6)-.5)*.34; C.over(ramp(np.exp(-(hx/.2)**2),[(0,pal[1]),(1,'#2fc7ae')]),np.exp(-(hx/.24)**2)*smooth(.1,-.5,y)*ed*fl*.5)
        m=np.where(y<-.02,ed,1.); C.over(hexc(pal[1]),smooth(th*4,0,np.minimum(d,D))*.6*f*m); C.over(ramp(np.clip(1-d/th,0,1),[(0,pal[2]),(1,pal[3])]),smooth(th*1.2,th*.5,d)*f*m); C.over(hexc(pal[2]),smooth(th*2.1,th*1.3,D)*fl*m); C.over(hexc('#ffffff'),smooth(th*.95,th*.5,D)*fl*m)
        b=smooth(.42,.0,np.hypot(x,y*1.6))*(1-float(smooth(.1,.42,u))); C.over(ramp(b,[(0,pal[2]),(1,pal[3])]),b*.95); drops(C,x,y,np.random.default_rng(29),22,u,pal,.5,1.05,.026,2.,.5,2.4); res.append(C.grow(1.8,pal[0],.7).image())
    return res
SPEC={'hunter-r':(288,224,.5,.64,16,hunter_r),'michaela-e':(224,352,.5,.82,14,michaela_e),'neon-r':(224,352,.5,.84,14,neon_r)}
if __name__=='__main__':
    for k in (sys.argv[2].split(',') if len(sys.argv)>2 else SPEC):
        t=time.time(); w,h,ax,ay,n,f=SPEC[k]; c=f(w,h,ax,ay,n); c=[q.image() if hasattr(q,'image') else q for q in c]; fit(c,6,f'{sys.argv[1]}/{k}.webp'); print(k,os.path.getsize(f'{sys.argv[1]}/{k}.webp')//1024,'KB',round(time.time()-t),'s',flush=True)
