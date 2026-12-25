# 사몽 S-05~S-07 광장·길 깔개: 네거리 선로 · 기다린 자리 · 재 덮인 전찻길 · 불씨 금 · 재로 하얘진 신문 · 두 사람/한 사람 발자국 · 구덩이 · 유리비 · 콘베이어 벨트 · 궤도 자국 · 식탁 둘레 고리 · 검은 식탁보 길 · 거울 조각 · 내 그림자
import sys,cv2
from decals_xb import *
from decals_xb import _uv,_aa,_im,_grid,_sole
SN=np.array((196,206,219),'f4')
def mixc(rgb,m,c): return rgb*(1-m[...,None])+np.asarray(c,'f4')*m[...,None]
def railcross(W=30,k=36,name='xe_railcross',seed=201):
    """네거리의 전차 선로: 두 길이 엇갈리고 한 모퉁이는 둥글게 이어진다. 홈마다 눈이 메워졌다"""
    w=h=int(W*k);y,x=np.mgrid[0:h,0:w].astype('f4')/k;u,v=x-W/2,y-W/2;n=noise(w,h,30,seed);n2=noise(w,h,9,seed+1);D=np.full((h,w),9.,'f4');sg=np.zeros((h,w),'f4')
    def add(d,ok):
        nonlocal D,sg
        m=(np.abs(d)<np.abs(D))&ok;D=np.where(m,d,D)
    for s in(-1,1): add(v-s*.80,np.abs(u)<W/2-.2);add(u-s*.80,np.abs(v)<W/2-.2)
    R=6.4;q=np.hypot(u-R,v-R)
    for s in(-1,1): add(q-(R+s*.80),(u<R)&(v<R))
    a=np.abs(D);rgb=np.zeros((h,w,3),'f4')+np.array((34,37,43),'f4');al=np.clip((.30-a)/.03,0,1)*.90
    rgb=np.where((np.abs(a-.235)<.030)[...,None],np.array((92,98,106),'f4')*(.7+.4*n)[...,None],rgb);m=np.abs(D+.03)<.085;rgb=np.where(m[...,None],np.array((138,142,148),'f4')*(.62+.45*n)[...,None],rgb);m=np.abs(D+.065)<.026;rgb=np.where(m[...,None],np.array((222,226,230),'f4')*(.75+.25*n)[...,None],rgb)
    sn=np.clip((n*.7+n2*.45-.60)/.10,0,1)*np.clip((.42-a)/.10,0,1);g=(np.abs(D-.115)<.05)*np.clip((n2-.30)/.2,0,1);rgb=mixc(rgb,np.maximum(sn,g*.9),SN*.92);al=np.maximum(al,sn*.85);e=np.clip((np.hypot(u,v)-W/2+2.2)/2.0,0,1);save(rgb,al*(1-e),name)
def waitring(W=5.4,name='xe_waitring',seed=205):
    """가로등 아래 기다린 자리: 한 사람이 서성여 눈이 둥글게 녹고 다져졌다. 구두 자국이 빙 돌고 옅은 물기가 등빛을 받는다"""
    im,d,k=_aa(W,W);r=np.random.RandomState(seed)
    for i in range(23):
        a=i*6.2832/23+r.normal(0,.04);R=1.62+r.normal(0,.10);side=1 if i%2 else -1;_sole(d,k,W/2+(R+side*.11)*math.cos(a),W/2+(R+side*.11)*math.sin(a),a+1.5708+r.normal(0,.12),1.45,(58,66,80,235),1,side)
    for i in range(9): a=r.uniform(0,6.28);R=r.uniform(.4,1.1);_sole(d,k,W/2+R*math.cos(a),W/2+R*math.sin(a),r.uniform(0,6.28),1.4,(62,70,84,190),1,1 if i%2 else -1)
    w,h,x,y=_grid(W,W);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');f=a[...,3]/255;n=noise(w,h,36,seed);n2=noise(w,h,12,seed+1);q=np.hypot(x-W/2,y-W/2)+.34*(n-.5)+.12*(n2-.5);m=np.clip((2.05-q)/.22,0,1);rim=np.exp(-((q-2.16)/.13)**2);rgb=np.array((108,120,138),'f4')*(.80+.30*n)[...,None];wet=np.clip((1.3-q)/1.0,0,1)*np.clip((n2-.4)/.3,0,1);rgb=mixc(rgb,wet*.45,(216,196,150));rgb=mixc(rgb,f*.85,(50,57,70));dl=np.clip(((x-W/2)+(y-W/2))/W,-1,1);rgb=mixc(rgb,rim*np.clip(.75+dl,0,1),SN*1.05);save(rgb,np.clip(np.maximum(m*.74,rim*.80),0,1),name)
def ashrail(d=8.0,name='xe_ashrail',k=46,seed=209,v=0):
    """불길에 휜 외줄 전차 선로(이어 붙인다): 벽돌 길에 박힌 레일 두 줄이 군데군데 물결로 휘고 재가 덮였다"""
    S=d*Z2;W=5.6;w,h,x,q=strip(S,W,k);n=pn(w,h,40,seed);n2=pn(w,h,11,seed+1);n3=pn(w,h,90,seed+2)
    if v: e=np.clip(np.minimum(x,S-x)/1.2,0,1);n,n2,n3=[m0*(1-e)+pn(w,h,c,seed+50+j)*e for j,(m0,c) in enumerate(((n,40),(n2,11),(n3,90)))]
    b,b1=(0*x,0*x) if not v else (.56*np.exp(-((x-.47*S)/.95)**2),.30*np.exp(-((x-.53*S)/.72)**2));D=np.where(np.abs(q-b-.80)<np.abs(q-b1+.80),q-b-.80,q-b1+.80);a=np.abs(D)
    rgb=np.zeros((h,w,3),'f4')+np.array((24,21,21),'f4');bed=np.clip((1.80-np.abs(q)+.5*(n-.5))/.35,0,1);al=bed*.46
    N=round(S/.78);ph=(x/S*N)%1;j=np.floor(x/S*N).astype(int)%N;r=np.random.RandomState(seed+5);tl=r.uniform(-.09,.09,N)[j];ln=r.uniform(1.32,1.58,N)[j];ok=(r.rand(N)>.14)[j];e=np.minimum((.16-np.abs((ph-.5)*.78+tl*q*.5)),(ln-np.abs(q))*1.);sl=np.clip(e/.018,0,1)*ok   # 숯이 된 침목: 몇 개는 다 타서 빠졌다
    gr=.62+.40*n2+.22*np.sin((ph-.5)*46+n*5);rgb=np.where((sl>.02)[...,None],rgb*(1-sl[...,None])+(np.array((74,62,56),'f4')*gr[...,None])*sl[...,None],rgb);up=np.clip(1-np.abs(e-.02)/.02,0,1)*((ph-.5)<0)*ok;rgb=mixc(rgb,up*.5,(128,112,102));al=np.maximum(al,sl*.90);cr=ok*(np.abs((ph*7+q*3+n2*2)%1-.5)<.06)*np.clip((n3-.52)/.1,0,1)*(sl>.6);rgb=mixc(rgb,cr*.9,(214,92,34))
    ash=np.clip((n3*.62+n*.40+.08*n2-.585)/.20,0,1)*np.clip((2.3-np.abs(q)+.5*(n-.5))/.9,0,1);ash=ash*ash*(3-2*ash);rgb=mixc(rgb,ash,np.array((132,127,124),'f4')*1.);rgb=np.where((ash>.4)[...,None],rgb*(.86+.24*n2)[...,None],rgb);al=np.maximum(al,ash*.80)
    rc=ash*.45;m=(a<.21)&(D>-.12);rgb=np.where(m[...,None],rgb*.35,rgb);al=np.where(m,np.maximum(al,.80),al);m=a<.105;rgb=np.where(m[...,None],mixc(np.array((122,74,54),'f4')*(.55+.65*n2)[...,None],rc,(120,114,110)),rgb);m=np.abs(D+.030)<.048;rgb=np.where(m[...,None],np.array((190,174,160),'f4')*(.80+.22*n)[...,None],rgb);al=np.where(a<.105,.95,al)
    if v: ht=np.exp(-((x-.5*S)/.9)**2)*np.exp(-((a-.16)/.05)**2)*np.clip((n2-.35)/.2,0,1);rgb=mixc(rgb,ht,(236,112,38));al=np.maximum(al,ht)
    diag(rgb,al,d+W/Z2+.4,name,k)
