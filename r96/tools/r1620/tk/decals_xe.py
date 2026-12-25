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
def steps(name,TR,d=8.0,k=46,seed=221):
    """눈 위 발자국(이어 붙인다). TR=(옆자리, 크기, 보폭, 좌우 벌림, 굽, 흔들림, 위상)"""
    S=d*Z2;W=4.2;w,h,x,q=strip(S,W,k);S2=3;K2=k*S2;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));D=ImageDraw.Draw(im);r=np.random.RandomState(seed);n=pn(w,h,26,seed)
    for b,sz,st,sp,heel,am,ph in TR:
        m=2*round(S/st/2);st=S/m;off=r.uniform(.2,.8)*st
        for i in range(m):
            a=(off+i*st)%S;g=1 if i%2 else -1;y=am*math.sin(a/S*6.2832+ph);t=math.pi+math.atan(am*math.cos(a/S*6.2832+ph)*6.2832/S)+r.normal(0,.05)
            for a_ in(a-S,a,a+S):
                if -.6<a_<S+.6: _sole(D,K2,a_+.05,W/2+b+y+g*sp+.05,t,sz*1.10,(214,224,238,150),heel,g);_sole(D,K2,a_,W/2+b+y+g*sp,t,sz,(46,58,82,235),heel,g)
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');diag(a[...,:3],a[...,3]/255*(.72+.28*n),d+W/Z2+.2,name,k)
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
    """눈밭에 난 무한궤도 자국 두 줄과 그 사이 줄지은 피난 발자국(이어 붙인다)"""
    S=d*Z2;W=6.4;w,h,x,q=strip(S,W,k);n=pn(w,h,30,seed);n2=pn(w,h,10,seed+1);N=round(S/.30);ph=(x/S*N)%1;b=.10*np.sin(x/S*6.2832);a=np.abs(np.abs(q-b)-2.15);m=np.clip((.46-a)/.05,0,1);cl=np.clip((np.abs(ph-.5)-.17)/.06,0,1);rgb=np.array((78,104,122),'f4')*(.80+.30*n)[...,None];rgb=mixc(rgb,cl*.45,(132,156,172));rim=np.exp(-((a-.55-.05*(n2-.5))/.09)**2);rgb=mixc(rgb,rim,SN*.96);al=np.maximum(m*(.30+.34*(1-cl)),rim*.40)*np.clip((n2*.35+n*.95-.42)/.22,0,1);S2=3;K2=k*S2;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));D=ImageDraw.Draw(im);r=np.random.RandomState(seed)
    for o,sz,st in((-.75,1.3,.98),(.55,1.05,.82)):
        M=2*round(S/st/2)
        for i in range(M):
            c=(i+.4)*S/M;g=1 if i%2 else -1
            for c_ in(c-S,c,c+S):
                if -.6<c_<S+.6: _sole(D,K2,c_,W/2+o+g*.17+.12*math.sin(c/S*6.2832+o),math.pi+r.normal(0,.06),sz,(66,90,110,200),0,g)
    e=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');A=e[...,3]/255*.8;rgb=rgb*(1-A[...,None])+np.where((A>.01)[...,None],e[...,:3],0)*A[...,None];diag(rgb,np.maximum(al,A),d+W/Z2+.3,name,k)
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
def clothroad(d=8.0,name='xe_clothroad',k=46,seed=247):
    """바닥에 끌린 검은 식탁보 길(이어 붙인다): 비단의 접힌 자국과 은실 가장자리, 군데군데 밀린 주름"""
    S=d*Z2;W=4.6;w,h,x,q=strip(S,W,k);n=pn(w,h,60,seed);n2=pn(w,h,16,seed+1);n3=pn(w,h,5,seed+2);t=x/S*6.2832;e=1.95+.07*np.sin(t*3)+.05*np.sin(t*7+1);a=np.abs(q);m=np.clip((e-a)/.03,0,1);f=.5*np.sin(q*5.2+.9*np.sin(t*2)+.5*np.sin(t*5))+.5*np.sin(q*2.1-1.1*np.sin(t+1)+n*2);rgb=np.array((40,39,52),'f4')*(.86+.30*f*np.clip(n*1.4,0,1)+.12*n3)[...,None];hl=np.clip(f-.62,0,1)*np.clip((n-.35)/.3,0,1);rgb=mixc(rgb,hl*1.1*np.clip(1,0,1),(104,108,138))
    for z,wd,c in((e-.16,.022,(168,172,188)),(e-.30,.011,(120,124,146))): rgb=mixc(rgb,np.clip((wd-np.abs(a-z))/.012,0,1)*.9,c)
    N=round(S/.55);ph=(x/S*N)%1-.5;s_=np.abs(ph)*.55/.12+np.abs(a-(e-.52))/.16;rgb=mixc(rgb,((s_<1)&(s_>.55))*.65,(136,140,160));fr=((x/S*round(S/.055))%1<.5)&(a>e)&(a<e+.13);sh=np.clip((e+.28-a)/.28,0,1)*(1-m);rgb=np.where((m<.5)[...,None],np.where(fr[...,None],np.array((134,138,156),'f4'),np.array((6,6,10),'f4')),rgb);diag(rgb,np.maximum.reduce([m*.96,sh*.45,fr*.8]),d+W/Z2+.4,name,k,ext=1)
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
def myshade(j,W=5.2,k=60,seed=255):
    """길을 따라 달라지는, 닦은 돌바닥에 비친 나(머리가 위쪽): 0 세 갈래로 찢겼다 · 1 둘로 겹쳐 흔들린다 · 2 하나로 또렷하다"""
    S2=3;K2=k*S2;N=int(W*K2);out=np.zeros((int(W*k),)*2,'f4');D_={0:((-.62,-.30,.44,1),(.0,.10,.56,2),(.66,-.12,.40,3)),1:((-.24,.0,.52,0),(.26,.10,.52,0)),2:((0,0,.92,0),)}[j]
    for ox,oy,al,cut in D_:
        im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im);X=lambda a,b:((W/2+ox+a)*K2,(W/2+oy+b)*K2);d.ellipse([*X(-.25,-1.90),*X(.25,-1.28)],fill=255);d.polygon([X(a,b) for a,b in((-.13,-1.36),(.13,-1.36),(.19,-1.20),(.40,-1.10),(.52,-.92),(.60,-.30),(.62,.22),(.50,.26),(.47,-.10),(.50,.70),(.55,1.12),(.30,1.16),(.28,1.80),(.08,1.82),(.05,1.18),(-.05,1.18),(-.08,1.82),(-.28,1.80),(-.30,1.16),(-.55,1.12),(-.50,.70),(-.47,-.10),(-.50,.26),(-.62,.22),(-.60,-.30),(-.52,-.92),(-.40,-1.10),(-.19,-1.20))],fill=255)
        if cut: r=np.random.RandomState(seed+cut);[d.line([X(-1.0,b0),X(-.35,b0+r.uniform(-.2,.2)),X(.3,b0+r.uniform(-.2,.2)),X(1.0,b0+r.uniform(-.35,.35))],fill=0,width=int(r.uniform(.05,.12)*K2)) for b0 in(-1.05,-.35,.35,1.05)]
        im=im.rotate(-45+(0 if j==2 else (-6,5,9)[cut-1] if cut else (4 if ox<0 else -4)),Image.BICUBIC).filter(ImageFilter.GaussianBlur((.10,.07,.03)[j]*K2));a=np.asarray(im.resize(out.shape[::-1],Image.LANCZOS)).astype('f4')/255;out=1-(1-out)*(1-a*al)
    n=noise(*out.shape,14,seed+j);out*=(.86+.14*n);out=np.rot90(out).copy();N_=out.shape[0];sx,sy=1.42,.92;A_=np.array(((sx+sy,sx-sy),(sx-sy,sx+sy)))/2;c_=np.array((N_/2,N_/2));out=cv2.warpAffine(out.astype('f4'),np.hstack([A_,(c_-A_@c_)[:,None]]),(N_,N_));h,w=out.shape;yy,xx=np.mgrid[0:h,0:w].astype('f4')/k;nn=noise(w,h,40,seed+20+j);rp=.5+.5*np.sin((xx+yy)*9+4*nn);ed=np.clip(out-cv2.GaussianBlur(out,(0,0),.10*k),0,1)*2.2;hal=cv2.GaussianBlur(out,(0,0),.16*k)
    rgb=np.array((176,196,212),'f4')*(.93+.05*rp+.12*nn)[...,None];rgb=mixc(rgb,np.clip(ed,0,1)*.8,(238,246,250));save(rgb,np.clip(np.maximum(out*(.66+.05*rp),hal*.30),0,.86),'xe_myshade%d'%j)   # 검은 그림자가 아니라 닦은 돌에 은빛으로 비친 모습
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
        base=np.array((160,157,177),'f4');shade=np.array((92,92,128),'f4');hi=np.array((214,204,208),'f4');p=(x-y)/math.sqrt(2);t=(x+y)/2;pc=.35*np.sin(t*.42)
        two=np.clip((t-25)/4,0,1);b=np.maximum.reduce([sm01((1.25+.75*two+wob*.9-np.abs(p-pc-.02))/1.9)*(.74+.7*(n2-.4)),sm01((3.2+wob-np.hypot(x-13.4,y-6.8))/2.6)*.95,sm01((1.3+wob*.7-seg(13.4,6.8,14.2,14.2))/1.4)*.6,sm01((1.4+wob*.7-np.hypot(x-lane38(26.6,6.4)[0],y-lane38(26.6,6.4)[1]))/1.5)*.6])
        rid=_an(w,h,3.0*k,sd+5,-.785,2.6,.8);H=.9*G(rid,.35)+.35*G(n,.4)+.03*n2;gk=.80
    else:
        base=np.array((142,168,176),'f4');shade=np.array((66,98,116),'f4');hi=np.array((214,232,236),'f4');p=(x-y)/math.sqrt(2);t=(x+y)/2;tk=np.abs(np.abs(p-.10*np.sin((t-9)/8*6.2832))-2.15)
        L=[lane38(a,d) for a in(22.6,34.0,45.4,56.8) for d in(8,-8)];b=np.maximum.reduce([sm01((1.05+wob*.6-tk)/1.35)*(.70+.8*(n2-.4)),sm01((3.2+wob-np.hypot(x-13.0,y-8.4))/2.6)*.95,*[sm01((1.9+wob*.8-np.hypot(x-a,y-q))/1.9)*.85 for a,q in L]])
        rid=_an(w,h,.62*k,sd+5,.18,4.2,.8);H=.34*G(rid,.05)+.30*G(n,.3)+.05*n2;gk=.62
    big=noise(w,h,int(7*k),sd+7);b=np.maximum(b,sm01((big+.20*(n2-.5)+.05*(n3-.5)-.64)/.34)*{'night':.70,'dawn':.40,'auro':.46}[kind])   # 바람이 걷어 가 얇아진 자리
    dune=G(_an(w,h,int(4.2*k),sd+8,{'night':.35,'dawn':-.785,'auro':.18}[kind],2.4,.9),.5);H=H+1.25*dune
    pile=np.exp(-dw/.95)*(.7+.9*(n-.3));H=H+.55*pile-.30*b;b=b*np.clip(dw/.9-.25,0,1);H=G(H,.04);dy,dx=np.gradient(H);l=np.clip((1.25*dx+.75*dy)*k*gk,-1,1)
    rgb=base*(.90+.10*n3+.05*(n4-.5)+.10*(n-.5))[...,None];rgb=mixc(rgb,np.clip(l,0,1)*.62,hi);rgb=mixc(rgb,np.clip(-l,0,1)*.70,shade);rgb=mixc(rgb,sm01((b-.15)/.5)*.55,shade*.9);rs=np.random.RandomState(sd+9);sp=(rs.rand(h,w)>.9990)&(b<.3);rgb=mixc(rgb,sp*rs.uniform(.15,.7,(h,w)).astype('f4'),np.minimum(255,hi*1.08))
    al=.94-.92*sm01(b*1.02)+.34*(n3-.5)*4*b*(1-np.clip(b,0,1));fade=sm01(cv2.distanceTransform(255-M*255,cv2.DIST_L2,5)/k/.35);save(rgb,np.clip(al,0,.94)*(1-fade),'xe_snow%s'%kind);print(kind,round(float((al[M>0]>.5).mean()),3),round(float((al[M>0]<.35).mean()),3))
