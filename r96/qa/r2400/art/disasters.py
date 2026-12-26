"""R2403 보스 재해 시트(자연 재해 일곱). 적의 그림이라 색은 어둡고 탁하게, 십자·마법진·바닥 예고판은 없다. 외부 그림 없이 잡음·거리장으로만 그린다.
python3 disasters.py <출력 폴더> [이름,…]   SPEC 의 칸 크기·기준점·칸 수는 disaster-art-r2403.js 의 표와 같아야 한다(r2403-sheet-check.py)"""
import os,sys
from skills import *
WATER=('#060f12','#15302f','#3f6f69','#c3d6cc'); ASH=('#0f0c0b','#3b332d','#82766a','#d6c8b6'); FROST=('#0b1a2a','#2c567c','#74b0d8','#ecf9ff'); GAS=('#11130a','#3c4015','#87862c','#d9d482'); FIRE=('#120504','#5c150a','#c9441a','#ffcf86'); SICK=('#0d1408','#33481a','#7f9c37','#dcee9a'); GHOST=('#0b0f16','#25465a','#6fa3a8','#eefaf0'); ROCK=('#0b0a0b','#2b2726','#6a5f58','#b7a899')
def loop(i,N): return i/N
def lnoise(seed,x,y,p,cells=6,drift=(0,1),oct=5):
    """한 바퀴 돌면 처음과 이어지는 흐르는 잡음: 흐름은 정수 바퀴만"""
    return noise(seed,x-drift[0]*p,y-drift[1]*p,cells,oct=oct)
def flames(C,x,y,p,seed,base,hh,wd,pal,al=1.,lean=0.,tongues=5):
    """밑동 base, 높이 hh, 너비 wd 의 불길. p 는 0~1 이 한 바퀴"""
    k=(base-y)/hh; X=(x-lean*np.clip(k,0,1.4)**1.5)/wd; n=lnoise(seed,X*.42,k*.42,p,5,(0,-1)); n2=lnoise(seed+1,X*.9,k*.8,p,6,(0,-2),4)
    env=1-np.abs(X)**1.7; tip=.35+.65*(.5+.5*np.cos(X*np.pi*tongues*.5+seed+np.sin(p*TAU)*.8)); v=env*1.15-np.clip(k,0,2)/tip*.92+(n-.5)*.95+(n2-.5)*.5*np.clip(k+.3,0,1); v=np.where(k<-.06,-1,v)
    C.over(ramp(np.clip(v,0,1),[(0,pal[0]),(.12,pal[1]),(.36,pal[2]),(.62,'#f08a35' if pal is FIRE else pal[2]),(.9,pal[3]),(1,pal[3])]),smooth(0,.16,v)*smooth(-.06,.03,k)*al)
def puff(C,x,y,cx,cy,r,pal,al,seed,lit=.6,hot=0.):
    """덩이진 연기 한 뭉치: 위 왼쪽이 밝고 아래가 어둡다"""
    dx,dy=(x-cx)/r,(y-cy)/r; d=np.hypot(dx,dy); n=noise(seed,dx*.32+seed*.13,dy*.32,5); v=1-d+(n-.5)*.62; m=smooth(0,.26,v)
    sh=np.clip(.5-dx*.22-dy*.42+(n-.5)*.75,0,1)*lit*1.5; c=ramp(np.clip(sh,0,1),[(0,pal[0]),(.45,pal[1]),(.8,pal[2]),(1,pal[3])])
    if hot>0: h=smooth(.25,.95,noise(seed+5,dx*.4,dy*.4+seed*.1,5)*.8+dy*.35)*hot; c=c*(1-h[...,None])+ramp(h,[(0,FIRE[1]),(.6,FIRE[2]),(1,FIRE[3])])*h[...,None]
    C.over(c,m*al)
