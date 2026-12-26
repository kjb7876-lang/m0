"""R2406 영웅 확률 패시브의 코드 고리·하트 테두리를 대신할 붓 그림: 줄마다 한 가지, 8칸(온전함 → 찢겨 흩어짐)
python3 halos.py <출력 폴더>"""
import sys,math,time
from themes import *
from skills import petal
W,H,N=256,152,8
VIO=('#12051f','#4a1f8a','#a462ff','#efe2ff'); RED=('#14040a','#5a0f1c','#b21a3e','#ffc4d0')
SETS=dict(lauren=[('lauren','ring',VIO),('rock','rock',VIO),('scar','scar',VIO)],seoha=[('seoha','clock',('#061420','#1f5f8a','#78ceff','#f0fbff')),('gold','clock',('#1a0f04','#6e4a16','#d8a93e','#fff3cf'))],michaela=[('rose','thorn',RED),('heart','heart',RED),('gem','gem',RED)])
def heart(n):
    """바닥에 누운 하트 테두리(가로 1, 세로 .5)"""
    a=np.linspace(0,TAU,n); return np.stack([np.sin(a)**3*.86,-(13*np.cos(a)-5*np.cos(2*a)-2*np.cos(3*a)-np.cos(4*a))/17*.44-.02],1)
def brush(C,x,y,r,t,pal,u,seed,seg):
    """먹 붓으로 한 번 돌린 고리: 굵기가 흐르고, 시간이 갈수록 결이 갈라져 밖으로 날린다"""
    n=noise(seed,t/TAU*3,r*.4,6)-.5; f2=noise(seed+1,t/TAU*14,r*5-u*.6,7)-.5; w=.05+.075*(.5+.5*np.cos(t+seed))*(1-.45*u); R=.84+n*.07; q=(r-R)/w; tear=smooth(-.12+.62*u,.12+.62*u,noise(seed+2,t/TAU*5+u*.05,r*2.4,6)+f2*.3+.22*(1-u))
    if seg: tear=tear*smooth(-.96,-.8,np.cos(t*12+math.pi))
    b=np.exp(-(np.abs(q)*(1.15+f2*1.3))**2)*tear; C.over(hexc(pal[0]),np.clip(np.exp(-(q/1.9)**2)*tear*.75,0,1)); C.over(ramp(np.clip(b*1.1+f2*.25,0,1),[(0,pal[0]),(.35,pal[1]),(.7,pal[2]),(1,pal[3])]),smooth(.12,.45,b)); C.over(hexc(pal[3]),smooth(.86,.99,b)*.8)
