# S-02(밤의 학교) 깔개: 마당 · 발판 · 작은 실내화 자국 · 어른 발자국 · 달빛 · 치워진 책상 자리 · 번지는 분필 글씨 · 분필 가루 · 구겨진 쪽지 · 물기 · 펼친 자백 · 밀린 의자 자국 · 우측통행 · 합주 깔개
from decals_s4 import *
from decals_s4 import _uv,_aa,_im,_grid,_sole
def hand(im,k,s,x,y,sz,c,seed=0,rot=0,wob=1.0,gap=.92):
    """손글씨: 글자마다 조금씩 기울고 오르내린다. (x,y) = 첫 글자 왼쪽 가운데(칸), sz = 글자 크기(칸). 돌려주는 값 = 끝 x"""
    r=np.random.RandomState(seed);n=int(sz*k);f=F(n);ca,sa=math.cos(math.radians(rot)),math.sin(math.radians(rot));t=0
    for ch in s:
        if ch==' ': t+=sz*.42;continue
        if x+(t+sz)*ca>im.size[0]/k-.42: break
        m=Image.new('L',(n*2,n*2),0);ImageDraw.Draw(m).text((n,n),ch,font=f,fill=255,anchor='mm',stroke_width=max(1,int(n*.018)));m=m.rotate(-rot+r.uniform(-7,7)*wob,resample=Image.BICUBIC);w=int(2*n*r.uniform(.92,1.06));m=m.resize((w,int(2*n*r.uniform(.92,1.06))),Image.BICUBIC)
        px=x+(t+sz*.5)*ca-r.uniform(-.06,.06)*sz*wob*sa;py=y+(t+sz*.5)*sa+r.uniform(-.07,.07)*sz*wob;L=Image.new('RGBA',m.size,(*c[:3],0));L.putalpha(m.point(lambda v:int(v*(c[3] if len(c)>3 else 255)/255)));im.alpha_composite(L,(max(0,int(px*k-m.size[0]/2)),max(0,int(py*k-m.size[1]/2))));t+=sz*gap*r.uniform(.94,1.04)
    return x+t*ca
