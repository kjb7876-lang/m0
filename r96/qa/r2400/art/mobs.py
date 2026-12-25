"""일반 몹·보스 근접 평타가 영웅에게 맞은 순간의 시트 넷 (한 칸 192, 12칸, +x = 때린 방향)
적의 것이라 탁하고 어둡다. 영웅 고유색과 겹치는 밝은 빛은 쓰지 않는다"""
import sys,numpy as np
from lib import *
from hits import shard,drops,crescent,clear,N,W
CLAW=('#0c0405','#3f0e12','#86282a','#d9b9a4');IRON=('#07090b','#29353a','#6c7b7c','#d5d9cd');STONE=('#100b08','#3b2d24','#7d6a57','#cdbda3');SHADE=('#08060e','#2a1f3a','#5a4c70','#b4c0a4')
def claw(i):
    """짐승의 발톱: 어긋나게 찢긴 네 줄. 가운데 둘이 깊고 바깥 둘이 짧다"""
    u=(i+.6)/N; x,y=grid(W,W); C=Cell(W,W); f=1-smooth(.5,1,u); ta=smooth(.28,.95,u)*.95; a=.72; X=x*np.cos(a)-y*np.sin(a); Y=x*np.sin(a)+y*np.cos(a)
    for j,(o,l,w,s) in enumerate(((-.42,.6,.075,.10),(-.15,.95,.125,.0),(.13,.9,.115,.05),(.4,.55,.07,.14))):
        p=np.clip(.45+(u-s*.8)*6,0,1.1); v,k,q=crescent((X-o-.05*np.sin(Y*3+j)),Y+(.06 if j%2 else -.05),1.5,l*.62,w*(1+.35*smooth(0,.3,u)),101+j,p,.55+u*1.1,ta)
        rag=(noise(111+j,Y*.7,X*1.5,9,oct=3)-.5)*.5; C.over(ramp(np.clip(q*1.05+rag*.5,0,1),[(0,CLAW[3]),(.12,'#b05a4c'),(.32,CLAW[2]),(.6,CLAW[1]),(1,CLAW[0])]),smooth(0,.2,v+rag*.3)*f*(1 if j in(1,2) else .85))
    drops(C,x,y,np.random.default_rng(31),15,u,(CLAW[0],CLAW[1],CLAW[2]),.35,.92,.03,2.2,.32,2.4,'#b05a4c'); return C.grow(1.1,CLAW[0],.55).image()
def blade(i):
    """쇠붙이 한 칼: 길고 곧은 벤 자국이 벌어졌다 닫히고 녹슨 쇳가루가 튄다"""
    u=(i+.6)/N; x,y=grid(W,W); C=Cell(W,W); f=1-smooth(.5,1,u); a=-.86; X=x*np.cos(a)+y*np.sin(a); Y=-x*np.sin(a)+y*np.cos(a); hd=min(1.05,-.2+u*7); tl=-1.05+1.9*smooth(.3,1,u)
    d=Y-.05*X*X-.012*np.sin(X*9); w=.058*(1-X*X/1.02).clip(0,1)**.8*(1+.6*smooth(0,.25,u))*(1-.55*smooth(.3,.9,u))+.001; on=smooth(hd+.02,hd-.1,X)*smooth(tl-.05,tl+.25,X)*(np.abs(X)<1); n=(noise(121,X*.6,Y*4,7)-.5)
    C.over(ramp(np.clip(1-np.abs(d+.03)/(w*2.3)+n*.7,0,1),[(0,IRON[0]),(1,IRON[1])]),smooth(1.1,.3,np.abs(d+.03)/(w*2.3)+n*.8)*on*f*.7); q=np.clip((d/w+1)/2,0,1); C.over(ramp(np.clip(q+n*.25,0,1),[(0,IRON[3]),(.18,IRON[2]),(.42,IRON[1]),(.62,'#3a0d10'),(1,IRON[0])]),smooth(w,w*.72,np.abs(d))*on*f)
    v,k,qq=crescent(X-.1,Y+.34,1.2,.62,.12,125,min(1.1,.4+u*6),1.+u,smooth(.2,.75,u)); C.over(ramp(qq,[(0,IRON[2]),(1,IRON[0])]),smooth(0,.3,v)*f*.6)
    drops(C,x,y,np.random.default_rng(33),11,u,('#0c0405','#3f0e12','#6e2022'),.35,.85,.028,1.7,.3,2.6,'#a5584c'); drops(C,x,y,np.random.default_rng(34),12,u,(IRON[0],IRON[1],IRON[2]),.5,1.,.013,1.4,.15,4.2,IRON[3]); return C.grow(1.1,IRON[0],.55).image()