def lane38(t,d): return t+d/2,t-d/2
def beltend(name='xe_beltend',k=46,seed=295):
    """벨트가 땅 밑으로 말려 들어가는 끝: 쇠 문턱판 사이로 굴림대 하나가 보인다"""
    S=1.5;W=5.5;w,h,x,q=strip(S,W,k);n=noise(w,h,30,seed);n2=noise(w,h,9,seed+1);a=np.abs(q);rgb=np.array((112,120,120),'f4')*(.62+.34*n+.10*n2)[...,None];sl=(x>.42)&(x<1.12)&(a<2.45);g=np.clip(1-((x-.77)/.27)**2,0,1);rol=sl&(np.abs(x-.77)<.27);rgb=np.where(sl[...,None],np.array((9,10,12),'f4'),rgb);rgb=np.where(rol[...,None],np.array((86,92,94),'f4')*(.25+.85*np.sqrt(g)*(1-.45*(x-.5)/.54))[...,None]*(.85+.25*n2)[...,None],rgb);e=(np.abs(x-.40)<.02)|(np.abs(x-.03)<.02);rgb=np.where((e&(a<2.72))[...,None],np.array((178,186,186),'f4'),rgb)
    for c in np.linspace(-2.3,2.3,7): m=np.hypot(x-.21,q-c)<.055;rgb=np.where(m[...,None],np.array((38,42,44),'f4'),rgb)
    diag(rgb,np.clip((2.74-a)/.02,0,1),S/Z2+W/Z2+.4,name,k)
ALLE=dict(beltend=beltend,snownight=lambda:blanket('night'),snowdawn=lambda:blanket('dawn'),snowauro=lambda:blanket('auro'),ashrail1=lambda:ashrail(name='xe_ashrail1',v=1),emberseam1=lambda:emberseam(4.6,4.8,'xe_emberseam1',seed=291),whitenews1=lambda:whitenews(4.0,3.3,'xe_whitenews1',seed=293),relicpool=relicpool,railcross=railcross,waitring=waitring,ashrail=ashrail,emberseam=emberseam,whitenews=whitenews,twosteps=lambda:steps('xe_twosteps',((-.62,1.55,1.12,.17,0,.14,.4),(.66,1.22,.92,.13,1,.18,1.1))),onesteps=lambda:steps('xe_onesteps',((-.10,1.22,.92,.13,1,.22,.8),),seed=223),impact=impact,glassfall=glassfall,belt=belt,tracks=tracks,seatring=seatring,clothroad=clothroad,shards=shards,myshade=lambda:[myshade(j) for j in range(3)])
if __name__=='__main__':
    for n in(sys.argv[1:] or ALLE): ALLE[n]()