def chalked(im,W,H,name,seed,am=.9,smear=.30,eat=.45):
    """분필: 바닥 결에 걸려 끊기고, 손으로 문지른 뿌연 자취가 겹친다"""
    w,h,x,y,u,v=_uv(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');al=a[...,3]/255;n=noise(w,h,5,seed);n2=noise(w,h,40,seed+1);b=np.asarray(Image.fromarray((al*255).astype('u1')).filter(ImageFilter.GaussianBlur(.10*K))).astype('f4')/255;sm=np.roll(b,int(.10*K),1);q=np.clip(al*(1-eat*np.clip((n-.52)/.2,0,1)),0,1);A=np.maximum(q*am,np.clip(sm*1.3,0,1)*smear*(.4+.9*n2));c=np.where((q>.05)[...,None],a[...,:3],np.array((176,186,178),'f4'));save(c*(.88+.14*n2)[...,None],A*edgef(u,v,.07),name)
def yard(W=9,H=10,name='s2_yard',seed=61):
    """현관 앞 마당 반쪽(뒤집어 이어 붙인다): 다져진 마사토, 이음 가장자리에 보도블록 길, 석회 줄, 마른 잎"""
    w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);n=noise(w,h,60,seed);n2=noise(w,h,9,seed+1);n3=noise(w,h,150,seed+2);rgb=np.array((112,102,84),'f4')*(.74+.26*n+.16*(n2-.5)+.12*(n3-.5))[...,None]
    im=Image.fromarray(np.dstack([np.clip(rgb,0,255),np.full((h,w),255)]).astype('u1'),'RGBA').resize((w*3,h*3),Image.BICUBIC);k=K*3;d=ImageDraw.Draw(im)
    for _ in range(620): a,b,q=r.uniform(0,W),r.uniform(0,H),r.uniform(.008,.030);c=int(r.uniform(70,132));d.ellipse(((a-q)*k,(b-q*.8)*k,(a+q)*k,(b+q*.8)*k),fill=(c,int(c*.94),int(c*.82),255))
    d.line([(.7*k,1.0*k),(.7*k,(H-.5)*k)],fill=(188,186,174,120),width=int(.11*k));d.line([(.7*k,6.9*k),(5.6*k,6.9*k)],fill=(188,186,174,100),width=int(.10*k))
    d.rectangle(((W-2.62)*k,0,W*k,H*k),fill=(46,44,42,255));bw,bh=.50,.25
    for j in range(int(H/bh)+1):
        for i in range(7):
            x0=W-2.50+i*bw-(bw/2 if j%2 else 0);x1=x0+bw;x0=max(x0,W-2.50);x1=min(x1,W+.0)
            if x1-x0<.05: continue
            c=np.array(((122,82,70),(132,92,78),(110,76,66),(118,112,102))[r.choice([0,0,1,1,2,2,3])])*r.uniform(.88,1.06);d.rectangle(((x0+.012)*k,(j*bh+.012)*k,(x1-.012)*k,(j*bh+bh-.012)*k),fill=(*c.astype(int),255));d.line([((x0+.02)*k,(j*bh+.022)*k),((x1-.02)*k,(j*bh+.022)*k)],fill=(*(c*1.22).clip(0,255).astype(int),255),width=3)
    d.rectangle(((W-2.74)*k,0,(W-2.60)*k,H*k),fill=(128,124,116,255))
    for _ in range(60):
        a,b=r.uniform(.2,W-.2),r.uniform(.2,H-.2);t=r.uniform(0,6.28);l=r.uniform(.05,.10);c=((112,66,34),(92,58,34),(128,92,42))[r.randint(3)];P=[(a+l*math.cos(t),b+l*math.sin(t)),(a+l*.4*math.cos(t+1.5),b+l*.4*math.sin(t+1.5)),(a-l*math.cos(t),b-l*math.sin(t)),(a+l*.4*math.cos(t-1.5),b+l*.4*math.sin(t-1.5))];d.polygon([(p[0]*k+3,p[1]*k+4) for p in P],fill=(30,26,22,255));d.polygon([(p[0]*k,p[1]*k) for p in P],fill=(*c,255))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');wet=np.clip((noise(w,h,90,seed+5)-.55)/.35,0,1)[...,None]*.42;save(a[...,:3]*(1-wet)+np.array((44,52,60),'f4')*wet,np.ones((h,w),'f4'),name)
def doormat(W=5.4,H=2.2,name='s2_doormat',seed=62):
    """현관 고무 발판: 골이 진 풀빛 고무에 학교 이름은 닳아 없어졌다"""
    im,d,k=_aa(W,H);d.rounded_rectangle((.12*k,.12*k,(W-.12)*k,(H-.12)*k),int(.06*k),fill=(24,30,27,255));[d.line([(x*k,.26*k),(x*k,(H-.26)*k)],fill=(58,76,66,255),width=int(.05*k)) for x in np.arange(.30,W-.24,.13)];d.rectangle((.20*k,.20*k,(W-.20)*k,(H-.20)*k),outline=(70,84,74,255),width=int(.05*k));_im(im,W,H,name,seed,.58,.97)
def _shoe(d,k,x,y,a,s,c):
    """실내화 바닥: 앞이 둥글고 가운데가 살짝 들어간 한 장, 가로 골"""
    ca,sa=math.cos(a),math.sin(a);T=lambda p,q:((x+(p*ca-q*sa)*s)*k,(y+(p*sa+q*ca)*s)*k);d.polygon([T(*p) for p in((-.20,-.045),(-.16,-.062),(-.05,-.046),(.06,-.064),(.15,-.060),(.21,-.025),(.21,.022),(.15,.054),(.05,.058),(-.05,.040),(-.16,.056),(-.20,.040))],fill=c);[d.line([T(p,-.05),T(p,.05)],fill=(0,0,0,0),width=max(1,int(.012*k*s))) for p in(-.15,-.11,.02,.06,.10,.14)]
