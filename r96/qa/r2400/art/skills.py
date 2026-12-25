"""R2401 영웅 기술 시트. 몸 뒤(땅)에 까는 그림이라 가운데를 비우지 않는다. 땅 그림은 쿼터뷰 그대로(세로 .5)로 눕혀 그린다.
python3 skills.py <출력 폴더> [이름,…]   칸 크기·기준점·칸 수·빠르기는 아래 SPEC 과 skill-sig-r2401.js 의 표가 같아야 한다(sheet-check.py)"""
import os,sys,json
from hits import *
P=dict(PAL,persona=('#16060a','#7a1f18','#cc3428','#ffe0d4','#E2E8F2'))
def gr(w,h,ax,ay,unit): x,y=grid(w,h,cx=ax,cy=ay,unit=unit); return x,y,np.hypot(x,y*2),np.arctan2(y*2,x)
def disc(R,inn,v): R=max(float(R),1e-3); return smooth(R,min(inn,R*.35),v)*min(1.,R*6)
def blade(C,x,y,cx,cy,h,w,pal,lean,al,seed):
    m=h+w*2; X0,Y0=x[0],y[:,0]; c0,c1=np.searchsorted(X0,cx-m),np.searchsorted(X0,cx+m); r0,r1=np.searchsorted(Y0,cy-m),np.searchsorted(Y0,cy+m)
    if c1<=c0 or r1<=r0: return
    S=(slice(r0,r1),slice(c0,c1)); K=Cell(1,1); K.rgb,K.a=C.rgb[S],C.a[S]; x,y=x[S],y[S]  # 날 둘레만 계산한다
    ca,sa=np.cos(lean),np.sin(lean); X=(x-cx)*ca+(y-cy)*sa; Y=(x-cx)*sa-(y-cy)*ca; k=np.clip(Y/h,0,1); wd=w*np.where(k<.28,.62+k*1.36,np.clip((1-k)/.72,0,1)**.86); ed=(noise(seed+80,Y*1.7,.3,7,oct=3)-.5)*w*.35; d=np.where((Y>-w*.3)&(Y<h),wd-np.abs(X+ed*(1-k)),-1.); rid=X+w*.22-(k-.5)*w*.3; n=noise(seed+81,x*1.3,y*.7,6)
    v=np.where(rid<0,.8,.36)+k*.22+(n-.5)*.34+smooth(.012,0,np.abs(rid))*.35+smooth(.016,.002,np.abs(d-.004))*.3; K.over(ramp(np.clip(v,0,1),[(0,pal[0]),(.35,pal[1]),(.7,pal[2]),(1,pal[3])]),smooth(-.004,.008,d)*al*smooth(-.04,.2,k+.02))
    C.rgb[S],C.a[S]=K.rgb,K.a
def spike(C,x,y,cx,cy,h,w,pal,lean=0.,al=1.,seed=0):
    """땅을 뚫고 비스듬히 솟은 결정 무리(크기가 다른 세 날)"""
    if h<=.012: return
    R=np.random.default_rng(900+seed)
    for q,l,o in ((.55,-.42,-.9),(.68,.38,.85),(1,0,0)): blade(C,x,y,cx+o*w*R.uniform(.6,1.1),cy-abs(o)*w*.12,h*q*R.uniform(.85,1.1),w*(.6+.4*q),pal,lean*.75+l*R.uniform(.6,1.2),al,seed*3+int(q*10))
def crack(C,x,y,rng,n,l,pal,al,sq=.5,th=.02):
    S=[]
    for k in range(n):
        a=k/n*TAU+rng.uniform(-.25,.25); q=l*rng.uniform(.7,1.1); S+=segs(0,(np.cos(a)*.05,np.sin(a)*.05),(np.cos(a)*q,np.sin(a)*q),4,.12,.5,rng,1.)
    d=dist_segs(x,y/sq,S) if sq==1 else dist_segs(x,y,[(a,b*sq,c,e*sq,w) for a,b,c,e,w in S]); C.over(hexc(pal[0]),smooth(th*2,th*.8,d)*al); C.over(hexc(pal[2]),smooth(th*.8,th*.2,d)*al)
def ringwave(C,x,y,r,t,R,w,pal,al,seed,rag=.14):
    n=noise(seed,t/TAU*3,.2+R*.3,6); d=np.abs(r-R-(n-.5)*rag); m=smooth(w,w*.15,d)*smooth(.2,.5,n+.2); C.over(ramp(np.clip(1-d/w,0,1),[(0,pal[1]),(.5,pal[2]),(1,pal[3])]),m*al)
