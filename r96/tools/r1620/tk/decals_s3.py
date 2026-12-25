import cv2
# S-03 깔개: 먹빛 번짐 · 끌린 자국 · 시험장 고리 · 흰 원형 매트 · 엇갈린 잔상 · 회반죽 가루 · 갈라진 바닥 · 고리가 돈 자국 · 하수구로 흐르는 검은 물 · 네온 비친 물 · 횡단보도 · 노란 중앙선 · 꼭두각시 실
import sys
from decals_s4 import *
from decals_s4 import _aa,_im,_uv
from decals_re import _grid
def _poly(P,W,H,w,h,S_=3):
    im=Image.new('L',(w*S_,h*S_),0);k=K*S_;ImageDraw.Draw(im).polygon([(a*k,b*k) for a,b in P],fill=255);return np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')/255
def _bl(m,q): return np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(q*K))).astype('f4')/255
def inkbloom(k=0,W=3.6,H=2.8):
    """쓰러진 몸 밑에서 번져 나온 먹빛: 혈관처럼 갈라진 끝, 검붉은 테"""
    seed=61+k;w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);n=noise(w,h,int(.8*K),seed);n2=noise(w,h,int(.16*K),seed+1);q=np.hypot(u*1.10,v*1.10)+.62*(n-.5)+.12*(n2-.5);m=np.clip((.50-q)/.045,0,1);rim=np.clip((.60-q)/.10,0,1)
    n3=noise(w,h,int(.34*K),seed+2);q=q+.20*(n3-.5);m=np.clip((.52-q)/.030,0,1);rim=np.clip((.64-q)/.12,0,1)
    for _ in range(16):   # 튄 방울
        t,R=r.uniform(0,6.283),r.uniform(.62,.90);px,py,s=W/2+R*math.cos(t)*W/2,H/2+R*math.sin(t)*H/2,r.uniform(.02,.06);m=np.maximum(m,np.clip((s-np.hypot(x-px,(y-py)*1.2))/.02,0,1))
    rgb=np.array((14,11,16),'f4')*np.ones((h,w,1),'f4');rgb=np.where((m>.4)[...,None],rgb*(1+.6*n2[...,None]),np.array((70,18,26),'f4'));save(rgb,np.maximum(m*.88,np.clip(rim,0,1)*.46)*edgef(u,v,.08),'s3_inkbloom%d'%k)
def dragink(W=9,H=1.8,name='s3_dragink',seed=64):
    """들것 바퀴 두 줄과 끌려간 먹빛 방울"""
    w,h,x,y=_grid(W,H);n=noise(w,h,int(.3*K),seed);n2=noise(w,h,int(1.1*K),seed+1);a=np.zeros((h,w),'f4')
    for o in(.52,1.28): a=np.maximum(a,np.clip((.045-np.abs(y-o-.10*np.sin(x*.7+.4)))/.03,0,1)*np.clip((n+.35*n2-.42)/.2,0,1)*.66)
    r=np.random.RandomState(seed)
    for i in range(26): px,py,R=r.uniform(.4,W-.4),.9+r.normal(0,.16),r.uniform(.025,.085);a=np.maximum(a,np.clip((R-np.hypot((x-px)/1.5,y-py))/.02,0,1)*.80)
    rgb=np.array((26,19,24),'f4')*np.ones((h,w,1),'f4');save(rgb,a*np.clip(np.minimum(x,W-x)/1.2,0,1),name)
def _ringmark(W,lines,name,seed,col,ticks=0,tick=(0,0),wear=.55,s=40,gap=None):
    w=int(W*s);y,x=np.mgrid[0:w,0:w].astype('f4')/s;c=W/2;d=np.hypot(x-c,y-c);t=np.arctan2(y-c,x-c);n=noise(w,w,14,seed);n2=noise(w,w,70,seed+1);a=np.zeros((w,w),'f4')
    for R,q in lines: a=np.maximum(a,np.clip((q-np.abs(d-R))/.030,0,1))
    if ticks: k=((t/(2*math.pi)*ticks)%1);k=np.minimum(k,1-k)*2*math.pi/ticks*d;a=np.maximum(a,np.clip((.05-k)/.03,0,1)*(d>tick[0])*(d<tick[1]))
    a*=np.clip((n+.55*n2-wear)/.25,.25,1);return a,d,t,n,n2,x-c,y-c,w