def _wetshoe(d,k,x,y,a,c):
    """아이 실내화 자국: 앞볼이 둥글고 뒤꿈치가 따로 찍힌다. 발바닥 가운데는 닿지 않는다"""
    ca,sa=math.cos(a),math.sin(a);T=lambda p,q:((x+p*ca-q*sa)*k,(y+p*sa+q*ca)*k)
    def oval(cx,rx,ry,sq=.0): d.polygon([T(cx+rx*math.cos(t),ry*math.sin(t)*(1-sq*math.cos(t))) for t in np.linspace(0,2*math.pi,28,endpoint=False)],fill=c)
    oval(.085,.135,.088,.16);oval(-.165,.070,.066);[d.line([T(p,-.055),T(p,.055)],fill=(0,0,0,0),width=max(1,int(.014*k))) for p in(.02,.09,.16)]
def smallsteps(W=6,H=1.4,name='s2_smallsteps',seed=63):
    """젖은 실내화 자국: 아이의 짧은 보폭, 오른쪽으로 나아간다. 걸음마다 물기가 다르고 둘레가 번졌다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);w,h,x,y=_grid(W,H)
    for i in range(10): _wetshoe(d,k,.42+i*.575+r.uniform(-.04,.04),H/2+(.17 if i%2 else -.17)+r.uniform(-.03,.03),r.uniform(-.09,.09)+(.13 if i%2 else -.13),(138,162,172,int(r.uniform(150,255))))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');al=a[...,3]/255;B=lambda q:np.asarray(Image.fromarray((al*255).astype('u1')).filter(ImageFilter.GaussianBlur(q*K))).astype('f4')/255;n=noise(w,h,9,seed);b=B(.055);dk=np.clip(np.roll(b,(1,1),(0,1))*1.5-al,0,1);A=np.maximum(al*(.34+.42*n),dk*.62);save(np.where((al>.22)[...,None],a[...,:3]*(.74+.40*n)[...,None],np.array((14,20,24),'f4')),A,name)
def bigsteps(W=7,H=1.9,name='s2_bigsteps',seed=64):
    """어른의 큰 구두 자국: 첫 걸음이 벽에서부터 시작된다. 오른쪽으로 갈수록 진하게 젖었다"""
    im,d,k=_aa(W,H);x=.34;i=0
    while x<W-.35: _sole(d,k,x,H/2+(.27 if i%2 else -.27),.10 if i%2 else -.10,1.62,(24,22,24,235));x+=.92 if i else .18;i+=1
    w,h,x,y=_grid(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');al=a[...,3]/255;n=noise(w,h,14,seed);b=np.asarray(Image.fromarray((al*255).astype('u1')).filter(ImageFilter.GaussianBlur(.05*K))).astype('f4')/255;rim=np.clip(al-np.roll(al,(2,2),(0,1)),0,1);save(np.array((22,22,26),'f4')*(1+.5*n)[...,None]+rim[...,None]*np.array((92,104,112),'f4'),np.maximum(al*(.62+.3*n),np.clip(b*1.1,0,1)*.30),name)
def moonpatch(W=3.6,H=4.6,name='s2_moonpatch',seed=65):
    """창으로 비껴든 달빛: 네 칸 창살 그림자, 아래로 갈수록 넓고 흐리다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,30,seed);v=y/H;u=(x-W/2-(v-.5)*.9)/(W*.27*(1+.35*v));m=np.clip((1-np.abs(u))/(.08+.10*v),0,1)*np.clip(v/.05,0,1)*np.clip((1-v)/.35,0,1);bar=1-.85*np.clip((.050+.03*v-np.abs(u))/.03,0,1);hb=1-.80*np.clip((.026-np.abs(v-.34))/.012,0,1);save(np.array((150,178,214),'f4')*(.82+.25*n)[...,None],m*bar*hb*.62*(.82+.25*n),name)
