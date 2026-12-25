"""맑은 상아빛으로: 먹빛은 옅은 회갈색으로 걷고, 자락 끝의 먹 번짐만 남긴다. 얼굴에는 피눈물 자국."""
import numpy as np,cv2,sys;sys.path[:0]=['/tmp/s98']
from uvmap import *
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def ramp(l,st):x=np.array([s[0] for s in st],np.float32);c=np.array([s[1] for s in st],np.float32);return np.stack([np.interp(l,x,c[:,k]) for k in range(3)],-1).astype(np.float32)
def paint(m,im,comp):
    P=m['P'];cc=comp[m['id']];c=im.astype(np.float32);l=(c@np.array([.30,.59,.11],np.float32))/255;hsv=cv2.cvtColor(im,cv2.COLOR_RGB2HSV);h=hsv[...,0].astype(np.float32)*2;s=hsv[...,1]/255.;skin=((cc==0)|(cc==121)|(cc==128)|(cc==50))&(h>8)&(h<34)&(s>np.where((cc==0)|(cc==128),.10,.30))&(l>.16)
    y=P[...,1];n=noise3(P*np.array([1,.2,1],np.float32),70.,3)
    w=ramp(np.clip(l*1.12+.02,0,1),[(0,(34,31,29)),(.10,(58,52,49)),(.22,(92,84,79)),(.40,(136,125,119)),(.60,(172,160,153)),(.80,(200,187,179)),(1,(216,204,196))])
    w*=np.where(np.isin(cc,(0,121,128,50)),1.,.80)[...,None]                                    # 천은 2D 처럼 한 단 어두운 잿빛
    if 1:   # 두건·옷·바지에 굵은 주름 골과 올
        cl=np.isin(cc,(51,49,4,5,70,44,80,6,1,121));f1=noise3(P*np.array([1.,.40,1.],np.float32),11.,41);f2=noise3(P*np.array([1.,.22,.5],np.float32),46.,43);wv9=noise3(P*np.array([1,.16,1],np.float32),150.,47);g=sm(-f1,.05,.55)*.40+np.exp(-(f2/.10)**2)*.17;w=w*(1-(g*cl)[...,None]*np.array([.86,.88,.90],np.float32))*(1+.13*wv9*cl)[...,None]
        hd=(cc==51);back=sm(-P[...,2],-.02,.10)*hd;w*=(1-.16*hd-.14*back)[...,None]
    low=sm(1.-y,0,.62)*np.isin(cc,(5,70,44,80,6));w*=(1-.10*low*(n>.1))[...,None]
    ink=sm(.20-l,0,.14)*np.isin(cc,(5,70,44,80,6,4,121,1,51));w=w*(1-.42*ink[...,None])      # 해진 끝의 먹 번짐
    dark=np.isin(cc,(24,122));w[dark]*=np.array([.62,.60,.60],np.float32)                       # 허리띠와 칼집은 한 단 어둡게
    k=cv2.GaussianBlur(skin.astype(np.float32),(0,0),1.)[...,None];g=l[...,None]*255;sk=(c*.62+g*.38)*np.array([1.04,1.0,.98],np.float32)*np.where((cc==0)|(cc==128),1.02,1.42)[...,None]+np.where((cc==0)|(cc==128),4,14)[...,None];w=w*(1-k)+sk*k
    f=cc==50;x=P[...,0];z=P[...,2];tear=f&(z>.05)&(np.abs(np.abs(x)-.031-.003*np.sin(y*110))<np.interp(y,[1.478,1.50,1.56,1.575],[.0008,.0024,.0032,.0045]))&(y<1.578)&(y>1.478);q=cv2.GaussianBlur(tear.astype(np.float32),(0,0),.8)[...,None];w=w*(1-q)+np.array([120,22,26],np.float32)*q
    hair=f&~skin;w[hair]=(c[hair]*.9+6)
    return np.clip(w,0,255).astype(np.uint8)
def mask(W=256,H=320):
    """웃는 성자 가면: 흰 옻칠, 초승달로 감은 눈, 잔잔한 미소, 뺨의 옅은 금"""
    S=4;im=np.zeros((H*S//2,W*S//2,3),np.float32);h,w=im.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);u=(xx/w-.5)*2;v=yy/h;base=np.array([238,232,222],np.float32);im[:]=base
    sh=.10*np.clip(np.abs(u)-.55,0,1)/.45+.10*np.exp(-((v-.38)/.05)**2-((np.abs(u)-.34)/.2)**2)+.10*np.exp(-((v-.70)/.03)**2-(u/.10)**2)+.08*np.clip(v-.88,0,1)/.12;im*=(1-sh)[...,None]
    sk=.46*np.exp(-((v-.445)/.050)**2-((np.abs(u)-.42)/.24)**2)+.34*np.exp(-((v-.795+.17*u*u)/.032)**2-(u/.52)**4);im=im*(1-sk[...,None])+np.array([74,52,54],np.float32)*sk[...,None]   # 눈두덩과 입가의 먹 번짐: 게임 크기에서도 웃는 얼굴로 읽히게
    im+=np.array([10,2,0],np.float32)*np.exp(-((v-.60)/.07)**2-((np.abs(u)-.42)/.14)**2)[...,None]
    L=np.zeros((h,w),np.float32);P=lambda pts:np.array([[(a+1)/2*w,b*h] for a,b in pts],np.int32)
    def cur(f,a,b,th):
        t=np.linspace(a,b,60)
        for i in range(59):cv2.line(L,tuple(P([f(t[i])])[0].tolist()),tuple(P([f(t[i+1])])[0].tolist()),1.,max(1,int(th(( i+.5)/59)*h)),cv2.LINE_AA)
    for sg in (-1,1):
        cur(lambda t:(sg*(.40+.27*t),.466-.050*(1-t*t)),-1,1,lambda q:.011+.046*np.sin(q*np.pi)**1.2)      # 감은 눈(웃는 초승달)
        cur(lambda t:(sg*(.44+.20*t),.300-.020*(1-t*t)+.022*t),-1,1,lambda q:.006+.016*np.sin(q*np.pi))    # 눈썹
        cur(lambda t:(sg*(.075-.03*t),.605+.012*t),0,1,lambda q:.007)
    cur(lambda t:(.62*t,.720+.078*(1-t*t)-.016*abs(t)**6),-1,1,lambda q:.010+.040*max(np.sin(q*np.pi),0)**.8)                # 미소
    L=cv2.GaussianBlur(L,(0,0),.8)[...,None];im=im*(1-L)+np.array([34,26,28],np.float32)*L
    C=np.zeros((h,w),np.float32);pt=[(.52,.02),(.46,.10),(.50,.17),(.41,.25),(.45,.31)];cv2.polylines(C,[P(pt)],False,1.,7,cv2.LINE_AA);cv2.polylines(C,[P([(.46,.10),(.36,.14)])],False,1.,4,cv2.LINE_AA);C=C[...,None]*.85;im=im*(1-C)+np.array([150,118,70],np.float32)*C
    return cv2.resize(np.clip(im,0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_AREA)
