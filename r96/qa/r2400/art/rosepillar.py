"""R2408 미카엘라 '하늘에서 내리는 빛기둥'(D2S 천국의 주먹) 16칸. 앞 여덟 칸 = 기둥, 뒤 여덟 칸 = 내리꽂힌 뒤 흩어짐.
가는 은빛 창이 하늘에서 내리고 가시 돋은 핏빛 가닥이 감겨 조인다. 닿으면 꽃잎·깃털·핏방울이 튄다. 바닥 마법진 없음(R337)."""
import sys,math,os
from lib import *
from skills import P,petal,plume,SILVER,drops,fit
W=H=256; pal=P['michaela']; U=W/2; CR=('#1d040c','#7d1230','#c22a4e','#ff9db2')
def shaft(C,x,y,top,wd,al,seed,ph):
    """위로 갈수록 옅고 넓어지는 기둥. 세로 결이 흐르고, 가장자리는 핏빛, 가운데는 은빛 심"""
    up=np.clip(-y/top,0,1); on=smooth(.02,-.03,y)*smooth(1.,.45,up); n=noise(seed,x*1.6,y*.16+ph,8); fine=noise(seed+1,x*5,y*.1+ph*1.6,9); w=wd*(1+.55*up)*(1+(n-.5)*.35); q=np.abs(x)/np.maximum(w,1e-3)
    C.over(ramp(np.clip(1.1-q*.8+(n-.5)*.5,0,1),[(0,CR[0]),(.45,CR[1]),(1,CR[2])]),smooth(1.5,.5,q+(fine-.5)*.7)*on*al*.62)
    C.over(ramp(np.clip(1.15-q*1.5+(fine-.5)*.6,0,1),[(0,'#b9415f'),(.45,SILVER[2]),(1,SILVER[3])]),smooth(.62,.18,q+(fine-.5)*.42)*on*al)
def strand(C,x,y,top,turns,ph,rad,w,al,seed,back,twist):
    """기둥을 감아 오르는 가시 가닥(머리카락처럼 가늘고, 가시가 바깥으로)"""
    v=np.clip(-y/top,0,1); a=ph+v*turns*TAU+twist; r=rad*(1-.25*v)*(1+.25*np.sin(v*9+seed)); X=np.sin(a)*r; z=np.cos(a); vis=(z<0) if back else (z>=0)
    s=np.abs(np.gradient(X,axis=0))*W*1.0; k=1/np.sqrt(1+np.minimum(s*s*4,30)); on=smooth(.0,-.03,y)*smooth(1.,.72,v)*vis; d=np.abs(x-X)*k; ww=w*(1-.55*v)
    fr=(v*turns*9+seed*.37)%1; th=np.clip(1-np.abs(fr-.5)*7,0,1); sd=np.sign(np.sin(a*3+seed)); dd=(x-X)*sd*k; thorn=smooth(ww*3.4*th+.001,ww*3.4*th-.012,dd)*(dd>0)*(th>.05)
    m=np.maximum(smooth(ww+.006,ww-.004,d),thorn*.95)*on
    C.over(ramp(np.clip(.5+.5*z*(1-d/np.maximum(ww,1e-3)*.6),0,1),[(0,CR[0]),(.5,CR[1]),(.85,CR[2]),(1,CR[3])]),m*al*(.55 if back else 1.))
def splash(C,x,y,g,f,seed):
    """닿은 자리: 핏빛 물관이 왕관처럼 솟는다(고리 아님)"""
    R=np.random.default_rng(seed)
    for k in range(13):
        a=-math.pi/2+(k-6)*.235+R.uniform(-.07,.07); L=(.2+.3*R.random())*g*(1-.35*abs(k-6)/6); wd=.022*(1-.4*g)+.006; bx=(k-6)*.022; X=(x-bx)*math.cos(a)+y*math.sin(a); Y=-(x-bx)*math.sin(a)+y*math.cos(a)+.35*(k-6)/6*X*X*2.2
        t=X/max(L,1e-3); w=wd*(1-np.clip(t,0,1))**.7+wd*.75*np.exp(-((t-.93)/.09)**2); C.over(ramp(np.clip(1-np.abs(Y)/np.maximum(w,1e-3)*.8,0,1),[(0,CR[0]),(.4,CR[1]),(.8,CR[2]),(1,CR[3])]),smooth(1.1,.6,np.abs(Y)/np.maximum(w,1e-3))*(t>0)*(t<1.02)*f)