def deskghost(W=3.0,H=2.6,name='s2_deskghost',seed=66):
    """서른한 번째 자리: 책상과 의자가 오래 놓였던 만큼만 왁스가 새것처럼 남고, 끌려 나간 네 줄 자국이 뒷문 쪽으로 이어진다"""
    im,d,k=_aa(W,H);cx,cy=1.15,1.2;d.rounded_rectangle(((cx-.62)*k,(cy-.52)*k,(cx+.62)*k,(cy+.20)*k),int(.05*k),fill=(206,160,100,150));d.rounded_rectangle(((cx-.30)*k,(cy+.28)*k,(cx+.30)*k,(cy+.78)*k),int(.05*k),fill=(206,160,100,130))
    for dx,dy in((-.54,-.44),(.54,-.44),(-.54,.12),(.54,.12)): d.line([((cx+dx)*k,(cy+dy)*k),((cx+dx+.5)*k,(cy+dy+.20)*k),((cx+dx+1.05)*k,(cy+dy+.24)*k)],fill=(44,26,16,190),width=int(.035*k),joint='curve');d.ellipse(((cx+dx-.05)*k,(cy+dy-.05)*k,(cx+dx+.05)*k,(cy+dy+.05)*k),fill=(30,18,12,240))
    d.rounded_rectangle(((cx-.62)*k,(cy-.52)*k,(cx+.62)*k,(cy+.20)*k),int(.05*k),outline=(58,36,22,190),width=int(.028*k));_im(im,W,H,name,seed,.72,.92)
S_='은재는 먼저 돌아갔다'
def chalkfloor(W=7,H=4,name='s2_chalkfloor',seed=67):
    """바닥으로 번진 분필 글씨: 같은 문장이 서로를 덮어쓴다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);y=.42;i=0
    while y<H-.3: sz=(.46,.34,.40,.30,.44)[i%5];x=r.uniform(.2,.7);hand(im,k,S_+('' if i%2 else ' 은재는'),x,y,sz,(214,220,212,(255,205,235,180,245)[i%5]),seed+i,rot=r.uniform(-2.6,2.6),wob=1.2);y+=sz*1.02;i+=1
    chalked(im,W,H,name,seed)
def chalkdust(W=5,H=3.8,name='s2_chalkdust',seed=68):
    """쏟아진 분필 가루: 뿌연 더미 둘레로 부러진 토막과 밟고 지나간 신발 자국"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,14,seed);n2=noise(w,h,80,seed+1);q=np.hypot(u*1.05,v*1.05)+.62*(n-.5);e=np.clip((.82-q)/.62,0,1);im,d,k=_aa(W,H);r=np.random.RandomState(seed);[_shoe(d,k,1.0+.62*i,1.5+.16*i+(.17 if i%2 else -.17),.22,1.25,(40,48,44,190)) for i in range(5)]
    for _ in range(26):
        a=r.uniform(0,6.28);z=r.uniform(0,1)**.7;cx,cy=W/2+z*(W/2-.5)*math.cos(a),H/2+z*(H/2-.45)*math.sin(a);t=r.uniform(0,3.1);l=r.uniform(.03,.10);c=((224,226,218),(224,226,218),(212,170,160),(206,196,140))[r.randint(4)];d.line([((cx-l*math.cos(t))*k+3,(cy-l*math.sin(t))*k+4),((cx+l*math.cos(t))*k+3,(cy+l*math.sin(t))*k+4)],fill=(20,28,24,255),width=int(.045*k));d.line([((cx-l*math.cos(t))*k,(cy-l*math.sin(t))*k),((cx+l*math.cos(t))*k,(cy+l*math.sin(t))*k)],fill=(*c,255),width=int(.040*k))
    c=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');m=c[...,3:]/255;save(np.array((192,200,192),'f4')*(.84+.2*n2)[...,None]*(1-m)+c[...,:3]*m,np.maximum(e*(.50+.35*n2),m[...,0]*.92)*edgef(u,v),name)