def lauren_q(i,N,W,H):
    """별을 삼키는 구멍: 땅에 누운 보랏빛 원반이 감겨 들고, 떠 있는 검은 핵이 터지며 조각이 흩어진다"""
    u=(i+.5)/N; pal=P['lauren']; x,y,r,t=gr(W,H,.5,.6,W*.47); C=Cell(W,H); o=smooth(0,.14,u); end=smooth(.72,.8,u); f=1-smooth(.86,1,u); R=np.random.default_rng(4)
    if end<1:
        rad=.98*o*(1-end*.75); sp=(t+np.log(r+.05)*2.6+u*26)/TAU; n=noise(201,sp*2,r*.5+u*.4,4); n2=noise(202,sp*5,r*1.3+u,6,oct=4); arm=smooth(.42,.8,n*.7+n2*.45)*smooth(rad,rad*.72,r+(n2-.5)*.2)*smooth(.1,.24,r)
        base=smooth(rad,rad*.35,r+(n-.5)*.3); C.over(ramp(np.clip(1-r/max(rad,.01),0,1),[(0,pal[0]),(1,'#090214')]),base*.72); C.over(ramp(np.clip(n2*.6+(1-r/max(rad,.01))*.5,0,1),[(0,pal[1]),(.55,pal[2]),(1,pal[3])]),arm*.95)
        for j in range(26):
            k=(R.random()+u*2.2)%1; a=R.uniform(0,TAU)-k*3.4; q=rad*(1-k)**.8; px,py=np.cos(a)*q,np.sin(a)*q*.5-(1-abs(2*k-1))*.05; s=.02*(1-k*.5); d=np.hypot((x-px),(y-py)*1.4)/s; C.over(hexc(pal[3] if j%3 else pal[2]),smooth(1,.4,d)*o)
        cy=-.3; cr=.17*o*(1+.05*np.sin(u*40))*(1-end*.8); D=np.hypot(x,y-cy); hal=smooth(cr*1.9,cr*1.02,D+(noise(203,np.arctan2(y-cy,x)/TAU*3,u*2,6)-.5)*.1); C.over(ramp(hal,[(0,pal[1]),(.6,pal[2]),(1,pal[3])]),hal*.9); C.over(hexc('#05010b'),smooth(cr*1.03,cr*.95,D))
        # 핵 앞을 가로지르는 얇은 고리
        e=np.abs(np.hypot(x,(y-cy)*3.6)-cr*1.75); C.over(hexc(pal[3]),smooth(.022,.004,e)*smooth(-.02,.04,y-cy)*o)
    if u>.74:
        p=(u-.74)/.26; q=1-(1-p)**2.6; ringwave(C,x,y,r,t,.15+.8*q,.1*(1-p)+.02,pal,f,204)
        b=smooth(.5*(1-p),.0,np.hypot(x,y+.22)); C.over(hexc(pal[3]),b*(1-smooth(.1,.5,p)))
        for j in range(20):
            a=R.uniform(0,TAU); v=R.uniform(.35,.95); px,py=np.cos(a)*v*q,np.sin(a)*v*q*.5-.3*(1-p)-.5*q*(1-q)*R.uniform(.5,1.2); shard(C,x,y,px,py,a+p*4,-.08*(1-p*.6),.1*(1-p*.6),.03,pal,f,j)
    return C.grow(1.6,pal[0],.6).image()
def lauren_w(i,N,W,H):
    """거짓 분리: 등 뒤의 공간이 세로로 찢어졌다가 두 쪽으로 어긋난다"""
    u=(i+.5)/N; pal=P['lauren']; x,y=grid(W,H,cx=.5,cy=.5,unit=H*.41); C=Cell(W,H); o=1-(1-min(1,u/.25))**3; cl=1-smooth(.55,.95,u); f=1-smooth(.93,1.2,u); sh=smooth(.35,.6,u)*.13*cl # 사라질 때는 흐려지지 않고 상처가 아물듯 실금으로 닫힌다
    for s in (-1,1):
        Y=y+s*sh; X=x-s*sh*.7; n=noise(211,.3+Y*.35,Y*.2+u*.05,9)-.5; wd=.3*o*(.06+.94*cl)*np.clip(1-(Y/(.94-.3*(1-cl)))**2,0,1)**.8; d=wd-np.abs(X+n*.16); side=smooth(0,.012,s*(X+n*.16))*smooth(.96-.72*(1-cl),.86-.72*(1-cl),np.abs(Y)); m=smooth(0,.03,d)*side
        g=noise(212,X*.7+u*.2,Y*.4-u*.3,5); C.over(ramp(np.clip(g*.9-d*1.2,0,1),[(0,'#06010d'),(.5,pal[0]),(.8,pal[1]),(1,pal[2])]),m*f); C.over(ramp(smooth(.05,0,d),[(0,pal[2]),(1,pal[3])]),smooth(.07,.0,np.abs(d))*side*f*o)
        st=smooth(.35,.7,noise(213,X*2.2,Y*.22+s*u*.25,8))*smooth(.02,-.05,d)*smooth(-.34,-.06,d)*side*np.clip(1-np.abs(Y),0,1); C.over(hexc(pal[2]),st*f*.75*o)
    R=np.random.default_rng(6)
    for j in range(16):
        a=R.uniform(-.8,.8); s=R.choice([-1,1]); k=smooth(.1,1,u); px=s*(.12+k*R.uniform(.15,.4)); py=a-k*R.uniform(-.1,.25); shard(C,x,y,px,py,R.uniform(0,TAU)+k*3*s,-.045,.06,.02,pal,f*o,j)
    return C.grow(.9+.9*float(cl),pal[0],.7).image()
def lauren_r(i,N,W,H):
    """진명 심판: 하늘에서 떨어진 보랏빛 창이 땅에 박히고 둘레에 결정이 솟는다"""
    u=(i+.5)/N; pal=P['lauren']; x,y,r,t=gr(W,H,.5,.82,W*.48); C=Cell(W,H); fall=min(1,u/.2); hit=smooth(.18,.24,u); f=1-smooth(.68,1,u); R=np.random.default_rng(3)
    if hit>0:
        p=(u-.18)/.82; g=smooth(.95,.2,r+(noise(221,t/TAU*3,r*.6,5)-.5)*.4); C.over(ramp(g,[(0,pal[1]),(1,pal[0])]),g*.75*f); crack(C,x,y,np.random.default_rng(12),8,.95*min(1,.5+p*2),pal,f); ringwave(C,x,y,r,t,.2+.75*(1-(1-min(1,p*1.6))**2),.12*(1-min(1,p*1.4))+.01,pal,f*(1-smooth(.4,.7,p)),222)
        A=sorted([(R.uniform(0,TAU),R.uniform(.3,.72),R.uniform(.22,.5),R.uniform(.05,.085)) for _ in range(13)],key=lambda q:np.sin(q[0])*q[1])
        up=(1-(1-min(1,p*5))**3)*(1-smooth(.6,1,p)*.5)
        for j,(a,q,h,w) in enumerate(A): spike(C,x,y,np.cos(a)*q,np.sin(a)*q*.5,h*up,w,pal,np.cos(a)*.45,f,j)
    top=-2.6+fall*2.3; base=0 if fall>=1 else top+.6; L=2.1
    d=[(0,base+.08),(-.13,base-.5),(-.07,base-L*.8),(0,base-L),(.07,base-L*.8),(.13,base-.5)]; q=poly(x,y,d); v=np.where(x<0,.8,.42)+(noise(223,x,y*.4,6)-.5)*.3+smooth(.02,0,np.abs(x+.01))*.5; tail=1-smooth(.5,1.6,-(y-base))*(.35+.65*smooth(.24,.6,u))
    C.over(hexc(pal[2]),smooth(.34,.0,np.abs(x))*smooth(0,.1,base-y+.06)*tail*.38*f); C.over(ramp(np.clip(v,0,1),[(0,pal[0]),(.35,pal[1]),(.7,pal[2]),(1,pal[3])]),smooth(-.006,.012,q)*tail*f)
    if 0<hit: b=smooth(.55,.0,np.hypot(x,y*1.4))*(1-smooth(.2,.4,u)); C.over(hexc(pal[3]),b)
    return C.grow(1.6,pal[0],.65).image()
