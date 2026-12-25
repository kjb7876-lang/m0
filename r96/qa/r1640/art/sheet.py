# 기믹 물건 시트 만들기: 가만히 8장 → 24칸(솟기 6 · 가만히 8 · 부서지기 10), 6열 4행. 칸 크기 C.
import sys, json, os
sys.path.insert(0,'/tmp/r1640/art')
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, zoom as nzoom, label
from post import finish
C=384; R=448
# 이름: (정사영 크기, 바라본 점 x, 바라본 점 z, 카메라 각, 부서지는 방식, 가장자리 빛 색)
SPEC={'strungpost':(2.66,0,.80,28,'snap','#E0CBA8'),'sickbed':(2.7,0,.58,28,'warm','#F0C070'),'bookcity':(2.6,0,.74,28,'cut','#E0384A'),
 'teapot':(2.55, 0, 0.62, 28, 'cut', '#E0566A'),'ringgap':(2.3, 0, 0.8, 28, 'cut', '#A8C4F0'),'roundchair':(2.65, 0, 0.74, 28, 'warm', '#F0B878'),'sealpaper':(2.3, 0, 0.78, 28, 'cut', '#E0402E'),'turret':(2.4, 0, 0.62, 28, 'warm', '#7AF0E0'),'cmdpanel':(2.6, -0.1, 0.68, 28, 'cut', '#F04A4A'),'saintmask':(2.35, 0, 0.92, 28, 'warm', '#F0DEB0'),'ledgercloth':(2.75, 0, 0.46, 28, 'cut', '#E8C070'),'scalebeam':(2.6, 0, 0.86, 28, 'cut', '#E8B44A'),'contract':(2.3, 0, 0.86, 28, 'cut', '#E0543A'),'floorwire':(2.7, 0, 0.44, 28, 'cut', '#F05A3A'),'needlechair':(2.2, 0, 0.7, 28, 'cut', '#E85068'),'redstroke':(2.5, 0.04, 0.78, 28, 'cut', '#F04030'),'doorknot':(2.55, 0, 0.84, 28, 'cut', '#F0B070'),'wetledger':(2.2, 0, 0.52, 28, 'warm', '#8ED0C8'),'cutledger':(2.2, 0, 0.52, 28, 'cut', '#8ED0C8'),
 'root':(2.55,.03,.80,28,'cut','#D8461E'),'spiderleg':(2.75,-.02,.80,28,'cut','#A06AD0'),'hornface':(2.55,.10,.80,28,'cut','#B9C24A'),'armor':(2.35,0,.92,28,'cut','#B9C8D6'),
 'vial':(2.05,0,.78,28,'glass','#C7B84E'),'glasssnake':(2.35,0,.80,28,'glass','#58D0B0'),'plates':(1.75,0,.44,28,'glass','#C8C060'),'threads':(2.62,.03,1.10,28,'cut','#F06A86'),'coin':(1.85,0,.86,28,'glass','#F0B84A'),
 'cable':(2.5,0,.72,28,'cut','#E0404A'),'clawgap':(2.72,.04,.10,30,'warm','#F0B878'),'firstself':(2.66,0,.10,30,'warm','#BCD6EE'),'blade':(2.35,0,.86,30,'warm','#F0DEB0'),'darkwater':(2.45,0,.98,30,'warm','#8FE0D0'),
 'ampoule':(2.2,.05,.24,30,'glass','#E09A4A'),'safetile':(2.6,0,.08,30,'warm','#F0D070'),'brokenpillar':(2.45,.14,.66,30,'warm','#F0B878'),'lightpillar':(2.8,0,1.08,30,'warm','#BFE6F0'),'fluor':(2.55,0,.98,30,'warm','#D6F4E8'),
 'brazier':(2.2,0,.84,30,'warm','#F0A050'),'coolslab':(2.72,0,.08,30,'warm','#C8D8DC'),
 'leakcircuit':(2.6,0,0.78,28,'cut','#C96A3A'),
 'rewindreel':(2.5,0,0.82,28,'cut','#7C8FC0'),
 'doorlink':(2.6,0,0.64,28,'cut','#D8604E'),
 'darkcore':(2.5,0,0.76,28,'cut','#8E8AD0'),
 'powercoupling':(2.6,0,0.72,28,'cut','#E0964A'),
 'pipejoint':(2.5,0,0.76,28,'cut','#F0743A'),
 'boundshard':(2.7,0.02,0.78,28,'cut','#B48AF0'),
 'commandring':(2.3,0,0.8,28,'cut','#E8AE4E'),
 'orderthread':(2.3,0,0.78,28,'cut','#F07C9A'),
 'leashpost':(2.5,0,0.74,28,'cut','#E08AB4'),
 'bindchain':(2.6,0,0.8,28,'cut','#A67AE0'),
 'loopring':(2.6,0,0.88,28,'cut','#62A8F0'),
 'circuitslab':(2.6,0,0.82,28,'cut','#6AE0B0'),
 'unioncircuit':(2.4,0,0.74,28,'cut','#F0705C'),
 'goldcircuit':(2.3,0,0.86,28,'cut','#F0CC6A'),
 'spaceknot':(2.6,0,0.86,28,'cut','#F04A5C'),
 'shellgap':(2.72,0,0.12,30,'warm','#F0B878'),
 'ranksgap':(2.75,0,0.58,30,'warm','#BFDCE4'),
 'threshold':(2.6,0,0.8,30,'warm','#F0D09A'),
 'blankdial':(2.66,0,0.08,30,'warm','#E0CCF0'),
 'blindnook':(2.7,0,0.74,30,'warm','#C8D4E4'),
 'citygate':(2.75,0,0.72,30,'warm','#F0CC8A'),
 'sidewalk':(2.7,0,0.82,30,'warm','#A6F0CC'),
 'flute':(2.35,0,0.24,30,'glass','#D8DC8A'),
 'emptypath':(2.72,0,0.08,30,'warm','#DCD4F0'),
 'sandpath':(2.75,0,0.08,30,'warm','#F0CC8A'),
 'ordergap':(2.6,0,0.08,30,'warm','#8AF0DC'),
 'recordcopy':(2.2,0.06,0.16,30,'warm','#E8D8B0'),
 'statement':(2.4,0,0.24,30,'warm','#F0D8A6'),
 'factdesk':(2.3,0,0.44,28,'warm','#F0D8A6'),
 'nameplates':(2.45,0,0.6,30,'warm','#F0D09A'),
 'memoryshards':(2.72,0,0.08,30,'warm','#A6D8F0')}
