# 심사에서 짚은 깔개: 물건이 앉은 눈 · 눈 이랑 · 벽 밑에 쌓인 눈 · 폭탄 구덩이 세 모양 · 불 둘레의 불씨 · 고가 상판 자국
from decals_s6b import *
from decals_s6b import _grid,_aa
from decals_rg import K as KPX,noise as _nz
import cv2
def noise(w,h,c,seed=0): return _nz(w,h,max(4,int(c*KPX)),seed)   # c = 얼룩 크기(칸)
def _lit(f,k): f=cv2.GaussianBlur(f.astype('f4'),(0,0),KPX*.045); dy,dx=np.gradient(f);return np.clip((1.3*dx+.6*dy)*k,-1,1)
def snowbank(W=4.0,H=3.4,name='snowbank',seed=11):
    """물건이 파묻힌 눈: 둘레가 바닥 눈으로 스미고, 왼쪽 위는 희고 오른쪽 아래는 풀빛 그늘"""
    w,h,x,y=_grid(W,H);n=noise(w,h,0.9,seed);n2=noise(w,h,0.3,seed+1);u,v=(x-W/2)/(W/2),(y-H/2)/(H/2);q=np.hypot(u,v)+.34*(n-.5)+.06*(n2-.5);e=np.clip((.88-q)/.58,0,1);e=e*e*(3-2*e);l=_lit(e*.9+.16*n+.05*n2,KPX*.55)
    rgb=np.array((190,208,204),'f4')*(.86+.10*n2)[...,None]*(1+.24*np.clip(l,0,1))[...,None];sd=np.clip(-l,0,1)[...,None]*.62;rgb=rgb*(1-sd)+np.array((86,122,116))*sd;save(rgb,e*.94*np.clip((1-np.maximum(np.abs(u),np.abs(v)))/.12,0,1),name)
def snowdune(W=9,H=4.4,name='snowdune',seed=12):
    """바람이 길게 밀어 놓은 눈 이랑: 등은 희고 바람 진 쪽은 풀빛으로 어둡다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,1.4,seed);n2=noise(w,h,0.3,seed+1);u,v=(x-W/2)/(W/2),(y-H/2)/(H/2);c=.10*np.sin(u*3.1)+.10*(n-.5);t=np.clip(1-u*u,0,1)**.8;d=v-c;up=np.clip(1-np.abs(d)/(.70*t+.02),0,1);dn=np.clip(1-np.abs(d)/(.52*t+.02),0,1);k0=np.clip((d+.01)/.03,0,1)
    A=up**1.4*(1-k0);S=dn**1.2;k=np.clip((d+.02)/.04,0,1);rgb=np.array((196,214,210),'f4')*(.88+.16*n2)[...,None]*(1-k[...,None])+np.array((52,86,82),'f4')*k[...,None];save(rgb,np.maximum(A*.86,S*.52*(d>=-.03))*np.clip((1-np.abs(u))/.35,0,1)*np.clip((1-np.abs(v))/.18,0,1),name)
def wallsnow(W=6,H=2.6,name='wallsnow',seed=13):
    """벽 밑에 바람이 몰아 쌓은 눈: 벽에 붙은 쪽(y=0)이 두껍고 골목 가운데로 갈수록 얇게 스민다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,1.5,seed);n1=noise(w,h,0.55,seed+2);n2=noise(w,h,0.22,seed+1);R=.80+1.25*n+.40*(n1-.5);q=y/R;e=np.clip((1.12-q)/.55,0,1);e=e*e*(3-2*e);f=e+.22*n1+.04*n2;l=_lit(f,KPX*.55);rgb=np.array((178,193,214),'f4')*(.90+.12*n2)[...,None]*(1+.22*np.clip(l,0,1))[...,None];sd=np.clip(-l,0,1)[...,None]*.5;rgb=rgb*(1-sd)+np.array((92,108,134))*sd
    save(rgb,e*.95*np.clip(np.minimum(x,W-x)/.55,0,1),name)