def emberseam(W=5.4,H=4.4,name='xe_emberseam',seed=213):
    """아직 식지 않은 자리: 숯이 된 바닥의 갈라진 금 속으로 불씨가 붉다"""
    w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);P=r.uniform(-.1,1.1,(46,2))*(W,H);n=noise(w,h,30,seed);n2=noise(w,h,10,seed+1);d1=np.full((h,w),9.,'f4');d2=d1.copy()
    for a,b in P: d=np.hypot(x+.16*(n-.5)-a,y+.16*(n2-.5)-b);m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));d1=np.where(m,d,d1)
    e=d2-d1;q=np.hypot(u,v)+.42*(n-.5);m=np.clip((.86-q)/.22,0,1);hot=np.clip((.62-q)/.40,0,1);c=np.clip((.075-e)/.045,0,1);rgb=np.array((30,26,26),'f4')*(.7+.6*n2)[...,None];rgb=mixc(rgb,np.clip((.15-e)/.12,0,1)*hot*.55,(116,34,16));rgb=mixc(rgb,c*np.clip(hot*1.6,0,1),(232,98,30));rgb=mixc(rgb,np.clip((.030-e)/.02,0,1)*np.clip(hot*2-.7,0,1),(255,190,96));rgb=mixc(rgb,np.clip((q-.60)/.2,0,1)*np.clip((n2-.4)/.2,0,1),(128,122,118));save(rgb,m*.90*edgef(u,v,.05),name)