def vine(C,x,y,P,pal,u,seed):
    """가시 덩굴 테두리: 마디마다 굵기가 다르고 가시가 안팎으로 돋는다. 시간이 갈수록 마디가 끊긴다"""
    R=np.random.default_rng(seed); n=len(P); wd=.026*np.interp(np.linspace(0,1,n),np.linspace(0,1,13),R.uniform(.6,1.4,13))*(1-.4*u); PAL=[(0,pal[0]),(.4,pal[1]),(.75,pal[2]),(1,pal[3])]
    J=P+np.stack([np.interp(np.linspace(0,1,n),np.linspace(0,1,25),R.uniform(-.022,.022,25)),np.interp(np.linspace(0,1,n),np.linspace(0,1,25),R.uniform(-.012,.012,25))],1)
    for k in range(0,n-3,3):
        if R.random()<u*1.05-.1: continue
        limb(C,x,y,J[k:k+4],wd[k:k+4],PAL,1,seed+k,.3,1.1,.5)
        d=J[k+2]-J[k+1]; l=max(1e-6,math.hypot(*d)); o=np.array([-d[1],d[0]])/l*(1 if (k//3)%2 else -1); limb(C,x,y,[J[k+1],J[k+1]+o*wd[k+1]*3.2+d/l*.02],[wd[k+1]*.7,.002],PAL,1,seed+k+1,.1,1.25,.4)
def rock(i,pal):
    """끌려 올라온 돌: 칸마다 다른 모난 덩이, 금 사이로 제 색 빛이 샌다"""
    R=np.random.default_rng(300+i*7); C=Cell(W,H); x,y=gr(W,H,.5,.5,W*.46)[:2]; k=10; A=np.sort(R.uniform(0,TAU,k)+0); rad=R.uniform(.34,.5,k); th=np.arctan2(y,x); r=np.hypot(x,y)
    n=noise(940+i,x*.9+3,y*.9+3,6)-.5; d=np.full(x.shape,9.)
    for a,q in zip(np.arange(k)/k*TAU+R.uniform(-.2,.2,k),rad): d=np.minimum(d,q-(x*math.cos(a)+y*math.sin(a)))
    d=d+n*.06; P=[(R.uniform(-.3,.3),R.uniform(-.3,.3)) for _ in range(7)]; F=np.stack([(x-p)**2+(y-q)**2 for p,q in P]); o=np.sort(F,0); e=np.sqrt(o[1])-np.sqrt(o[0]); idx=np.argmin(F,0); tone=np.array([.46-.55*p-.85*q+R.uniform(-.1,.1) for p,q in P])[idx]; v=np.clip(tone+(n)*.45-smooth(.16,0,d)*.18*(x*.6+y>0)+smooth(.1,0,d)*.3*(x*.6+y<-.1),0,1); m=smooth(-.012,.012,d)
    C.over(ramp(v,[(0,'#08060c'),(.35,'#2a2432'),(.65,'#665c72'),(1,'#c9bfd2')]),m); c=smooth(.05,.0,e+n*.03)*smooth(.02,.14,d); C.over(hexc(pal[1]),c*.9*m); C.over(hexc(pal[2]),smooth(.028,.0,e+n*.03)*smooth(.02,.14,d)*m); C.over(hexc(pal[3]),smooth(.012,.0,e+n*.03)*smooth(.06,.2,d)*m); return C
def scar(u,pal):
    """지나간 자리: 왼쪽에서 오른쪽으로 팬 검은 골, 가장자리가 갈라지고 제 색 불씨가 식는다"""
    C=Cell(W,H); x,y=gr(W,H,.5,.5,W*.5)[:2]; n=noise(951,x*1.6+2,y*2.4,7)-.5; w=(.16+.05*np.sin(x*5+1))*(1-.35*u)*smooth(1.,.8,np.abs(x+n*.2)); q=np.abs(y+(noise(952,x*1.1,np.zeros_like(x),5)-.5)*.14+n*.05); m=smooth(w+.02,w*.55,q+np.abs(n)*.1); f=1-u*.75; C.over(hexc('#07030c'),m*.85*f); e=np.exp(-((q-w*.78)/(.022+.02*np.abs(n)))**2)*smooth(-.1,.25,n+.12-u*.35); C.over(hexc(pal[1]),np.exp(-((q-w*.8)/.06)**2)*.6*f*smooth(1,.85,np.abs(x))); C.over(hexc(pal[2]),e*f); C.over(hexc(pal[3]),smooth(.7,1,e)*f*(1-u)); return C
def gem(u,pal):
    """핏빛 심장: 진한 핏빛 테 하나, 속에서 뛰는 빛, 어두운 가시철사 한 줄. 작게 줄어도 한 덩어리로 읽히게 큰 명암만 쓴다"""
    C=Cell(W,H); x,y=gr(W,H,.5,.52,H*.46)[:2]; b=.5+.5*math.cos(u*TAU); s=.92+.05*b; X,Y=x/s,-y/s+.08; n=noise(961,x*.8+3,y*.8+3,6)-.5; k=(X*X+Y*Y-.42)**3-X*X*Y**3*1.05; g=np.sign(-k)*np.abs(k)**(1/3); m=smooth(-.02,.03,g); d=np.clip(g/.42,0,1)
    w=X*.55-Y*.83; hat=np.abs(((X*.8+Y*.6)*7.5+n*1.1)%1-.5)*2; ink=smooth(.62,.2,hat+.55*smooth(.62,-.12,w)+.0)*smooth(-.05,.3,w); vein=np.abs(noise(963,X*1.3+1,Y*1.3+4,6)-.5)
    v=np.clip(.62-.5*smooth(-.45,.75,w)+.26*np.exp(-((X+.12)**2+(Y-.12)**2)/.1)*(.45+.85*b)-.28*(1-smooth(0,.16,d))+n*.3,0,1); C.over(ramp(v,[(0,'#2a040c'),(.28,'#6a0e22'),(.55,'#b21a3e'),(.8,'#e23c5c'),(1,'#ff98a4')]),m); C.over(hexc('#4a0a1a'),smooth(.03,.008,vein)*smooth(.1,.5,d)*.55*m); C.over(hexc('#1e0309'),ink*.8*m)
    C.over(hexc('#ffe3e6'),smooth(.13,.05,np.hypot((X+.36)*1.+(Y-.42)*.5,(Y-.42)*1.9-(X+.36)*.5))*.9*m)
    a=np.linspace(-.7,.7,28); P=np.stack([a,.1+.16*np.sin(a*3.2)+a*.2],1)*s; Q=[(0,'#1c040a'),(.6,'#4a0c18'),(1,'#8a2436')]; q=Cell(W,H); limb(q,x,y,P,np.full(28,.017),Q,1,7,.1,.9,.2)
    for j in range(3,26,5): o=.11*(1 if (j//5)%2 else -1); limb(q,x,y,[P[j],P[j]+np.array([.02,o])],[.014,.002],Q,1,j,.1,.9,.2)
    C.rgb=q.rgb*m[...,None]+C.rgb*(1-q.a*m)[...,None]; C.a=q.a*m+C.a*(1-q.a*m); return C
ONE=dict(rock=lambda i,u,p:rock(i,p),scar=lambda i,u,p:scar(u,p),gem=lambda i,u,p:gem(i/N,p))
def row(name,kind,pal):
    if kind in ONE: return [ONE[kind](i,i/(N-1),pal).grow(2.6 if kind=='gem' else 1.3,pal[0],.95 if kind=='gem' else .7) for i in range(N)]
    out=[]; J=np.random.default_rng(len(name)*7)
    B=[(J.uniform(0,TAU),J.uniform(.5,1.),J.uniform(.025,.05),j) for j in range(16)]
    for i in range(N):
        u=i/(N-1); x,y,r,t=gr(W,H,.5*1,.5,W*.46); C=Cell(W,H)
        if kind in ('ring','clock'):
            brush(C,x,y,r,t,pal,u,900+len(name)*13,kind=='clock')
            if kind=='clock':
                for k in range(12):
                    a=k*TAU/12; l=.2 if k%3==0 else .1; q0,q1=.76-.04*u,.76-l-.04*u; limb(C,x,y,[(math.cos(a)*q0,math.sin(a)*q0*.5),(math.cos(a)*q1,math.sin(a)*q1*.5)],[.022 if k%3==0 else .013,.004],[(0,pal[0]),(.4,pal[1]),(.75,pal[2]),(1,pal[3])],1-u*.7,k,.2,1.2,.4)
        else: vine(C,x,y,np.stack([np.cos(np.linspace(0,TAU,109))*.85,np.sin(np.linspace(0,TAU,109))*.425],1) if kind=='thorn' else heart(109),pal,u,61)
        for (a,v,s,j) in B:
            e=.84+.12*u*v; px,py=math.cos(a)*e,math.sin(a)*e*.5-u*.16*v; al=(1-.6*u)
            if kind in ('thorn','heart'):
                if kind=='heart': h=heart(64)[int(a/TAU*63)]; px,py=h[0]*(1+.1*u*v),h[1]*(1+.1*u*v)-u*.14*v
                petal(C,x,y,px,py,s*1.1,a+u*3,.35+.5*abs(math.cos(a*3+u*4)),('#3a0a18','#a3203e','#e8607c','#ffd3dc'),al,j)
            elif u>.1: d=np.abs(x-px)/(s*.35)+np.abs(y-py)/(s*.8); C.over(hexc(pal[2]),smooth(1.5,.5,d)*al*.8); C.over(hexc(pal[3]),smooth(.8,.3,d)*al)
        out.append(C.grow(1.3,pal[0],.6))
    return out
if __name__=='__main__':
    for k in (sys.argv[2].split(',') if len(sys.argv)>2 else SETS):
        t=time.time(); S=[q.image() if hasattr(q,'image') else q for r in SETS[k] for q in row(*r)]; o=f'{sys.argv[1]}/{k}.webp'; fit(S,N,o); print(k,os.path.getsize(o)//1024,'KB',round(time.time()-t),'s')