def wave(i,N,W,H):
    """홍수: 시커먼 물이 부풀어(0~4) 앞(+x)으로 말린 물마루가 되고(5~8) 부서져 흰 거품으로 흩어진다(9~15)"""
    u=(i+.5)/N; pal=WATER; x,y=grid(W,H,cx=.5,cy=.8,unit=W*.46); C=Cell(W,H); up=1-(1-min(1,u/.42))**2.2; brk=smooth(.5,.86,u); f=1-smooth(.82,1,u); hh=(.12+1.0*up)*(1-.72*brk); r=np.hypot(x*.98,y*2.1); n=noise(601,x*.5-u*.5,y*1.2,6); R=np.random.default_rng(31)
    C.over(ramp(np.clip(n*.8+.1,0,1),[(0,pal[0]),(.6,pal[1]),(1,pal[2])]),smooth(.98,.5,r+(n-.5)*.3)*min(1,u*6)*f*.85)
    xc=.06+.3*u; ed=(noise(602,x*.7-u*.3,.3,6)-.5)*.12*up
    back=hh*np.clip((x+.92)/(xc+.92),0,1)**1.7; ins=np.where(x<=xc,back,0)+ed*(x<=xc)*smooth(-.9,-.5,x); q=np.clip(-y/max(hh,.05),0,1.2)
    front=xc+.16*up*(np.abs(q-.42)*1.9)**1.6-.1*up+.34*(1-q)**3*(.4+.6*up); body=np.minimum(ins+y,front-x)+0.; low=np.minimum(.05-y,9); body=np.minimum(np.where(x>xc,np.minimum(hh*.98+ed+y,front-x),ins+y),low)
    cv=q+.55*(x-xc)*(x<xc); st=noise(603,cv*.55+x*.12-u*.2,x*.30+u*.7,7,oct=4); st2=noise(604,cv*1.6-u*.3,x*.42+u*1.1,9,oct=4); face=smooth(-.36,.02,x-xc+.0)
    C.over(ramp(np.clip(.2+st*.6-face*.16+smooth(.25,0,body)*.24,0,1),[(0,pal[0]),(.42,pal[1]),(.76,pal[2]),(1,pal[3])]),smooth(-.004,.03,body)*f*.98); C.over(hexc(pal[3]),smooth(.7,.86,st2)*smooth(.0,.06,body)*(.35+.5*brk)*f)
    # 앞으로 말린 물마루: 굵은 혀가 돌아 내려오고 안쪽은 캄캄하다
    if up>.35 and brk<1:
        lp=smooth(.35,.95,up); ox,oy=xc+.1,-hh+.24*lp; X,Y=x-ox,y-oy; rr=np.hypot(X,Y); an=np.arctan2(Y,X); sp=np.mod(an+np.pi*1.02,TAU)/TAU; le=.42+.3*lp; wd=(.12-.11*np.clip(sp/le,0,1))*lp; rad=.24*lp*(1-.32*sp); d=np.where(sp<le,wd-np.abs(rr-rad+wd*.3),-1); al=f*(1-brk)
        C.over(hexc('#04090b'),smooth(rad+.02,rad*.55,rr)*smooth(-.15,.1,X+.12)*al*.75); m=noise(608,sp*1.6-u,rr*3,7); C.over(ramp(np.clip(.34+m*.55+smooth(.05,.0,d)*.3,0,1),[(0,pal[1]),(.5,pal[2]),(1,pal[3])]),smooth(-.004,.02,d)*al)
        e=np.abs(rr-rad-wd*.55+(m-.5)*.07); C.over(hexc('#e4eee4'),smooth(.05,.0,e)*(sp<le+.02)*smooth(.3,.5,m+.15)*al)
    crest=np.where(x<=xc,ins,hh); e=np.abs(y+crest+(n-.5)*.05); C.over(hexc('#dfeae0'),smooth(.045+.05*brk,.0,e)*smooth(.3,.55,noise(605,x*1.7-u,y*1.7,8)+.2*up)*smooth(-.75,-.1,x)*smooth(xc+.12,xc-.02,x)*f*smooth(.12,.3,u))
    # 밑동과 부서진 자리의 흰 거품 덩이
    for j in range(30):
        a=R.uniform(-1,1); s=R.uniform(.04,.1)*(.35+.9*brk+.3*up); px=xc+.1+a*(.24+.5*brk)+.18*brk; py=-R.random()*(.06+.34*brk*(1-brk)*2.4)-.02+abs(a)*.02; puff(C,x,y,px,py,s*smooth(.1,.4,u),('#1d3b3a','#6f9a92','#c9dcd2','#f4faf4'),f*.92,1500+j,.8)
    for j in range(44):
        t0=R.uniform(.3,.62); q=(u-t0)/R.uniform(.26,.4)
        if not 0<q<1: continue
        px=xc+R.uniform(-.25,.25)+q*R.uniform(.1,.6); py=-(.25+.8*up)*R.uniform(.6,1.05)-.5*q*(1-q)*1.6+.7*q*q; s=R.uniform(.012,.03)*(1-q*.6); vx,vy=.35,-.7*(1-2*q)+1.4*q; b=np.arctan2(vy,vx); XX=(x-px)*np.cos(b)+(y-py)*np.sin(b); YY=-(x-px)*np.sin(b)+(y-py)*np.cos(b); C.over(ramp(np.clip(1-np.hypot(XX/2,YY)/s,0,1),[(0,pal[2]),(1,'#eef5ee')]),smooth(1,.6,np.hypot(XX/2,YY)/s)*f)
    return C.grow(1.8,pal[0],.7).image()
