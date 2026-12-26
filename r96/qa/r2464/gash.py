"""R2464 뿌리의 문지기가 베인 자국 (한 칸 256, 12칸, +x = 칼이 민 방향). 껍질이 벌어져 붉은 진이 비치고, 흰 속살 가시와 진이 민 쪽으로 튄다.
외부 그림 없이 잡음·거리장으로만 그린다. 실행: python3 qa/r2464/gash.py runtime-text/assets/r2464"""
import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../r2400/art'))
from lib import *
N=12;W=256
INK='#12070a';WOOD=[(0,'#3a1d18'),(.3,'#8a5a3f'),(.62,'#dcbd8e'),(1,'#fff4da')];SAP=[(0,'#4a060c'),(.35,'#c4161a'),(.68,'#ff5a2a'),(1,'#fff0cf')]
def splinter(C,x,y,px,py,th,l,w,seed,al):
    X=((x-px)*np.cos(th)+(y-py)*np.sin(th))/l; Y=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/w
    half=np.clip(1-np.abs(X),0,1)**.7*(1+.35*np.sign(X)*.5)+(noise(seed,X*.3,.3,8)-.5)*.5*np.clip(1-np.abs(X),0,1); d=np.where(np.abs(X)<1,half-np.abs(Y),-1)
    grain=noise(seed+1,X*.12,Y*.35,8); C.over(ramp(np.clip(.72-Y*.35+(grain-.5)*.5,0,1),WOOD),smooth(-.05,.12,d)*al)
def cell(i):
    u=(i+.55)/N; x,y=grid(W,W); C=Cell(W,W); R=np.random.default_rng(2464); g=1-(1-min(1,u/.17))**3
    t=-.36; X=x*np.cos(t)+y*np.sin(t); Y=-x*np.sin(t)+y*np.cos(t)  # Y = 벤 결(위아래), X = 벌어지는 쪽
    n=noise(7,Y*.42,X*.3,6)-.5; n2=noise(8,Y*1.1,X*.8,8,oct=4)-.5; L=.8*(.45+.55*g); close=smooth(.3,.95,u)
    prof=np.clip(1-(Y/L)**2,0,1)**.85; wide=(.17+.06*np.sin(Y*5+.6))*g*(1-.8*close); inner=wide*prof*(1+n2*.7); D=np.abs(X+n*.16)
    fade=1-smooth(.55,.98,u)
    # 찢겨 들린 속살(흰 나무)
    lip=(inner+.085*prof*g*(1+n2*1.6)-D); C.over(ramp(np.clip(.5+(noise(9,Y*.25,X*1.6,8)-.5)*1.1+lip*1.6,0,1),WOOD),smooth(-.004,.022,lip)*(prof>.01)*fade)
    # 벌어진 틈의 진
    hot=1-smooth(.12,.5,u); core=inner-D; C.over(ramp(np.clip(core/np.maximum(wide,.02)*(.55+.6*hot)+.12+n2*.35,0,1),SAP),smooth(-.002,.02,core)*(prof>.01)*fade)
    # 첫 .1초: 틈에서 민 쪽으로 터지는 진(뾰족한 갈래)
    if u<.42:
        b=1-smooth(.1,.42,u)
        for k in range(7):
            a=(k-3)*.27+R.normal(0,.08); l=R.uniform(.5,.95)*g; w=R.uniform(.045,.085)*b+.012; c,s=np.cos(a),np.sin(a); y0=(k-3)*.15*g; x0=y0*.352-.03; q=((x-x0)*c+(y-y0)*s)/l; v=(-(x-x0)*s+(y-y0)*c)/w; wob=(noise(20+k,q*.4-u,.2,6)-.5)*1.1*q
            d=np.clip(1-q,0,1)**.7*np.clip(q*6,0,1)-np.abs(v+wob); C.over(ramp(np.clip(d*.8+.35*b-.25*q+.2,0,1),SAP),smooth(0,.25,d)*min(1,b*1.4))
    # 속살 가시: 민 쪽 부채꼴, 둘은 되튄다
    for j in range(10):
        back=j%6==5; a=(np.pi+R.normal(0,.5)) if back else -.95+1.9*((j*7)%10)/9+R.normal(0,.1); v=R.uniform(.55,1.02)*(.55 if back else 1); life=R.uniform(.72,1.); k=u/life; th0=a+R.uniform(-.35,.35); sp=R.choice([-1,1])*R.uniform(.6,2.4); l=R.uniform(.15,.25)*(1.35 if j%4==0 else 1); w=l*R.uniform(.2,.3); y0=R.uniform(-.4,.4)
        if k>=1: continue
        q=1-(1-k)**2.6; px=y0*.35+np.cos(a)*v*q*.92; py=y0*(1-q*.4)+np.sin(a)*v*q*.8+.26*k*k; splinter(C,x,y,px,py,th0+sp*k,l*min(1,u*9)*(1-.45*k**2),w*(1-.45*k**2),40+j,1-smooth(.72,1,k))
    # 진 방울
    for j in range(14):
        a=R.normal(0,.62); v=R.uniform(.45,1.05); s=R.uniform(.022,.05); life=R.uniform(.55,.95); k=u/life
        if k>=1: continue
        q=1-(1-k)**2.3; px=np.cos(a)*v*q*.9; py=R.uniform(-.25,.25)+np.sin(a)*v*q*.8+.34*k*k; vx=np.cos(a)*(1-k)**1.3; vy=np.sin(a)*(1-k)**1.3+.5*k; th=np.arctan2(vy,vx); X1=((x-px)*np.cos(th)+(y-py)*np.sin(th))/(s*(1+3*(1-k))); Y1=(-(x-px)*np.sin(th)+(y-py)*np.cos(th))/(s*(1-.5*k)); d=1-np.hypot(X1,Y1)
        C.over(ramp(np.clip(d+.15+.3*(1-k),0,1),SAP),smooth(0,.3,d))
    return C.grow(2.2,INK,.85).image()
def clear(im,i):
    """몸이 보이게: .1초 뒤로는 가운데(벤 틈)가 옅어지고, 밖으로 날아간 조각은 남는다"""
    k=[0,0,0,.4,.8][i] if i<5 else 1.; a=np.asarray(im).astype(np.float32); y,x=np.mgrid[0:W,0:W]; r=np.hypot(x-W/2+.5,y-W/2+.5)/(W/2); a[...,3]*=1-k*.6*smooth(.7,.45,r); return Image.fromarray((a+.5).clip(0,255).astype(np.uint8),'RGBA')
if __name__=='__main__':
    c=[clear(cell(i),i) for i in range(N)]; sheet(c,4,sys.argv[1]+'/bark-gash.webp',88); preview(c,sys.argv[2] if len(sys.argv)>2 else '/tmp/w/gash.jpg',bg=((74,82,48),(58,30,26)),cols=6)