def slips(W=3.6,H=2.8,name='s2_slips',seed=69):
    """구겨진 귀가 확인서 여러 장: 뭉친 것, 반쯤 펴진 것, 접힌 것"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(11):
        a=r.uniform(0,6.28);a=i*2.4+r.uniform(-.3,.3);z=((i+.6)/11)**.6;x,y=W/2+z*(W/2-.45)*math.cos(a),H/2+z*(H/2-.42)*math.sin(a);R=r.uniform(.13,.22);t=r.uniform(0,6.28);b=int(r.uniform(196,222))
        if i%3==2:
            P=[(x+R*1.25*math.cos(t+q)*1.0,y+R*1.25*math.sin(t+q)) for q in(.62,2.52,3.76,5.66)];d.polygon([(p[0]*k+.03*k,p[1]*k+.04*k) for p in P],fill=(14,12,16,150));d.polygon([(p[0]*k,p[1]*k) for p in P],fill=(b,b-8,b-28,255));m=((P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2),((P[2][0]+P[3][0])/2,(P[2][1]+P[3][1])/2);d.line([(m[0][0]*k,m[0][1]*k),(m[1][0]*k,m[1][1]*k)],fill=(b-60,b-66,b-80,255),width=int(.02*k))
            for q in(.3,.5,.7): g=lambda p0,p1:(p0[0]+(p1[0]-p0[0])*q,p0[1]+(p1[1]-p0[1])*q);A,B=g(P[0],P[3]),g(P[1],P[2]);d.line([((A[0]*.85+B[0]*.15)*k,(A[1]*.85+B[1]*.15)*k),((A[0]*.2+B[0]*.8)*k,(A[1]*.2+B[1]*.8)*k)],fill=(70,64,76,220),width=int(.014*k))
        else:
            P=[(x+R*r.uniform(.72,1.12)*math.cos(q),y+R*r.uniform(.66,1.0)*math.sin(q)) for q in np.arange(9)*.698];d.polygon([(p[0]*k+.04*k,p[1]*k+.05*k) for p in P],fill=(14,12,16,160));d.polygon([(p[0]*k,p[1]*k) for p in P],fill=(b,b-8,b-28,255));c=(x-R*.1,y-R*.05)
            for q in range(9): s=.70 if q in(3,4,5) else (1.0 if q>5 else .84);d.polygon([(c[0]*k,c[1]*k),(P[q][0]*k,P[q][1]*k),(P[(q+1)%9][0]*k,P[(q+1)%9][1]*k)],fill=(int(b*(1.32-s*.42 if q<3 else s)*.9),int((b-8)*(1.32-s*.42 if q<3 else s)*.9),int((b-28)*(1.32-s*.42 if q<3 else s)*.9),255)) if q%2==0 or q<3 else None
    _im(im,W,H,name,seed,.80,.97)
def papers(W=2.6,H=2.0,name='s2_papers',seed=75):
    """책상 서랍에서 쏟아진 시험지와 공책: 낱장 다섯과 펼친 공책 하나"""
    A_=_aa(W,H);k=A_[2];im=Image.new('RGBA',A_[0].size,(176,171,154,0));d=ImageDraw.Draw(im);r=np.random.RandomState(seed)
    for i,(x,y,t,q) in enumerate(((.62,.60,.35,.26),(1.18,.46,-.5,.24),(1.72,.84,1.1,.25),(.95,1.18,.1,.26),(2.06,1.36,-.25,.22),(1.44,1.44,.62,.30))):
        ca,sa=math.cos(t),math.sin(t);R=lambda u,v:((x+u*ca-v*sa)*k,(y+u*sa+v*ca)*k);w,h=(q,q*.72);b=int(r.uniform(176,206));box_=[R(-w,-h),R(w,-h),R(w,h),R(-w,h)]
        d.polygon(box_,fill=(b,b-6,b-24,255))
        if i==5: d.line([R(0,-h),R(0,h)],fill=(120,112,100,255),width=int(.022*k))
        for j in range(5): v=-h*.62+j*h*.31;[d.line([R(u0,v),R(u1,v)],fill=(74,70,82,210),width=int(.013*k)) for u0,u1 in(((-w*.8,-w*.12),(w*.12,w*r.uniform(.4,.8))) if i==5 else ((-w*.76,w*r.uniform(.2,.76)),))]
    _im(im,W,H,name,seed,.80,.97)
def drip(W=2.6,H=2.0,name='s2_drip',seed=70):
    """체육복에서 떨어진 물: 작은 웅덩이와 튄 방울"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,16,seed);q=np.hypot(u*1.35,v*1.35)+.40*(n-.5);r=np.random.RandomState(seed)
    for _ in range(9): a=r.uniform(0,6.28);z=r.uniform(.72,1.0);cx,cy=W/2+z*(W/2-.25)*math.cos(a),H/2+z*(H/2-.2)*math.sin(a);R=r.uniform(.03,.08);q=np.minimum(q,np.hypot(x-cx,y-cy)/R*.62)
    m=np.clip((.66-q)/.07,0,1);dy,dx=np.gradient(q);rim=np.exp(-((q-.60)/.05)**2)*np.clip(-(dx+dy)/np.percentile(np.hypot(dx,dy),99)*2.0+.1,0,1);save(np.array((38,48,66),'f4')*(.9+.3*n)[...,None]+rim[...,None]*np.array((120,140,158),'f4'),np.clip(m*.74+rim*.2*m,0,1)*edgef(u,v,.05),name)