def puddle(i,N,W,H):
    """물에 잠긴 땅: 느리게 일렁이는 검은 물과 떠다니는 거품 줄(고리 없음)"""
    p=loop(i,N); pal=WATER; x,y,r,t=gr(W,H,.5,.5,W*.46); C=Cell(W,H); ed=noise(611,t/TAU*4,.4,5); m=smooth(1,.8,r+(ed-.5)*.34)
    n=(lnoise(612,x*.45,y*1.0,p,6,(1,0))+lnoise(613,-x*.5,y*1.1,p,6,(1,1)))*.5; rid=1-np.abs(2*n-1); C.over(ramp(np.clip(rid**5*.75+n*.3,0,1),[(0,pal[0]),(.4,pal[1]),(.8,pal[2]),(1,pal[3])]),m*.86); C.over(hexc(pal[3]),smooth(.955,.995,rid)*smooth(.96,.6,r)*.6)
    C.over(hexc('#9db7ad'),smooth(.05,.0,np.abs(r+(ed-.5)*.34-.9))*smooth(.35,.75,noise(614,t/TAU*9,p*0,6))*.6); return C.grow(1.4,pal[0],.5).image()
def tornado(i,N,W,H):
    """회오리: 땅에서 하늘로 벌어지는 시커먼 깔때기. 바람 띠와 부서진 돌·널이 앞뒤로 감아 돈다"""
    p=loop(i,N); pal=ASH; x,y=grid(W,H,cx=.5,cy=.88,unit=W*.46); C=Cell(W,H); top=1.98*H/W*.85; k=np.clip(-y/top,0,1); sway=.1*np.sin(p*TAU+k*3.4)*(.25+k); w=.1+.13*np.exp(-((k-.0)/.05)**2)+.72*k**1.45; X=(x-sway)/w
    r=np.hypot(x*1.05,y*2.2); n0=lnoise(621,np.arctan2(y*2,x)/TAU*2,r*.8,p,5,(1,0)); C.over(ramp(n0,[(0,pal[0]),(.6,pal[1]),(1,pal[2])]),smooth(.62,.2,r+(n0-.5)*.4)*.85)
    ins=np.clip(1-X*X,0,1); ph=np.arcsin(np.clip(X,-1,1))/np.pi; slope=.09
    for back in (1,0):
        s=-1 if back else 1; a=lnoise(622+back,s*ph*.9+k*slope*4,k*1.5+s*X*.03,p,5,(s,0)); b=lnoise(624+back,s*ph*1.3+k*slope*7,k*4.6+s*X*.09,p,7,(2*s,0),4); v=a*.5+b*.62; ed=smooth(1.04,.86,np.abs(X)+(b-.5)*.24)
        C.over(ramp(np.clip((v-.12)*(.62 if back else 1.02)-(1-ins)*.18-X*.12,0,1),[(0,pal[0]),(.42,pal[1]),(.78,pal[2]),(1,pal[3])]),ed*smooth(.24 if back else .4,.62,v+ins*.22)*smooth(1.0,.8,k)*smooth(.03,-.01,y)*.96)
    R=np.random.default_rng(6)
    for j in range(30):
        q=R.uniform(.02,.92); a=R.uniform(0,TAU)+TAU*p*(1 if q>.35 else 2); ww=(.1+.72*q**1.45)*R.uniform(1.0,1.28)+.04; px=np.cos(a)*ww+.1*np.sin(p*TAU+q*3.4)*(.25+q); py=-q*top+np.sin(a)*ww*.26; fr=np.sin(a)
        if fr<-.35: continue
        s=R.uniform(.022,.055)*(1.1-.3*q); shard(C,x,y,px,py,a*2+j,-s,s*1.15,s*R.uniform(.3,.6),ROCK if j%3 else ('#14090a','#4a1a18','#8d3a2c','#d0a08a'),.95,j)
    return C.grow(1.8,pal[0],.7).image()
def snowcloud(i,N,W,H):
    """눈보라 구름: 낮게 깔린 납빛 구름에서 눈발이 비껴 내린다"""
    p=loop(i,N); pal=FROST; x,y=grid(W,H,cx=.5,cy=.3,unit=W*.46); C=Cell(W,H); R=np.random.default_rng(9)
    for j in range(80):
        q=(R.random()+p*(1+j%2))%1; a=R.uniform(-.85,.85); px=a+q*.22; py=.02+q*1.12; s=R.uniform(.008,.017); L=s*R.uniform(1.5,3.4); b=1.38; XX=(x-px)*np.cos(b)+(y-py)*np.sin(b); YY=-(x-px)*np.sin(b)+(y-py)*np.cos(b); C.over(hexc(pal[3] if j%3 else pal[2]),smooth(1,.4,np.hypot(XX/L,YY/s))*np.sin(q*np.pi)**.6*.95)
    for j,(a,b,r) in enumerate([(-.58,.04,.3),(.6,.02,.3),(-.3,-.12,.33),(.32,-.13,.34),(0,-.02,.36),(-.75,.1,.2),(.78,.1,.2),(.02,-.2,.28)]):
        wob=.02*np.sin(p*TAU+j*1.7); puff(C,x,y*1.35,a+wob,b*1.35,r*(1+.03*np.sin(p*TAU+j)),pal,.94,631+j,.52)
    return C.grow(1.8,pal[0],.6).image()