def whitenews(W=4.4,H=3.6,name='xe_whitenews',seed=217):
    """불길 속에서 이것만 타지 않았다: 온전한 신문지 몇 장. 접힌 금과 글줄(읽히지 않는다), 가장자리에 앉은 재"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);L=((1.35,1.30,-18),(2.95,1.25,24),(1.75,2.35,8),(3.05,2.45,-32)) if name=='xe_whitenews' else ((1.5,1.15,38),(2.75,2.10,-12))
    for i,(a,b,g) in enumerate(L):
        pw,ph=1.22,1.58;p=Image.new('RGBA',(int(pw*k),int(ph*k)),(0,0,0,0));q=ImageDraw.Draw(p);c=(212,216,206,220)[i];q.rectangle([.02*k,.02*k,(pw-.02)*k,(ph-.02)*k],fill=(c,c-4,c-14,255));q.rectangle([.10*k,.09*k,(pw-.10)*k,.25*k],fill=(66,62,58,255));q.rectangle([.14*k,.13*k,(pw*.62)*k,.21*k],fill=(c-20,c-24,c-32,255))
        for z in range(3):
            x0=.10+z*(pw-.16)/3;x1=x0+(pw-.16)/3-.05
            for j in range(19):
                y=.33+j*.061
                if z==1 and 3<=j<=9: continue
                q.line([(x0*k,y*k),((x1-(r.uniform(.05,.2) if r.rand()<.15 else 0))*k,y*k)],fill=(112,106,98,255),width=int(.022*k))
        x0=.10+(pw-.16)/3;q.rectangle([x0*k,.50*k,(x0+(pw-.16)/3-.05)*k,.90*k],fill=(120,114,106,255));q.line([(0,ph/2*k),(pw*k,ph/2*k)],fill=(c-46,c-50,c-58,255),width=int(.018*k));q.rectangle([.02*k,(ph/2+.01)*k,(pw-.02)*k,(ph/2+.05)*k],fill=(255,255,250,60))
        sh=Image.new('RGBA',p.size,(8,7,7,0));sh.putalpha(p.split()[3].point(lambda v:int(v*.62)))
        for zz,o in((sh,.05),(p,0)): zz=zz.rotate(g,expand=True,resample=Image.BICUBIC);im.alpha_composite(zz,(max(0,int((a+o)*k-zz.width/2)),max(0,int((b+o)*k-zz.height/2))))
    _im(im,W,H,name,seed,.86,.97,20)
def bez(p0,p1,p2,p3,n=90): t=np.linspace(0,1,n)[:,None];p0,p1,p2,p3=[np.array(p,'f8') for p in(p0,p1,p2,p3)];return (1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3
DOOR5=bez((17,17),(15.3,15.3),(15.0,11.0),(15.0,4.9))                      # S-05 눈길: 이음 자리(17)에서 불 켜진 집 문 앞까지
DOOR6=np.vstack([[(25,25),(22.5,22.5)],bez((20,20),(16.4,16.4),(13.2,12.0),(13.2,5.9))])      # S-06 궤도: 이음 자리(25)에서 벙커 문 앞까지
def along(X,Y,P):
    """굽은 길 P 를 따라간 거리 s, 길 가운데에서 옆으로 벗어난 칸 v(화면 왼쪽이 +), 가장 가까운 거리. 첫 점보다 뒤쪽(아래)은 s 가 음수"""
    best=np.full(X.shape,1e9,'f4');s=np.zeros(X.shape,'f4');v=np.zeros(X.shape,'f4');L=0
    for i,((ax,ay),(bx,by)) in enumerate(zip(P[:-1],P[1:])):
        dx,dy=bx-ax,by-ay;l=math.hypot(dx,dy);dx/=l;dy/=l;t=(X-ax)*dx+(Y-ay)*dy;tc=np.clip(t,-9 if i==0 else 0,l if i<len(P)-2 else 9);d=np.hypot(X-ax-tc*dx,Y-ay-tc*dy);m=d<best-1e-6;best=np.where(m,d,best);s=np.where(m,L+tc,s);v=np.where(m,(X-ax)*dy-(Y-ay)*dx,v);L+=l
    return s,v,best,L
def bend(strip_,k,P,box,name,fade=1.2):
    """이어 붙이는 띠 그림(한 바퀴 S)을 굽은 길 P 에 그대로 감는다. 첫 점은 곧은 토막의 앞끝이라 무늬가 끊기지 않는다. box = 놓이는 자리(x0,y0,너비)"""
    rgb,al=strip_;h,w=al.shape;x0,y0,B=box;N=int(B*k);Y,X=np.mgrid[0:N,0:N].astype('f4')/k;s,v,_,L=along(X+x0,Y+y0,P);a=(-s)%(w/k)*k;q=(v+h/k/2)*k;p=np.dstack([rgb*al[...,None],al*255]).astype('f4');p=np.concatenate([p,p[:,:4]],1);o=cv2.remap(p,a.astype('f4'),q.astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
    A=np.clip(o[...,3]/255,0,.996);c=np.where(A[...,None]>.004,o[...,:3]/np.maximum(A,.004)[...,None],0);e=(int(.07*k)+1)/k;g=np.clip((s+e)/(2*e),0,1);A=1-(1-A)**g;A*=np.clip((L-s)/fade,0,1);save(c,A,name)
def steps(name,TR,d=8.0,k=46,seed=221):
    """눈 치운 자갈길 위에 희게 찍힌 발자국(이어 붙인다). TR=(옆자리, 크기, 보폭, 좌우 벌림, 굽, 흔들림, 위상)"""
    S=d*Z2;W=4.2;w,h,x,q=strip(S,W,k);S2=3;K2=k*S2;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));D=ImageDraw.Draw(im);r=np.random.RandomState(seed);n=pn(w,h,26,seed)
    for b,sz,st,sp,heel,am,ph in TR:
        m=2*round(S/st/2);st=S/m;off=r.uniform(.2,.8)*st
        for i in range(m):
            a=(off+i*st)%S;g=1 if i%2 else -1;y=am*math.sin(a/S*6.2832+ph);t=math.pi+math.atan(am*math.cos(a/S*6.2832+ph)*6.2832/S)+r.normal(0,.05)
            for a_ in(a-S,a,a+S):
                if -.6<a_<S+.6: _sole(D,K2,a_+.045,W/2+b+y+g*sp+.045,t,sz*1.04,(12,14,24,170),heel,g);_sole(D,K2,a_,W/2+b+y+g*sp,t,sz,(204,210,230,240),heel,g)          # 젖은 자갈 위라 밑창에 묻어 온 눈이 희게 찍힌다
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');A=a[...,3]/255*(.72+.28*n)
    if name=='xe_onesteps': bend((a[...,:3],A),k,DOOR5,(9.0,3.4,15.0),'xe_stepsdoor',.5)                 # 마지막 발자국은 불 켜진 문 앞까지
    diag(a[...,:3],A,d+W/Z2+.2,name,k,ext=1)
def impact(W=23,k=40,name='xe_impact',seed=227):
    """추락 구덩이: 가운데는 검게 녹아 유리처럼 굳었고 둘레로 갈라진 틈이 뻗는다. 밀려 솟은 바닥 조각이 테를 이룬다"""
    w=h=int(W*k);y,x=np.mgrid[0:h,0:w].astype('f4')/k;u,v=x-W/2,y-W/2;n=noise(w,h,60,seed);n2=noise(w,h,20,seed+1);n3=noise(w,h,7,seed+2);q=np.hypot(u,v);g=np.arctan2(v,u);r=np.random.RandomState(seed);R0=5.6+1.3*(n-.5)+.5*(n2-.5)
    m=np.clip((R0-q)/.18,0,1);dp=np.clip(1-q/R0,0,1);li=(u+v)/np.maximum(q,.1)/1.414;rgb=np.array((52,48,50),'f4')*(.55+.5*n2+.35*n3)[...,None]*(1-.35*dp)[...,None]*(1+.50*li*np.clip(1-dp*2.2,0,1))[...,None];gl=np.clip((.62-q/R0)/.30,0,1);rgb=mixc(rgb,gl*.85,np.array((20,24,32),'f4'));str_=np.exp(-((((u-v)*.5+1.4*(n-.5))%1.7-.85)/.16)**2)*gl*np.clip((n2-.35)/.3,0,1);rgb=mixc(rgb,str_*.50,(112,138,160))
    inner=np.exp(-((q-R0+.12)/.16)**2)*np.clip(-li,0,1);rgb=rgb*(1-.75*inner)[...,None];so=np.clip((R0+3.2+1.6*(n-.5)-q)/3.0,0,1);al=np.maximum(m*.97,so*.52);rgb=np.where((m>.02)[...,None],rgb,np.array((16,16,19),'f4'))
    S2=2;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));d=ImageDraw.Draw(im);K2=k*S2;P=lambda a,b:((a+W/2)*K2,(b+W/2)*K2)
    for i in range(13):                                    # 밖으로 뻗는 틈
        a=i*6.2832/13+r.uniform(-.16,.16);l=5.0;L=r.uniform(8.4,11.0);p=[(l*math.cos(a),l*math.sin(a))]
        while l<L: l+=r.uniform(.4,.9);a+=r.uniform(-.09,.09);p.append((l*math.cos(a),l*math.sin(a)))
        for j in range(len(p)-1): wd=.30*(1-j/len(p))+.04;d.line([P(p[j][0]+.05,p[j][1]+.05),P(p[j+1][0]+.05,p[j+1][1]+.05)],fill=(122,124,128,150),width=int((wd+.06)*K2));d.line([P(*p[j]),P(*p[j+1])],fill=(9,9,12,250),width=int(wd*K2));e=wd*K2/2;c=P(*p[j+1]);d.ellipse([c[0]-e,c[1]-e,c[0]+e,c[1]+e],fill=(9,9,12,250))
        if len(p)>4: b=a+r.choice((-1,1))*.7;z=p[len(p)//2];d.line([P(*z),P(z[0]+1.1*math.cos(b),z[1]+1.1*math.sin(b))],fill=(9,9,12,230),width=int(.07*K2))
    for i in range(210):                                   # 테에 솟은 바닥 조각
        a=r.uniform(0,6.2832);l=5.55+r.normal(0,.40)+(abs(r.normal(0,1.6)) if r.rand()<.3 else 0);s=r.uniform(.12,.46)*(1 if l<6.6 else .5);cx,cy=l*math.cos(a),l*math.sin(a);t=r.uniform(0,6.28);N=r.randint(4,6);p=[(cx+s*r.uniform(.7,1.15)*math.cos(t+j*6.2832/N),cy+s*r.uniform(.7,1.15)*math.sin(t+j*6.2832/N)) for j in range(N)];c=int(r.uniform(74,122));d.polygon([P(a_+.09,b_+.11) for a_,b_ in p],fill=(8,8,10,190));d.polygon([P(a_+.03,b_+.05) for a_,b_ in p],fill=(c//2,c//2,c//2+3,255));d.polygon([P(*z) for z in p],fill=(c,c+1,c+5,255));mi=min(range(N),key=lambda j:p[j][0]+p[j][1]);d.line([P(*p[mi-1]),P(*p[mi]),P(*p[(mi+1)%N])],fill=(c+46,c+48,c+52,255),width=int(.025*K2))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');A=a[...,3]/255;rgb=rgb*(1-A[...,None])+np.where((A>.01)[...,None],a[...,:3],0)*A[...,None];save(rgb,np.maximum(al,A)*np.clip((W/2-q)/.5,0,1),name)
def glassfall(W=4.6,H=3.8,name='xe_glassfall',seed=231):
    """비처럼 쏟아진 유리 조각: 큰 조각은 하늘빛을 되쏘고 잔 가루가 둘레에 반짝인다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(120):
        q=r.uniform(0,1)**.6;t=r.uniform(0,6.28);a,b=W/2+q*(W/2-.4)*math.cos(t),H/2+q*(H/2-.4)*math.sin(t);s=r.choice((.05,.09,.17,.27),p=(.45,.3,.17,.08));g=r.uniform(0,6.28);N=r.randint(3,5);p=[(a+s*r.uniform(.6,1.3)*math.cos(g+j*6.2832/N),b+s*r.uniform(.6,1.3)*math.sin(g+j*6.2832/N)) for j in range(N)];c=[(92,122,140),(124,158,174),(170,198,208),(70,96,114)][r.randint(4)]
        d.polygon([((u+.03)*k,(v+.04)*k) for u,v in p],fill=(6,8,11,150));d.polygon([(u*k,v*k) for u,v in p],fill=(*c,235))
        if s>.08: z=p+p[:1];d.line([(u*k,v*k) for u,v in z],fill=(206,226,232,255),width=int(.014*k));mx=(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2;d.polygon([(p[0][0]*k,p[0][1]*k),(mx[0]*k,mx[1]*k),(p[2][0]*k,p[2][1]*k)],fill=(214,232,238,150))
    _im(im,W,H,name,seed,.82,.95,20)
def belt(d=6.0,name='xe_belt',k=46,seed=235):
    """바닥 높이로 묻힌 멈춘 조립 벨트(이어 붙인다): 고무 마디판, 양옆 쇠 테와 노란 빗금, 판마다 닳은 화살 홈"""
    S=d*Z2;W=5.0;w,h,x,q=strip(S,W,k);n=pn(w,h,40,seed);n2=pn(w,h,12,seed+1);N=round(S/.80);ph=(x/S*N)%1;j=np.floor(x/S*N).astype(int);r=np.random.RandomState(seed);tn=r.uniform(.86,1.12,N+1)[np.clip(j,0,N)];a=np.abs(q)
    rgb=np.array((58,62,64),'f4')*(tn*(.72+.42*n))[...,None];rgb=np.where((ph<.05)[...,None],np.array((14,15,17),'f4'),rgb);rgb=np.where(((ph>.05)&(ph<.09))[...,None],rgb*1.5,rgb);ch=np.abs(((ph-.55)*.8)+.38*a-.22)<.045;rgb=np.where((ch&(a<.95))[...,None],rgb*.52,rgb);rb=(np.abs((q/.21)%1-.5)<.14)&(a>1.0);rgb=np.where(rb[...,None],rgb*.74,rgb);sc=np.clip((n2-.60)/.1,0,1)*np.clip((n-.45)/.2,0,1);rgb=mixc(rgb,sc*.32,(134,136,132))
    fr=(a>1.92);rgb=np.where(fr[...,None],np.array((112,120,120),'f4')*(.66+.40*n)[...,None],rgb);rgb=np.where((np.abs(a-1.94)<.035)[...,None],np.array((12,13,15),'f4'),rgb);hz=(a>2.06)&(a<2.32);st=((x/S*round(S/.52)+a*1.1)%1)<.5;wear=np.clip((n2*.6+n*.5-.32)/.15,0,1);rgb=np.where((hz&st)[...,None],rgb*(1-wear[...,None]*.85)+np.array((172,136,46),'f4')*.85*wear[...,None],np.where(hz[...,None],rgb*(1-wear[...,None]*.6),rgb));bo=np.hypot((ph-.5)*.8,a-2.41)<.045;rgb=np.where(bo[...,None],np.array((40,44,46),'f4'),rgb);rgb=np.where((np.abs(q+2.47)<.025)[...,None],np.array((176,184,184),'f4'),rgb);rgb=np.where((q>2.44)[...,None],rgb*.5,rgb)
    al=np.clip((2.5-a)/.03,0,1);diag(rgb,al,d+W/Z2+.4,name,k,ext=1)
def tracks(d=8.0,name='xe_tracks',k=46,seed=239):
    """눈밭에 난 무한궤도 자국 두 줄과 그 사이 줄지은 피난 발자국. 어디서나 같은 무늬: 눌린 바닥, 고른 간격의 궤도 이, 양옆으로 밀려 솟은 눈 턱. xe_trackbend 는 같은 무늬가 벙커 문 앞까지 굽어 가는 자리"""
    S=d*Z2;W=5.6;w,h,x,q=strip(S,W,k);n=pw(w,h,30,seed);n2=pw(w,h,7,seed+1);N=round(S/.34);ph=(x/S*N)%1;b=.08*np.sin(x/S*6.2832);v=np.abs(q-b)-1.62;a=np.abs(v);wo=.03*(n2-.5)
    m=np.clip((.47+wo-a)/.03,0,1);slot=np.clip((.17-np.abs(ph-.36))/.05,0,1)*np.clip((.42-a)/.03,0,1)*np.clip((a-.030)/.015,0,1);lit=np.clip((.075-np.abs(ph-.60))/.05,0,1)*np.clip((.42-a)/.03,0,1)*np.clip((a-.030)/.015,0,1)
    rgb=np.array((112,139,152),'f4')*(.90+.16*n+.08*n2)[...,None];rgb=mixc(rgb,slot*.86,(54,78,94));rgb=mixc(rgb,lit*.62,(192,214,220));wall=np.clip((a-.36)/.10,0,1)*m;rgb=mixc(rgb,wall*np.where(q-b-np.sign(q-b)*1.62>0,.30,.62),(48,70,88))      # 왼쪽 턱이 드리운 그늘이 더 짙다
    br=np.clip((pw(w,h,34,seed+5)-.40)/.16,0,1);rim=np.exp(-((a-.58-wo)/(.050+.03*br))**2)*(.30+.70*br);out=np.clip((.92-a)/.22,0,1)*(1-m)*np.clip((a-.62)/.06,0,1);rgb=np.where((m<.5)[...,None],np.where((rim>.30)[...,None],np.array((184,204,212),'f4'),np.array((92,120,138),'f4')),rgb)
    al=np.maximum.reduce([m*(.80+.10*n),rim*.80,out*.30]);S2=3;K2=k*S2;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));D=ImageDraw.Draw(im);r=np.random.RandomState(seed)
    for o,sz,st in((-.48,1.3,.98),(.42,1.05,.82)):
        M=2*round(S/st/2)
        for i in range(M):
            c=(i+.4)*S/M;g=1 if i%2 else -1;an=math.pi+r.normal(0,.06)
            for c_ in(c-S,c,c+S):
                if -.6<c_<S+.6: _sole(D,K2,c_+.04,W/2+o+g*.15+.10*math.sin(c/S*6.2832+o)+.04,an,sz*1.10,(206,224,230,150),0,g);_sole(D,K2,c_,W/2+o+g*.15+.10*math.sin(c/S*6.2832+o),an,sz,(60,84,102,225),0,g)
    e=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');A=e[...,3]/255*.85*(m<.5);rgb=rgb*(1-A[...,None])+np.where((A>.01)[...,None],e[...,:3],0)*A[...,None];al=np.maximum(al,A);bend((rgb,al),k,DOOR6,(5.2,5.1,22.4),'xe_trackbend',.9);diag(rgb,al,d+W/Z2+.3,name,k,ext=1)
