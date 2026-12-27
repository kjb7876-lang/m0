"""R2950 보스 몸마다 다른 벤 자국 (한 칸 256, 12칸, +x = 칼이 민 방향). R2464 나무 자국과 같은 규격이라 같은 메시로 그린다.
 flesh 살 = 휘어지는 먹피 채찍, metal 쇠 = 달아오른 긁힌 줄과 곧은 불똥, stone 돌 = 갈라진 금과 각진 덩어리·가루, ember 불씨 품은 돌 = 껍질이 갈라져 새는 속불, glass 유리 = 거미줄 금과 뾰족한 파편, shade 그림자 = 찢긴 먹 천과 풀리는 가닥
외부 그림 없이 잡음·거리장으로만 그린다. 실행: python3 qa/r2950/wounds.py runtime-text/assets/r2950 [이름…]"""
import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../r2400/art'))
from lib import *
N=12;W=256;T=-.36  # T = 벤 결의 기울기(R2464 와 같다)
ease=lambda u,k=.17:1-(1-min(1,u/k))**3
def axes(x,y): return x*np.cos(T)+y*np.sin(T),-x*np.sin(T)+y*np.cos(T)  # X = 벌어지는 쪽, Y = 벤 결
def fly(R,u,spread,vmin,vmax,drop=.3,y0=.4,drag=2.5):
    """민 쪽 부채꼴로 튀어 떨어지는 조각의 자리·방향·나이"""
    a=R.uniform(-spread,spread); v=R.uniform(vmin,vmax); life=R.uniform(.68,1.); k=u/life; s=R.uniform(-y0,y0); q=1-(1-min(k,1))**drag
    return s*.35+np.cos(a)*v*q,s*(1-q*.4)+np.sin(a)*v*q*.85+drop*k*k,a,k