def icicle(i,N,W,H):
    """얼음창: 하늘에서 내리꽂힌다(0~7 떨어짐) → 박히며 깨지고 서릿발이 튄다(8~15)"""
    u=(i+.5)/N; pal=FROST; x,y,r,t=gr(W,H,.5,.86,W*.46); C=Cell(W,H); top=-H*.86/(W*.46); fall=min(1,(i+1)/8); base=(top+1.55)*(1-fall**2) if i<8 else .02; hit=(i-7.5)/8 if i>=8 else -1; f=1 if hit<.45 else 1-smooth(.45,1,hit); R=np.random.default_rng(13); L=1.42
    if hit>0:
        g=1-(1-min(1,hit*2.4))**3; n=noise(641,x*.7,y*1.4,5); C.over(ramp(n,[(0,pal[0]),(.6,pal[1]),(1,pal[2])]),smooth(.96*g,.3*g,r+(n-.5)*.4)*.75*f); crack(C,x,y,np.random.default_rng(14),8,.85*g,pal,f,.5,.018)
        for j,(a,q,h) in enumerate(sorted([(R.uniform(0,TAU),R.uniform(.25,.72),R.uniform(.24,.6)) for _ in range(12)],key=lambda z:np.sin(z[0])*z[1])): spike(C,x,y,np.cos(a)*q,np.sin(a)*q*.5,h*g*(1-.6*smooth(.55,1,hit)),.05,pal,np.cos(a)*.55,f,j)
    if i<8:
        for s in (-.2,.0,.22): e=np.abs(x-s+(y-base)*.0)-.008; C.over(hexc(pal[2]),smooth(.02,0,e)*smooth(base-L*.8,base-L*1.05,y)*smooth(base-L*1.7,base-L*1.25,y)*.8*fall)
    al=1 if hit<0 else 1-smooth(.05,.5,hit); sh=smooth(0,.6,hit)*.5 if hit>0 else 0
    for j,(ox,h,w,ln) in enumerate(((-.17,.72,.1,-.07),(.16,.82,.1,.06),(0,1.,.17,0))):
        if al<=0: continue
        P=[(ox*.6+ln*0,base),(ox+w,base-L*h*.62),(ox+w*.7,base-L*h),(ox-w*.7,base-L*h*.94),(ox-w,base-L*h*.58)]; d=poly(x,y,P); n=noise(643+j,x*.9,y*.35,7); v=np.where(x<ox-w*.1,.8,.42)+(n-.5)*.4+smooth(.03,0,np.abs(d))*.35+smooth(.02,0,np.abs(x-ox+w*.1))*.3; C.over(ramp(np.clip(v,0,1),[(0,pal[0]),(.35,pal[1]),(.72,pal[2]),(1,pal[3])]),smooth(-.004,.014,d)*al*(1-smooth(.35,.75,noise(646,x*1.1,y*1.1,6)+sh-.2)*(sh>0)))
    if hit>0:
        for j in range(20): a=-np.pi*R.uniform(.06,.94); v=R.uniform(.4,1.05); q=1-(1-min(1,hit*1.1))**2; shard(C,x,y,np.cos(a)*v*q*.85,np.sin(a)*v*q-.1+hit*hit*.55,a+hit*5*(1 if j&1 else -1),-.07*(1-hit*.5),.1*(1-hit*.5),.028,pal,f,j)
    return C.grow(1.7,pal[0],.7).image()
def frost(i,N,W,H):
    """남는 서리: 땅에 돋는 서릿발(0~2 돋음, 뒤는 멎음)"""
    pal=FROST; g=[.45,.8,1][min(i,2)]; x,y,r,t=gr(W,H,.5,.6,W*.45); C=Cell(W,H); n=noise(651,x*.6,y*1.2,5); n2=noise(652,x*.55,y*1.1,5,True); C.over(ramp(np.clip(n2*.75+n*.2,0,1),[(0,pal[0]),(.55,pal[1]),(.9,pal[2]),(1,pal[3])]),smooth(.98*g,.55*g,r+(n-.5)*.35)*.8); R=np.random.default_rng(19)
    for j,(a,q,h) in enumerate(sorted([(R.uniform(0,TAU),R.uniform(.1,.8),R.uniform(.12,.34)) for _ in range(17)],key=lambda z:np.sin(z[0])*z[1])): spike(C,x,y,np.cos(a)*q*g,np.sin(a)*q*.5*g,h*g,.034,pal,np.cos(a)*.4,1,j)
    return C.grow(1.4,pal[0],.6).image()