LIFT={'cable':.70,'strungpost':.74}
SAME={'cutledger':'wetledger'}# 같은 물건을 베는 단계용으로 한 벌 더(그 앞에 서는 단계는 삭고, 베는 단계는 베인 자국대로 갈라진다)
STRAP={'sickbed'}# 물건은 두고 묶은 붉은 줄만 베는 것
FLOOR={'clawgap','firstself','safetile','coolslab','shellgap','blankdial','emptypath','sandpath','ordergap','memoryshards'}; ABOVE={'threads'}
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in (1,3,5)],np.float32)
def noise(seed,s1=17,s2=4.5,n=C):
    r=np.random.default_rng(seed); a=gaussian_filter(r.random((n,n)),s1*n/448,mode='wrap'); b=gaussian_filter(r.random((n,n)),s2*n/448,mode='wrap')
    f=lambda q:(q-q.min())/(q.max()-q.min()); q=.55*f(a)+.45*f(b); o=np.argsort(np.argsort(q,axis=None)).reshape(q.shape)/q.size; return o.astype(np.float32)
def load(name,i):
    im=finish('/tmp/r1640/art/raw/%s/%02d.png'%(name,i),size=C); a=np.asarray(im,np.float32)/255
    # 떠 있는 찌꺼기 지우기: 큰 덩어리의 .4% 보다 작은 조각
    m=a[...,3]>.12; lb,n=label(m,np.ones((3,3)))
    if n>1:
        cnt=np.bincount(lb.ravel()); cnt[0]=0; big=cnt.max(); bad=np.isin(lb,[k for k in range(1,n+1) if cnt[k]<big*.004]); a[bad]=0
    a[...,3]=np.where(a[...,3]<.03,0,a[...,3]); return a
def over(dst,rgb,al):# 곧은 알파 합성(dst 는 곧은 알파)
    da=dst[...,3]; oa=al+da*(1-al); k=np.where(oa>1e-4,1/np.maximum(oa,1e-4),0)[...,None]
    dst[...,:3]=(rgb*al[...,None]+dst[...,:3]*(da*(1-al))[...,None])*k; dst[...,3]=oa; return dst
def move(a,dx=0,dy=0,rot=0,cx=None,cy=None,s=1.0):
    n=a.shape[0]; cx=n/2 if cx is None else cx; cy=n/2 if cy is None else cy; y,x=np.mgrid[0:n,0:n].astype(np.float32); X,Y=x-cx-dx,y-cy-dy; c,q=np.cos(rot)/s,np.sin(rot)/s; sx,sy=c*X+q*Y+cx,-q*X+c*Y+cy
    pm=a.copy(); pm[...,:3]*=pm[...,3:]; o=np.stack([map_coordinates(pm[...,k],[sy,sx],order=1,mode='constant') for k in range(4)],-1); al=o[...,3:]; o[...,:3]=np.where(al>.004,o[...,:3]/np.maximum(al,.004),0); return np.clip(o,0,1)
def puff(dst,pts,n=C):# 부드러운 먼지 한 겹. pts=[(x,y,r,al,밝기)]
    y,x=np.mgrid[0:n,0:n].astype(np.float32); al=np.zeros((n,n),np.float32); lu=np.zeros((n,n),np.float32)
    for px,py,r,a,l in pts:
        d=((x-px)**2+((y-py)*1.5)**2)**.5/r; k=np.clip(1-d,0,1)**1.5*a; lu=np.where(k>0,(lu*al+l*k)/np.maximum(al+k,1e-4),lu); al=al+k*(1-al)
    return al,lu
