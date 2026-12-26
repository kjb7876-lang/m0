# 헌터 둘레에 지는 꽃잎: 끝이 탄 붉은 꽃잎이 뒤집히며 떨어지는 16장 × 2가지. python3 petal.py <나갈 webp>
import sys,numpy as np
from PIL import Image,ImageFilter
C,S,N=48,6,16;R=C*S
def shape(kind,n=620):
    u,v=np.meshgrid(np.linspace(0,1,n),np.linspace(-1,1,n));u=u.ravel();v=v.ravel()
    w=(np.sin(np.pi*u**.62)**.8)*(.44 if kind==0 else .36)+.012                       # 밑동은 좁고 끝 쪽이 넓다
    tip=1-(.13*np.exp(-(v/.22)**2) if kind==0 else .05*np.exp(-((v-.35)/.2)**2))      # 끝이 살짝 갈라짐
    tip-=.035*np.sin(v*9+kind*2)*np.abs(v)
    x=v*w*(1+.05*np.sin(u*11+kind));y=(u*tip-.5)
    z=.30*(v*v)*w/.44+(.26 if kind==0 else -.30)*(u-.45)**2+.05*np.sin(u*5+v*2)       # 오목하게 말림
    edge=np.maximum(np.abs(v)**5,np.clip((u-.80)/.20,0,1)**1.6)
    vein=np.exp(-(v/.05)**2)*.5+np.exp(-((np.abs(v)-.45*u)/.05)**2)*.28
    return np.stack([x,y,z],1),edge,vein,u
def rot(a,b,c):
    ca,sa,cb,sb,cc,sc=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c)
    return np.array([[cc,-sc,0],[sc,cc,0],[0,0,1]])@np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])@np.array([[cb,0,sb],[0,1,0],[-sb,0,cb]])
def frame(kind,i):
    P,e,vn,u=shape(kind);n=int(len(P)**.5);t=2*np.pi*i/N
    M=rot(.95*np.sin(t)+.35,t+kind*1.3,.55*np.sin(t+.8)+(.5 if kind else -.4))
    G=P.reshape(n,n,3);du=np.gradient(G,axis=1);dv=np.gradient(G,axis=0);nn=np.cross(dv,du).reshape(-1,3);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
    Q=P@M.T;nn=nn@M.T;back=nn[:,2]<0;nn[back]*=-1
    L=np.array([-.45,.72,.53]);d=np.clip(nn@L,0,1);sh=np.where(d>.62,1.,np.where(d>.28,.78,.60))                 # 세 단계 먹 명암
    base=np.array([.50,.050,.055])[None]*(1-u[:,None])+np.array([.80,.105,.060])[None]*u[:,None]
    col=base*np.where(back,.80,1.)[:,None]*sh[:,None]*(1-.42*vn)[:,None]
    k=np.clip((e-.55)/.45,0,1)[:,None];col=col*(1-k)+np.array([.10,.030,.030])*k                                    # 탄 가장자리
    glow=np.exp(-((e-.48)/.13)**2)[:,None]*(u[:,None]>.25);col=col+glow*np.array([.72,.27,.05])*np.where(back,.45,.8)[:,None]   # 타들어 가는 불씨 선
    ridge=np.exp(-(nn[:,2]/.17)**2)[:,None];col=col*(1+.5*ridge)+ridge*np.array([.95,.40,.22])*np.where(back,.8,1.)[:,None]*(1-.75*k)   # 옆으로 선 때: 휘어진 등선에 밝은 선이 하나 서서 얇은 꽃잎으로 읽힌다
    px=((Q[:,0]*.80+.5)*R).astype(int).clip(0,R-1);py=((.5-Q[:,1]*.80)*R).astype(int).clip(0,R-1)
    o=np.argsort(Q[:,2],kind='stable');im=np.zeros((R,R,3));A=np.zeros((R,R));im[py[o],px[o]]=col[o];A[py[o],px[o]]=1
    a=Image.fromarray((A*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3));c=Image.fromarray((im.clip(0,1)*255).astype('uint8'))
    f=c.filter(ImageFilter.MaxFilter(3));mk=Image.fromarray(((A>0)*255).astype('uint8'));f.paste(c,(0,0),mk)
    ink=a.filter(ImageFilter.MaxFilter(9));out=Image.new('RGBA',(R,R),(26,9,10,0));out.putalpha(ink);out.paste(f,(0,0),a)     # 먹 테두리
    return out.resize((C,C),Image.LANCZOS)
sheet=Image.new('RGBA',(C*N,C*2))
for k in(0,1):
    for i in range(N):sheet.paste(frame(k,i),(i*C,k*C))
sheet.save(sys.argv[1],quality=90,method=6)