def fog(i,N,W,H):
    """독안개: 낮게 깔린 누런 가스가 뭉게뭉게 돌고 거품이 터진다(가운데는 옅어 몸이 보인다)"""
    p=loop(i,N); pal=GAS; x,y,r,t=gr(W,H,.5,.6,W*.47); C=Cell(W,H); n=lnoise(661,t/TAU*2,r*.6,p,5,(1,0)); C.over(ramp(np.clip(n*.8,0,1),[(0,pal[0]),(.6,pal[1]),(1,pal[2])]),smooth(1,.55,r+(n-.5)*.35)*.62); R=np.random.default_rng(23)
    A=sorted([(j/15*TAU+R.uniform(-.15,.15),R.uniform(.52,.84),R.uniform(.17,.29),R.integers(0,9)) for j in range(15)],key=lambda z:np.sin(z[0])*z[1])
    for j,(a,q,s,b) in enumerate(A): z=np.sin(p*TAU+b); puff(C,x,y,np.cos(a+.06*z)*q,np.sin(a+.06*z)*q*.5-.1-.03*np.cos(p*TAU+b),s*(1+.08*z),pal,.8,662+j,.62)
    for j in range(12):
        q=(R.random()+p)%1; a=R.uniform(0,TAU); s=R.uniform(.022,.045)*min(1,q*4); px=np.cos(a)*R.uniform(.2,.8); py=np.sin(a)*.32-q*.42; D=np.hypot(x-px,y-py)/max(s,1e-3); al=(1-smooth(.82,1,q)); C.over(hexc(pal[1]),smooth(1,.8,D)*.75*al); C.over(hexc(pal[3]),(smooth(.22,.05,np.abs(D-.86))*.9+smooth(.4,.1,np.hypot(x-px+s*.35,y-py+s*.35)/s))*al)
    return C.grow(1.8,pal[0],.45).image()
def canister(i,N,W,H):
    """독가스 통: 녹슨 원통이 돌며 날고 꽁무니에서 가스가 샌다"""
    p=loop(i,N); x,y=grid(W,H,unit=W*.44); C=Cell(W,H); a=p*TAU; ca,sa=np.cos(a),np.sin(a); X=x*ca+y*sa; Y=-x*sa+y*ca; puff(C,x,y,-ca*-.0-.0*sa,0,.001,GAS,0,1); 
    for k in range(4): puff(C,x,y,ca*(.46+k*.1),sa*(.46+k*.1),.17+.05*k,GAS,.75-.14*k,671+k,.6)
    L,Wd=.46,.25; d=np.minimum(L-np.abs(X),Wd-np.abs(Y)); v=.62-np.abs(Y+.07)*2.1+(noise(675,X,Y,6)-.5)*.55; c=ramp(np.clip(v,0,1),[(0,'#120f0a'),(.4,'#4a3a22'),(.75,'#8f7436'),(1,'#e0cb86')]); band=smooth(.035,.015,np.abs(np.abs(X)-.27)); c=c*(1-band[...,None]*.7)+hexc('#1a140c')*band[...,None]*.7
    C.over(c,smooth(-.01,.03,d)); C.over(ramp(np.clip(v+.1,0,1),[(0,'#1a1712'),(1,'#a89a78')]),smooth(-.01,.02,np.minimum(.1-np.abs(X-.52),.11-np.abs(Y)))); return C.grow(2,GAS[0],.8).image()