def seatring(W=17,k=44,name='xe_seatring',seed=243):
    """둥근 식탁 둘레의 깔개: 검은 바탕에 금실 테, 빈 자리마다 희미한 접시 무늬, 하나만 또렷한 의자 자리"""
    w=h=int(W*k);y,x=np.mgrid[0:h,0:w].astype('f4')/k;u,v=x-W/2,y-W/2;q=np.hypot(u,v);g=np.arctan2(v,u);n=noise(w,h,60,seed);n2=noise(w,h,5,seed+1);R=W/2-.35;m=np.clip((R-q)/.04,0,1);rgb=np.array((52,24,31),'f4')*(.78+.22*n+.24*n2)[...,None];rgb=np.where((q>R-1.15)[...,None],np.array((26,20,25),'f4')*(.8+.4*n2)[...,None],rgb)
    gold=np.array((158,122,64),'f4')*(.66+.5*n2)[...,None];li=(np.abs(q-R+.16)<.040)|(np.abs(q-R+1.02)<.030)|(np.abs(q-R+1.15)<.014);rgb=np.where(li[...,None],gold,rgb);N=36;t=((g/6.2832*N)%1-.5);arc=6.2832*(R-.60)/N;px,py=t*arc,q-(R-.60);leaf=(np.abs(px)/.24+np.abs(py)/.30<1)&(np.abs(px)/.24+np.abs(py)/.30>.62);dot=np.hypot(px,py)<.045;rgb=np.where((leaf|dot)[...,None],gold*.9,rgb)
    for i in range(12):
        a=math.radians(45)+i*6.2832/12;cx,cy=5.75*math.cos(a),5.75*math.sin(a);dd=np.hypot(u-cx,v-cy);on=1. if i==0 else .34
        for z,wd in((.80,.030),(.62,.016)): rgb=mixc(rgb,np.clip((wd-np.abs(dd-z))/.012,0,1)*on,(166,130,72))
    for z,wd in((4.35,.028),(7.0-.1,.0)):
        if wd: rgb=mixc(rgb,np.clip((wd-np.abs(q-z))/.012,0,1)*.8,(150,116,62))
    fr=np.clip((np.abs(((g/6.2832*300)%1)-.5)-.18)/.1,0,1)*((q>R)&(q<R+.20));al=np.maximum(m*.95,fr*.75);rgb=np.where((q>R)[...,None],np.array((150,122,74),'f4')*(.6+.4*n2)[...,None],rgb);rgb*=(1+.10*np.sin(g*24)*.3)[...,None];save(rgb,al,name)
