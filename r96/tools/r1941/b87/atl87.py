"""R1944 검은 고리 그림판: 큰 원화(고리 정면)에서 뜬 판·톱날·집게·축과, 같은 결로 그린 쇠·청동 띠를 한 장에 모은다."""
import sys;sys.path[:0]=['/tmp/h3','/tmp/kn4']
import numpy as np,cv2,math
from PIL import Image
SRC='/tmp/s87/art/loop2x.png';K=2.
IM=np.asarray(Image.open(SRC).convert('RGBA')).astype(np.float32);rgb=IM[...,:3];al=IM[...,3]
RS=np.random.RandomState(5)
def blur(a,s,sy=None):return cv2.GaussianBlur(a,(0,0),sigmaX=s,sigmaY=sy or s,borderType=cv2.BORDER_REFLECT)
def noise(H,W,s,sy=None,seed=None):
    r=RS if seed is None else np.random.RandomState(seed);n=blur(r.normal(size=(H,W)).astype(np.float32),s,sy);return (n-n.mean())/(n.std()+1e-6)
def lic(H,W,th,L=7,seed=0,s=.6):
    """붓질·새김 결: 방향장 th 를 따라 잡음을 끈다"""
    n=noise(H,W,s,seed=seed+1);yy,xx=np.mgrid[:H,:W].astype(np.float32);o=n.copy();c=np.cos(th).astype(np.float32);d=np.sin(th).astype(np.float32)
    for g in (1,-1):
        x,y=xx.copy(),yy.copy()
        for k in range(L):
            q=cv2.remap(c,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);r=cv2.remap(d,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);x=x+g*q;y=y+g*r;o+=cv2.remap(n,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    o=o-blur(o,6);return o/(o.std()+1e-6)
IRON=np.array([84,75,69.],np.float32);DARK=np.array([44,39,37.],np.float32);LIT=np.array([132,117,105.],np.float32);HI=np.array([190,158,124.],np.float32);OBS=np.array([54,54,66.],np.float32);BRZ=np.array([118,96,78.],np.float32);INK=np.array([13,11,12.],np.float32)
def iron(H,W,base=IRON,seed=0,along=None,ct=.17,mott=.10,pit=1.):
    th=(noise(H,W,10,seed=seed+3)*1.9 if along is None else along+noise(H,W,22,8,seed=seed+3)*.10);a=lic(H,W,th,4 if along is None else 11,seed,.9);b=noise(H,W,11,seed=seed+4);z=noise(H,W,3.2,seed=seed+9);f=1+ct*.62*a+mott*b+.055*z
    if pit:
        p=noise(H,W,1.5,seed=seed+5);k=np.clip((p-2.05)*2,0,1)*pit;f=f*(1-.55*k)
    c=base[None,None]*np.clip(f,.25,1.9)[...,None];w=np.clip(.5+.35*b,0,1)[...,None];return c*(np.array([1.03,1.,.96],np.float32)*w+np.array([.97,1.,1.05],np.float32)*(1-w))
def edges(c,sides='tblr',w=2.2,k=.9,seed=0,dk=.38,hi=HI,brk=.42):
    """가장자리 빛: 닳아 드러난 밝은 줄과 그 안쪽의 옅은 그늘. 줄은 군데군데 끊긴다"""
    H,W=c.shape[:2];yy,xx=np.mgrid[:H,:W].astype(np.float32);D=[];n1=noise(1,max(H,W)*2,5,.01,seed=seed+7)[0];n2=noise(1,max(H,W)*2,1.6,.01,seed=seed+8)[0]
    for i,s in enumerate(sides):
        d=dict(t=yy,b=H-1-yy,l=xx,r=W-1-xx)[s];q=(xx if s in 'tb' else yy).astype(int)+i*37;a=np.clip(.66+brk*n1[q%len(n1)]+.18*n2[q%len(n2)],.08,1.15);D.append((d+.55*n1[(q*2+11)%len(n1)]+.25*n2[(q+11)%len(n2)],a))
    o=c
    for d,a in D:o=o*(1-dk*np.exp(-((d-w*2.6)/(w*1.5))**2))[...,None]
    for d,a in D:
        m=(np.exp(-(np.maximum(d-.2,0)/(w*.72))**2)*a*k)[...,None];o=o*(1-m)+hi*m
    return o
def nick(c,n,seed,L=(6,18),k=.8):
    """새긴 금·긁힘"""
    H,W=c.shape[:2];r=np.random.RandomState(seed);m=np.zeros((H,W),np.float32);h=np.zeros((H,W),np.float32)
    for _ in range(n):
        x,y=r.rand()*W,r.rand()*H;a=r.rand()*6.28;l=r.uniform(*L);p=[(x,y)]
        for _ in range(3):a+=r.normal()*.5;x+=math.cos(a)*l/3;y+=math.sin(a)*l/3;p.append((x,y))
        q=np.round(np.array(p)*8).astype(np.int32);cv2.polylines(m,[q],False,1.,1,cv2.LINE_AA,3);cv2.polylines(h,[q+np.array([6,8])],False,1.,1,cv2.LINE_AA,3)
    return c*(1-k*m[...,None])*(1-.35*h[...,None])+HI*.35*h[...,None]
def crop(x0,y0,x1,y1,k=1.):
    a=rgb[int(y0*K):int(y1*K),int(x0*K):int(x1*K)];return a if k==1 else cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
def band(path,hw,H,W,rev=False):
    """원화의 굽은 띠를 곧게 편다: path 가운데 줄(1024 자), hw 반폭(밖이 위)"""
    from kit import cat
    p=np.array(path,float);t=np.linspace(0,len(p)-1,W);C=cat(p,t);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;Nn=np.stack([T[:,1],-T[:,0]],1);hw=np.interp(np.linspace(0,1,W),np.linspace(0,1,len(np.atleast_1d(hw))),np.atleast_1d(hw));v=np.linspace(1,-1,H)
    G=C[None]+Nn[None]*(v[:,None]*hw[None])[...,None];o=cv2.remap(rgb,(G[...,0]*K).astype(np.float32),(G[...,1]*K).astype(np.float32),cv2.INTER_LINEAR);return o[:,::-1] if rev else o
def level(c,to,s=26,k=.8):
    """큰 밝기 차이만 고르게(칠은 그대로): 빛은 게임이 다시 얹는다"""
    l=c.mean(2);b=blur(l,s);g=(to/np.maximum(b,6.))**k;return np.clip(c*g[...,None],0,255)
class Sheet:
    def __init__(s,W=2048,H=1024,pad=4):s.W=W;s.H=H;s.pad=pad;s.it=[];s.box={}
    def put(s,n,c,a=None):s.it.append((n,np.clip(c,0,255).astype(np.uint8),None if a is None else np.clip(a*255,0,255).astype(np.uint8)))
    def pack(s):
        x=y=sh=0;p=s.pad;s.im=np.zeros((s.H,s.W,4),np.uint8);s.im[...,3]=255
        for n,c,a in sorted(s.it,key=lambda i:-i[1].shape[0]):
            h,w=c.shape[:2]
            if x+w+2*p>s.W:x=0;y+=sh;sh=0
            assert y+h+2*p<=s.H,(n,y,h);A=np.full((h,w),255,np.uint8) if a is None else a;t=np.pad(np.dstack([c,A]),((p,p),(p,p),(0,0)),mode='edge')
            if a is not None:t[:p,:,3]=t[-p:,:,3]=0;t[:,:p,3]=t[:,-p:,3]=0
            s.im[y:y+h+2*p,x:x+w+2*p]=t;s.box[n]=(x+p,y+p,w,h);x+=w+2*p;sh=max(sh,h+2*p)
        s.used=y+sh;return s
    def uv(s,n,u,v):
        x,y,w,h=s.box[n];e=.6;return np.stack([(x+e+np.asarray(u,float)*(w-2*e))/s.W,(y+e+np.asarray(v,float)*(h-2*e))/s.H],-1)
# 원화 자리 → 고리 자리(1 = 바깥 반지름). 앞면(테 앞턱·판·집게)과 안쪽(깊이가 다른 톱니)의 타원이 다르다
F2=lambda p:((np.asarray(p,float)-[487.5,521.])/[388.8,-427.8])
PL={'pl0':[(243,194),(250,199),(258,214),(270,227),(268,244),(255,250),(254,262),(257,273),(261,290),(273,305),(257,323),(250,336),(233,333),(217,342),(205,350),(196,359),(150,325),(158,307),(200,247),(225,217)],
 'pl1':[(677,166),(690,170),(720,196),(757,237),(777,263),(787,284),(767,301),(747,323),(730,344),(709,318),(715,307),(708,290),(690,264),(667,247),(633,242),(627,223),(647,207),(663,185)],
 'pl2':[(203,651),(210,667),(227,690),(247,713),(269,727),(253,743),(242,760),(235,780),(239,797),(224,812),(216,834),(196,812),(160,758),(131,706),(165,688),(190,668)],
 'pl3':[(736,673),(748,690),(772,702),(803,719),(790,760),(764,800),(730,838),(704,856),(690,843),(678,830),(678,800),(676,780),(668,770),(650,768),(640,757),(641,747),(662,741),(680,735),(692,728),(694,714),(712,705),(726,690)]}
CLAW={'clL':[(402,773),(440,787),(439,806),(446,826),(458,857),(433,840),(410,817),(387,828),(371,843),(365,863),(368,885),(340,878),(338,840),(328,827),(340,820),(393,798)],
 'clR':[(480,793),(523,786.5),(531.7,810),(550,820),(593,838),(593,849),(582,854),(582,880),(558,890),(556.7,862),(540,843),(510,831.7),(488,843),(460,862),(476,836),(480,816)]}
def make(verbose=0):
    S=Sheet();d=0.
    # 바깥 테: 지면 띠·빗면·앞턱(45도 = .785 m)
    for i in range(3):
        c=iron(196,470,np.array([66,60,58.],np.float32),20+i,along=0.,ct=.17,mott=.13);c=nick(c,26,31+i,(10,46),.55);q=np.abs(np.arange(196)-26)
        c=c*(1-.55*np.exp(-(np.abs(np.arange(196)-27)/1.6)**2))[:,None,None]*(1-.55*np.exp(-(np.abs(np.arange(196)-168)/1.6)**2))[:,None,None];S.put(f'tr{i}',edges(c,'tb',2.,.62,i*5))
        S.put(f'ch{i}',edges(nick(iron(64,470,LIT*.70,40+i,along=0.,ct=.15,mott=.17),12,51+i,(10,30),.5),'tb',2.2,.92,i*5+1))
        S.put(f'lp{i}',edges(nick(iron(56,470,IRON*.88,60+i,ct=.17),9,71+i),'tb',2.,.80,i*5+2))
    S.put('wall',iron(48,256,DARK*.62,80,along=0.,ct=.25));S.put('dark',iron(40,40,INK*1.5,81,ct=.2,pit=0))
    # 네모 쇠붙이
    S.put('blkA',edges(nick(iron(150,150,IRON*.96,82,ct=.17),10,83),'tblr',2.3,.80,84));S.put('blkB',edges(nick(iron(96,150,IRON*.90,85,ct=.17),6,86),'tblr',2.2,.80,87));S.put('blkC',edges(iron(64,150,LIT*.80,88,ct=.16),'tblr',2.2,.85,89))
    S.put('bar',edges(iron(40,256,LIT*.74,90,along=0.,ct=.16),'tb',2.1,.88,91));S.put('barD',edges(iron(40,256,IRON*.82,92,along=0.,ct=.22),'tb',2.2,.9,93));S.put('edge',edges(iron(12,256,BRZ*1.10,94,along=0.,ct=.24,mott=.28,pit=0),'t',2.,.55,95,dk=0.))
    # 톱니: 뿌리는 어둡고 끝은 닳아 빛난다
    g=np.linspace(0,1,88)[:,None,None]
    for n,b0,b1,sd in (('gt',IRON*.80,BRZ*1.12,96),('jt0',OBS*.95,BRZ*1.36,97),('jt1',OBS*.62,BRZ*.86,98)):
        c=iron(88,72,np.array([100,100,100.],np.float32),sd,ct=.18,pit=.4)/100.;t=np.clip((g-.30)/.65,0,1)**1.3;c=c*(b0*(1-t)+b1*t)
        if n[0]=='j':
            m=np.zeros((88,72),np.float32);r=np.random.RandomState(sd)
            for _ in range(5):
                x,y=r.rand()*72,r.rand()*40;p=[(x,y)]
                for _ in range(3):x+=r.normal()*16;y+=r.uniform(4,16);p.append((x,y))
                cv2.polylines(m,[np.round(np.array(p)*8).astype(np.int32)],False,1.,1,cv2.LINE_AA,3)
            c=c*(1-.2*m[...,None])+np.array([150,142,146.],np.float32)*.42*m[...,None]*(1-t)
        S.put(n,edges(c,'blr',2.6,1.,sd+3,hi=HI*1.03))
    # 흑요석 톱날 띠: 원화의 오른쪽 위 날을 곧게 편 것
    j=band([(440,243),(423,244),(377,253),(332,273),(290,307),(262,338),(236,370),(206,414),(186,458),(176,500),(173,545),(178,580)],[7,8,9,9.5,9.5,9.5,9.5,9.5,9.5,9.5,9.5,9.5],72,860)[:,::-1];j=level(j,52.,30,.75);j=np.clip((j-j.mean((0,1)))*1.12+j.mean((0,1)),0,255);S.put('jaw',edges(j,'tb',2.4,.6,101,hi=np.array([186,172,166.],np.float32)))
    # 태엽 마디·대갈못
    y=np.linspace(-1,1,40)[:,None,None];S.put('rib',iron(40,150,BRZ*.98,103,along=0.,ct=.24,mott=.18,pit=0)*np.clip(1.28-1.15*np.abs(y)**1.8,.12,2))
    yy,xx=np.mgrid[:56,:56]/27.5-1;r=np.hypot(xx,yy);l=np.clip(1.0-.75*r**2.5+.55*np.exp(-((xx+.32)**2+(yy+.36)**2)/.10),.12,2)[...,None];S.put('riv',iron(56,56,LIT*.92,104,ct=.12,pit=0)*l)
    # 원화 조각: 판 넷·집게 둘·아래 축
    S.poly={}
    for n,pl in {**PL,**CLAW}.items():
        p=np.array(pl,float);x0,y0=np.floor(p.min(0)-3);x1,y1=np.ceil(p.max(0)+3);c=crop(x0,y0,x1,y1).copy();m=np.zeros(c.shape[:2],np.uint8);cv2.fillPoly(m,[np.round((p-[x0,y0])*K).astype(np.int32)],1);m=cv2.erode(m,np.ones((3,3),np.uint8))
        from scipy.ndimage import distance_transform_edt as edt
        q=edt(m==0,return_distances=False,return_indices=True);c=c[q[0],q[1]];c=level(c,112. if n[0]=='p' else 92.,40,.45);S.put(n,c);S.poly[n]=(x0,y0,x1,y1)
    c=crop(437,895,482,968);S.put('hub',level(c,86.,30,.4))
    # 뒤판(원화의 뒤에는 안쪽 덮개가 있다): 녹이 벗겨진 쇠판
    # 안쪽 바닥: 원화의 톱니 무더기를 둥글게 펴서 어둡게(틈 사이로 비치는 깊은 속)
    W=1024;H=96;a=np.linspace(0,2*np.pi,W,endpoint=False);rr=np.linspace(.90,.58,H);G=np.stack([487.5+388.8*np.outer(rr,np.cos(a)),515-420*np.outer(rr,np.sin(a))],-1).astype(np.float32)*K;w=cv2.remap(rgb,G[...,0],G[...,1],cv2.INTER_AREA);w=blur(w,.8);S.put('web',np.clip(w*.30,0,60))
    # 힘줄: 자줏빛으로 마른 실타래
    c=iron(64,220,np.array([96,66,72.],np.float32),105,along=0.,ct=.42,mott=.16,pit=0);S.put('sin',edges(c,'tb',3.,.35,106,hi=np.array([150,112,116.],np.float32),dk=.5))
    # ---- 곁그림(비치는 그림)
    def soft(H,W,f):yy,xx=np.mgrid[:H,:W].astype(np.float32);return f((xx+.5)/W*2-1,(yy+.5)/H*2-1)
    n1=noise(200,200,9,seed=201);n2=noise(200,200,3.5,seed=202);ang=lambda x,y:np.arctan2(y,x)
    r=soft(200,200,lambda x,y:np.hypot(x,y));A=np.clip(1.12-r*(1.05+.10*n1),0,1)**1.15;c=np.array([232,232,242.],np.float32)*(1-.10*n2[...,None]*.6)*(.80+.24*np.clip(1-r,0,1))[...,None];S.put('light',c,np.clip(A*.96,0,1))
    # 부딪는 순간: 바닥에서 솟는 흙먼지와 흰빛
    W,H=256,176;x,y=soft(H,W,lambda x,y:np.stack([x,y]));n=noise(H,W,10,seed=203)*.5+noise(H,W,4,seed=204)*.3;ray=noise(1,W,5,.01,seed=205)[0][None];h=.75-.55*np.abs(x)**1.5+.16*ray;v=(1-y)/2;A=np.clip((h-v)*3.2+.35*n,0,1)*np.clip((1-np.abs(x))*5,0,1)*np.clip(v*22+.4,0,1);c=(np.array([176,166,160.],np.float32)*(1-v[...,None])+np.array([120,112,112.],np.float32)*v[...,None])*(1+.16*n[...,None]);S.put('bu',c,A*.92)
    # 갈라진 바닥
    W,H=320,96;m=np.zeros((H,W),np.float32);r=np.random.RandomState(206)
    for i in range(15):
        a=i/15*6.283+r.normal()*.12;p=[(W/2,H/2)];x,y=W/2+math.cos(a)*10,H/2+math.sin(a)*5;p.append((x,y));l=r.uniform(.55,1.)
        for s in range(5):a+=r.normal()*.28;x+=math.cos(a)*W*.085*l;y+=math.sin(a)*H*.085*l;p.append((x,y))
        for s in range(5):cv2.line(m,tuple(int(v*8) for v in p[s]),tuple(int(v*8) for v in p[s+1]),1.,max(1,5-s),cv2.LINE_AA,3)
        if i%2:q=p[3];b=a+r.choice([-1,1])*.8;cv2.line(m,tuple(int(v*8) for v in q),(int((q[0]+math.cos(b)*22)*8),int((q[1]+math.sin(b)*9)*8)),1.,2,cv2.LINE_AA,3)
    hh=np.roll(m,(-2,1),(0,1));c=INK[None,None]*1.2*m[...,None]+np.array([150,140,132.],np.float32)*(np.clip(hh-m,0,1))[...,None];S.put('bk',np.where((m+hh)[...,None]>.02,c/np.maximum(m,np.maximum(hh-m,.02))[...,None],INK),np.clip(m*.95+np.clip(hh-m,0,1)*.6,0,1))
    # 먼지 연기·쇳가루 더미·불똥
    n=noise(200,120,12,seed=207)*.55+noise(200,120,5,seed=208)*.3;x,y=soft(200,120,lambda x,y:np.stack([x,y]));A=np.clip(1.05-np.hypot(x*1.05,y*.98)+.34*n,0,1)*.8;S.put('sm',np.array([70,64,68.],np.float32)*(1+.22*n[...,None]),A)
    W,H=300,84;x,y=soft(H,W,lambda x,y:np.stack([x,y]));n=noise(H,W,5,2.4,seed=209)*.5+noise(H,W,1.6,seed=210)*.35;h=.78*np.exp(-(x/.52)**2)+.10*noise(1,W,9,.01,seed=211)[0][None];v=(1-y)/2;A=np.clip((h-v)*13,0,1)*np.clip((1-np.abs(x))*6,0,1);c=iron(H,W,np.array([58,52,52.],np.float32),212,ct=.3,mott=.2)*(1.25-.7*np.clip(1-v/np.maximum(h,.05),0,1))[...,None]*(1+.25*np.clip(n,0,2)[...,None]);S.put('md',c,A)
    for i,(w,h) in enumerate(((22,60),(30,44))):
        x,y=soft(h,w,lambda x,y:np.stack([x,y]));A=np.clip(1.15-np.abs(x)*(1.6+1.4*np.abs(y))-np.abs(y)**2*.9,0,1);S.put(f'sp{i}',np.array([250,238,214.],np.float32)*np.ones((h,w,1),np.float32),A)
    # 떨어지는 쇳조각
    for i,q in enumerate(([(.1,.6),(.25,.12),(.7,.05),(.95,.45),(.72,.92),(.3,.95)],[(.05,.35),(.5,.03),(.95,.25),(.8,.8),(.35,.97)],[(.12,.15),(.6,.05),(.92,.4),(.98,.85),(.45,.92),(.08,.6)])):
        n=64;k=4;m=np.zeros((n*k,n*k),np.uint8);cv2.fillPoly(m,[np.round(np.array(q)*(n*k-1)).astype(np.int32)],255);dd=cv2.distanceTransform(m,cv2.DIST_L2,5)/k;m=cv2.resize(m,(n,n),interpolation=cv2.INTER_AREA)/255.;dd=cv2.resize(dd,(n,n),interpolation=cv2.INTER_AREA);c=iron(n,n,LIT*.95,220+i,ct=.24);e=np.exp(-(dd/2.2)**2)[...,None];S.put(f'ch_{i}',c*(1-e)+HI*e,m)
    # 원화보다 누렇던 쇠를 붉은 갈빛으로 당기고, 이음판은 밝게, 톱날의 푸른빛은 누그러뜨린다
    for i,(n,c,al) in enumerate(S.it):
        if al is not None or n in('sin','web'):continue
        c=c.astype(np.float32);k=np.array([1.0,.99,1.06],np.float32)*(1.08 if n[0]=='p' and n[1:].isdigit() or n in PL else 1.)
        if n=='jaw':g9=(c@np.array([.3,.59,.11],np.float32))[...,None];c=g9+(c-g9)*.72;k=np.array([1.03,1.,1.02],np.float32)
        S.it[i]=(n,np.clip(c*k,0,255).astype(np.uint8),al)
    S.pack();return S
if __name__=='__main__':
    S=make();Image.fromarray(S.im).save('/tmp/s87/atlas.png',compress_level=1);b=Image.new('RGBA',(S.W,S.H),(120,60,120,255));b.alpha_composite(Image.fromarray(S.im));b.convert('RGB').crop((0,0,S.W,S.used)).save('/tmp/s87/atl.jpg',quality=90);print(S.used,len(S.box))