CF=('그날 저녁, 자료실 문 앞에서','둔탁한 소리를 들었다.','안에서 부르는 소리를 듣고도','문을 열어 확인하지 않고 돌아섰다.','복도를 빠져나가면서 바깥 걸쇠를 잠갔다.','다음 날 아침 경찰과 교사 앞에서','거짓으로 진술하였다.','이것은 처음부터 내 글씨다.','은재는 먼저 돌아가지 않았다.')
def confession(W=13,H=13,name='s2_confession',seed=71):
    """펼친 귀가 확인서의 뒷면: 종이가 방만큼 커졌다. 줄마다 손글씨 자백, 마지막 줄은 지우려다 만 자국. 접힌 금 두 줄, 비치는 앞면"""
    w,h,x,y,u,v=_uv(W,H);r=np.random.RandomState(seed);n=noise(w,h,70,seed);n2=noise(w,h,8,seed+1);im=Image.new('RGBA',(w*2,h*2),(0,0,0,0));k=K*2;d=ImageDraw.Draw(im);P=[]
    for (ax,ay),(bx,by) in(((.55,.55),(W-.55,.40)),((W-.55,.40),(W-.42,H-.55)),((W-.42,H-.55),(.45,H-.42)),((.45,H-.42),(.55,.55))): P+=[(ax+(bx-ax)*t+r.uniform(-.045,.045),ay+(by-ay)*t+r.uniform(-.045,.045)) for t in np.arange(0,1,.035)]
    d.polygon([(p[0]*k+.10*k,p[1]*k+.12*k) for p in P],fill=(8,7,9,150));d.polygon([(p[0]*k,p[1]*k) for p in P],fill=(170,160,136,255));[d.line([(1.0*k,(1.55+i*1.13)*k),((W-1.0)*k,(1.50+i*1.13)*k)],fill=(120,128,136,150),width=int(.018*k)) for i in range(10)]
    [d.line([(a*k,.6*k),(a*k,(H-.6)*k)],fill=(150,60,52,70),width=int(.024*k)) for a in(1.35,)];G=Image.new('RGBA',im.size,(0,0,0,0));hand(G,k,'귀가 확인서',3.6,2.2,1.05,(88,80,72,46),5,wob=.1);G=G.transpose(Image.FLIP_LEFT_RIGHT);im.alpha_composite(G)
    for i,t in enumerate(CF): hand(im,k,t,1.55+r.uniform(-.05,.10),1.12+i*1.13+.05,.60 if len(t)<20 else .52,(34,30,52,225),seed+i,rot=r.uniform(-.6,.6),wob=.75,gap=.86)
    y0=1.12+8*1.13+.05;[d.line([((1.6+.9*q)*k,(y0+r.uniform(-.2,.2))*k),((2.9+.9*q)*k,(y0+r.uniform(-.2,.2))*k)],fill=(150,142,124,120),width=int(.10*k)) for q in range(6)]
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');c=a[...,:3]*(.80+.22*n+.05*(n2-.5))[...,None]
    for p in(H*.35,H*.67): q=(y-p)/.05;c*=(1-.34*np.exp(-(q-.8)**2)+.16*np.exp(-(q+.8)**2))[...,None]
    q=(x-W*.5)/.05;c*=(1-.26*np.exp(-(q-.8)**2)+.12*np.exp(-(q+.8)**2))[...,None];st=np.clip((noise(w,h,90,seed+7)-.52)/.42,0,1)*.34;c*=(1-st)[...,None];save(c,a[...,3]/255*.94,name)