def bomb(i,N,W,H):
    """검은 쇠폭탄: 심지가 타들어 가며 이음매가 점점 벌겋게 달아오른다"""
    u=(i+.5)/N; x,y=grid(W,H,cx=.5,cy=.62,unit=W*.44); C=Cell(W,H); R=.56*(1+.05*u*np.sin(i*2.2)); d=np.hypot(x,y); n=noise(681,x*.6,y*.6,6); sh=np.clip(.55-x*.35-y*.45+(n-.5)*.4,0,1); C.over(ramp(sh*smooth(R,R*.6,d)*.6+sh*.4,[(0,'#050506'),(.5,'#23211f'),(.85,'#5d5751'),(1,'#c9bfb1')]),smooth(R+.012,R-.012,d))
    cr=noise(682,x*.45,y*.45,5,True); C.over(ramp(np.clip(u*1.1,0,1),[(0,FIRE[1]),(.6,FIRE[2]),(1,FIRE[3])]),smooth(.86-.06*u,.96,cr)*smooth(R,R*.8,d)*smooth(.1,.5,u)); e=np.abs(np.hypot(x,(y-.02)*2.6)-R)-.02; C.over(hexc('#0a0909'),smooth(.03,0,e)*(y>.0)*smooth(R,R*.98,d)*.9)
    C.over(ramp(np.clip(.6-x*2,0,1),[(0,'#0b0a0a'),(1,'#7a7169')]),smooth(-.01,.02,np.minimum(.13-np.abs(x-.02),.09-np.abs(y+R+.0))))
    L=.42*(1-u*.8); fx,fy=.02+.24*L/.42,-R-.08-L*.8; S=segs(3,(.02,-R-.06),(fx,fy),3,.12,0,None,1.); C.over(hexc('#8a7a5c'),smooth(.03,.015,dist_segs(x,y,S))); q=np.hypot(x-fx,y-fy); rays=.5+.5*np.cos(np.arctan2(y-fy,x-fx)*6+i*2.4); C.over(hexc(FIRE[2]),smooth(.24,.02,q)*(.35+.65*rays)); C.over(hexc('#fff0c4'),smooth(.1,.03,q+rays*-.02)); return C.grow(2,'#070505',.8).image()
def blast(i,N,W,H):
    """폭발: 불덩이가 부풀며 검은 연기로 뒤집히고 돌이 튄다. 0~2 불, 3~7 불과 연기, 8~15 연기가 솟아 흩어짐"""
    u=(i+.5)/N; x,y,r,t=gr(W,H,.5,.74,W*.46); C=Cell(W,H); f=1-smooth(.66,1,u); g=1-(1-min(1,u/.3))**2.8; R=np.random.default_rng(27); hot=1-smooth(.1,.5,u)
    n=noise(691,t/TAU*4,r*.5,5); s=smooth(.95*g,.25*g,r+(n-.5)*.4); C.over(ramp(s,[(0,ROCK[1]),(.5,ROCK[0]),(1,'#060404')]),s*.85*f); crack(C,x,y,np.random.default_rng(28),11,.95*g,FIRE,f*(1-smooth(.3,.75,u)),.5,.011)
    e=np.abs(r-(.2+.78*g)-(n-.5)*.1); C.over(hexc(ASH[2]),smooth(.13*(1-u)+.01,0,e)*smooth(.3,.55,n)*(1-smooth(.2,.5,u))*.85)
    A=sorted([(R.uniform(-1,1),R.uniform(0,1),R.uniform(.18,.33)) for _ in range(17)],key=lambda z:-z[1])
    for j,(a,h,s) in enumerate(A): rise=.55*smooth(.2,1,u)*(.5+h); puff(C,x,y,a*.62*g*(1-.25*h),-.12-h*.78*g-rise*.55,s*g*(1+.35*u),ASH,f*(.96 if u<.6 else .9),692+j,.55,hot*(1.25-h*.45))
    if u<.34: q=np.hypot(x,(y+.32)*1.05); b=smooth(.52*g,.05,q+(noise(710,x,y,6)-.5)*.3); C.over(ramp(b,[(0,FIRE[2]),(.55,'#ff9a48'),(1,'#fff1c8')]),b*(1-smooth(.12,.34,u)))
    for j in range(24):
        a=-np.pi*R.uniform(.04,.96); v=R.uniform(.55,1.15); q=min(1,u*1.25); k=1-(1-q)**2; px,py=np.cos(a)*v*k*.88,np.sin(a)*v*k*.86-.1+q*q*.72; s=R.uniform(.025,.055)*(1-q*.35)
        if py<.1: shard(C,x,y,px,py,a+q*7*(1 if j&1 else -1),-s,s*1.1,s*.6,('#0b0a0b','#241f1d','#4b423c','#85776b') if j%3 else FIRE,f,j)
    return C.grow(1.8,'#080505',.7).image()