def cells():
    res=[]; R=np.random.default_rng(2408); B=[(R.uniform(0,TAU),R.uniform(.25,.95),R.uniform(.15,1.2),R.uniform(.05,.085),R.uniform(0,TAU),R.random()<.3) for _ in range(20)]
    for i in range(16):
        C=Cell(W,H); pil=i<8; ax,ay=(.5,.83) if pil else (.4888,.5581+.0); x,y=grid(W,H,cx=ax,cy=ay,unit=U); top=2*ay
        if pil:
            g=min(1.,(i+1)/4); wd=[.03,.05,.08,.11,.125,.13,.135,.14][i]; low=1-g; yy=y+low*.55*(1-smooth(0,1,(i+1)/4)) if i<3 else y
            tw=-i*.55
            for ph,rad,w,s in ((.4,.2,.017,3),(2.6,.25,.013,5),(4.5,.17,.01,8)): strand(C,x,yy,top,1.7,ph,rad*(1.5-.5*g),w,min(1,i/2.5),s,True,tw)
            shaft(C,x,yy,top,wd,.92,2411,i*.16)
            for ph,rad,w,s in ((.4,.2,.017,3),(2.6,.25,.013,5),(4.5,.17,.01,8)): strand(C,x,yy,top,1.7,ph,rad*(1.5-.5*g),w,min(1,i/2.5),s,False,tw)
            if i>=3: splash(C,x,y+.02,min(1,(i-2)/4)*.8,.95,61)
            for k,(a,r,h,s,t,fe) in enumerate(B[:11]):
                v=(i/8+.09*k)%1; X=math.cos(a+v*3)*(.18+.36*r)*1.05; Y=-top*(.92-.85*v)*.95; f=float(smooth(0,.15,v)*smooth(1,.85,v))*min(1,i/2)
                plume(C,x,y,X,Y,s*1.35,t+v*4,f) if fe else petal(C,x,y,X,Y,s,t+v*5,.35+.45*abs(math.cos(t+v*4)),CR,f,k)
        else:
            u=(i-8+.5)/8; f=float(1-smooth(.5,1,u)); g=float(smooth(-.1,.42,u))
            if u<.6: q=1-u/.6; shaft(C,x,y,top,.12*q+.012,q**.8,2411,(i)*.16); [strand(C,x,y,top,1.7,ph,rad*(1+u*2.2),w*(1-u),q,s,b,-i*.55) for b in (True,False) for ph,rad,w,s in ((.4,.2,.017,3),(2.6,.25,.013,5))]
            splash(C,x,y+.02+.25*u*u,.75+.75*g,float(1-smooth(.35,.85,u)),61)
            for k,(a,r,h,s,t,fe) in enumerate(B):
                X=math.cos(a)*(.14+.78*r*g); Y=-.12-h*.62*g+1.0*u*u*.55+math.sin(a)*.2*g
                plume(C,x,y,X,Y,s*1.45,t+u*3,f) if fe else petal(C,x,y,X,Y,s*1.1,t+u*5,.35+.45*abs(math.cos(t+u*4)),CR,f,k)
            Q=np.random.default_rng(9)
            for k in range(16): a=Q.uniform(-math.pi,0); d=Q.uniform(.35,.95)*g; X,Y=math.cos(a)*d,math.sin(a)*d*.8+.9*u*u; z=Q.uniform(.008,.02)*(1-.4*u); C.over(hexc(CR[2]),smooth(1.3,.6,np.hypot(x-X,y-Y)/z)*f)
        C.grow(1.1,'#12030a',.7,.8); res.append(C.image(5))
    return res
if __name__=='__main__':
    c=cells(); o=sys.argv[1]; fit(c,4,o+'/rose-pillar.webp'); print(os.path.getsize(o+'/rose-pillar.webp')//1024,'KB'); preview(c,o+'/_rose.jpg',cols=8)