def ribbon(x,y,P,w0,w1):
    """굵기가 변하는 부드러운 띠(꼭짓점들) → 안쪽 깊이(안 +)와 결 자리(0~1)"""
    D=np.full(x.shape,9.,np.float32); S=np.zeros(x.shape,np.float32); n=len(P)-1
    for i in range(n):
        (x0,y0),(x1,y1)=P[i],P[i+1]; dx,dy=x1-x0,y1-y0; t=np.clip(((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy+1e-9),0,1); s=(i+t)/n; w=w0+(w1-w0)*s; d=np.hypot(x-x0-t*dx,y-y0-t*dy)/np.maximum(w*np.sin(np.pi*np.clip(s*.92+.06,0,1))**.6,1e-3); m=d<D; D[m]=d[m]; S[m]=s[m]
    return 1-D,S
def taper(S,reach,k=1.3):
    """가운데에서 멀수록 가늘어지는 금(둥근 관처럼 보이지 않게 잘게 나눈다)"""
    out=[]
    for x0,y0,x1,y1,w in S:
        for j in range(4):
            a,b=j/4,(j+1)/4; m=(a+b)/2; r=np.hypot(x0+(x1-x0)*m,y0+(y1-y0)*m)/reach; out.append((x0+(x1-x0)*a,y0+(y1-y0)*a,x0+(x1-x0)*b,y0+(y1-y0)*b,max(.05,w*max(0,1-r)**(1/k))))
    return out
# ── 살: 얇은 틈에서 먹피가 채찍처럼 휘어 나가고, 끝이 방울로 끊긴다 ──
BLOOD=[(0,'#1a0407'),(.35,'#5e0a10'),(.68,'#b01a1f'),(.9,'#e2553f'),(1,'#ffd9c0')]
def flesh(i):
    u=(i+.55)/N; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(2950); g=ease(u); X,Y=axes(x,y); fade=1-smooth(.5,.95,u); L=.66*(.4+.6*g)
    n=noise(31,Y*.4,X*.3,6)-.5; prof=np.clip(1-(Y/L)**2,0,1); wide=.029*g*(1-.75*smooth(.25,.9,u)); bend=.16*Y*Y
    lip=(prof>.01)*(wide*2.1*prof**.8+.004)-.004-np.abs(X+n*.06-bend); C.over(ramp(np.clip(.35+n*.6+lip*3,0,1),BLOOD),smooth(-.004,.02,lip)*fade)
    core=wide*prof-np.abs(X+n*.06-bend); C.over(ramp(np.clip(.48-smooth(.03,.2,u)*.46+n*.2,0,1),BLOOD),smooth(-.002,.015,core)*fade)
    # 휘어지는 채찍 세 가닥: 앞머리가 먼저 나가고 꼬리가 끊긴다
    for k in range(4):
        a0=[-.62,-.12,.34,.8][k]+R.normal(0,.05); cv=[.95,-.7,.8,-.9][k]; l=[.86,1.02,.94,.7][k]; s0=[-.42,-.1,.18,.4][k]; head=min(1,u/.34)**.6; tail=smooth(.16,.85,u); P=[]
        for t in np.linspace(tail*.95,head,15):
            a=a0+cv*(t-.45)*.9; P.append((s0*.35+np.cos(a)*l*t*.92,s0*(1-t*.3)+np.sin(a)*l*t*.8+.34*u*u*t+.05*np.sin(t*9+k*2+u*3)))
        if head-tail<.06: continue
        d,s=ribbon(x,y,P,.018,[.058,.078,.066,.05][k]*(1-.5*smooth(.4,1,u))); d=d+(noise(40+k,s*.5,d*.06,5)-.5)*(.3+1.1*smooth(.2,.7,u)); gl=smooth(.35,.8,d)*(1-smooth(.25,.7,u))
        C.over(ramp(np.clip(.09+.38*np.clip(d,0,1)+.32*gl,0,1),BLOOD),smooth(0,.22,d)*(1-smooth(.62,.98,u)))
    for j in range(20):
        px,py,a,k=fly(R,u,.95,.5,1.06,.36); s=R.uniform(.016,.05)
        if k>=1: continue
        vx,vy=np.cos(a)*(1-k)**1.2,np.sin(a)*(1-k)**1.2+.6*k; th=np.arctan2(vy,vx); A=((x-px)*np.cos(th)+(y-py)*np.sin(th))/(s*(1+2.6*(1-k))); B=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/(s*(1-.45*k)); d=1-np.hypot(A*np.where(A<0,.7,1.25),B)
        C.over(ramp(np.clip(.2+d*.75,0,.95),BLOOD),smooth(0,.3,d))
    return C.grow(2.,'#0d0305',.8).image()
# ── 쇠: 달아오른 가는 줄, 곧고 긴 불똥, 말려 올라간 쇳밥 ──
HOT=[(0,'#5a1c0a'),(.3,'#d2540f'),(.6,'#ffae3a'),(.85,'#fff0b8'),(1,'#ffffff')];STEEL=[(0,'#14161b'),(.4,'#4b515c'),(.75,'#a9b2bd'),(1,'#f2f6fa')]
def metal(i):
    u=(i+.55)/N; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(2951); g=ease(u,.12); X,Y=axes(x,y); fade=1-smooth(.6,1,u); L=.86*(.35+.65*g); n=noise(51,Y*.9,X*.5,8)-.5
    for off,ww,ll in((0,.026,1),(.1,.013,.6),(-.075,.011,.42)):
        p=np.clip(1-((Y-off*.8)/(L*ll))**2,0,1); D=np.abs(X-off+n*.03); lip=np.where(p>.01,ww*2.2*p-D,-1); C.over(ramp(np.clip(.25+(X-off>0)*.55+n*.5,0,1),STEEL),smooth(-.003,.014,lip)*fade); core=np.where(p>.01,ww*p*(1-.35*smooth(.3,1,u))-D,-1)
        C.over(ramp(np.clip(1.05-smooth(.02,.75,u)*.95+n*.18-(off!=0)*.12,0,1),HOT),smooth(-.002,.012,core)*fade)
    # 부딪친 한순간: 곧은 별빛
    if u<.3:
        b=1-smooth(.06,.3,u)
        for a,l,w in((T+np.pi/2,.98,.04),(T,.74,.03),(.5,.52,.022),(-1.0,.46,.02)):
            c,s=np.cos(a),np.sin(a); A=np.abs(x*c+y*s)/l; B=np.abs(-x*s+y*c)/(w*b+.004); d=np.clip(1-A,0,1)**1.6-B; C.over(ramp(np.clip(.7+d*.5,0,1),HOT),smooth(0,.35,d)*min(1,b*1.5))
    for j in range(30):
        px,py,a,k=fly(R,u,.98,.55,1.12,.2,.45,3.2); l=R.uniform(.12,.3); w=R.uniform(.007,.014)
        if k>=1: continue
        vx,vy=np.cos(a)*(1-k)**2+.02,np.sin(a)*(1-k)**2+.32*k; th=np.arctan2(vy,vx); ll=l*(1-k)**1.1+.022; A=((x-px)*np.cos(th)+(y-py)*np.sin(th))/ll; B=np.abs(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/(w*(1-.4*k)); t=np.clip(A+1,0,1); d=np.where((A>-1)&(A<.12),t**.7-B,-1)
        C.over(ramp(np.clip(1.02-k*.85+t*.1,0,1),HOT),smooth(0,.3,d))
    for j in range(6):
        px,py,a,k=fly(R,u,.8,.45,.85,.36); l=R.uniform(.07,.12); th=a+k*R.uniform(-9,9)
        if k>=1: continue
        P=[(px+np.cos(th+q)*l*r,py+np.sin(th+q)*l*r) for q,r in((0,1),(1.9,.42),(2.7,.9),(4.6,.38))]; d=poly(x,y,P); C.over(ramp(np.clip(.45+.5*np.sin(th*2)+d*4,0,1),STEEL),smooth(0,.012,d)*(1-smooth(.75,1,k)))
    return C.grow(1.7,'#0b0a0d',.8).image()
# ── 돌: 각지게 갈라진 금, 앞·옆면이 있는 덩어리, 가라앉는 가루 ──
ROCK=[(0,'#17161a'),(.35,'#4e4b4c'),(.7,'#98928a'),(1,'#e9e2d3')]
def stone(i):
    u=(i+.55)/N; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(2952); g=ease(u,.2); X,Y=axes(x,y); fade=1-smooth(.62,1,u); d0=np.array([-np.sin(T),np.cos(T)])
    # 가루: 민 쪽으로 밀려 나가 가라앉는다
    for j in range(7):
        a=R.uniform(-.9,.9); v=R.uniform(.3,.72); q=1-(1-u)**2.2; px,py=np.cos(a)*v*q+.04,np.sin(a)*v*q*.8+.12*u*u; r=R.uniform(.16,.27)*(.45+.75*q); d=1-np.hypot(x-px,(y-py)*1.15)/r+(noise(60+j,x*.35-u*.2,y*.35,6)-.5)*1.1
        C.over(ramp(np.clip(.4+d*.35-(y-py)*.7,0,.85),ROCK),smooth(0,.7,d)*.5*(1-smooth(.35,.95,u))*min(1,u*7))
    # 가운데에서 위아래로 달리는 금 둘과, 민 쪽으로 비스듬히 갈라지는 굵은 가지 둘(가지가 고르면 벌레 다리처럼 보인다)
    br=np.random.default_rng(17); S=segs(1,(0,0),tuple(-d0*.88*g),4,.15,0,br,1.)+segs(2,(0,0),tuple(d0*.8*g),4,.15,0,br,1.)
    for t,ax,ay,w0 in((-.3,.62,-.5,.8),(.34,.5,.42,.7),(.08,-.42,.3,.5)): q=d0*t*g; S+=segs(3,tuple(q),(q[0]+ax*g,q[1]+ay*g),4,.17,0,br,w0)
    S=taper(S,.92*max(g,.05)); w=.042*(1-.4*smooth(.3,1,u)); gr=noise(70,x*.6,y*.6,8)-.5; D=dist_segs(x,y,S); E=dist_segs(x+.022,y+.026,S)
    # 떨어져 나간 자리: 금 둘레의 옅은 속돌(민 쪽으로 조금 치우친다)
    bare=.13*g*np.clip(1-(Y/(.5*max(g,.05)))**2,0,1)+gr*.24-np.abs(X-.05); C.over(ramp(np.clip(.66+gr*.8-X*1.2,0,1),ROCK),smooth(0,.05,bare)*(np.abs(Y)<.5*g)*fade*.85)
    C.over(ramp(np.clip(.9+gr*.4,0,1),ROCK),smooth(w*1.35,w*.8,E)*fade*.9); C.over(hexc('#0c0a0d')*np.ones(x.shape+(3,),np.float32),smooth(w,w*.55,D)*fade)
    for j in range(13):
        px,py,a,k=fly(R,u,1.,.34,.78,.42,.42,2.); l=R.uniform(.045,.115)*(1.45 if j%5==0 else 1); th=a+k*R.uniform(-4,4); m=R.integers(5,7); rr=R.uniform(.72,1.05,m)
        if k>=1: continue
        P=[(px+np.cos(th+q*TAU/m)*l*rr[q],py+np.sin(th+q*TAU/m)*l*.82*rr[q]) for q in range(m)]; d=poly(x,y,P); c,s=np.cos(th),np.sin(th); f=((x-px)*c+(y-py)*s)/l; h=((x-px)*-s+(y-py)*c)/l; face=np.where(h<-.12+f*.25,.86,np.where(f>.12,.5,.28)); C.over(ramp(np.clip(face+(noise(80+j,x*.8,y*.8,10)-.5)*.34,0,1),ROCK),smooth(0,.012,d)*(1-smooth(.8,1,k)))
    return C.grow(2.,'#0b090c',.85).image()
# ── 불씨 품은 돌(발록·검은기둥·화염기사): 검은 껍질이 갈라져 속불이 새고, 식어 가는 덩어리와 불티가 날린다 ──
MAGMA=[(0,'#2a0603'),(.3,'#a51f08'),(.6,'#ff6a1c'),(.85,'#ffd67a'),(1,'#fff8e0')];CRUST=[(0,'#0c090b'),(.45,'#2b2023'),(.8,'#6a4c45'),(1,'#c79a7c')]
def ember(i):
    u=(i+.55)/N; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(2955); g=ease(u,.16); X,Y=axes(x,y); fade=1-smooth(.66,1,u); d0=np.array([-np.sin(T),np.cos(T)]); cool=smooth(.06,.8,u)
    br=np.random.default_rng(23); S=segs(1,(0,0),tuple(-d0*.86*g),4,.13,0,br,1.)+segs(2,(0,0),tuple(d0*.84*g),4,.13,0,br,1.)
    for t,ax,ay,w0 in((-.2,.6,-.36,.8),(.26,.56,.3,.75),(-.44,-.3,-.24,.5),(.1,-.4,.2,.55)): q=d0*t*g; S+=segs(3,tuple(q),(q[0]+ax*g,q[1]+ay*g),4,.16,0,br,w0)
    S=taper(S,.92*max(g,.05)); gr=noise(140,x*.6,y*.6,8)-.5; w=.075*(1-.35*smooth(.3,1,u)); D=dist_segs(x,y,S)
    bare=.17*g*np.clip(1-(Y/(.6*max(g,.05)))**2,0,1)+gr*.2-np.abs(X-.02); C.over(ramp(np.clip(.35+gr*.8-X*.9,0,1),CRUST),smooth(0,.05,bare)*(np.abs(Y)<.6*g)*fade)
    C.over(ramp(np.clip(.2+gr*.4,0,1),CRUST),smooth(w*1.5,w*1.1,D)*fade); C.over(ramp(np.clip((1-D/w)*1.05+.22-cool*.62+gr*.25,0,1),MAGMA),smooth(w,w*.72,D)*fade)
    if u<.34: # 터지는 속불의 혀
        b=1-smooth(.12,.34,u)
        for k in range(6):
            a=(k-2.5)*.33+R.normal(0,.06); l=R.uniform(.55,.95)*g; ww=R.uniform(.06,.1)*b+.01; c,q=np.cos(a),np.sin(a); y0=(k-2.5)*.17*g; x0=y0*.35; A=((x-x0)*c+(y-y0)*q)/l; B=(-(x-x0)*q+(y-y0)*c)/ww+(noise(150+k,A*.45-u,.2,6)-.5)*1.7*A; d=np.clip(1-A,0,1)**.8*np.clip(A*6,0,1)-np.abs(B)*.8; C.over(ramp(np.clip(d*.8+.42*b-.3*A+.12,0,1),MAGMA),smooth(0,.3,d)*min(1,b*1.4))
    for j in range(12):
        px,py,a,k=fly(R,u,1.,.36,.8,.4,.42,2.); l=R.uniform(.05,.12)*(1.4 if j%5==0 else 1); th=a+k*R.uniform(-4,4); m=R.integers(5,7); rr=R.uniform(.7,1.05,m)
        if k>=1: continue
        P=[(px+np.cos(th+q*TAU/m)*l*rr[q],py+np.sin(th+q*TAU/m)*l*.82*rr[q]) for q in range(m)]; d=poly(x,y,P); c,q=np.cos(th),np.sin(th); f=((x-px)*c+(y-py)*q)/l; h=((x-px)*-q+(y-py)*c)/l; face=np.where(h<-.12+f*.25,.8,np.where(f>.12,.45,.2)); al=smooth(0,.012,d)*(1-smooth(.82,1,k)); C.over(ramp(np.clip(face+(noise(160+j,x*.8,y*.8,10)-.5)*.3,0,1),CRUST),al); vein=np.abs(h+.1*np.sin(f*6+j))-.12*(1-k); C.over(ramp(np.clip(.85-k*.6-np.abs(h)*.6,0,1),MAGMA),smooth(.03,-.06,vein)*al*(j%2==0))
    for j in range(22):
        px,py,a,k=fly(R,u,1.1,.5,1.08,-.16,.45,2.2); s=R.uniform(.011,.024)
        if k>=1: continue
        th=a-.5*k; A=((x-px)*np.cos(th)+(y-py)*np.sin(th))/(s*(1+3.2*(1-k))); B=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/(s*(1-.4*k)); d=1-np.hypot(A,B); C.over(ramp(np.clip(.95-k*.6+d*.1,0,1),MAGMA),smooth(0,.35,d))
    return C.grow(1.9,'#0a0506',.85).image()
# ── 유리·도자기: 한 점에서 퍼지는 거미줄 금, 길고 뾰족한 파편 ──
ICE=[(0,'#1b2733'),(.35,'#5d7d90'),(.7,'#b9d6de'),(1,'#ffffff')]
def glass(i):
    u=(i+.55)/N; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(2953); g=ease(u,.14); fade=1-smooth(.42,.86,u); S=[]; A=[]; br=np.random.default_rng(3)
    for k in range(11):
        a=k/11*TAU+br.uniform(-.2,.2); l=(.78 if np.cos(a-T-np.pi/2)**2>.6 else .5)*br.uniform(.8,1.1)*g; A.append((a,l)); S+=segs(k,(0,0),(np.cos(a)*l,np.sin(a)*l),2,.06,0,br,1.)
    for r in(.3,.62):
        for k in range(11):
            (a,l),(b,m)=A[k],A[(k+1)%11]; 
            if br.random()<.78: S.append((np.cos(a)*l*r,np.sin(a)*l*r,np.cos(b)*m*r,np.sin(b)*m*r,.7))
    S=taper(S,.95*max(g,.05),1.6); D=dist_segs(x,y,S); C.over(hexc('#141c26')*np.ones(x.shape+(3,),np.float32),smooth(.022,.008,dist_segs(x-.012,y-.014,S))*fade*.8); C.over(ramp(np.clip(.8+(noise(90,x*.5,y*.5,6)-.5)*.6,0,1),ICE),smooth(.019,.007,D)*fade); rad=np.hypot(x,y); C.over(ramp(np.full(x.shape,.55,np.float32),ICE),smooth(.42,.0,rad)*.34*fade*(1-smooth(.1,.45,u)))
    if u<.22: 
        d=np.clip(1-np.abs(axes(x,y)[1])/.92,0,1)**1.4-np.abs(axes(x,y)[0])/(.05*(1-u*3)); C.over(ramp(np.full(x.shape,1.,np.float32),ICE),smooth(0,.4,d))
    for j in range(20):
        px,py,a,k=fly(R,u,1.02,.5,1.1,.42,.4,2.3); l=R.uniform(.1,.23)*(1.25 if j%6==0 else 1); w=l*R.uniform(.2,.36); sp=R.uniform(-7,7); th=a+k*sp+R.uniform(-.5,.5); o=R.uniform(-.5,.5)
        if k>=1: continue
        c,s=np.cos(th),np.sin(th); P=[(px+c*q*l-s*h*w,py+s*q*l+c*h*w) for q,h in((1,o*.4),(-.35,1),(-.8,o),(-.25,-1))]; d=poly(x,y,P); f=((x-px)*c+(y-py)*s)/l; h=(-(x-px)*s+(y-py)*c)/w; gl=.5+.5*np.sin(th*2.3+j)
        C.over(ramp(np.clip(np.where(h>o*(1-f)*.6,.36,.7)+gl*.32+smooth(.02,.0,d)*.4,0,1),ICE),smooth(0,.009,d)*(.92-.3*(h<0)*(1-gl))*(1-smooth(.78,1,k)))
    return C.grow(1.6,'#0c1118',.85).image()
# ── 그림자: 찢긴 먹 천의 틈으로 옅은 보랏빛이 새고, 가닥이 풀려 말리며 흩어진다 ──
INKS=[(0,'#07060b'),(.4,'#1d1828'),(.7,'#5a4a78'),(1,'#d9cdf2')]
def shade(i):
    u=(i+.55)/N; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(2954); g=ease(u,.2); X,Y=axes(x,y); fade=1-smooth(.55,.98,u); L=.82*(.4+.6*g); n=noise(101,Y*.9,X*.35,7)-.5; prof=np.clip(1-(Y/L)**2,0,1)**.8; wide=.1*g*(1-.6*smooth(.3,1,u))
    for k in range(9):
        a0=-1.15+2.3*k/8+R.normal(0,.08); cv=(1 if k%2 else -1)*R.uniform(1.6,3.); l=R.uniform(.62,1.02); s0=(k-4)*.13; head=min(1,u/.5)**.65; tail=smooth(.3,1,u)*.92; P=[]
        for t in np.linspace(tail,head,17):
            a=a0+cv*t*t*(.35+.65*u); P.append((s0*.35+np.cos(a)*l*t*.8,s0+np.sin(a)*l*t*.72-.1*u*t))
        if head-tail<.05: continue
        d,s=ribbon(x,y,P,R.uniform(.075,.1)*(1-.4*u),.018); d=d+(noise(110+k,s*1.6,d*.2,8)-.5)*1.05; C.over(ramp(np.clip(.08+.3*np.clip(d,0,1)+smooth(.35,.0,d)*.42*(1-s),0,1),INKS),smooth(0,.3,d)*(1-smooth(.6,1,u))*.94)
    rag=wide*prof*(1+n*1.5)-np.abs(X+n*.2); C.over(ramp(np.clip(.12+n*.3,0,1),INKS),smooth(-.07,-.02,rag)*fade*(prof>.01)); C.over(ramp(np.clip(.34+rag*4.2-smooth(.1,.6,u)*.3,0,1),INKS),smooth(-.004,.03,rag)*(prof>.01)*fade)
    for j in range(12):
        px,py,a,k=fly(R,u,1.1,.4,.95,-.12,.45,2.); s=R.uniform(.03,.07); th=a+k*R.uniform(-3,3)
        if k>=1: continue
        c,q=np.cos(th),np.sin(th); A=((x-px)*c+(y-py)*q)/s; B=(-(x-px)*q+(y-py)*c)/(s*.45); d=1-np.hypot(A,B-A*A*.6)+(noise(130+j,x*.9,y*.9,10)-.5)*.9; C.over(ramp(np.clip(.1+.4*(1-d),0,.6),INKS),smooth(0,.35,d)*(1-smooth(.55,1,k)))
    return C.grow(1.8,'#050409',.7).image()
def clear(im,i):
    """몸이 보이게: .1초 뒤로는 가운데(벤 틈)가 옅어지고, 밖으로 날아간 조각은 남는다(R2464 와 같다)"""
    k=[0,0,0,.4,.8][i] if i<5 else 1.; a=np.asarray(im).astype(np.float32); y,x=np.mgrid[0:W,0:W]; r=np.hypot(x-W/2+.5,y-W/2+.5)/(W/2); a[...,3]*=1-k*.6*smooth(.7,.45,r); return Image.fromarray((a+.5).clip(0,255).astype(np.uint8),'RGBA')
KIND=dict(flesh=flesh,metal=metal,stone=stone,ember=ember,glass=glass,shade=shade)
if __name__=='__main__':
    os.makedirs(sys.argv[1],exist_ok=True)
    for k in sys.argv[2:] or KIND:
        c=[clear(KIND[k](i),i) for i in range(N)]; sheet(c,4,f'{sys.argv[1]}/{k}-gash.webp',88)
        if os.environ.get('PREVIEW'): preview(c,f"{os.environ['PREVIEW']}/{k}.jpg",bg=((74,82,48),(58,30,26)),cols=6)