def fireway(C,x,y,ang,l,hh,u,seed,pal,f,sq=1.):
    c,s=np.cos(ang),np.sin(ang); X=(x*c+y*s)/l; Y=(-x*s+y*c)/l; q=np.clip(X,0,1); wd=hh*(q**.5)*(1-smooth(.72,1.,q))+.003
    for k,(o,z) in enumerate(((0,1.),(.5,.75),(-.5,.75))):
        v=1-np.abs(Y-o*hh*.55*q+(noise(seed+k,X*.42-u*.7,Y*1.0,6)-.5)*.3*q)/(wd*z)-(noise(seed+7+k,X*.6-u*1.0,Y*1.7,8,oct=4)-.38)*1.7*(.35+.8*q)-(1-f)*1.5; v=np.where((X<0)|(X>1),-1,v)
        C.over(ramp(np.clip(v,0,1),[(0,pal[0]),(.12,'#8f1d0a'),(.3,'#d23a16'),(.58,pal[2]),(.86,'#ff9a45'),(1,pal[3])]),smooth(0,.24,v))
def dash(h):
    pal=P[h]
    def f(i,N,W,H):
        """지나간 길: +x 로 달린다. 앞이 먼저 생기고 뒤부터 사라진다"""
        u=(i+.5)/N; x,y=grid(W,H,cx=0,cy=.5,unit=W); C=Cell(W,H); hd=min(1.02,.35+u*3.2); tl=smooth(.22,1.05,u)*1.02; hh=H/W/2; q=np.clip((x-.03)/.94,0,1); fd=smooth(tl-.02,tl+.3,q)*smooth(hd+.01,hd-.05,q+(np.abs(y)/hh)**1.3*.3+(noise(230,x*.8,y*5,8)-.5)*.1); wd=hh*.62*(q**.55)*(1-smooth(.86,1.0,q))+.004; R=np.random.default_rng(31)
        n=noise(231,x*.55-u*.35,y*4.5,7); n2=noise(232,x*1.1-u*.5,y*9,8,oct=4)
        if h in('hwando','lauren','michaela'):
            v=1-np.abs(y+(noise(233,x*.6,.2,4)-.5)*.05)/wd-(n>.5)*.5*(1.1-q)-(n2-.5)*.9; c=[(0,'#5a6377'),(.45,'#1b1f2a'),(1,'#07080d')] if h=='hwando' else [(0,pal[2]),(.4,pal[1]),(1,pal[0])]; C.over(ramp(np.clip(v,0,1),c),smooth(0,.25,v)*fd*.95)
            e=np.abs(y+.62*wd-(n-.5)*.02); C.over(ramp(q,[(0,pal[2]),(1,pal[3])]),smooth(.012,.002,e)*fd*smooth(.1,.5,q)); e=np.abs(y-.5*wd-(n2-.5)*.016); C.over(hexc(pal[4]),smooth(.006,.001,e)*fd*smooth(.3,.6,q)*.9)
        if h=='neon':
            S=[]; RR=np.random.default_rng(300+i//2)
            for k in range(4): S+=segs(0,(max(tl-.05,.02),RR.uniform(-.4,.4)*hh),(min(hd,.97),RR.uniform(-.2,.2)*hh),6,.05,.6,RR,1. if k<2 else .6)
            d=dist_segs(x,y,S); C.over(ramp(np.clip(1-np.abs(y)/wd,0,1),[(0,pal[1]),(1,pal[2])]),smooth(1.1,.1,np.abs(y)/wd+(n-.5)*.9)*fd*.6); C.over(hexc(pal[1]),smooth(.03,0,d)*.6*fd); C.over(ramp(np.clip(1-d/.011,0,1),[(0,pal[2]),(1,pal[3])]),smooth(.0125,.006,d)*fd)
        if h=='hunter':
            for k,(o,a,s) in enumerate([(0,0,1.),(.45,.1,.8),(-.45,-.1,.8),(.2,-.05,.9),(-.2,.05,.9)]):
                Y=y-o*hh*.6*(1-q); v=1-np.abs(Y+(noise(240+k,x*.9-u*1.1,y*3,6)-.5)*.13*(1.1-q))/(wd*.62*s)-(noise(250+k,x*1.4-u*1.6,y*6,8,oct=4)-.4)*1.6*(1.05-q); C.over(ramp(np.clip(v,0,1),[(0,pal[0]),(.14,pal[1]),(.4,pal[2]),(.7,'#ffae45'),(1,pal[3])]),smooth(0,.22,v)*fd)
        if h=='seoha':
            v=smooth(1.,.0,np.abs(y)/wd+(n-.5)*.8); C.over(ramp(n2,[(0,pal[1]),(1,pal[2])]),v*fd*.6)
            dim=('#081627','#1f5f9b','#4fa6dd','#a9dcf7')
            for k in range(20):
                a=R.uniform(.04,.92); big=k%4==0; l=R.uniform(.1,.17) if big else R.uniform(.035,.09); s=R.choice([-1,1]); al=float(smooth(tl-.02,tl+.12,a)*smooth(hd+.02,hd-.04,a+l*.5)); g=min(1,max(0,(hd-a)*6))
                if al>.02: shard(C,x,y,a,s*R.uniform(.05,.5)*hh*(.4+.6*a),s*R.uniform(.04,.3 if big else .6),-.02,l*g,.013 if big else .009,pal if big else dim,al,k)
        if h=='michaela':
            for k in range(20):
                a=R.uniform(.05,.97); s=R.uniform(.022,.042); px=a+u*.05; py=R.uniform(-.75,.75)*hh*(.4+.5*a)-.05*u; th=R.uniform(0,TAU)+u*5; al=float(smooth(tl-.1,tl+.12,a)*smooth(hd+.02,hd-.06,a)); X=((x-px)*np.cos(th)+(y-py)*np.sin(th))/s; Y=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/(s*.7); d=.62*np.sqrt(np.clip(1-X*X,0,1))*(1+.35*X)-np.abs(Y); C.over(ramp(np.clip(.4+.4*X+.25*Y,0,1),[(0,pal[1]),(.6,pal[2]),(1,'#ff8fa8')]),smooth(0,.12,d)*al)
        if h=='hwando' and hd>.95:
            drops(C,(x-.55)*2.4,y*2.4,np.random.default_rng(61),14,u,('#050609','#0d0f16','#1b1f2a'),.25,.95,.03,.4,.1,2.4,'#39404f')
        if h=='lauren':
            for k in range(15): a=R.uniform(.08,.95); al=float(smooth(tl-.05,tl+.12,a)*smooth(hd+.02,hd-.06,a)); shard(C,x,y,a,R.uniform(-.8,.8)*hh*(.4+.4*a),R.uniform(-.5,.5)+np.pi,-.02,.045,.012,pal,al,k)
        return C.grow(1.4,pal[0],.6).image()
    return f
def neon_q(i,N,W,H):
    """회로 폭주: 발밑에서 사방으로 번지는 번개 뿌리와 튀어 오르는 가지"""
    u=(i+.5)/N; pal=P['neon']; x,y,r,t=gr(W,H,.5,.62,W*.425); C=Cell(W,H); g=min(1,.4+u*2.4); f=1-smooth(.45,1,u); R=np.random.default_rng(400+i//2); S=[]
    gl=disc(.95*g,.1,r+(noise(261,x*.5,y,5)-.5)*.5); C.over(ramp(gl,[(0,pal[1]),(1,pal[0])]),gl*.62*f)
    for k in range(11):
        a=k/11*TAU+R.uniform(-.2,.2); l=g*R.uniform(.72,.98); r0=smooth(.35,1,u)*l*.7; S+=[(p,q*.5,s,v*.5,w) for p,q,s,v,w in segs(0,(np.cos(a)*r0,np.sin(a)*r0),(np.cos(a)*l,np.sin(a)*l),5,.1,.7,R,1.)]
    for k in range(5): a=R.uniform(0,TAU); q=R.uniform(.2,.75)*g; S+=segs(0,(np.cos(a)*q,np.sin(a)*q*.5),(np.cos(a)*q*1.1,np.sin(a)*q*.5-R.uniform(.2,.5)),4,.16,.5,R,.75)
    d=dist_segs(x,y,S); th=.02*(1-u*.4); C.over(hexc(pal[1]),smooth(th*4,0,d)*.55*f); C.over(ramp(np.clip(1-d/th,0,1),[(0,pal[2]),(.4,pal[2]),(1,pal[3])]),smooth(th*1.2,th*.6,d)*min(1,f*1.3))
    drops(C,x,y+.1,np.random.default_rng(22),18,u,pal,.4,1.,.022,3.2,.35,1.8); return C.grow(1.8,pal[0],.7).image()
def neon_w(i,N,W,H):
    """성역 수복: 땅에서 청록 풀빛이 자라 흔들리고 씨앗 같은 빛이 떠오른다(고리·마법진 없음)"""
    u=(i+.5)/N; pal=P['neon']; x,y,r,t=gr(W,H,.5,.66,W*.48); C=Cell(W,H); o=smooth(0,.16,u); f=1-smooth(.84,1,u); g=disc(.98*o,.2,r+(noise(271,x*.6,y*1.2,5)-.5)*.45); C.over(ramp(noise(272,x*.5+u*.1,y,5),[(0,pal[0]),(.6,pal[1]),(1,pal[2])]),g*.6*f)
    R=np.random.default_rng(7); A=sorted([(R.uniform(0,TAU),np.sqrt(R.uniform(.02,.86)),R.uniform(.12,.3),R.uniform(0,TAU)) for _ in range(64)],key=lambda q:np.sin(q[0])*q[1])
    for j,(a,q,h,ph) in enumerate(A):
        up=smooth(q*.14,q*.14+.12,u)*(1-smooth(.82,1,u)); h=h*up
        if h<.01: continue
        px,py=np.cos(a)*q*.94,np.sin(a)*q*.47; k=np.clip((py-y)/h,0,1); bend=.06*np.sin(u*TAU*2+ph+px*3)*k**1.6+np.cos(a)*.07*k*k; w=.02*(1-k)**.7+.002; m=smooth(w,w*.4,np.abs(x-px-bend))*smooth(-.01,.01,py-y)*smooth(0,.01,h-(py-y)); C.over(ramp(k,[(0,pal[1]),(.55,pal[2]),(1,pal[3])]),m*f)
    for j in range(24):
        k=(R.random()+u*1.4)%1; a=R.uniform(0,TAU); q=np.sqrt(R.random())*.85; px=np.cos(a)*q+.03*np.sin(k*9+j); py=np.sin(a)*q*.45-k*.62; s=.02*np.sin(k*np.pi); D=np.hypot(x-px,y-py)/max(s,1e-3); C.over(hexc(pal[2]),smooth(2.2,.4,D)*.45*f*o); C.over(hexc(pal[3]),smooth(1,.5,D)*f*o)
    return C.grow(1.3,pal[0],.55).image()
def seoha_w(i,N,W,H):
    """죽은 시간 개방: 멈췄던 시곗바늘 셋이 서리바람을 끌고 발밑을 돈다"""
    u=(i+.5)/N; pal=P['seoha']; x,y,r,t=gr(W,H,.5,.62,W*.42); C=Cell(W,H); o=1-(1-min(1,u/.2))**3; f=1-smooth(.66,1,u); sp=u*7*(1.3-u*.4); n=noise(291,(t-sp*.6)/TAU*2,r*.7,5)
    C.over(ramp(n,[(0,pal[0]),(1,pal[1])]),disc(.96*o,.3,r+(n-.5)*.4)*.6*f)
    for k in range(3):
        a=sp*(1+.35*k)+k*2.1; dt=np.mod(a-t,TAU); l=(.95-.17*k)*o; tr=np.clip(1-dt/2.2,0,1)**1.7*smooth(l,l*.86,r)*smooth(l*.25,l*.6,r); m=noise(292+k,dt*.25,r*1.8,7); C.over(ramp(np.clip(tr*.8+(m-.5)*.4,0,1),[(0,pal[1]),(.6,pal[2]),(1,pal[3])]),tr*smooth(.25,.6,m+tr*.4)*f)
        ca,sa=np.cos(a),np.sin(a); X=x*ca+y*2*sa; Y=-x*sa+y*2*ca; w=.045*np.clip(X/(l*.3),0,1)*np.clip((l-X)/(l*.7),0,1)+.006; d=np.where((X>.04)&(X<l),w-np.abs(Y),-1); C.over(ramp(np.clip(np.where(Y<0,.95,.55),0,1),[(0,pal[1]),(.6,pal[2]),(1,pal[3])]),smooth(-.004,.01,d)*f)
    R=np.random.default_rng(8)
    for j in range(18): a=R.uniform(0,TAU)+sp*.8; q=R.uniform(.35,.95)*o; shard(C,x,y,np.cos(a)*q,np.sin(a)*q*.5-.12*u*R.random()*2,a+1.6,-.03,.05,.014,pal,f,j)
    return C.grow(1.5,pal[0],.6).image()
def seoha_r(i,N,W,H):
    """최초명령 해방: 서리가 땅을 덮고 결정이 바깥으로 솟아 멈춰 있다가 한 번에 부서진다"""
    u=(i+.5)/N; pal=P['seoha']; x,y,r,t=gr(W,H,.5,.58,W*.42); C=Cell(W,H); o=1-(1-min(1,u/.2))**2.4; br=smooth(.76,1,u); f=1-smooth(.84,1,u); n=noise(301,x*.8,y*1.6,5); n2=noise(302,x*.62,y*1.24,5,True)
    C.over(ramp(np.clip(n2*.8+n*.2,0,1),[(0,pal[0]),(.5,pal[1]),(.85,pal[2]),(1,pal[3])]),smooth(.98*o,.72*o,r+(n-.5)*.22)*(.5+.3*smooth(.3,.9,r))*f); crack(C,x,y,np.random.default_rng(33),13,.95*o,pal,f*.9,.5,.009)
    if u<.36: # 앞서 달리는 서리 테: 매끈한 줄이 아니라 끊긴 서릿발
        from themes import limb
        E=np.random.default_rng(304)
        for k in range(46):
            a=k/46*TAU+E.uniform(-.06,.06); g=E.random(); l=E.uniform(.04,.13)*(1-u*1.8); q=.95*o*E.uniform(.95,1.03)
            if g>.3: limb(C,x,y,[(np.cos(a+e)*q*(1+l*s_),np.sin(a+e)*q*(1+l*s_)*.5) for e,s_ in ((-l*.7,-.5),(0,0),(l*.5,1.))],[.004,.012*(1-u*1.6),.002],[(0,pal[0]),(.35,pal[1]),(.7,pal[2]),(1,pal[3])],1-u*2.2,k,.2,1.3,.4)
    R=np.random.default_rng(15); A=[]
    for ring,(q0,m) in enumerate(((.42,7),(.68,11),(.88,16))):
        for k in range(m): A.append((k/m*TAU+R.uniform(-.14,.14)+ring*.3,q0+R.uniform(-.07,.07),(.1+.34*R.random()**2.4)*(1.1-.2*ring),R.uniform(.018,.03)))
    for j,(a,q,h,w) in enumerate(sorted(A,key=lambda z:np.sin(z[0])*z[1])):
        k=1-(1-np.clip((u-q*.16)/.07,0,1))**3; px,py=np.cos(a)*q,np.sin(a)*q*.5
        if br<=0: spike(C,x,y,px,py,h*k,w,pal,np.cos(a)*.35,1,j)
        else:
            for s in range(2): shard(C,x,y,px+np.cos(a)*br*.12*(s+1),py-h*(.3+.45*s)*(1-br)+br*br*.05,a+br*4*(1 if j&1 else -1)+s,-.045*(1-br*.6),.055*(1-br*.6),.018,pal,f,j+s)
    return C.grow(1.3,pal[0],.55).image()
def seoha_q(i,N,W,H):
    """백야 관통: +x 로 곧게 뚫고 간 얼음 길. 길 양옆에 날카로운 서릿발이 선다"""
    u=(i+.5)/N; pal=P['seoha']; x,y=grid(W,H,cx=0,cy=.5,unit=W); C=Cell(W,H); hh=H/W/2; hd=min(1.05,.4+u*4); tl=smooth(.35,1.05,u)*1.02; q=np.clip((x-.02)/.96,0,1); fd=smooth(tl-.02,tl+.25,q)*smooth(hd+.01,hd-.04,q+(np.abs(y)/hh)*.35); wd=hh*.13*(1-smooth(.8,1,q))+.002; n=noise(311,x*.9,y*5,7)
    C.over(ramp(np.clip(1-np.abs(y)/(wd*2.6),0,1),[(0,pal[1]),(1,pal[2])]),smooth(2.6,.3,np.abs(y)/wd+(n-.5)*1.8)*fd*.7); v=1-np.abs(y)/wd; C.over(ramp(np.clip(v,0,1),[(0,pal[2]),(.5,pal[3]),(1,'#ffffff')]),smooth(0,.3,v)*fd*(1-smooth(.4,.9,u)))
    R=np.random.default_rng(41)
    dim=('#081627','#1f5f9b','#4fa6dd','#a9dcf7')
    for k in range(34):
        a=R.uniform(.04,.95); s=1 if k&1 else -1; big=k%5==0; g=np.clip((hd-a)*7,0,1); al=float(smooth(tl-.02,tl+.1,a)); 
        if al>.02 and g>0: shard(C,x,y,a,s*R.uniform(.002,.02),s*(R.uniform(.12,.3) if big else R.uniform(.2,.8)),-.01,(R.uniform(.09,.15) if big else R.uniform(.02,.07))*g*(1-.3*u),.011 if big else .007,pal if big else dim,al,k)
    return C.grow(1.4,pal[0],.65).image()
def gunner_r(i,N,W,H):
    """기억 소거 폭격: 내리꽂힌 푸른 빛줄기가 땅을 터뜨리고, 깨진 기억 조각과 먹빛 연기가 솟는다"""
    u=(i+.5)/N; pal=P['gunner']; x,y,r,t=gr(W,H,.5,.74,W*.375); C=Cell(W,H); f=1-smooth(.62,1,u); g=1-(1-min(1,u/.3))**2.6; R=np.random.default_rng(17); top=-(H*.74)/(W*.48)
    s=disc(.96*g,.3,r+(noise(321,t/TAU*4,r*.5,5)-.5)*.4); C.over(ramp(s,[(0,pal[1]),(.4,pal[0]),(1,'#05070f')]),s*.8*f); crack(C,x,y,np.random.default_rng(37),12,.96*g,pal,f,.5,.014); ringwave(C,x,y,r,t,.1+.86*g,.13*(1-min(1,u*1.6))+.01,pal,1-smooth(.3,.6,u),322)
    for j in range(9):
        a=j/9*TAU+R.uniform(-.2,.2); q=R.uniform(.12,.42)*(.4+g); px=np.cos(a)*q; py=np.sin(a)*q*.5-(.1+.36*g*R.uniform(.5,1.1))-u*.12; s=R.uniform(.17,.27)*(.35+.75*g); D=np.hypot(x-px,y-py)/s; nn=noise(323+j,x*.9,y*.9+u*.4,5); v=1-D-(nn-.5)*1.1-smooth(.35,1,u)*1.1; C.over(ramp(np.clip(v*1.1+(px-x+py-y)*.5+.1,0,1),[(0,pal[0]),(.35,'#1c2747'),(.7,'#4a5f96'),(1,'#9db7ee')]),smooth(0,.35,v)*.9)
    bm=(1-smooth(.12,.34,u)); w=.085*(1-u*1.8)+.004
    if bm>0: X=np.abs(x+(noise(331,.2,y*.5-u*2,6)-.5)*.03); C.over(hexc(pal[2]),smooth(w*3.6,0,X)*smooth(.05,-.06,y)*.6*bm); C.over(ramp(np.clip(1.2-X/w,0,1),[(0,pal[2]),(.6,pal[3]),(1,'#ffffff')]),smooth(w*1.2,w*.7,X)*smooth(.03,-.03,y)*bm)
    b=smooth(.6*g,.0,np.hypot(x,(y+.1)*1.3)+(noise(332,x,y,6)-.5)*.25)*(1-smooth(.14,.42,u)); C.over(ramp(b,[(0,pal[2]),(1,'#ffffff')]),b)
    for j in range(26):
        a=R.uniform(0,TAU); v=R.uniform(.35,1.); k=np.clip(u/R.uniform(.75,1.),0,1); q=v*(1-(1-k)**2.2); px,py=np.cos(a)*q,np.sin(a)*q*.5-R.uniform(.5,1.3)*k*(1-k)*1.6; z=R.uniform(.025,.055)*(1-k**2); th=R.uniform(0,3)+k*5; sq=abs(np.cos(k*7+j))*.7+.3; d=poly(x,y,[(px+np.cos(th+o)*z,py+np.sin(th+o)*z*sq) for o in (0,TAU/4,TAU/2,TAU*3/4)]) if z>.004 else None
        if d is not None: C.over(ramp(np.clip(.45+(j%3)*.25+d*4,0,1),[(0,pal[1]),(.6,pal[2]),(1,pal[3])]),smooth(-.008,.006,d))
    return C.grow(1.6,pal[0],.65).image()
def michaela_q(i,N,W,H):
    """성흔 정화: 발밑에서 핏빛 꽃이 크게 피고 꽃잎이 바깥으로 날린다"""
    u=(i+.5)/N; pal=P['michaela']; x,y,r,t=gr(W,H,.5,.6,W*.48); C=Cell(W,H); g=1-(1-min(1,u/.32))**2.6; f=1-smooth(.55,1,u); n=noise(361,x*.7,y*1.4,6); eat=-.4+smooth(.3,.95,u)*1.75; s=disc(.98*g,.2,r+(n-.5)*.35); C.over(ramp(s,[(0,pal[1]),(1,pal[0])]),s*.45*f)
    for ring,(m,l,ph) in enumerate(((9,.95,.0),(8,.68,.35),(6,.42,.1))):
        for k in range(m):
            a=k/m*TAU+ph+u*.35*(1 if ring%2 else -1); q=np.cos(t-a); da=np.arctan2(np.sin(t-a),q); L=l*g*(1-.0*ring); k2=np.clip(r/max(L,.01),0,1.2); w=.36*(9/m)**.5*np.sin(np.clip(k2,0,1)*np.pi)**.75*(1-.25*k2)+.001; d=np.where((q>0)&(k2<1),w-np.abs(da),-1); C.over(ramp(np.clip(.15+.75*k2+(noise(362,da*1.2,r*.5+ring,6)-.5)*.35-np.abs(da)*.5+smooth(.05,0,np.abs(da))*.25,0,1),[(0,pal[0]),(.4,pal[1]),(.75,pal[2]),(1,'#ff9db2')]),smooth(0,.07,d)*(.6+.4*k2)*smooth(eat-.12,eat+.1,r+(n-.5)*.5)*(1 if u<.8 else f))
    b=smooth(.26*g,.0,r)*(1-smooth(.3,.8,u)); C.over(ramp(b,[(0,pal[2]),(1,'#fff4f6')]),b); R=np.random.default_rng(10)
    for k in range(34):
        a=R.uniform(0,TAU); v=R.uniform(.35,1.); q=v*(1-(1-u)**2); s=R.uniform(.035,.07)*(1-.4*u)*min(1.,u*4); px,py=np.cos(a)*q,np.sin(a)*q*.5-R.uniform(.3,.9)*u*(1.15-u); th=a+u*6; X=((x-px)*np.cos(th)+(y-py)*np.sin(th))/s; Y=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/(s*.65); d=.62*np.sqrt(np.clip(1-X*X,0,1))*(1+.35*X)-np.abs(Y); C.over(ramp(np.clip(.45+.4*X,0,1),[(0,pal[1]),(.6,pal[2]),(1,'#ff8fa8')]),smooth(0,.12,d)*(1-smooth(.75,1,u)))
    return C.grow(1.4,pal[0],.6).image()
def petal(C,x,y,px,py,s,th,sq,pal,al,seed=0):
    X=((x-px)*np.cos(th)+(y-py)*np.sin(th))/s; Y=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/(s*sq); d=.62*np.sqrt(np.clip(1-X*X,0,1))*(1+.35*X)-.2*np.exp(-((X-1)/.16)**2)-np.abs(Y)
    C.over(ramp(np.clip(.42+.4*X+(noise(395+seed%4,X*.3,Y*.3,5)-.5)*.3,0,1),[(0,pal[0]),(.3,pal[1]),(.7,pal[2]),(1,'#ff8fa8')]),smooth(0,.12,d)*al)
SILVER=('#3a3f4e','#8d97ab','#d3dae8','#ffffff')
def plume(C,x,y,px,py,s,th,al):
    """은빛 깃털 하나: 휜 깃대와 갈라진 깃"""
    X=((x-px)*np.cos(th)+(y-py)*np.sin(th))/s; Y=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/s-.12*X*X+.06; w=.24*np.clip(1-X*X,0,1)**.6*(1-.25*X)-.05*smooth(.5,.95,np.abs(np.sin(X*13+np.sign(Y)*Y*9)))*(np.abs(X)<.9)
    C.over(ramp(np.clip(.75-np.abs(Y)*2.1-.2*X+smooth(.04,.0,np.abs(Y))*.4,0,1),[(0,SILVER[0]),(.35,SILVER[1]),(.75,SILVER[2]),(1,SILVER[3])]),smooth(0,.07,w-np.abs(Y))*al)
def michaela_w(i,N,W,H):
    """성흔 광시: 핏빛 결이 감긴 은빛 창이 곧게 꿰뚫고 지나간 자리에 꽃잎과 깃털이 흩날린다"""
    u=(i+.5)/N; pal=P['michaela']; x,y=grid(W,H,cx=0,cy=.5,unit=W); C=Cell(W,H); hh=H/W/2; hd=min(1.04,.42+u*4.2); tl=smooth(.3,1.,u)*1.05; ay=np.abs(y); on=smooth(tl-.02,tl+.22,x)*smooth(hd+.01,hd-.02,x+ay*.9)
    n=noise(381,x*1.4-u*.5,y*4,7); body=hh*(.34-.2*u)*(.55+.45*np.sin(np.clip(x,0,1)*np.pi)**.5)*smooth(1.0,.8,x+.02)
    C.over(ramp(np.clip(1.15-ay/np.maximum(body*1.7,.002)+(n-.5)*.9,0,1),[(0,pal[0]),(.45,pal[1]),(1,pal[2])]),smooth(1.55,.75,ay/np.maximum(body,.002)+(n-.5)*1.3)*on*.9)
    for k in (0,1): # 창을 감고 도는 핏빛 두 가닥
        c=np.sin(x*11-u*6+k*2.3)*hh*(.5-.16*k+.2*u)*smooth(0,.12,x)*smooth(1.02,.78,x); z=np.cos(x*11-u*6+k*2.3); wd=.0085*(1-.35*k)*(1.15+.45*z)*(1-.4*u); C.over(ramp(np.clip(.5+.45*z,0,1),[(0,pal[1]),(.6,pal[2]),(1,'#ff9db2')]),smooth(wd+.003,wd-.002,np.abs(y-c))*on*(.55+.4*z*.5+.2))
    core=hh*.11*(1-.75*u)*smooth(1.03,.72,x)+.0008; C.over(ramp(np.clip(1-ay/(core*1.5),0,1),[(0,SILVER[1]),(.4,SILVER[2]),(1,SILVER[3])]),smooth(core*1.5,core*.8,ay)*on*(1-smooth(.55,.95,u)))
    if u<.62: # 창끝
        tp=min(.985,hd-.02); L=.12; q=(tp-x)/L; w=hh*.42*np.where(q<.62,np.clip(q/.62,0,1)**.9,np.clip((1-q)/.38,0,1)); d=w-ay; C.over(ramp(np.clip(np.where(y<0,.85,.5)+smooth(.004,.0,ay)*.4-(q>.8)*.2,0,1),[(0,SILVER[0]),(.4,SILVER[1]),(.75,SILVER[2]),(1,SILVER[3])]),smooth(-.001,.004,d)*((q>0)&(q<1))*(1-smooth(.4,.62,u)))
    R=np.random.default_rng(38)
    for k in range(30):
        a=R.uniform(.05,.96); sg=R.choice([-1,1]); v=R.uniform(.25,.8); sz=R.uniform(.012,.024); a0=R.uniform(0,6); sp=R.uniform(-5,5); b=np.clip((hd-a)*8,0,1); t=max(0,u-a*.2)
        if b<=0: continue
        py=sg*hh*(.12+v*(1-(1-t)**2.2)); px=a+.05*t; al=b*(1-smooth(.7,1,u))
        if k%4==0: plume(C,x,y,px,py,sz*1.5,a0+sp*t*.4,al)
        else: petal(C,x,y,px,py,sz*(1-.25*u),a0+sp*t,.4+.5*abs(np.cos(a0+t*5)),pal,al,k)
    return C.grow(1.3,pal[0],.65).image()
def hwando_q(i,N,W,H):
    """먹 회오리: 발밑을 크게 두 번 감은 마른 붓획과 은빛 날"""
    u=(i+.5)/N; pal=P['hwando']; x,y,r,t=gr(W,H,.5,.62,W*.48); C=Cell(W,H); f=1-smooth(.55,1,u); hd=min(1.,u*2.6)
    for k,(R0,w,ph,sd,sp) in enumerate(((.66,.52,2.5,371,4.3),(.5,.4,5.5,381,3.6),(.9,.05,.9,391,1.7))):
        a=np.mod(t-ph-u*1.2,TAU)/TAU; q=a/(sp/TAU); on=(q<1); W2=w*np.clip(4*q*(1-q),0,1)**.6*(.55+.6*q); rr=R0+.3*(q-.5)*(1 if k==0 else -.7); d=(rr+W2/2-r)/np.maximum(W2,.004); b=noise(sd,q*.22,d*.9,9,oct=3); v=np.minimum(1-d,d*7+.3)-(b>.52)*(.35+u*.7)*(.25+np.clip(d,0,1.2))-smooth(hd-.15,hd+.02,q)*2-smooth(u*1.3-.35,u*1.3-.6,q)*2*(u>.35); v=np.where(on,v,-1)
        C.over(ramp(np.clip(d*1.1+(noise(sd+1,q*.4,d,8,oct=3)-.5)*.35,0,1),[(0,pal[3]),(.14,pal[2]),(.28,pal[1]),(.42,'#222735'),(1,'#07080d')] if k<2 else [(0,'#fff0c0'),(1,pal[4])]),smooth(0,.2,v)*f*(.96 if k<2 else .75))
    drops(C,x,y,np.random.default_rng(66),26,u,('#050609','#0d0f16','#1b1f2a'),.5,1.,.014,2.6,.25,2.6,'#39404f'); return C.image()
# 헌터 R·미카엘라 E·네온 R 은 heroskill.py 에서 굽는다
SPEC={'lauren-q':(320,224,.5,.6,24,lauren_q),'lauren-w':(160,224,.5,.5,14,lauren_w),'lauren-r':(224,352,.5,.82,16,lauren_r),'neon-q':(320,208,.5,.62,12,neon_q),'neon-w':(320,208,.5,.66,24,neon_w),
 'seoha-q':(448,112,0,.5,12,seoha_q),'seoha-w':(288,184,.5,.62,16,seoha_w),'seoha-r':(448,256,.5,.58,20,seoha_r),'gunner-r':(320,288,.5,.74,18,gunner_r),'michaela-q':(320,208,.5,.6,16,michaela_q),'michaela-w':(448,112,0,.5,12,michaela_w),'hwando-q':(320,208,.5,.62,14,hwando_q),
 **{'dash-'+h:(352,120,0,.5,12,dash(h)) for h in ('lauren','neon','seoha','hunter','michaela','hwando')}}
def thin(m,ax,ay,k=.22):
    """가운데의 푸른 판을 옅게(가운데 22%, 둘레로 갈수록 그대로): 안에 선 적과 영웅이 먼저 보이게"""
    a=np.asarray(m).copy(); H,W=a.shape[:2]; y,x=np.mgrid[0:H,0:W]; d=((x/W-ax)/.30)**2+((y/H-ay)/.30)**2
    a[...,3]=(a[...,3]*(1-k*np.exp(-d**2))).round(); return type(m).fromarray(a) if hasattr(type(m),'fromarray') else Image.fromarray(a)
def fit(c,cols,path):
    """내려받기를 가볍게: 투명도도 눌러 담으면 눈에 띄는 차이 없이 절반이 된다"""
    w,h=c[0].size; S=Image.new('RGBA',(w*cols,h*((len(c)+cols-1)//cols)))
    for i,m in enumerate(c): S.paste(m,(i%cols*w,i//cols*h))
    for q,aq in ((74,52),(71,46),(62,38)):
        S.save(path,'WEBP',quality=q,alpha_quality=aq,method=4)
        if os.path.getsize(path)<288e3: break
if __name__=='__main__':
    for k in (sys.argv[2].split(',') if len(sys.argv)>2 else SPEC):
        w,h,ax,ay,n,f=SPEC[k]; c=[f(i,n,w,h) for i in range(n)]
        if k=='seoha-r': c=[thin(m,ax,ay) for m in c]
        fit(c,6 if w<400 else 4,f'{sys.argv[1]}/{k}.webp'); preview(c,f'{sys.argv[1]}/_{k}.jpg',step=max(1,n//6),cols=6)