def clothroad(d=8.0,k=46,seed=247):
    """바닥에 끌린 검은 식탁보 길: 비단의 접힌 자국과 은실 가장자리. 열여섯 칸을 한 번에 그려 두 토막(0·1)으로 나누므로 번갈아 놓아도 결이 이어지고 같은 자국이 되풀이되지 않는다.
    xe_clothhead·xe_clothtail 은 위아래 끝 토막: 모서리를 둥글린 레이스 단과 술로 끝난다"""
    S=d*Z2;W=5.0;w,h,x,q=strip(2*S,W,k);w1=w//2;w=w1*2;x,q=x[:,:w],q[:,:w];n=pw(w,h,60,seed);n3=pw(w,h,5,seed+2);t=x/S*6.2832;e=1.95+.07*np.sin(t*3)+.05*np.sin(t*7+1);a=np.abs(q)
    f=.5*np.sin(q*5.2+.9*np.sin(t*2)+.5*np.sin(t*2.5))+.5*np.sin(q*2.1-1.1*np.sin(t*.5+1)+n*2);hl=np.clip(f-.62,0,1)*np.clip((n-.40)/.3,0,1);ec=int(.07*k)+1
    def art(D_,ph,ph2,end,end_=1):
        """D_ 가장자리까지의 거리(안쪽이 음수), ph 무늬 자리(0..1), ph2 술 자리"""
        rgb=np.array((40,39,52),'f4')*(.86+.30*f*np.clip(n*1.4,0,1)+.12*n3)[...,None];rgb=mixc(rgb,hl*.55,(96,100,128));m=np.clip(-D_/.03,0,1)
        band=np.clip((D_+1.02)/.05,0,1)*end;rgb=mixc(rgb,band*.55,(70,70,86))                                          # 끝단은 레이스 바탕
        for z,wd,c in((-.16,.022,(168,172,188)),(-.30,.011,(120,124,146)),*(((-1.02,.020,(150,154,172)),) if end_ else ())): rgb=mixc(rgb,np.clip((wd-np.abs(D_-z))/.012,0,1)*.9*(1 if z>-.9 else end),c)
        s_=np.abs(ph)*.55/.12+np.abs(D_+.52)/.16;rgb=mixc(rgb,((s_<1)&(s_>.55))*.65,(136,140,160))
        if end_:                                                                                              # 부챗살 레이스
            rr=np.hypot(ph*.55,D_+1.0);an=np.arctan2(D_+1.0,ph*.55);on=(D_>-1.0)*end;z=np.maximum.reduce([np.clip((.013-np.abs(rr-R))/.010,0,1) for R in(.12,.235,.262)]+[np.clip((.010-np.abs(((an/math.pi*7)%1)-.5)*rr*math.pi/7)/.010,0,1)*(rr<.235)*(rr>.12)]);rgb=mixc(rgb,z*on*.85,(166,170,190))
        fl=.13+.24*end;fr=(ph2<.5)&(D_>0)&(D_<fl);sh=np.clip((.28+.20*end-D_)/.28,0,1)*(1-m)
        rgb=np.where((m<.5)[...,None],np.where(fr[...,None],np.array((134,138,156),'f4')*(1-.35*np.clip(D_/.37,0,1)*end)[...,None],np.array((6,6,10),'f4')),rgb);return np.maximum.reduce([m*.96,sh*.45,fr*.8]),rgb
    xw=np.where(x>1.5*S,x-2*S,x);N=round(S/.55);ph=(x/S*N)%1-.5;ph2=(x/S*round(S/.055))%1;al,rgb=art(a-e,ph,ph2,0,0)
    def cut(rgb,al,i,name,L=0,R_=0):
        """토막 i 를 잘라 옆 토막과 겹치는 자리는 짙기를 나눠 갖게 한다(diag 의 ext 와 같은 법). L·R_ 가 1 이면 그쪽은 이어지지 않는 끝"""
        ix=np.arange(i*w1-ec,(i+1)*w1+ec)%w;g=(np.arange(2*ec)+.5)/(2*ec);A=np.minimum(al[:,ix],.996);A[:,:2*ec]=0 if L else 1-(1-A[:,:2*ec])**g;A[:,-2*ec:]=0 if R_ else 1-(1-A[:,-2*ec:])**(1-g);diag(rgb[:,ix],A,d+W/Z2+.4,name,k)
    cut(rgb,al,0,'xe_clothroad0');cut(rgb,al,1,'xe_clothroad1')
    for name,i,u in(('xe_clothhead',0,xw),('xe_clothtail',0,S-xw)):                                                     # 끝 토막: 길 자리 .95 에서 둥글게 끝난다
        r=.62;X0=.95+.05*np.cos(q*11.4);dx=X0+r-u;dy=a-(e-r);D_=np.where((dx>0)&(dy>0),np.hypot(np.maximum(dx,0),np.maximum(dy,0))-r,np.maximum(dx,dy)-r);side=np.clip((dx-dy)/.35+.5,0,1);pq=((q/.55)%1)-.5;end=side*np.clip((3.2-u)/.6,0,1)
        al2,rgb2=art(D_,np.where(side>.5,pq,ph),np.where(side>.5,(q/.085)%1,ph2),end);cut(rgb2,al2,i,name,L=name=='xe_clothhead',R_=name=='xe_clothtail')