def contour(al):# 바닥에 닿는 앞쪽 선: 칸마다 가장 아래 알파. 빈 칸은 이웃 값으로
    n=al.shape[1]; m=al>.25; has=m.any(0); low=np.where(has,al.shape[0]-1-np.argmax(m[::-1],axis=0),-1).astype(np.float32); xs=np.arange(n); low=np.interp(xs,xs[has],low[has]) if has.any() else np.full(n,al.shape[0]); return low
def rise(base,t,py,seed,tall,feet=False):# t 0..1 : 땅에서 솟는다. 제자리 바닥선 아래는 자른다
    n=C; u=1-(1-t)**2.2; dy=(1-u)*tall; a=move(base,0,dy); low=gaussian_filter(np.maximum(contour(base[...,3]),py-6),5); y=np.arange(n)[:,None]; edge=np.clip((low[None,:]+2-y)/3,0,1); a[...,3]*=edge
    xs=np.where(base[...,3].max(0)>.3)[0]; x0,x1=xs.min(),xs.max(); r=np.random.default_rng(seed); k=np.sin(np.pi*min(1,t*1.04))**.8*.95; pts=[]
    for i in range(9):
        q=(i+.5)/9; px=x0+(x1-x0)*q+r.uniform(-6,6)+(q-.5)*60*t
        if feet and contour(base[...,3])[int(np.clip(px,0,n-1))]<py-22: continue# 실만 지나가는 자리에는 먼지를 두지 않는다
        pts.append((px,low[int(np.clip(px,0,n-1))]-4-30*t*r.uniform(.4,1),(16+22*t)*r.uniform(.8,1.25)*n/384,k*r.uniform(.6,1),r.uniform(.36,.5)))
    al,lu=puff(a,pts); return over(a,np.stack([lu*1.06,lu,lu*.92],-1),al*.85)
def lower(base,t,py,nz):# 위에서 내려온다: 손이 어둠에서 나타나 내려앉고, 실이 그 뒤를 따라 바닥까지 풀린다
    n=C; u=1-(1-t)**2.4; ys=np.where(base[...,3]>.4)[0]; y0=ys.min(); y1=ys.max(); a=move(base,0,-(1-u)*(y1-y0)*.34); y=np.arange(n,dtype=np.float32)[:,None]; reach=y0+(y1-y0)*(.46+.62*np.clip((t-.12)/.72,0,1)); wob=(nz-.5)*16; a[...,3]*=np.clip((reach+wob-y)/9,0,1)*min(1,.25+t*1.5); return a
def soak(base,t,nz,cx,cy):# 바닥 자국: 가운데부터 번져 나온다
    n=C; y,x=np.mgrid[0:n,0:n].astype(np.float32); d=((x-cx)**2+((y-cy)*1.8)**2)**.5/(n*.5); v=.62*d+.38*nz; a=base.copy(); a[...,3]*=np.clip((t*1.25-v)/.08,0,1); return a
def flecks(dst,src,p0,p1,nz,t,tone,seed,n=46,up=70):# 사라진 자리에서 떠오르는 재 조각
    r=np.random.default_rng(seed); m=(src[...,3]>.5); ys,xs=np.where(m)
    if len(ys)<20: return dst
    pick=r.integers(0,len(ys),n); y,x=np.mgrid[0:C,0:C].astype(np.float32); al=np.zeros((C,C),np.float32); hot=np.zeros((C,C),np.float32)
    for i in pick:
        b=nz[ys[i],xs[i]]*.8+.02; g=t-b
        if g<=0 or g>.42: continue
        q=g/.42; px=xs[i]+r.uniform(-1,1)*26*q; py=ys[i]-up*q*r.uniform(.6,1.2)+18*q*q; w,h=r.uniform(1.4,3.4),r.uniform(1,2); ang=r.uniform(0,3)+q*2; c,s=np.cos(ang),np.sin(ang); X,Y=x-px,y-py; e=((c*X+s*Y)/w)**2+((-s*X+c*Y)/h)**2; k=np.clip(1.5-e,0,1)*(1-q)**.7; al=np.maximum(al,k); hot=np.maximum(hot,k*(1-q)**2)
    col=np.array([.13,.12,.12],np.float32)*(1-hot[...,None])+tone*hot[...,None]; return over(dst,col,al*.95)
def dissolve(a,p,nz,tone,w=.075):# nz<p 는 사라짐, 그 가장자리는 빛나는 테
    b=a.copy(); gone=np.clip((nz-p)/.03,0,1); rim=np.clip(1-(nz-p)/w,0,1)*(nz>=p); r2=np.clip(1-(nz-p)/(w*2.4),0,1)*(nz>=p); b[...,:3]=b[...,:3]*(1-.55*r2[...,None]); b[...,:3]=b[...,:3]*(1-rim[...,None])+(tone*1.05)*rim[...,None]; b[...,3]*=gone; return np.clip(b,0,1)