def blaze(i,N,W,H):
    """남아 타는 불: 그을린 땅 위에 갈라진 불길이 일렁인다"""
    p=loop(i,N); x,y,r,t=gr(W,H,.5,.78,W*.44); C=Cell(W,H); n=noise(721,x*.6,y*1.2,5); C.over(ramp(n,[(0,'#050303'),(1,'#241512')]),smooth(.98,.45,r+(n-.5)*.4)*.82); cr=noise(722,x*.5,y,5,True); C.over(ramp(np.clip(.5+.5*np.sin(p*TAU+n*9),0,1),[(0,FIRE[1]),(1,FIRE[2])]),smooth(.86,.97,cr)*smooth(.85,.4,r))
    for j,(a,b,h,w) in enumerate([(-.42,-.16,.62,.22),(.4,-.18,.7,.22),(.02,-.2,.92,.26),(-.62,.02,.5,.18),(.62,.04,.52,.18),(-.24,.1,.74,.24),(.28,.14,.62,.22)]): flames(C,x-a,y,(p+j*.0)%1,730+j*3,b,h,w,FIRE,.96,.05*np.sin(p*TAU+j),3)
    R=np.random.default_rng(29)
    for j in range(16): q=(R.random()+p)%1; a=R.uniform(-.7,.7); px=a+.05*np.sin(q*9+j); py=-.1-q*1.15; s=.02*(1-q); C.over(hexc(FIRE[3] if j%2 else FIRE[2]),smooth(1,.4,np.hypot(x-px,(y-py)*.6)/max(s,1e-3))*(1-q)**.5)
    return C.grow(1.6,FIRE[0],.7).image()
def wisp(i,N,W,H):
    """도깨비불: 흔들리는 푸르죽죽한 불 속에 텅 빈 눈과 벌어진 입"""
    p=loop(i,N); pal=GHOST; x,y=grid(W,H,cx=.5,cy=.7,unit=W*.44); C=Cell(W,H); flames(C,x,y,p,751,.4,1.75,.72,pal,.98,.12*np.sin(p*TAU),2); flames(C,x-.02,y,p,755,.36,1.15,.5,('#12313a','#3f7d86','#a8d2c6','#f7fff4'),.95,.08*np.sin(p*TAU+.6),1)
    for s in (-1,1): e=np.hypot((x-s*.2-.02)/.12,(y+.02-s*.01)/.17); C.over(hexc('#05080c'),smooth(1.1,.8,e)); C.over(hexc('#b03a2a'),smooth(.34,.1,e))
    e=np.hypot((x-.02)/.1,(y-.27)/(.08+.03*np.sin(p*TAU))); C.over(hexc('#05080c'),smooth(1.1,.8,e)); return C.grow(1.8,pal[0],.75).image()
def wisphit(i,N,W,H):
    """도깨비불이 터짐: 푸른 불길이 땅을 핥고 사그라진다"""
    u=(i+.5)/N; pal=GHOST; x,y,r,t=gr(W,H,.5,.74,W*.45); C=Cell(W,H); g=1-(1-min(1,u/.3))**2.6; f=1-smooth(.5,1,u); n=noise(761,t/TAU*4,r*.5,5); C.over(ramp(n,[(0,pal[0]),(1,pal[1])]),smooth(.95*g,.3,r+(n-.5)*.45)*.8*f); R=np.random.default_rng(30)
    for j in range(9): a=j/9*TAU+R.uniform(-.2,.2); q=.62*g; flames(C,x-np.cos(a)*q,y,u*1.3+j*.17,762+j*3,np.sin(a)*q*.5+.05,(.75+.4*R.random())*(1-.75*smooth(.3,1,u))*g+.02,.24,pal,f,np.cos(a)*.18,2)
    drops(C,x,y+.25,np.random.default_rng(31),20,u,pal,.4,.95,.03,1.6,-.3); return C.grow(1.7,pal[0],.7).image()