def examring(W=34,name='s3_examring',seed=66):
    """시험장 한복판의 큰 경기선: 붉은 바깥 고리와 흰 안쪽 고리, 마주 서는 두 자리"""
    a,d,t,n,n2,X,Y,w=_ringmark(W,((15.6,.16),(15.1,.045),(8.2,.09)),name,seed,None,8,(15.1,16.2));rgb=np.where((d>14.6)[...,None],np.array((112,34,34),'f4'),np.array((158,160,156),'f4'));m=a*.82
    for s in(-1,1): q=np.clip((.10-np.abs(np.abs(X-Y)/1.414-1.1))/.05,0,1)*0;e=np.maximum(np.abs(X-s*1.3)/.9,np.abs(Y-s*1.3)/.12) if 0 else np.maximum(np.abs((X+Y)/1.414-s*1.9)/.10,np.abs((X-Y)/1.414)/.95);m=np.maximum(m,np.clip((1-e)/.08,0,1)*.78*(.6+.4*n2))
    f=np.clip((8.2-d)/.1,0,1)*.13*(.6+.6*n);save(np.where((m>.05)[...,None],rgb,np.array((30,34,42),'f4')),np.maximum(m,f),name)
def canvasring(W=22,name='s3_canvasmat',seed=68):
    """재인과 마주 선 흰 광목 매트: 둥글게 재단해 검은 단을 두 번 두르고, 부챗살로 꿰맨 솔기. 한쪽이 세차게 쓸려 먹빛이 튀었다"""
    a,d,t,n,n2,X,Y,w=_ringmark(W,(),name,seed,None);R=10.4;rgb=np.array((168,163,150),'f4')*np.ones((w,w,1),'f4');rgb*=(.84+.20*n+.08*n2)[...,None]
    def lay(m,c): nonlocal rgb;rgb=rgb*(1-m[...,None])+np.array(c,'f4')*m[...,None]
    lay(np.clip((d-(R-.62))/.03,0,1),(34,30,34));lay(np.clip((.045-np.abs(d-(R-.95)))/.03,0,1),(60,34,36));k=((t/(2*math.pi)*12+.5)%1);k=np.minimum(k,1-k)*2*math.pi/12*d;lay(np.clip((.020-k)/.02,0,1)*(d<R-.95)*(d>2.2)*.62,(86,82,74));st=((d*3.6)%1<.55);lay(np.clip((.016-np.abs(k-.085))/.014,0,1)*st*(d<R-.95)*(d>2.2)*.55,(96,90,80));lay(np.clip((.040-np.abs(d-2.2))/.03,0,1)*.85,(120,34,34))
    for s in(-1,1): e=np.maximum(np.abs((X+Y)/1.414-s*1.25)/.075,np.abs((X-Y)/1.414)/.62);lay(np.clip((1-e)/.10,0,1)*.80,(44,40,44))
    r=np.random.RandomState(seed)
    for i in range(46): q=r.uniform(0,1);px,py,Q=2.2+q*5.2+r.normal(0,.4),-1.2-q*4.6+r.normal(0,.5),r.uniform(.03,.17)*(1-.5*q);lay(np.clip((Q-np.hypot((X-px)*.8,(Y-py)*.8+(X-px)*.4))/.03,0,1)*.90,(24,19,25))
    sm=np.exp(-((X*.72+Y*.70+.6)/.55)**2)*np.clip((n2-.30)/.3,0,1)*np.clip((8-d)/3,0,1);lay(sm*.30,(66,60,58));save(rgb,np.clip((R-d)/.04,0,1)*.97,name)