def cutbreak(base,i,nz,tone,seed,pv):# 비스듬히 베여 위 토막이 미끄러져 떨어지고, 베인 자리부터 재가 된다
    n=C; t=(i+1)/10; ys,xs=np.where(base[...,3]>.4); h=ys.max()-ys.min(); cx,cy=xs.mean(),ys.min()+h*.55; y,x=np.mgrid[0:n,0:n].astype(np.float32); hi=xs[ys<cy]; D=-1 if hi.min()>=n-1-hi.max() else 1; k=.42*D; side=(y-cy)-k*(x-cx); g=1.6# 빈 쪽으로 미끄러진다
    far=np.abs(side)/max(1,np.abs(side[base[...,3]>.4]).max()); v=.66*far+.34*nz; order=v[base[...,3]>.4]; lo_v,hi_v=order.min(),order.max(); v=(v-lo_v)/(hi_v-lo_v)
    up=base.copy(); up[...,3]*=np.clip((-side-g)/1.5,0,1); lo=base.copy(); lo[...,3]*=np.clip((side-g)/1.5,0,1); q=max(0,t-.1)
    hot=(1-t)**1.2
    for part,sg in ((lo,1),(up,-1)):
        f=(np.clip(1-np.abs(sg*side-g)/7,0,1)*hot)[...,None]; part[...,:3]=part[...,:3]*(1-f)+tone*f
    up=dissolve(up,max(0,(t-.24)*1.36),v,tone); lo=dissolve(lo,max(0,(t-.30)*1.46),v,tone); cut0=up
    for f in (1,.8,.6,.45,.3,.15,0):# 칸 밖으로 잘리지 않을 만큼만 미끄러지고 돈다
        up=move(cut0,D*120*q*f,120*q*.42*f+150*q*q,D*.95*q*f,cx+D*h*.1,cy)
        if max(up[:,:5,3].max(),up[:,-5:,3].max())<.03: break
    out=np.zeros((n,n,4),np.float32); over(out,lo[...,:3],lo[...,3]); over(out,up[...,:3],up[...,3]); flecks(out,base,0,0,v,t*1.05,tone,seed)
    if i<2:# 베인 순간의 가는 빛 한 줄
        L=np.clip(1-np.abs(side)/(4-1.6*i),0,1)*np.clip(1-np.abs(x-cx)/(n*(.44-.08*i)),0,1)**.6*(1-.45*i); over(out,np.ones(3,np.float32)*.6+tone*.4,L)
    return out
def glassbreak(base,i,nz,tone,seed,pv):# 조각나 튀어 흩어진다
    n=C; t=(i+1)/10; r=np.random.default_rng(seed); ys,xs=np.where(base[...,3]>.4); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); cx,cy=(x0+x1)/2,y0+(y1-y0)*.55; pts=[]
    while len(pts)<26:
        k=r.integers(0,len(ys)); q=(xs[k],ys[k])
        if all((q[0]-a)**2+(q[1]-b)**2>(n*.045)**2 for a,b in pts): pts.append(q)
        elif r.random()<.02: pts.append(q)
    P=np.array(pts,np.float32); y,x=np.mgrid[0:n,0:n].astype(np.float32); d=np.stack([((x-a)**2+(y-b)**2) for a,b in P],0); s=np.sort(d,0)[:2]; who=np.argmin(d,0); crack=np.clip(1-(np.sqrt(s[1])-np.sqrt(s[0]))/3.2,0,1)
    out=np.zeros((n,n,4),np.float32); g=t-.06; base2=base.copy(); base2[...,:3]=base2[...,:3]*(1-crack[...,None]*.9)+tone*crack[...,None]*.9
    if g<=.05: return base2
    order=np.argsort(P[:,1])
    for k in order:
        a,b=P[k]; vx,vy=(a-cx)/(x1-x0+1),(b-cy)/(y1-y0+1); sp=r.uniform(.7,1.25); fall=760*g*g; dx,dy=vx*250*g*sp,vy*110*g*sp-70*g*sp+fall*r.uniform(.75,1.1); floor=pv+r.uniform(-14,16); 
        if b+dy>floor: dy=floor-b
        life=np.clip((1.0-t)/.35,0,1); pc=base2.copy(); pc[...,3]*=(who==k); m=int(n*.17); xa,xb,ya,yb=int(max(0,a-m)),int(min(n,a+m)),int(max(0,b-m)),int(min(n,b+m)); sub=np.zeros((n,n,4),np.float32); sub[ya:yb,xa:xb]=pc[ya:yb,xa:xb]; o=move(sub,dx,dy,r.uniform(-2.2,2.2)*g,a,b,1-.25*g); over(out,o[...,:3],o[...,3]*life)
    flecks(out,base,0,0,nz,t,tone,seed,30,40); return out