def stone(C,x,y,cx,cy,th,s,R,al):
    """부서진 돌 한 덩이: 모서리 수·납작한 정도가 저마다 다르고 위쪽 면이 밝다"""
    m=int(R.integers(5,8)); fl=R.uniform(.5,.95); A=np.sort((np.arange(m)+R.uniform(-.32,.32,m))/m*TAU); L=s*R.uniform(.72,1.12,m); c,q=np.cos(th),np.sin(th)
    P=[(cx+c*l*np.cos(k)-q*l*fl*np.sin(k),cy+q*l*np.cos(k)+c*l*fl*np.sin(k)) for l,k in zip(L,A)]; d=poly(x,y,P); sd=int(R.integers(900)); n=noise(sd,x*1.6,y*1.6,6)-.5
    top=smooth(-s*.1,s*.12,-(y-cy)+(x-cx)*R.uniform(-.7,.7)-s*.12); v=.3+.42*top+n*.42-.28*smooth(s*.3,0,d)*(1-top); C.over(ramp(np.clip(v,0,1),[(0,STONE[0]),(.32,STONE[1]),(.7,STONE[2]),(1,STONE[3])]),smooth(-.008,.012,d)*al)
def blunt(i):
    """둔한 한 대: 맞은 자리에 짧은 금이 튀고, 먼지 띠와 크기가 제각각인 돌덩이가 때린 쪽으로 쏟아진다"""
    u=(i+.6)/N; x,y=grid(W,W); C=Cell(W,W); f=1-smooth(.5,1,u); R=np.random.default_rng(35); r=np.hypot(x,y); t=np.arctan2(y,x); g=1-(1-min(1,u/.6))**2.4
    n=noise(131,t/TAU*4+.1,r*.5-u*.5,6); rr=.22+.6*g; wd=.2*(1-u*.7)*(.55+.45*np.cos(t))+.03; d=np.abs(r-rr-(n-.5)*.22); C.over(ramp(np.clip(1.1-d/wd+(n-.5)*.7,0,1),[(0,STONE[1]),(.6,STONE[2]),(1,STONE[3])]),smooth(wd,wd*.25,d)*smooth(-.55,.45,np.cos(t))*smooth(.42,.7,n+.2)*f*.62)
    G=[]
    for j,(a,L) in enumerate(((-.62,.34),(-.18,.2),(.12,.42),(.7,.27),(2.5,.2),(-2.35,.16))): G+=segs(700+j,(.05*np.cos(a),.05*np.sin(a)),(L*np.cos(a),L*np.sin(a)),4,.13,.8,None,.0125*(1-smooth(.2,.6,u))+1e-3)
    C.over(hexc(STONE[0]),smooth(1.6,.5,dist_segs(x,y,G))*smooth(.46,.1,r)*(1-smooth(.35,.65,u))*.85)
    for j in range(15):
        a=R.normal(0,.85); big=j%5==0; v=R.uniform(.4,.7) if big else R.uniform(.5,1.02); k=min(1,u/R.uniform(.8,1.05)); q=.14+v*(1-(1-k)**2.5)*.85; s=(R.uniform(.12,.165) if big else R.uniform(.045,.095))*min(1,.4+u*5)*(1-.3*k); stone(C,x,y,np.cos(a)*q,np.sin(a)*q+.26*k*k,a+k*R.uniform(1,3.4)*R.choice([-1,1]),s,np.random.default_rng(350+j),f)
    drops(C,x,y,np.random.default_rng(36),12,u,(STONE[0],STONE[1],STONE[2]),.4,1.,.018,2.4,.3,1.6,STONE[3]); return C.grow(1.1,STONE[0],.55).image()
def shade(i):
    """형체 없는 것의 손길: 검보라 연기 가닥들이 감겨들었다 풀리고 창백한 재가 남는다"""
    u=(i+.6)/N; x,y=grid(W,W); C=Cell(W,W); f=1-smooth(.5,1,u); r=np.hypot(x,y); t=np.arctan2(y,x)
    for j in range(5):
        ph=j/5*TAU+.4; sp=(2.7,1.5,2.2,1.2,1.9)[j]; s=np.mod((t-ph-u*2.2),TAU)/sp; on=(s<1); R0=.2+.03*(j%3)+(.5,.72,.6,.78,.42)[j]*s**.8+.16*u; w=(.15,.09,.13,.07,.11)[j]*np.clip(4*s*(1-s),0,1)**.8*(1-.45*u)+.001; n=noise(141+j,s*.5-u*.3,r*1.4,8,oct=4)-.5; d=np.abs(r-R0-n*.14)/w; gone=smooth(u*1.5-.5,u*1.5-.2,s); C.over(ramp(np.clip(1.05-d+n*.9+.15*(r-R0)/w,0,1),[(0,SHADE[0]),(.5,SHADE[1]),(.9,SHADE[2]),(1,'#7a7f86')]),smooth(1.05,.3,d+n*1.1)*on*gone*f*min(1,.6+u*4))
    drops(C,x,y,np.random.default_rng(37),16,u,(SHADE[0],SHADE[1],SHADE[2]),.4,.95,.026,3.2,-.18,1.7,SHADE[3]); return C.grow(1.2,SHADE[0],.55).image()
F=dict(claw=claw,blade=blade,blunt=blunt,shade=shade)
if __name__=='__main__':
    for h in (sys.argv[2].split(',') if len(sys.argv)>2 else F): c=[clear(F[h](i),i) for i in range(N)]; sheet(c,6,f'{sys.argv[1]}/mob-{h}.webp'); preview(c,f'{sys.argv[1]}/_mob-{h}.jpg',cols=12)