def shards(W=4.4,H=3.6,name='xe_shards',seed=251):
    """깨진 거울 조각: 크고 뾰족한 조각마다 다른 쪽 빛이 비친다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);L=[]
    while len(L)<44:
        q=r.uniform(0,1)**.7;t=r.uniform(0,6.28);s=r.choice((.08,.15,.27,.40),p=(.45,.27,.18,.10));a,b=W/2+q*(W/2-.5)*math.cos(t),H/2+q*(H/2-.5)*math.sin(t)
        if all(math.hypot(a-p,b-z)>(s+g)*.62 for p,z,g in L): L.append((a,b,s))
    for a,b,s in L:
        g=r.uniform(0,6.28);N=r.randint(3,6);p=[(a+s*r.uniform(.55,1.35)*math.cos(g+j*6.2832/N),b+s*r.uniform(.55,1.35)*math.sin(g+j*6.2832/N)) for j in range(N)];c=[(108,128,148),(150,170,186),(78,98,120),(184,198,208)][r.randint(4)];d.polygon([((u+.04)*k,(v+.05)*k) for u,v in p],fill=(6,8,12,170));d.polygon([((u+.012)*k,(v+.018)*k) for u,v in p],fill=(40,50,62,255));d.polygon([(u*k,v*k) for u,v in p],fill=(*c,255))
        if s>.12: z=r.randint(N);m1=[(p[z][0]*.5+p[(z+1)%N][0]*.5,p[z][1]*.5+p[(z+1)%N][1]*.5),p[(z+1)%N],p[(z+2)%N]];d.polygon([(u*k,v*k) for u,v in m1],fill=tuple(min(255,int(v*1.32)) for v in c)+(255,));d.line([(u*k,v*k) for u,v in p+p[:1]],fill=(226,236,242,255),width=int(.012*k))
    _im(im,W,H,name,seed,.86,.96,18)
def _me(K0=170):
    """바닥에 비칠 사람의 정면 그림(바로 선 채, 머리 길이 = 1, 키 7.2): 깃 선 외투, 셔츠와 넥타이, 바지와 구두. 빛은 왼쪽 위. (rgb, alpha) 를 돌려준다"""
    W,H=int(3.6*K0),int(7.8*K0);O=np.zeros((H,W,3),'f4');A=np.zeros((H,W),'f4');yy,xx=np.mgrid[0:H,0:W].astype('f4')/K0;xx=xx-1.8;yy=yy-.3
    def sp(P,n=12):
        P=np.array(P,'f8');N=len(P);o=[]
        for i in range(N):
            a,b,c,d=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N];t=np.linspace(0,1,n,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        return np.vstack(o)
    def lay(P,c,R,smooth=1,fold=None,k=1.0,amb=.50):
        """모양 하나: 둥근 정도 R, 주름 fold(높이 더하기), k 명암 세기"""
        im=Image.new('L',(W*2,H*2),0);q=sp(P) if smooth else np.array(P,'f8');ImageDraw.Draw(im).polygon([((u+1.8)*K0*2,(v+.3)*K0*2) for u,v in q],fill=255);m=np.asarray(im.resize((W,H),Image.LANCZOS)).astype('f4')/255
        d=cv2.distanceTransform((m>.5).astype('u1'),cv2.DIST_L2,5)/K0;z=np.clip(d/R,0,1);h=R*np.sqrt(np.maximum(0,1-(1-z)**2))
        if fold is not None: h=h+fold
        h=cv2.GaussianBlur(h.astype('f4'),(0,0),.018*K0);gy,gx=np.gradient(h*K0);nz=1/np.sqrt(gx*gx+gy*gy+1);l=np.clip((-gx*-.52+-gy*-.50+.69)*nz,0,1.2);sh=(amb+(1.42-amb)*l*k+(1-k)*.5);col=np.array(c,'f4')*sh[...,None];col=np.clip(col,0,255)
        edge=np.clip(1-d/.018,0,1)*(m>.02);col=col*(1-.45*edge)[...,None];nonlocal O,A;O=O*(1-m[...,None])+col*m[...,None];A=np.maximum(A,m)
    rg=lambda P,w,a:sum(a_*np.exp(-(np.minimum.reduce([np.hypot(xx-ax-(t:=np.clip(((xx-ax)*(bx-ax)+(yy-ay)*(by-ay))/max(1e-6,(bx-ax)**2+(by-ay)**2),0,1))*(bx-ax),yy-ay-t*(by-ay)) for (ax,ay),(bx,by) in zip(Q[:-1],Q[1:])])/w)**2) for Q,a_ in zip(P,a))
    for g in(-1,1):                                                      # 구두와 바지
        lay([(g*.10,6.78),(g*.52,6.74),(g*.66,7.02),(g*.62,7.20),(g*.34,7.24),(g*.10,7.16)],(52,60,74),.16,amb=.35)
        lay([(g*.03,4.5),(g*.74,4.5),(g*.70,5.6),(g*.58,6.92),(g*.12,6.95),(g*.08,5.6)],(82,96,116),.34,fold=rg([[(g*.36,5.0),(g*.35,6.85)],[(g*.62,6.5),(g*.16,6.62)],[(g*.60,6.74),(g*.18,6.80)]],.035,(.05,.03,.03)))
    F=rg([[(-.52,2.9),(-.66,3.9),(-.74,5.2)],[(-.22,3.1),(-.30,4.2),(-.34,5.25)],[(.40,3.0),(.52,4.1),(.60,5.2)],[(.78,3.4),(.86,4.4),(.92,5.1)],[(-.70,2.72),(-.20,2.86),(.0,2.84)],[(.70,2.70),(.30,2.88),(.08,2.86)],[(-.62,2.2),(-.34,2.5)],[(.62,2.2),(.36,2.5)]],.060,(.085,.075,.085,.07,.045,.045,.03,.03))
    lay([(-.34,1.30),(-.84,1.50),(-1.02,1.86),(-.86,2.8),(-.98,3.9),(-1.12,5.20),(-.55,5.32),(.0,5.24),(.55,5.33),(1.12,5.20),(.98,3.9),(.86,2.8),(1.02,1.86),(.84,1.50),(.34,1.30)],(106,124,148),.62,fold=F)
    lay([(.02,2.60),(.10,3.6),(.16,5.26),(.05,5.27),(.03,3.6),(-.02,2.62)],(38,46,58),.05,k=.3)                               # 앞여밈
    for v in(3.0,3.42,3.84): lay([(.19+.055*math.cos(a),v+.055*math.sin(a)) for a in np.arange(0,6.28,.6)],(128,142,162),.05)
    for g in(-1,1):                                                      # 소매와 손
        lay([(g*1.02,3.90),(g*1.31,3.90),(g*1.36,4.20),(g*1.30,4.52),(g*1.20,4.70),(g*1.09,4.62),(g*1.03,4.30)],(116,126,140),.13,fold=-rg([[(g*1.12,4.36),(g*1.14,4.66)],[(g*1.19,4.34),(g*1.22,4.68)],[(g*1.26,4.34),(g*1.28,4.60)]],.022,(.05,.05,.05)))
        lay([(g*1.05,4.02),(g*1.00,4.18),(g*.97,4.40),(g*1.03,4.44),(g*1.09,4.24)],(110,120,134),.06)                 # 엄지
        lay([(g*.80,1.50),(g*1.08,1.62),(g*1.24,2.1),(g*1.33,3.0),(g*1.33,3.98),(g*1.00,4.02),(g*.97,3.1),(g*.86,2.3)],(112,130,154),.19,fold=rg([[(g*1.26,2.72),(g*.98,2.86)],[(g*1.28,2.98),(g*1.0,3.02)],[(g*1.22,2.3),(g*.98,2.5)],[(g*1.31,3.72),(g*1.01,3.74)],[(g*1.16,1.86),(g*.92,2.12)],[(g*1.30,3.30),(g*1.05,3.20)],[(g*1.04,3.42),(g*1.28,3.52)]],.042,(.085,.080,.06,.055,.05,.06,.05)))
        lay([(g*.985,3.80),(g*1.345,3.77),(g*1.345,3.97),(g*.99,4.01)],(84,98,120),.05,smooth=0)                          # 소맷부리
    lay([(-.30,1.18),(.30,1.18),(.16,1.9),(.0,2.62),(-.16,1.9)],(214,224,234),.3,smooth=0,k=.5)                             # 셔츠
    lay([(-.07,1.42),(.07,1.42),(.10,1.95),(.0,2.58),(-.10,1.95)],(58,66,84),.08,smooth=0)
    lay([(-.20,.92),(.20,.92),(.24,1.28),(.0,1.46),(-.24,1.28)],(160,174,188),.2)                                          # 목
    for g in(-1,1): lay([(g*.22,1.06),(g*.40,1.18),(g*.72,1.62),(g*.56,1.74),(g*.64,1.90),(g*.03,2.72),(g*.12,2.0),(g*.26,1.40)],(130,148,172),.12,smooth=0)     # 깃
    lay([(-.38,.45),(-.36,.18),(-.18,.0),(.18,.0),(.36,.18),(.38,.45),(.33,.80),(.15,1.06),(-.15,1.06),(-.33,.80)],(184,196,208),.40,fold=-rg([[(-.22,.50),(-.09,.52)],[(.09,.52),(.22,.50)],[(-.08,.84),(.08,.84)]],.055,(.05,.05,.025))+rg([[(0,.50),(0,.70)]],.04,(.035,)))
    lay([(-.41,.56),(-.44,.20),(-.24,-.10),(.10,-.14),(.38,.04),(.44,.34),(.40,.56),(.33,.36),(.16,.24),(-.06,.30),(-.28,.24),(-.34,.40)],(58,68,84),.20,fold=rg([[(-.30,.0),(-.36,.36)],[(-.05,-.06),(-.16,.22)],[(.18,-.06),(.22,.20)]],.04,(.03,.03,.03)))
    return O,A
def myshade(j,W=10.4,k=46,seed=255):
    """닦은 돌바닥에 비친 나. 서 있는 이는 보이지 않고 비친 모습만 거꾸로 누웠다: 발끝은 또렷하고 머리로 갈수록 물에 풀리듯 흐려진다.
    0 세 갈래로 어긋났다 · 1 둘로 겹쳐 흔들린다 · 2 하나로 또렷하다. 놓이는 자리는 W 칸 네모"""
    rgb,A=_me();K0=170;U=.76;N=int(W*k);y,x=np.mgrid[0:N,0:N].astype('f4')/k-W/2;u=(x-y)/Z2;v=(x+y)/Z2*.512;n=noise(N,N,26,seed+j);nb=noise(N,N,70,seed+9);gr=_an(N,N,5,seed+20,0,9,.7)     # gr: 돌결을 따라 길게 누운 옅은 결
    out=np.zeros((N,N,3),'f4');al=np.zeros((N,N),'f4');fy=7.2-(v+2.72)/U                                                   # 위가 발(7.2), 아래가 머리(0)
    far=np.clip(1-fy/7.2,0,1);P=np.dstack([rgb*A[...,None],A*255]).astype('f4');L=[P]+[cv2.GaussianBlur(P,(0,0),q*K0) for q in(.022,.055,.11)]
    for ox,oy,am,half in {0:((-.26,-.16,.86,(-9,-.38)),(.02,.20,.94,(-.35,.40)),(.32,-.06,.84,(.43,9))),1:((-.20,.0,.66,None),(.24,.10,.60,None)),2:((0,0,1,None),)}[j]:
        wv=(.006+.034*far)*np.sin(fy*4.6+5*(nb-.5)+ox*4)*(1 if j<2 else .5);fx=(u-ox)/U+wv/U;fy_=fy-oy/U;mx=((fx+1.8)*K0).astype('f4');my=((fy_+.3)*K0).astype('f4');q=np.clip(far*(2.4 if j==2 else 3.0)-(.35 if j==2 else .0),0,2.999);lo=np.floor(q).astype(int);fr=q-lo;S_=[cv2.remap(im,mx,my,cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT) for im in L];G=np.zeros((N,N,4),'f4')
        for t in range(4): G+=S_[t]*((lo==t)*(1-fr)+(lo==t-1)*fr)[...,None]
        a=G[...,3]/255*am
        if half: a*=np.clip((fx-half[0]-.05*np.sin(fy*3.1))/.03,0,1)*np.clip((half[1]+.05*np.sin(fy*3.1)-fx)/.03,0,1)
        c=np.where(a[...,None]>.004,G[...,:3]/np.maximum(G[...,3:]/255,.004),0);al2=a+al*(1-a);out=np.where(al2[...,None]>.004,(c*a[...,None]+out*(al*(1-a))[...,None])/np.maximum(al2,.004)[...,None],0);al=al2
    f=np.interp(fy,[-.6,1.0,3.0,5.5,7.3],[.40,.58,.74,.86,.94]);out=mixc(np.clip((out-124)*1.32+147,14,250),np.full((N,N),.08,'f4'),(196,214,230));out*=(.95+.10*nb)[...,None];rim=np.exp(-((v+2.78)/.05)**2-((np.abs(u)-.26)/.20)**2)*.55*(j==2)
    al=np.clip(al*f*(.95+.07*(n-.5)+.10*(gr-.5)),0,.93);out=mixc(out,rim,(236,244,250));save(out,np.maximum(al,rim),'xe_myshade%d'%j)
def relicpool(W=7.2,name='xe_relicpool',seed=261):
    """유품이 바닥에 떨군 빛 웅덩이(흰 그림: 구역에서 물들인다). 여섯 갈래로 옅게 번진다"""
    w,h,x,y=_grid(W,W);u,v=x-W/2,y-W/2;q=np.hypot(u,v);g=np.arctan2(v,u);n=noise(w,h,40,seed);m=np.clip(1-q/(3.1+.35*np.cos(g*6)+.4*(n-.5)),0,1);m=m**1.3;ring=np.exp(-((q-2.35-.16*np.cos(g*6))/.05)**2)*.42+np.exp(-((q-1.62)/.035)**2)*.30;save(np.zeros((h,w,3),'f4')+np.array((255,255,255),'f4'),np.clip(m*.56,0,.8),name)
def _an(w,h,c,seed,ang,sx,sy):
    """한쪽으로 길게 늘인 얼룩: ang 방향으로 sx 배, 옆으로 sy 배"""
    b=noise(w,h,max(2,int(c)),seed);y,x=np.mgrid[0:h,0:w].astype('f4');a,q=math.cos(ang),math.sin(ang);return cv2.remap(b.astype('f4'),(x*a+y*q)/sx,(y*a-x*q)/sy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def _floor(zid,k):
    """구역 바닥 칸(3..67)을 k 픽셀 그림으로: 바닥이면 1, 벽까지의 거리(칸)"""
    import json;m=np.zeros((64,64),'u1')
    for a,b in json.load(open(__file__.replace('decals_xe.py','cells38.json')))[zid]['cells']: m[b-3,a-3]=1
    M=cv2.resize(m,(64*k,64*k),interpolation=cv2.INTER_NEAREST);return M,cv2.distanceTransform(M,cv2.DIST_L2,5)/k
def sm01(t): t=np.clip(t,0,1);return t*t*(3-2*t)
def wetroad(rgb,al,eg,x,y,n,n2,n3,k,sd):
    """눈을 치운 길: 젖은 자갈, 틈의 녹다 만 눈, 양옆에 밀려 솟은 눈 턱(빛은 왼쪽 위에서)"""
    c=.27;h,w=x.shape;gx=np.floor(x/c).astype(int);gy=np.floor(y/c).astype(int);G=int(75/c);r=np.random.RandomState(sd+31);jx,jy,tn=r.uniform(.12,.88,(G,G)),r.uniform(.12,.88,(G,G)),r.uniform(0,1,(G,G));f1=np.full((h,w),9.,'f4');f2=f1.copy();ox=np.zeros((h,w),'f4');oy=ox.copy();tone=ox.copy()
    for a in(-1,0,1):
        for b in(-1,0,1):
            u=gx+a;v=gy+b;dx=x-(u+jx[v,u])*c;dy=y-(v+jy[v,u])*c;d=np.hypot(dx,dy);m=d<f1;f2=np.where(m,f1,np.minimum(f2,d));ox=np.where(m,dx,ox);oy=np.where(m,dy,oy);tone=np.where(m,tn[v,u],tone);f1=np.where(m,d,f1)
    gap=np.clip((f2-f1)/(c*.30),0,1);st=np.array((82,84,98),'f4')*(.58+.62*tone)[...,None];st=np.where((tone>.80)[...,None],np.array((108,98,94),'f4')*(.75+.35*n3)[...,None],st);li=np.clip(-(ox+oy)/(c*.55),-1,1);st=st*(1+.42*li)[...,None];wet=np.clip((n-.44)/.16,0,1);st=mixc(st,wet*.45,(44,52,76));sp=(np.hypot(ox+c*.16,oy+c*.16)<c*(.07+.05*wet))&(tone>.35);st=mixc(st,sp*(.35+.55*wet),(196,206,232));st=st*(.30+.70*gap)[...,None]
    sl=np.clip((n2-.60)/.08,0,1)*np.clip(1-wet*.8,0,1);st=mixc(st,sl*(.55+.45*(1-gap)),(150,152,174))                         # 틈에 남은 눈
    core=np.clip(-eg/.05,0,1);gy_,gx_=np.gradient(cv2.GaussianBlur(eg.astype('f4'),(0,0),.10*k));g=np.maximum(np.hypot(gx_,gy_),1e-4);face=(gx_+gy_)/g/1.414                 # +1: 오른쪽 아래 턱(빛을 받는 안쪽 면) · -1: 왼쪽 위 턱(길에 그늘을 드리운다)
    st=st*(1-(np.clip((eg+.50)/.50,0,1)*np.clip(.42-.40*face,0,1)))[...,None]
    br=np.clip((noise(w,h,int(1.1*k),sd+37)-.38)/.16,0,1);lip=np.exp(-((eg-.15)/(.045+.10*n2+.03*br))**2)*(.41+.59*br);back=np.exp(-((eg-.62)/.20)**2);rgb=mixc(rgb,back*np.clip(.30+.25*face,0,1),(104,102,136));rgb=mixc(rgb,lip*.88,(226,219,228));rgb=rgb*(1-core[...,None])+st*core[...,None];return rgb,np.where(eg<.75,np.maximum(al,.96*np.clip((.75-eg)/.2,0,1)),al)
def blanket(kind,k=26):
    """구역 바닥을 통째로 덮은 눈 한 장. 눈이 주이고, 사람이 다닌 자리만 넓게 풀어지며 맨바닥이 비친다. 벽 밑은 바람이 몰아 도톰하다
    night 경성 밤눈: 묵직하고 푸른 잿빛, 전찻길과 서성인 자리가 녹았다 · dawn 관사 새벽눈: 매끈하고 연보라, 두 사람이 걸은 좁은 길 · auro 유도등 눈밭: 바람이 깎은 결, 초록이 스민 얼음빛"""
    zid={'night':'sz162-S-05-B','dawn':'sz173-S-05-G','auro':'sz173-S-06-G'}[kind];M,dw=_floor(zid,k);w=h=64*k;y,x=np.mgrid[0:h,0:w].astype('f4')/k+3;sd={'night':601,'dawn':621,'auro':641}[kind];C=30.5
    G=lambda a,q:cv2.GaussianBlur(a.astype('f4'),(0,0),q*k);n=noise(w,h,max(2,int(3.2*k)),sd);n2=noise(w,h,max(2,int(.9*k)),sd+1);n3=noise(w,h,max(2,int(.26*k)),sd+2);n4=noise(w,h,max(2,int(3)),sd+3);seg=lambda ax,ay,bx,by:np.hypot(x-ax-(tt:=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2),0,1))*(bx-ax),y-ay-tt*(by-ay));wob=1.5*(n-.5)+.8*(n2-.5)
    if kind=='night':
        base=np.array((126,141,172),'f4');shade=np.array((62,76,108),'f4');hi=np.array((178,192,216),'f4');r=np.hypot(x-C,y-C);tr=np.minimum(np.abs(x-C),np.abs(y-C));a=math.radians(128);wx,wy=C+11.4*math.cos(a),C+11.4*math.sin(a)
        b=np.maximum.reduce([sm01((1.9+wob-tr)/2.0)*(.62+.6*(n2-.3))*sm01((17.5-r)/4),sm01((3.1+wob*.6-np.hypot(x-wx,y-wy))/1.5)*.95,sm01((3.4+wob-r)/2.0)*.9,sm01((.8+wob-seg(62,62,39,39))/1.4)*.62,*[sm01((1.5+wob-np.hypot(x-p,y-q))/1.6)*.7 for p,q in((25.6,7.4),(35.2,7.4),(7.4,26.0),(7.4,35.2))]])
        rid=_an(w,h,2.0*k,sd+5,.5,1.7,.9);H=.55*G(n,.3)+.55*G(rid,.12)+.12*n2;gk=.62
    elif kind=='dawn':
        base=np.array((160,157,177),'f4');shade=np.array((92,92,128),'f4');hi=np.array((214,204,208),'f4');t=(x+y)/2
        way=np.vstack([[(u+.25*math.sin(u*.42)*min(1,(u-17)/5),u-.25*math.sin(u*.42)*min(1,(u-17)/5)) for u in np.arange(67,17,-1.)],DOOR5]);_,_,ds,_=along(x,y,way)
        eg=ds-(1.10+.55*np.clip((t-25)/4,0,1))-(.55*(n-.5)+.42*(n2-.5)+.20*(n3-.5));eg=np.minimum(eg,np.hypot((x-14.9)/1.25,y-5.0)-1.55-(.5*(n2-.5)+.2*(n3-.5)));b=np.zeros((h,w),'f4')       # 다닌 길: 가장자리까지의 거리(안쪽이 음수). 문 앞은 넓게 쓸었다
        rid=_an(w,h,3.0*k,sd+5,-.785,2.6,.8);H=.9*G(rid,.35)+.35*G(n,.4)+.03*n2;gk=.80
    else:
        base=np.array((142,168,176),'f4');shade=np.array((66,98,116),'f4');hi=np.array((214,232,236),'f4');p=(x-y)/math.sqrt(2);t=(x+y)/2;
        L=[lane38(a,d) for a in(22.6,34.0,45.4,56.8) for d in(8,-8)];b=np.maximum.reduce([sm01((2.95+1.5*wob+.9*(n3-.5)-np.hypot(x-a,(y-q)))/2.3)*1.0 for a,q in L])                       # 등불 밑만 녹았다. 궤도 자리는 녹이지 않는다: 자국은 xe_tracks 가 끝까지 같은 무늬로 그린다
        rid=_an(w,h,.62*k,sd+5,.18,4.2,.8);H=.34*G(rid,.05)+.30*G(n,.3)+.05*n2;gk=.62
    big=noise(w,h,int(7*k),sd+7);b=np.maximum(b,sm01((big+.20*(n2-.5)+.05*(n3-.5)-.64)/.34)*{'night':.70,'dawn':.22,'auro':.30}[kind])   # 바람이 걷어 가 얇아진 자리
    dune=G(_an(w,h,int(4.2*k),sd+8,{'night':.35,'dawn':-.785,'auro':.18}[kind],2.4,.9),.5);H=H+1.25*dune
    pile=np.exp(-dw/.95)*(.7+.9*(n-.3));H=H+.55*pile-.30*b;b=b*np.clip(dw/.9-.25,0,1);H=G(H,.04);dy,dx=np.gradient(H);l=np.clip((1.25*dx+.75*dy)*k*gk,-1,1)
    rgb=base*(.90+.10*n3+.05*(n4-.5)+.10*(n-.5))[...,None];rgb=mixc(rgb,np.clip(l,0,1)*.62,hi);rgb=mixc(rgb,np.clip(-l,0,1)*.70,shade);rgb=mixc(rgb,sm01((b-.15)/.5)*.55,shade*.9);rs=np.random.RandomState(sd+9);sp=(rs.rand(h,w)>.9990)&(b<.3);rgb=mixc(rgb,sp*rs.uniform(.15,.7,(h,w)).astype('f4'),np.minimum(255,hi*1.08))
    al=.94-.92*sm01(b*1.02)+.34*(n3-.5)*4*b*(1-np.clip(b,0,1))
    fade=sm01(cv2.distanceTransform(255-M*255,cv2.DIST_L2,5)/k/.35)
    if kind=='dawn':                                                       # 자갈길은 눈 밑에 따로 깐다(xe_gravelway): 눈은 다닌 자리로 갈수록 얇아져 밑의 길이 드러난다
        rgb,_=wetroad(rgb,al,eg,x,y,n,n2,n3,k,sd);save(rgb,.96*np.clip((1.0-eg)/.3,0,1)*(1-fade),'xe_gravelway');al=al*np.clip((eg+.12)/.72,0,1)
    save(rgb,np.clip(al,0,.94)*(1-fade),'xe_snow%s'%kind);print(kind,round(float((al[M>0]>.5).mean()),3),round(float((al[M>0]<.35).mean()),3))
def lane38(t,d): return t+d/2,t-d/2
def beltend(name='xe_beltend',k=46,seed=295):
    """벨트가 땅 밑으로 말려 들어가는 끝: 쇠 문턱판 사이로 굴림대 하나가 보인다"""
    S=1.5;W=5.5;w,h,x,q=strip(S,W,k);n=noise(w,h,30,seed);n2=noise(w,h,9,seed+1);a=np.abs(q);rgb=np.array((112,120,120),'f4')*(.62+.34*n+.10*n2)[...,None];sl=(x>.42)&(x<1.12)&(a<2.45);g=np.clip(1-((x-.77)/.27)**2,0,1);rol=sl&(np.abs(x-.77)<.27);rgb=np.where(sl[...,None],np.array((9,10,12),'f4'),rgb);rgb=np.where(rol[...,None],np.array((86,92,94),'f4')*(.25+.85*np.sqrt(g)*(1-.45*(x-.5)/.54))[...,None]*(.85+.25*n2)[...,None],rgb);e=(np.abs(x-.40)<.02)|(np.abs(x-.03)<.02);rgb=np.where((e&(a<2.72))[...,None],np.array((178,186,186),'f4'),rgb)
    for c in np.linspace(-2.3,2.3,7): m=np.hypot(x-.21,q-c)<.055;rgb=np.where(m[...,None],np.array((38,42,44),'f4'),rgb)
    diag(rgb,np.clip((2.74-a)/.02,0,1),S/Z2+W/Z2+.4,name,k)
ALLE=dict(beltend=beltend,snownight=lambda:blanket('night'),snowdawn=lambda:blanket('dawn'),snowauro=lambda:blanket('auro'),ashrail1=lambda:ashrail(name='xe_ashrail1',v=1),emberseam1=lambda:emberseam(4.6,4.8,'xe_emberseam1',seed=291),whitenews1=lambda:whitenews(4.0,3.3,'xe_whitenews1',seed=293),relicpool=relicpool,railcross=railcross,waitring=waitring,ashrail=ashrail,emberseam=emberseam,whitenews=whitenews,twosteps=lambda:steps('xe_twosteps',((-.62,1.55,1.12,.17,0,.14,.4),(.66,1.22,.92,.13,1,.18,1.1))),onesteps=lambda:steps('xe_onesteps',((-.10,1.22,.92,.13,1,.22,.8),),seed=223),impact=impact,glassfall=glassfall,belt=belt,tracks=tracks,seatring=seatring,clothroad=clothroad,shards=shards,myshade=lambda:[myshade(j) for j in range(3)])
if __name__=='__main__':
    for n in(sys.argv[1:] or ALLE): ALLE[n]()