def warmbreak(base,i,nz,tone,seed,pv,floor=False,glow=1):# 할 일을 마친 자리: 한 번 밝아졌다가 빛가루를 남기고 땅으로 가라앉는다(바닥 자국은 가장자리부터 옅어진다)
    n=C; t=(i+1)/10; b=base.copy(); f=float(np.exp(-((t-.26)/.16)**2)); y,x=np.mgrid[0:n,0:n].astype(np.float32); ys,xs=np.where(base[...,3]>.4); h=ys.max()-ys.min()+1
    f*=float(np.clip(1.5-1.6*base[...,:3].max(-1)[base[...,3]>.4].mean(),.3,1))*glow# 밝은 몸은 하얗게 날아가지 않을 만큼만 밝힌다
    b[...,:3]=np.clip(b[...,:3]*(1+f*.45)+tone*f*.4,0,1); u=np.clip((t-.3)/.7,0,1); e=u*u*(3-2*u)
    if floor:
        d=(((x-xs.mean())/(xs.max()-xs.min()+1)*2)**2+((y-ys.mean())/h*2)**2)**.5; b[...,3]*=np.clip((1.12-1.2*e-d*.95+(nz-.5)*.18)/.16,0,1); out=np.zeros((n,n,4),np.float32); over(out,b[...,:3],b[...,3]); v=1-np.clip(d,0,1)
    else:# 바닥선에 곧게 잘리며 가라앉지 않게(R1645), 위에서부터 얼룩얼룩 삭아 빛가루가 된다
        m=base[...,3]>.4; v=.50*np.clip((y-ys.min())/h,0,1)+.50*nz; q=np.sort(v[m]); v=np.interp(v,q[::max(1,len(q)//256)],np.linspace(0,1,len(q[::max(1,len(q)//256)]))).astype(np.float32)
        p=1.04*np.clip((t-.28)/.58,0,1)**.9; b=dissolve(b,p,v,tone,.055) if p>0 else b; b[...,:3]=np.clip(b[...,:3]*(1+.35*p*glow)*(1-.42*p)+tone*.42*p,0,1); out=np.zeros((n,n,4),np.float32); over(out,b[...,:3],b[...,3]); flecks(out,base,0,0,v,p*1.05,tone,seed,40,80)
    r=np.random.default_rng(seed+7); al=np.zeros((n,n),np.float32)
    for k in range(34):# 떠오르는 빛가루
        j=r.integers(0,len(ys)); b0=.18+.42*r.random(); g=(t-b0)/.38
        if not 0<g<1: continue
        px,py=xs[j]+np.sin(g*5+k)*5,ys[j]-(46+40*r.random())*g; w=r.uniform(1.3,2.6)*(1-.4*g); al=np.maximum(al,np.clip(1.4-((x-px)**2+(y-py)**2)**.5/w,0,1)*np.sin(np.pi*g))
    return over(out,np.ones(3,np.float32)*.45+tone*.55,al)
def strapbreak(base,i,nz,tone,seed,pv):# 묶은 붉은 줄만 비스듬히 베여 양쪽 고리에 매달려 떨어지고, 풀려난 물건은 뒤따라 빛으로 삭는다
    n=C; t=(i+1)/10; y,x=np.mgrid[0:n,0:n].astype(np.float32); rel=(base[...,0]-base[...,1])/np.maximum(base[...,0],.06); hot=np.clip((gaussian_filter(np.where((rel>.42)&(base[...,3]>.2)&(np.abs(base[...,1]-base[...,2])<.16*np.maximum(base[...,0],.3)),1.,0.),1.6)-.12)/.2,0,1).astype(np.float32); ys,xs=np.where((base[...,3]>.4)&(hot>.6)); x0,x1=xs.min(),xs.max(); mid=(x0+x1)/2; at=lambda a,b:np.sort(ys[(xs>=a)&(xs<=b)])[-1]; cy,L,R=at(mid-8,mid+8)-9,at(x0,x0+22)-11,at(x1-22,x1)-11
    hot=hot*np.clip((y-(L+(R-L)*(x-x0)/(x1-x0))+15+90*np.clip(np.minimum(x-x0-24,x1-24-x)/20,0,1))/2,0,1)# 침대 다리에 감긴 용수철은 침대에 남는다
    line=base.copy(); line[...,3]*=hot; free=base.copy(); free[...,3]*=1-hot; out=warmbreak(free,i-1,nz,tone,seed,pv,glow=.15) if i else free.copy(); side=(x-mid)+.55*(y-cy); q=max(0,t-.1); red=np.array([1,.42,.36],np.float32)
    for sg,px,py in ((-1,x0+7,L),(1,x1-7,R)):
        a=line.copy(); a[...,3]*=np.clip((sg*side-1.2)/1.5,0,1); f=(np.clip(1-np.abs(sg*side-1.2)/9,0,1)*(1-t)**1.2)[...,None]; a[...,:3]=a[...,:3]*(1-f)+red*f; a=move(a,0,0,-sg*.72*min(1,q/.3)**.8,px,py); a=dissolve(a,max(0,(t-.30)*2.4),nz,red); over(out,a[...,:3],a[...,3])
    if i<2:# 베인 순간의 가는 빛 한 줄
        v=np.hypot(x-mid,y-cy); over(out,np.ones(3,np.float32)*.6+red*.4,np.clip(1-np.abs(side)/(4-1.6*i),0,1)*np.clip(1-v/(n*(.22-.05*i)),0,1)**.6*(1-.45*i))
    return out
def snapbreak(base,i,nz,tone,seed,pv,frames):# 묶은 실이 끊긴다(R1655): 끊겨 튕기고 흘러내리는 모습은 모형으로 그린 10칸이고, 여기서는 끊긴 순간의 빛과 위에서부터 삭는 것만 더한다
    n=C; t=(i+1)/10; b=frames[i].copy(); r,g,bl=(b[...,k] for k in range(3)); pale=np.clip((np.minimum(r,g)-.42)/.2,0,1)*np.clip(1-(r-bl)/.42,0,1); f=(pale*[1.0,.62,.25][i] if i<3 else pale*0)[...,None]; b[...,:3]=np.clip(b[...,:3]*(1-f*.4)+(.55+.45*tone)*f*.75,0,1)
    p=float(np.clip((t-.44)/.52,0,1))**1.05
    if p<=0: return b
    ys=np.where(b[...,3]>.4)[0]; y=np.arange(n,dtype=np.float32)[:,None]; m=b[...,3]>.4; v=.52*np.clip((y-ys.min())/(ys.max()-ys.min()+1),0,1)+.48*nz; q=np.sort(v[m]); q=q[::max(1,len(q)//256)]; v=np.interp(v,q,np.linspace(0,1,len(q))).astype(np.float32)
    src=b.copy(); b=dissolve(b,1.05*p,v,tone*.55,.045); b[...,:3]=np.clip(b[...,:3]*(1-.42*p)+tone*.12*p,0,1); out=np.zeros((n,n,4),np.float32); over(out,b[...,:3],b[...,3]); return flecks(out,src,0,0,v,p*1.05,tone,seed)
def flame():# 화로 불꽃 8장: 공용 불 시트(r430/fire-loop)의 기운 밑변을 펴서 화로 입에 앉힌다
    src=np.asarray(Image.open('/home/user/m0/r96/runtime-text/assets/r430/fire-loop.webp').convert('RGBA'),np.float32)/255; out=[]; W,tx,tz,el=SPEC['brazier'][:4]; k=C/W; cx=C/2; cy=C/2+(tz-.80)*np.cos(np.radians(el))*k; a=.45*k; b=a*np.sin(np.radians(el))
    for f in (0,2,3,4,5,6,7,9):
        c=src[(f//6)*192:(f//6)*192+192,(f%6)*192:(f%6)*192+192]; pm=c.copy(); pm[...,:3]*=pm[...,3:]; y,x=np.mgrid[0:C,0:C].astype(np.float32); g=1.22; sx=(x-cx)/g+96; sy=(y-(cy+b*.55))/g+147-.164*(sx-96)
        o=np.stack([map_coordinates(pm[...,q],[sy,sx],order=1,mode='constant') for q in range(4)],-1); al=o[...,3]; o[...,:3]=np.where(al[...,None]>.004,o[...,:3]/np.maximum(al[...,None],.004),0)
        low=cy+b*np.sqrt(np.clip(1-((x-cx)/a)**2,0,1)); al=al*np.clip((low-3-y)/12,0,1)*(np.abs(x-cx)<a*1.02); out.append((np.clip(o[...,:3],0,1),al))
    return out
# 바닥에 닿는 자리의 짙은 그늘(R1644): 받침이나 다리 모양 그대로의 네모, 둥근 그림자가 아니다. (가운데 x, y, 가로, 세로, 진하기)
YAW=np.radians(-26); LEG=lambda x,y,w:[(a*x,b*y,w,w,.9) for a in (-1,1) for b in (-1,1)]
CONTACT={'doorknot':[(0,.02,1.42,.86,.9)],'ledgercloth':[(0,0,1.72,.96,.42)]+LEG(.76,.38,.19),'factdesk':[(0,0,1.44,.84,.36)]+LEG(.66,.36,.19),'roundchair':[(0,0,1.0,.96,.34)]+LEG(.48,.47,.15)}
def contact(name):
    if name not in CONTACT: return None
    W,tx,tz,el=SPEC[name][:4]; k=C/W*3; n=C*3; A=np.zeros((C,C),np.float32); c,s=np.cos(YAW),np.sin(YAW); from PIL import ImageDraw
    for grow,soft,pw in ((1.10,3.2,.80),(1.26,8,.42)):# 바짝 붙은 짙은 그늘 + 조금 넓게 풀리는 그늘
        for x,y,w,d,al in CONTACT[name]:
            g=.5*(w*(grow-1)) if w>.5 else .035*(grow-1)*10; P=[]
            for a,b in ((-1,-1),(1,-1),(1,1),(-1,1)):
                X,Y=x+a*(w/2+g*.6),y+b*(d/2+g*.6); u,v=X*c-Y*s-tx,X*s+Y*c; P.append((n/2+u*k,n/2+(tz*np.cos(np.radians(el))-v*np.sin(np.radians(el)))*k))
            im=Image.new('L',(n,n),0); ImageDraw.Draw(im).polygon(P,fill=255); q=gaussian_filter(np.asarray(im.resize((C,C),Image.LANCZOS),np.float32)/255,soft)*al*pw; A=1-(1-A)*(1-q)
    return A
def under(a,sh,k):# 물건 밑에 그늘을 깐다
    if sh is None or k<=0: return a
    out=np.zeros_like(a); out[...,:3]=np.array([.020,.018,.022],np.float32); out[...,3]=sh*k; return over(out,a[...,:3],a[...,3])
GOLD=hexc('#FFBE57')
def lit(a,ph,k,glow):# 할 일이 있는 물건 신호: 화살표와 같은 금빛 테두리 빛. 안쪽 윗선이 가장 밝고 바깥은 부드럽게 번진다(ph 0..1 숨쉬기, k 세기)
    A=a[...,3]; n=A.shape[0]; w=(.5-.5*np.cos(2*np.pi*ph))*.45+.55; solid=np.clip((A-.15)/.6,0,1)
    b=a.copy(); lum=b[...,:3].max(-1,keepdims=True); b[...,:3]=np.clip(b[...,:3]*(1.10+.28*(1-lum)),0,1)# 어두운 동굴에서도 재질이 보이게 어두운 곳만 조금 올린다
    up=np.zeros_like(A); up[7:]=solid[:-7]; side=np.roll(solid,5,1); top=np.clip(solid-up,0,1); edge=np.clip(solid-gaussian_filter(solid,5),0,1)*1.6; rim=np.clip(top*.85+edge*.55+np.clip(solid-side,0,1)*.25,0,1); rim=gaussian_filter(rim,1.2)*solid
    f=(rim*k*w)[...,None]; b[...,:3]=1-(1-b[...,:3])*(1-GOLD*f)
    if glow>0:
        g=np.clip(gaussian_filter(solid,13)*1.15,0,1)*glow*w; out=np.zeros_like(a); over(out,np.ones(3,np.float32)*GOLD*np.array([1,.84,.60],np.float32),g); return over(out,b[...,:3],b[...,3])
    return b
def build(name,save=True):
    W,tx,tz,el,kind,tone=SPEC[name]; tone=hexc(tone); src=SAME.get(name,name); seed=sum(map(ord,src)); px=C/2-tx/W*C; py=C/2+tz*np.cos(np.radians(el))/W*C; nz=noise(seed); idle=[load(src,i) for i in range(8)]; snaps=[load(src,8+i) for i in range(10)] if kind=='snap' else None
    if name in LIFT:# 검은 몸이 어두운 바닥에 묻히는 물건은 어두운 곳만 들어 올린다(R1645)
        for a in idle+(snaps or []): a[...,:3]=np.clip(a[...,:3],0,1)**LIFT[name]
    base=idle[0]
    if name=='brazier':
        fl=flame(); cold=base.copy(); idle=[over(a,f[0],f[1]*.96) for a,f in zip(idle,fl)]; base=idle[0]
    ys=np.where(base[...,3]>.3)[0]; tall=py+10-ys.min(); cells=[]
    for i in range(6):
        t=(i+1)/6.2; cells.append(soak(base,t,nz,px,py) if name in FLOOR else lower(base,t,py,nz) if name in ABOVE else rise(base,t,py,seed+i,tall,kind=='snap'))
    k,gl=(.80,.50) if kind in ('cut','glass') and name not in ('darkwater',) else (.50,.20)
    if name=='threads': k,gl=.34,.62
    if kind=='snap': k,gl=.42,.42
    if name=='cable': k,gl=.55,.85# 가는 줄은 제 색을 남기고 번지는 빛으로만 알린다
    if name in FLOOR: k,gl=.40,0
    if name in ('lightpillar','fluor','brazier','sidewalk','citygate','threshold','ranksgap','blindnook','turret','saintmask'): k,gl=.30,.10# 스스로 빛나는 물건
    cells=[c if i<3 else lit(c,.25,k*(i-2)/3,gl*(i-2)/3) for i,c in enumerate(cells)]; cells+=[lit(a,.25+i/8,k,gl) for i,a in enumerate(idle)]; fn=strapbreak if name in STRAP else {'cut':cutbreak,'glass':glassbreak,'warm':warmbreak,'snap':snapbreak}[kind]; cells+=[fn(base,i,nz,tone,seed,py,snaps) if kind=='snap' else fn(base,i,nz,tone,seed,py,name in FLOOR) if kind=='warm' and name not in STRAP else fn(base,i,nz,tone,seed,py) for i in range(10)]
    if kind=='snap': cells=[lit(c,.75,k*(17-i)/4,gl*(17-i)/4) if 14<=i<17 else c for i,c in enumerate(cells)]# 끊긴 뒤 금빛 신호는 세 칸에 걸쳐 꺼진다
    sh=contact(name); cells=[under(c,sh,((i+1)/6 if i<6 else 1 if i<14 else max(0,1-(i-13)/6.5))**1.2) for i,c in enumerate(cells)]
    # 칸 밖으로 잘리지 않게 가장자리 6px 는 옅게, 마지막 칸은 비움에 가깝게
    e=np.ones((C,C),np.float32); g=np.clip(np.minimum(np.arange(C),C-1-np.arange(C))/6,0,1); e*=g[None,:]*g[:,None]; sheet=np.zeros((4*C,6*C,4),np.uint8); cut=[]
    for k,c in enumerate(cells):
        edge=max(c[:2,:,3].max(),c[-2:,:,3].max(),c[:,:2,3].max(),c[:,-2:,3].max()); cut.append(round(float(edge),2)); c=c.copy(); c[...,3]*=e; c[...,:3]=np.where(c[...,3:]>.004,c[...,:3],0); r,q=divmod(k,6); sheet[r*C:(r+1)*C,q*C:(q+1)*C]=(np.clip(c,0,1)*255+.5).astype('uint8')
    im=Image.fromarray(sheet,'RGBA'); top=(py-ys.min())/C*W; xs=np.where(base[...,3]>.3)[1]
    mv=float(np.abs(idle[2][...,:3]*idle[4][...,3:]-idle[0][...,:3]*idle[0][...,3:]).max(-1)[base[...,3]>.3].mean()); meta=dict(move=round(mv,3),scale=W,px=round(float(px),1),py=round(float(py),1),top=round(float(top),2),w=round(float((xs.max()-xs.min())/C*W),2),idleEdge=max(cut[6:14]))
    if save: os.makedirs('/tmp/r1640/art/sheets',exist_ok=True); im.save('/tmp/r1640/art/sheets/%s.webp'%name,quality=88,method=4,alpha_quality=92); meta['kb']=os.path.getsize('/tmp/r1640/art/sheets/%s.webp'%name)//1024
    return im,meta
def pool(save=True):# 따뜻한 빛 웅덩이(밟기·서기 자리 밑): 칸 256, 가로 3.2칸. 가장자리는 돌바닥 결을 따라 얼룩지게
    n=256; W=3.2; y,x=np.mgrid[0:n,0:n].astype(np.float32); cx,cy=n/2,n/2; a=1.30/W*n; b=a*.5; rr=np.hypot((x-cx)/a,(y-cy)/b); n1=noise(3,20,5,n); n2=noise(11,16,4,n); core=np.array(hexc('#FFDE96')); mid=np.array(hexc('#F0A244')); far=np.array(hexc('#A04E18')); cells=[]
    rng=np.random.default_rng(5); mo=[(rng.uniform(-.72,.72),rng.uniform(-.6,.6),rng.random(),rng.uniform(.8,1.5)) for _ in range(12)]
    def one(size,power,ph):
        w=np.cos(2*np.pi*ph)*.5+.5; nz=n1*(.65+.2*w)+n2*(.35-.2*w); d=rr/max(.05,size)+(nz-.5)*.20; k=np.clip(1.04-d,0,1); k=k*k*(3-2*k); col=far*(1-np.clip(k*2.2,0,1))[...,None]+mid*np.clip(k*2.2,0,1)[...,None]; q=np.clip((k-.45)/.55,0,1)[...,None]; col=col*(1-q)+core*q; al=k**.85*.46*power*(.86+.14*nz)
        c=np.dstack([col,al]).astype(np.float32); m=np.zeros((n,n),np.float32)
        for mx,my,p0,r in mo:
            g=(ph+p0)%1; px,py=cx+mx*a+np.sin(g*6.28+mx*9)*3,cy+my*b-34*g; m=np.maximum(m,np.clip(1.5-np.hypot(x-px,y-py)/r,0,1)*np.sin(np.pi*g)**1.2)
        return over(c,np.ones(3,np.float32)*.35+core*.65,m*.75*power)
    for i in range(6): u=(i+1)/6; cells.append(one(.35+.65*(1-(1-u)**2),u,0))
    for i in range(8): cells.append(one(1+.025*np.sin(2*np.pi*i/8),.93+.07*np.cos(2*np.pi*i/8),i/8))
    for i in range(10): t=(i+1)/10; g=np.exp(-((t-.22)/.16)**2); cells.append(one(1+.10*min(1,t*2),(1+.45*g)*(1 if t<.3 else max(0,1-(t-.3)/.7)**1.3),(t*.6)%1))
    e=np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/5,0,1); e=e[None,:]*e[:,None]; sheet=np.zeros((4*n,6*n,4),np.uint8)
    for k,c in enumerate(cells): c[...,3]*=e; r,q=divmod(k,6); sheet[r*n:(r+1)*n,q*n:(q+1)*n]=(np.clip(c,0,1)*255+.5).astype('uint8')
    im=Image.fromarray(sheet,'RGBA'); os.makedirs('/tmp/r1640/art/sheets',exist_ok=True); im.save('/tmp/r1640/art/sheets/pool.webp',quality=86,method=4,alpha_quality=90); return im,dict(cell=n,scale=W,px=cx,py=cy,kb=os.path.getsize('/tmp/r1640/art/sheets/pool.webp')//1024)
if __name__=='__main__':
    for n in sys.argv[1:]:
        _,m=pool() if n=='pool' else build(n); json.dump(m,open('/tmp/r1640/art/sheets/%s.json'%n,'w')); print(n,m,flush=True)