def pit(W=4.8,H=4.8,name='crater',seed=5,sq=1.,arms=7,rays=11,two=0,wet=0):
    """터진 자리: 파인 가운데, 밝게 밀려난 새 흙, 그을음. 모양마다 두둑이 다르게 무너졌다"""
    w,h,x,y=_grid(W,H);c=W/2;d=H/2;q0=np.hypot((x-c)/c,(y-d)/d/sq)
    if two: q0=np.minimum(np.hypot((x-c*.72)/(c*.74),(y-d*.80)/(d*.70)),np.hypot((x-c*1.36)/(c*.56),(y-d*1.26)/(d*.56)))
    a=np.arctan2(y-d,x-c);n=noise(w,h,1.1,seed);n1=noise(w,h,0.40,seed+3);n2=noise(w,h,0.12,seed+1);e=q0+.22*(n-.5)+.10*(n1-.5)+.02*np.sin(a*arms+n*5)
    # 두둑: 안쪽은 끊긴 듯 가파르고 바깥은 비스듬하다. 왼쪽 위에서 빛이 드니 바깥 왼쪽 위와 안쪽 오른쪽 아래가 밝다
    hgt=np.where(e>.46,np.clip((.80-e)/.34,0,1)**1.3,np.clip((e-.30)/.16,0,1))-.9*np.clip((.36-e)/.30,0,1);l=_lit(hgt+.30*n1*(e>.40)+.22*n2,KPX*.40)
    ed=np.clip((1-np.maximum(np.abs(x-c)/c,np.abs(y-d)/d))/.14,0,1);soot=np.clip((1.00-e)/.46,0,1)*(.45+.55*n1);ray=np.clip(np.sin(a*rays+n*9)*.5+.5,0,1)**5*np.clip((1.02-q0)/.30,0,1)*(q0>.5);soil=np.clip((e-.36)/.05,0,1)*np.clip((.70+.20*(n2-.5)+.16*(n1-.5)-e)/.07,0,1);hole=np.clip((.42-e)/.08,0,1)
    rgb=np.zeros((h,w,3),'f4')+np.array((24,21,19));rgb=rgb*(1-.6*ray[...,None])+np.array((92,72,50),'f4')*.6*ray[...,None];S=np.array((134,104,70),'f4')*(.74+.42*n2)[...,None]*(1+.80*np.clip(l,0,1)-.62*np.clip(-l,0,1))[...,None];rgb=rgb*(1-soil[...,None])+S*soil[...,None]
    dp=np.clip((.42-e)/.34,0,1);H=(np.array((70,54,38),'f4')*(1-dp)[...,None]+np.array((14,12,12),'f4')*dp[...,None])*(1+.9*np.clip(l,0,1)-.5*np.clip(-l,0,1))[...,None];rgb=rgb*(1-hole[...,None])+H*hole[...,None]
    r=np.random.RandomState(seed);cl=np.zeros((h,w),'f4')
    for i in range(74):   # 밀려난 흙덩이와 돌
        t=r.uniform(0,6.283);q=r.uniform(.46,.92);px,py=c+q*c*math.cos(t),d+q*d*math.sin(t);z=r.uniform(.05,.15)*(1.25-q*.6);X=(x-px)/z;Y=(y-py)/(z*r.uniform(.6,.9));g=np.hypot(X,Y)+.35*(n2-.5);m=np.clip((1-g)/.18,0,1);sh=np.clip((1-np.hypot(X-.5,Y-.4))/.5,0,1)*(1-m);rgb*=(1-.55*sh)[...,None];cl=np.maximum(cl,np.maximum(m*.97,sh*.5))
        rgb=rgb*(1-m[...,None])+np.array((128,104,76) if i%3 else (112,108,102),'f4')*(1-.45*np.clip((X+Y)*.7,-.6,1))[...,None]*m[...,None]
    if wet: m=np.clip((.24-e)/.05,0,1);rgb=rgb*(1-m[...,None])+np.array((54,66,74),'f4')*(.8+.5*np.clip((x-y)/W+.5,0,1))[...,None]*m[...,None]
    save(np.clip(rgb,0,255),np.clip(np.maximum.reduce([soot*.62,hole*.97,soil*.97,ray*.5,cl]),0,.97)*ed,name)
def embers(W=3.4,H=3.0,name='embers',seed=17):
    """불 둘레에 떨어진 불씨: 가운데로 갈수록 촘촘하고 밝다. 널 틈을 따라 몇 줄기가 타들어 간다"""
    w,h,x,y=_grid(W,H);cx,cy=W/2,H/2;n=noise(w,h,0.5,seed);n2=noise(w,h,0.14,seed+1);r=np.random.RandomState(seed);q=np.hypot((x-cx)/cx,(y-cy)/cy);ash=np.clip((.92-q-.4*(n-.5))/.5,0,1)*.66;rgb=np.zeros((h,w,3),'f4')+np.array((20,16,15))*(.8+.5*n2)[...,None];al=ash
    for i in range(46):
        a=r.uniform(0,6.283);t=abs(r.normal(0,.42))
        if t>.86: continue
        px,py=cx+t*cx*math.cos(a),cy+t*cy*math.sin(a);s=r.uniform(.030,.075)*(1.15-t*.7);b=r.uniform(0,3.1);X=(x-px)*math.cos(b)+(y-py)*math.sin(b);Y=-(x-px)*math.sin(b)+(y-py)*math.cos(b);d=np.maximum(np.abs(X)/s,np.abs(Y)/(s*.62));m=np.clip((1-d)/.25,0,1);hot=1-t
        g=np.exp(-(np.hypot(X,Y)/(s*2.6))**2)*.55*hot;rgb+=g[...,None]*np.array((150,46,10));al=np.maximum(al,g);C=np.array((250,150,54))*hot+np.array((132,40,18))*(1-hot);rgb=rgb*(1-m[...,None])+C*m[...,None];al=np.maximum(al,m)
    save(np.clip(rgb,0,255),np.clip(al,0,.97)*np.clip((1-q)/.10,0,1),name)
JOB=dict(snowbank=snowbank,snowdune=snowdune,wallsnow=wallsnow,embers=embers,crater=lambda:pit(),crater2=lambda:pit(5.6,4.4,'crater2',23,1.,5,9,two=1),crater3=lambda:pit(4.2,4.6,'crater3',37,1.,9,15,wet=1))
if __name__=='__main__': [JOB[k]() for k in sys.argv[1:] or JOB]