def nuke(i,N,W,H):
    """핵폭발: 불덩이가 올라 버섯구름이 된다. 줄기는 가늘게 빨려 오르고 갓은 말려 들며 식는다"""
    u=(i+.5)/N; x,y,r,t=gr(W,H,.5,.84,W*.45); C=Cell(W,H); f=1-smooth(.74,1,u); g=1-(1-min(1,u/.34))**2.4; hot=1-smooth(.08,.62,u); R=np.random.default_rng(33); n=noise(781,t/TAU*4,r*.5,5)
    s=smooth(.98*g,.35*g,r+(n-.5)*.3); C.over(ramp(s,[(0,ROCK[1]),(.6,ROCK[0]),(1,'#070404')]),s*.88*f); crack(C,x,y,np.random.default_rng(34),12,.95*g,FIRE,f*(1-smooth(.35,.8,u)),.5,.014)
    B=sorted([(j/18*TAU+R.uniform(-.1,.1),R.uniform(.11,.19)) for j in range(18)],key=lambda z:np.sin(z[0]))
    for j,(a,s) in enumerate(B):
        if np.sin(a)<0: puff(C,x,y,np.cos(a)*.78*g,np.sin(a)*.36*g-.05,s*(.6+.6*g),ASH,f*.9*(1-.4*u),782+j,.5,hot*.6)
    hy=-(.25+1.12*g+.12*u); st=[(k/9) for k in range(10)]
    for j,k in enumerate(st): yy=-.04+(hy+.1)*k; puff(C,x,y,.025*np.sin(j*2+u*4),yy,(.2-.07*np.sin(k*np.pi)+.05*k)*min(1,g*1.3),ASH,f*.97,801+j,.5,hot*(1.15-.5*k))
    cap=sorted([(j/16*TAU,R.uniform(.16,.23)) for j in range(16)],key=lambda z:np.sin(z[0])); cr=(.2+.46*g+.1*u)
    for j,(a,s) in enumerate(cap):
        if np.sin(a)<0: puff(C,x,y,np.cos(a)*cr,hy+np.sin(a)*cr*.34-.03,s*(.5+.7*g),ASH,f*.97,812+j,.5,hot*.7)
    for j,(a,b,s) in enumerate([(-.28,-.12,.26),(.28,-.13,.26),(0,-.2,.32),(-.12,-.05,.26),(.14,-.04,.26)]): puff(C,x,y,a*(.5+.6*g),hy+b*(.4+.8*g),s*(.4+.75*g),ASH,f*.98,830+j,.72,hot*.8)
    for j,(a,s) in enumerate(cap):
        if np.sin(a)>=0: puff(C,x,y,np.cos(a)*cr,hy+np.sin(a)*cr*.34,s*(.5+.75*g),ASH,f*.98,840+j,.62,hot*1.15)
    for j,(a,s) in enumerate(B):
        if np.sin(a)>=0: puff(C,x,y,np.cos(a)*.8*g,np.sin(a)*.38*g-.05,s*(.6+.7*g),ASH,f*.92*(1-.4*u),860+j,.6,hot*.6)
    if u<.16: q=np.hypot(x,y*1.2+.25); b=smooth(.75,.05,q)*(1-u/.16); C.over(ramp(b,[(0,FIRE[2]),(.6,'#ffb25e'),(1,'#fff2cf')]),b)
    return C.grow(2,'#080505',.7).image()
def rad(i,N,W,H):
    """방사능 땅: 갈라진 틈에서 병든 연둣빛이 숨 쉬고 재가 떠오른다"""
    p=loop(i,N); pal=SICK; x,y,r,t=gr(W,H,.5,.62,W*.47); C=Cell(W,H); n=noise(871,x*.6,y*1.2,5); m=smooth(.99,.7,r+(n-.5)*.3); C.over(ramp(n,[(0,'#060805'),(1,'#1d2114')]),m*.8); cr=noise(872,x*.42,y*.84,5,True); cr2=noise(873,x*.8,y*1.6,6,True); b=.55+.45*np.sin(p*TAU+n*8); C.over(hexc(pal[1]),smooth(.74,.95,cr)*m*.85); C.over(ramp(np.clip(b*smooth(.88,.98,cr),0,1),[(0,pal[1]),(.6,pal[2]),(1,pal[3])]),np.maximum(smooth(.87,.95,cr),smooth(.93,.98,cr2)*.6)*m)
    R=np.random.default_rng(37)
    for j in range(26): q=(R.random()+p)%1; a=R.uniform(0,TAU); z=np.sqrt(R.random())*.88; px=np.cos(a)*z+.03*np.sin(q*8+j); py=np.sin(a)*z*.5-q*.5; s=R.uniform(.012,.024)*np.sin(q*np.pi)**.5; C.over(hexc(pal[3] if j%3 else pal[2]),smooth(1,.35,np.hypot(x-px,y-py)/max(s,1e-3))*np.sin(q*np.pi))
    return C.grow(1.4,pal[0],.5).image()
SPEC={'wave':(320,256,.5,.8,16,wave),'puddle':(320,176,.5,.5,8,puddle),'tornado':(256,384,.5,.88,12,tornado),'snowcloud':(384,288,.5,.3,8,snowcloud),'icicle':(192,352,.5,.86,16,icicle),'frost':(256,176,.5,.6,3,frost),'fog':(384,264,.5,.6,12,fog),'canister':(96,96,.5,.5,8,canister),
 'bomb':(96,112,.5,.62,8,bomb),'blast':(320,304,.5,.74,16,blast),'blaze':(224,256,.5,.78,12,blaze),'wisp':(96,128,.5,.7,8,wisp),'wisphit':(224,224,.5,.74,12,wisphit),'nuke':(384,448,.5,.84,24,nuke),'rad':(384,240,.5,.62,8,rad)}
if __name__=='__main__':
    for k in (sys.argv[2].split(',') if len(sys.argv)>2 else SPEC):
        w,h,ax,ay,n,f=SPEC[k]; c=[f(i,n,w,h) for i in range(n)]; fit(c,6 if w<384 else 4,f'{sys.argv[1]}/{k}.webp'); preview(c,f'{sys.argv[1]}/_{k}.jpg',step=max(1,n//6),cols=6); print(k,os.path.getsize(f'{sys.argv[1]}/{k}.webp')//1024,'KB')