def afterimage(k=0,W=8.6,H=5.0):
    """한 발이 바닥을 쓸고 간 자취를 붓으로 그은 듯이: 0 칠흑의 잔상 1 순백의 잔상. 끝으로 갈수록 붓이 마른다"""
    seed=70+k;w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);cx,cy,R=W*.50,H*1.10,3.55;d=np.hypot((x-cx)*.86,y-cy);t=np.clip(((np.arctan2(y-cy,x-cx)+math.pi)/math.pi-.10)/.80,0,1);hw=.05+.50*np.maximum(0,np.sin(np.clip(t,0,1)**.62*math.pi))**.8;o=(d-R-.10*np.sin(t*5))/hw
    st=r.rand(46,14).astype('f4');st=cv2.resize(cv2.GaussianBlur(st,(0,0),.6),(360,460),interpolation=cv2.INTER_CUBIC);st=(st-st.min())/(st.max()-st.min());g=cv2.remap(st,(t*359).astype('f4'),np.clip((o*.5+.5)*459,0,459).astype('f4'),cv2.INTER_LINEAR);n=noise(w,h,int(.05*K),seed+1)
    m=np.clip((1-np.abs(o))/.10,0,1)*np.clip((g+.10*(n-.5)-(-.10+.72*t**1.4))/.10,0,1)*(t>.0)*(t<1);c=(16,13,19) if k==0 else (224,224,218);m=m*(.90 if k==0 else .96)*edgef(u,v,.05);rgb=np.array(c,'f4')*np.ones((h,w,1),'f4')
    if k:   # 순백의 잔상은 흰 매트 위에서도 읽히게 먹빛 그늘을 두른다
        hm=_bl(np.clip((1.16-np.abs(o))/.10,0,1)*np.clip((1.02-t)/.5,0,1)*(t>0),.05)*.62;q=np.maximum(m,hm);rgb=(np.array((222,221,214),'f4')*m[...,None]+np.array((26,23,28),'f4')*((q-m)[...,None]))/np.maximum(q,1e-3)[...,None];rgb=rgb[::-1,::-1];m=q[::-1,::-1]*edgef(u,v,.05)
    save(rgb,m,'s3_afterimage%d'%k)
def dust(W=6,H=4.4,name='s3_dust',seed=73):
    """흩어져 가라앉은 회반죽 가루와 부스러기"""
    w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);n=noise(w,h,int(1.0*K),seed);n2=noise(w,h,int(.09*K),seed+1);q=np.hypot(u,v)+.5*(n-.5);m=np.clip((.82-q)/.62,0,1)**1.3*(.55+.6*n2);rgb=np.array((142,139,131),'f4')*(.80+.30*n2)[...,None]*np.ones((h,w,1),'f4');a=m*.52
    for _ in range(90):
        t,R=r.uniform(0,6.283),r.uniform(0,.86);px,py,s=W/2+R*math.cos(t)*(W/2-.4),H/2+R*math.sin(t)*(H/2-.4),r.uniform(.015,.050);e=np.clip((s-np.maximum(np.abs(x-px)+.35*np.abs(y-py),np.abs(y-py)*1.2))/.012,0,1);sh=np.clip((s-np.maximum(np.abs(x-px-s*.7)+.35*np.abs(y-py-s*.7),np.abs(y-py-s*.7)*1.2))/.03,0,1)*(1-e);rgb=rgb*(1-(e+sh*.9)[...,None])+np.array((176,172,162),'f4')*e[...,None]+np.array((40,38,38),'f4')*(sh*.9)[...,None];a=np.maximum(a,np.maximum(e*.95,sh*.6))
    save(rgb,a*edgef(u,v,.08),name)