def chairscrape(W=5,H=3.4,name='s2_chairscrape',seed=72):
    """의자 서른 개가 한꺼번에 밀려난 자국: 짧은 두 줄 긁힘이 같은 쪽으로"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(12):
        x,y=.4+(i%4)*1.15+r.uniform(-.1,.2),.5+(i//4)*1.0+r.uniform(-.15,.15);l=r.uniform(.45,.80)
        for q in(-.15,.15): d.line([(x*k,(y+q)*k),((x+l*.5)*k,(y+q+r.uniform(-.03,.03))*k),((x+l)*k,(y+q+r.uniform(-.05,.05))*k)],fill=(20,28,30,225),width=int(.030*k),joint='curve');d.line([(x*k,(y+q-.02)*k),((x+l*.7)*k,(y+q-.02)*k)],fill=(150,166,168,120),width=int(.012*k))
    _im(im,W,H,name,seed,.70,.85)
def keepright(W=5,H=1.8,name='s2_keepright',seed=73):
    """복도 바닥의 '우측통행' 글씨와 화살표: 여러 해 밟혀 반쯤 지워졌다"""
    im,d,k=_aa(W,H);c=(196,176,96,255);[d.text(((.55+i*.72)*k,H/2*k),t,font=F(int(.66*k)),fill=c,anchor='mm') for i,t in enumerate('우측통행')];d.polygon([(p[0]*k,p[1]*k) for p in((3.35,.74),(4.10,.74),(4.10,.48),(4.72,.90),(4.10,1.32),(4.10,1.06),(3.35,1.06))],fill=c);w,h,x,y,u,v=_uv(W,H);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,9,seed);n2=noise(w,h,36,seed+1);save(a[...,:3]*(.74+.2*n2)[...,None],a[...,3]/255*np.clip(1.25-1.5*np.clip((n*.5+n2*.5-.36)/.3,0,1),.10,.85),name)
def rug(W=14,H=9,name='s2_rug',seed=74):
    """음악실의 낡은 합주 깔개: 검붉은 융단, 두 겹 가는 테두리, 의자 다리에 눌린 점과 해진 모서리"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,5,seed);n2=noise(w,h,46,seed+1);n3=noise(w,h,120,seed+2);e0=np.minimum(np.minimum(x,W-x),np.minimum(y,H-y));e=e0-.05*(noise(w,h,18,seed+3)-.5);c=np.array((84,34,32),'f4')*(.70+.34*n+.24*(n2-.5)+.22*(n3-.5))[...,None]
    for d0,q,cc in((.34,.10,(122,98,66)),(.58,.035,(122,98,66)),(.98,.05,(48,20,22))): m=np.clip((q-np.abs(e0-d0))/.02,0,1)*np.clip(.35+1.1*n2,0,1);c=c*(1-m[...,None])+np.array(cc,'f4')*(.76+.4*n)[...,None]*m[...,None]
    r=np.random.RandomState(seed);wear=np.clip((n2*.6+n3*.4-.60)/.22,0,1)[...,None]*.40;c=c*(1-wear)+np.array((92,72,60),'f4')*wear
    for _ in range(46): a,b=r.uniform(1.2,W-1.2),r.uniform(1.2,H-1.2);c*=(1-.55*np.clip(1-np.hypot(x-a,y-b)/.07,0,1))[...,None]
    fr=np.clip((.09-np.minimum(x,W-x))/.09,0,1)*(np.sin(y*150)>0);A=np.clip(e/.05,0,1)*(1-fr);sh=np.clip(1-np.maximum(np.maximum(-e,0),0)/.05,0,1);save(c,np.clip(A,0,1)*.96,name)
ALL=(yard,doormat,smallsteps,bigsteps,moonpatch,deskghost,chalkfloor,chalkdust,slips,papers,drip,confession,chairscrape,keepright,rug)
if __name__=='__main__': [f() for f in ALL if len(sys.argv)<2 or f.__name__ in sys.argv[1:]];(chalkfloor(6,5,'s2_chalkfloor2',81) if len(sys.argv)<2 or 'chalkfloor' in sys.argv[1:] else None)