def fissure(name='s3_fissure',W=15,H=5.2,seed=75,path=None,wd=.62,glow=None):
    """어른 키를 훌쩍 넘는 균열: 마루가 쩍 갈라져 속이 칠흑이고, 널이 톱니처럼 뜯겨 섰다"""
    w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);n2=noise(w,h,int(.10*K),seed+1);P=path or [(.5,H*.62),(2.3,H*.44),(4.1,H*.58),(6.2,H*.40),(8.4,H*.55),(10.4,H*.38),(12.4,H*.50),(14.5,H*.34)];L=[];R_=[];N=len(P)*9;px=np.interp(np.linspace(0,1,N),np.linspace(0,1,len(P)),[p[0] for p in P]);py=np.interp(np.linspace(0,1,N),np.linspace(0,1,len(P)),[p[1] for p in P])
    for i in range(N): q=i/(N-1);g=wd*math.sin(math.pi*min(1,max(0,q)))**.65;j=.16*(1 if i%2 else -1)*r.uniform(.3,1);L.append((px[i]+r.uniform(-.05,.05),py[i]-g*.5+j*g));R_.append((px[i]+r.uniform(-.05,.05),py[i]+g*.5+j*g*.8))
    m=_poly(L+R_[::-1],W,H,w,h);S_=2;im=Image.new('L',(w*S_,h*S_),0);d=ImageDraw.Draw(im);k=K*S_
    for i in range(4,N-4,5):   # 곁금
        s=1 if (i//5)%2 else -1;a=math.pi/2*s+r.uniform(-.6,.6);A=(px[i],py[i]);wd2=.07
        for t in range(5): B=(A[0]+.24*math.cos(a),A[1]+.24*math.sin(a));d.line([(A[0]*k,A[1]*k),(B[0]*k,B[1]*k)],fill=255,width=max(1,int(wd2*(1-t/5.5)*k)));A=B;a+=r.uniform(-.5,.5)
    m2=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')/255;M=np.maximum(m,m2);dp=int(.30*K);sh=np.zeros_like(m)
    for q in range(1,dp): sh=np.maximum(sh,m*(1-np.roll(np.roll(m,q,0),q,1))*(1-q/dp))
    rgb=np.array((6,5,8),'f4')*np.ones((h,w,1),'f4')+(np.clip(sh*1.5,0,1)*(.6+.5*n2))[...,None]*np.array((74,60,48),'f4')
    if glow: rgb+=(m*np.clip(1-sh*3,0,1)*.9)[...,None]*np.array(glow,'f4')*np.clip(_bl(m,.10)*1.5-.45,0,1)[...,None]
    rim=np.clip(_bl(m,.055)*2.2,0,1)*(1-m);li=rim*np.clip((n2-.35)/.2,0,1);so=np.clip(_bl(M,.20)*1.3,0,1)*(1-M)*.42;c=np.array((120,108,92),'f4');rgb=np.where((M>.5)[...,None],rgb,np.where((li>so)[...,None],c,np.array((12,11,13),'f4')));save(rgb,np.maximum.reduce([M*.98,li*.55,so])*edgef(u,v,.03),name)
def ringfissure(): fissure('s3_fissurering',10,5.4,79,[(.5,2.4),(2.0,3.2),(3.6,2.2),(5.2,3.1),(6.8,2.3),(8.2,3.2),(9.5,2.6)],.50,(46,8,8))
def ringtrack(W=13,name='s3_ringtrack',seed=81):
    """검은 고리가 바닥에 남긴 돌림 자국: 톱니 이빨이 찍힌 두 겹 테와, 처음으로 되돌아가는 매듭 한 곳"""
    s=60;w=int(W*s);y,x=np.mgrid[0:w,0:w].astype('f4')/s;c=W/2;X,Y=x-c,y-c;d=np.hypot(X,Y);t=np.arctan2(Y,X);n=noise(w,w,16,seed);n2=noise(w,w,80,seed+1);N=40;z=(t/(2*math.pi)*N)%1;tooth=np.clip((.30-np.abs(z-.5))/.05,0,1)
    a=np.clip((.055-np.abs(d-5.0))/.03,0,1);a=np.maximum(a,np.clip((d-5.0)/.03,0,1)*np.clip((5.46-d)/.03,0,1)*tooth*.92);z2=((t/(2*math.pi)*N+.5)%1);a=np.maximum(a,np.clip((.050-np.abs(d-4.35))/.03,0,1));a=np.maximum(a,np.clip((4.35-d)/.03,0,1)*np.clip((d-4.02)/.03,0,1)*np.clip((.26-np.abs(z2-.5))/.05,0,1)*.85);a=np.maximum(a,np.clip((d-4.40)/.04,0,1)*np.clip((4.95-d)/.04,0,1)*.42)
    a*=np.clip((n+.5*n2-.42)/.22,.35,1);T0=-2.36;q=np.abs((t-T0+math.pi)%(2*math.pi)-math.pi);rgb=np.array((13,11,16),'f4')*np.ones((w,w,1),'f4');k=np.exp(-(q*d/.75)**2)*np.exp(-((d-4.7)/.55)**2);rgb=rgb*(1-k[...,None])+np.array((168,24,20),'f4')*k[...,None];g=np.clip(1-np.abs(d-4.7)/1.5,0,1)**2*.30;save(rgb,np.maximum(np.maximum(a*.86,g*(.6+.6*n)),k*a*1.1),name)
def blackwater(W=5.6,H=3.6,name='s3_blackwater',seed=83):
    """하수구로 흘러드는 검은 빗물: 넓게 고였다가 한 줄기로 좁아진다. 붉은 실 한 줄기가 풀린다"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,int(.9*K),seed);n2=noise(w,h,int(.14*K),seed+1);t=np.clip(x/(W-.4),0,1);c=H*.42+.42*np.sin(t*3.6+.4)*(1-t)+(H*.62-H*.42)*t;wd=(.98*(1-t)**1.1+.17)*np.sqrt(np.clip((x-.25)/.75,0,1)+1e-4);q=np.abs(y-c)/wd+.75*(n-.5)*(1-.6*t);m=np.clip((.86-q)/.07,0,1)*np.clip((W-.35-x)/.2,0,1);wet=np.clip((1.25-q)/.5,0,1)*np.clip((W-.25-x)/.3,0,1)
    rgb=np.array((15,18,24),'f4')*(.8+.5*n)[...,None];dy,dx=np.gradient(q);rim=np.exp(-((q-.80)/.045)**2)*np.clip(-(dx+dy)/np.hypot(dx,dy).max()*1.8+.10,0,1);rgb+=rim[...,None]*np.array((52,60,68),'f4')
    for o,s_,a in((-.16,.050,.85),(.12,.032,.6)): cc=c+o*(1-t)+.13*np.sin(x*2.6+o*20)*(1-t)+.05*np.sin(x*6.1)*(1-t);f=np.exp(-((y-cc)/(s_*(1.4-.6*t)))**2)*a*np.clip((n2-.12)/.35,0,1)*m;rgb=rgb*(1-f[...,None])+np.array((112,18,20),'f4')*f[...,None]
    save(np.where((m>.02)[...,None],rgb,np.array((14,15,18),'f4')),np.maximum(m*.90,wet*.42)*edgef(u,v,.04),name)
def neonpool(k=0,W=5.4,H=3.4):
    """네온이 길게 비쳐 흔들리는 물웅덩이: 0 붉은 간판 1 호박빛 창"""
    seed=85+k;w,h,x,y,u,v=_uv(W,H);n=noise(w,h,int(.9*K),seed);n2=noise(w,h,int(.16*K),seed+1);q=np.hypot(u*1.02,v*1.05)+.60*(n-.5)+.05*(n2-.5);m=np.clip((.70-q)/.05,0,1);wet=np.clip((.94-q)/.22,0,1);rgb=np.array((30,36,46) if k>1 else (22,27,35),'f4')*(.8+.4*n)[...,None];c=np.array(((190,40,38),(196,126,60),(74,86,100),(66,72,84))[k],'f4');z=(x-W/2-(y-H/2))/1.414;l=(x+y)/1.414
    for i,(o,s,a) in enumerate(((-.42,.10,.55),(.02,.22,.85),(.50,.08,.45))): f=np.exp(-((z-o-.05*np.sin(l*2.1+i*2)-.10*(n-.5))/(s*1.25))**2)*a*(.62+.22*np.sin(l*1.7+n*4+i*1.9)+.30*(n2-.5))*np.clip((l-1.2)/.8,0,1);rgb+=f[...,None]*c
    dy,dx=np.gradient(q);rim=np.exp(-((q-.66)/.030)**2)*np.clip(-(dx+dy)/np.hypot(dx,dy).max()*2.2+.15,0,1);rgb+=rim[...,None]*np.array((46,53,60),'f4');save(np.where((m>.02)[...,None],rgb,np.array((16,17,20),'f4')),np.maximum(m*.92,wet*.42)*edgef(u,v),'s3_neonpool%d'%k)
def crosswalk(W=4.4,H=13,name='s3_crosswalk',seed=88):
    """빗물에 닳은 횡단보도"""
    w,h,x,y=_grid(W,H);n=noise(w,h,int(.35*K),seed);n2=noise(w,h,int(.07*K),seed+1);p=(y/1.18)%1;m=np.clip((.27-np.abs(p-.5))/.025,0,1)*np.clip(np.minimum(x-.15,W-.15-x)/.03,0,1);wear=np.clip((n+.6*n2-.55)/.22,0,1);save(np.array((132,136,136),'f4')*(.75+.3*n2)[...,None],m*wear*.70,name)
def midline(W=11,H=.8,name='s3_midline',seed=89):
    """젖은 노란 중앙선 토막"""
    w,h,x,y=_grid(W,H);n=noise(w,h,int(.3*K),seed);n2=noise(w,h,int(.07*K),seed+1);m=np.clip((.085-np.minimum(np.abs(y-H/2+.15),np.abs(y-H/2-.15)))/.02,0,1)*np.clip(np.minimum(x,W-x)/.25,0,1);save(np.array((156,120,44),'f4')*(.7+.35*n2)[...,None],m*np.clip((n+.5*n2-.45)/.2,0,1)*.74,name)
def threads(W=6,H=4.4,name='s3_threads',seed=91):
    """끊기지 않은 꼭두각시 실: 바닥에 흘러 엉킨 검은 가닥들"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(11):
        a=r.uniform(0,6.283);x,y=W/2+r.uniform(-.5,.5),H/2+r.uniform(-.4,.4);P=[(x,y)];t=r.uniform(-.3,.3)
        for q in range(34):
            a+=t;t=t*.86+r.uniform(-.16,.16);x+=.085*math.cos(a);y+=.075*math.sin(a)
            if not(.3<x<W-.3 and .3<y<H-.3): break
            P.append((x,y))
        d.line([(p[0]*k+.025*k,p[1]*k+.03*k) for p in P],fill=(4,3,5,110),width=int(.034*k),joint='curve');d.line([(p[0]*k,p[1]*k) for p in P],fill=(24,18,24,255),width=int(.034*k*(1 if i%3 else .7)),joint='curve')
    _im(im,W,H,name,seed,.72,.95)
def standline(W=9,H=9,name='s3_sparline',seed=93):
    """대련장 바닥의 네모 경기선과 먹빛에 지워진 모서리"""
    w,h,x,y=_grid(W,H);n=noise(w,h,int(1.0*K),seed);n2=noise(w,h,int(.10*K),seed+1);e=np.minimum.reduce([x,y,W-x,H-y]);m=np.clip((.075-np.abs(e-.30))/.03,0,1)
    for s in(-1,1): m=np.maximum(m,np.clip((1-np.maximum(np.abs(x-W/2)/.62,np.abs(y-H/2-s*1.1)/.065))/.08,0,1))
    save(np.array((190,186,172),'f4')*(.75+.3*n2)[...,None],m*np.clip((n+.5*n2-.40)/.2,.12,1)*.72,name)
ALL3={'neon2':lambda:neonpool(2),'neon3':lambda:neonpool(3),'ink0':lambda:inkbloom(0),'ink1':lambda:inkbloom(1),'dragink':dragink,'examring':examring,'canvasring':canvasring,'after0':lambda:afterimage(0),'after1':lambda:afterimage(1),'dust':dust,'fissure':fissure,'ringfissure':ringfissure,'ringtrack':ringtrack,'blackwater':blackwater,'neon0':lambda:neonpool(0),'neon1':lambda:neonpool(1),'crosswalk':crosswalk,'midline':midline,'threads':threads,'sparline':standline}
if __name__=='__main__':
    for k in (sys.argv[1:] or list(ALL3)):
        try: ALL3[k]()
        except Exception as e: import traceback;print(k);traceback.print_exc()
