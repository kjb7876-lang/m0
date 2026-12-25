# R-02(맘몬, 사몽역행) 깔개: 물감 핏줄 · 젖은 발자국 · 엎질러진 서명 · 액자에서 흘러내린 물감 · 눈 자리 · 종이 부스러기 · 들이친 눈 · 쏟아진 주소 · 뜯긴 천 · 붉은 이름들 · 녹는 광장 시계 · 칠하다 만 자리 · 붉은 융단 · 눈밭
from decals_s2 import *
from decals_s4 import _uv,_aa,_im,_grid,_sole
from decals_s2 import hand
def _edge(x,y,W,H,m=.35): return np.clip(np.minimum(np.minimum(x,W-x),np.minimum(y,H-y))/m,0,1)
def _down(im,w,h): return np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')
def _wet(name,W,H,mask,col,seed,am=.92,sheen=.5):
    """물감 웅덩이: 두께가 있는 가장자리, 왼쪽 위에서 받는 번들거림"""
    w,h,x,y=_grid(W,H);b=lambda a,s:np.asarray(Image.fromarray(np.clip(a*255,0,255).astype('u1')).filter(ImageFilter.GaussianBlur(s*K))).astype('f4')/255
    n=noise(w,h,30,seed);t=b(mask,.05);dy,dx=np.gradient(t);l=np.clip(-(dx+dy)*K*.16,-1,1);rgb=np.array(col,'f4')*(.78+.34*n)[...,None];rgb=rgb*(1+.55*np.clip(l,-1,0))[...,None]+np.array((190,188,182),'f4')*(np.clip(l,0,1)**1.6*sheen)[...,None]
    sh=np.roll(np.roll(mask,3,0),2,1)*(1-mask);rgb=np.where((mask<.03)[...,None],np.array((8,7,9),'f4'),rgb);save(rgb,np.maximum(mask*am,sh*.30),name)
def veins(W=7,H=4.6,name='rb_veins',seed=3):
    """벽에서 흘러내린 물감이 바닥 틈으로 번진 핏줄: 굵은 줄기에서 갈라져 가늘어진다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    def go(x,y,a,q,n):
        P=[(x,y)]
        for i in range(n):
            a+=r.uniform(-.34,.34)+.10*math.sin(1.57-a);a+=.5*math.cos(a)*(-1 if x>W-1.1 else 0)-(.5*math.cos(a) if x<1.1 else 0) if (x>W-1.1 and math.cos(a)>0) or (x<1.1 and math.cos(a)<0) else 0;x=min(W-.35,max(.35,x+.12*math.cos(a)));y+=.12*math.sin(a);q2=q*(1-.62*i/n);d.line([(P[-1][0]*k,P[-1][1]*k),(x*k,y*k)],fill=(255,)*4,width=max(2,int(q2*k)));d.ellipse([(x-q2/2)*k,(y-q2/2)*k,(x+q2/2)*k,(y+q2/2)*k],fill=(255,)*4);P.append((x,y))
            if q>.045 and r.rand()<.16: go(x,y,a+r.choice([-1,1])*r.uniform(.5,1.0),q2*.62,int(n*.62))
    for i in range(5): go(1.0+i*(W-2.0)/4+r.uniform(-.2,.2),.22,1.45+r.uniform(-.35,.35),r.uniform(.12,.17),26)
    w,h,x,y=_grid(W,H);m=_down(im,w,h)[...,3]/255*_edge(x,y,W,H,.22);_wet(name,W,H,m,(86,20,24),seed,.94,.42)
def wetfeet(W=6.4,H=1.3,name='rb_wetfeet',seed=5):
    """젖은 신발 자국: 한 사람이 오래 서성였다. 갈수록 흐려진다"""
    im,d,k=_aa(W,H);n=11
    for i in range(n):
        x=.42+i*(W-.95)/(n-1);s=1 if i%2 else -1;c=(20,24,28,int(225-13*i));_sole(d,k,x,H/2+.17*s,.10*s*.6,1.12,c,1)
    _im(im,W,H,name,seed,.7,.72)
def spillsign(W=5.2,H=3.6,name='rb_spillsign',seed=7):
    """엎질러진 물감이 검은 웅덩이로 퍼지고, 그 끝에 읽히지 않는 서명 한 줄이 흘러 있다"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,6,seed);n2=noise(w,h,26,seed+1);q=np.hypot((x-2.0)/1.62,(y-1.65)/1.15)+.62*(n-.5)+.16*(n2-.5);m=np.clip((.86-q)/.05,0,1);im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    P=[(2.9+t*1.9,2.72+.15*math.sin(t*17)+.10*math.sin(t*31+1)-.12*t) for t in np.linspace(0,1,160)]
    for i in range(159): q2=.030+.030*abs(math.sin(i*.21));d.line([(P[i][0]*k,P[i][1]*k),(P[i+1][0]*k,P[i+1][1]*k)],fill=(255,)*4,width=int(q2*k))
    for i in range(22): a,b,s=2.0+r.normal(0,1.05),1.65+r.normal(0,.72),r.uniform(.02,.07);d.ellipse([(a-s)*k,(b-s)*k,(a+s)*k,(b+s)*k],fill=(255,)*4)
    m=np.maximum(m,_down(im,w,h)[...,3]/255)*_edge(x,y,W,H,.2);_wet(name,W,H,m,(20,18,22),seed,.95,.62)
def framedrip(W=4.2,H=3.0,name='rb_framedrip',seed=9):
    """금빛 액자에서 흘러내려 고인 물감: 세 빛깔이 섞이지 않고 겹쳐 흐른다"""
    w,h,x,y,u,v=_uv(W,H);rgb=np.zeros((h,w,3),'f4');A=np.zeros((h,w),'f4')
    for i,(cx,ln,wd,c) in enumerate(((1.25,1.5,.36,(112,30,30)),(2.15,2.25,.44,(168,126,58)),(3.0,1.35,.30,(46,62,84)),(1.75,1.0,.20,(196,176,140)))):
        n=noise(w,h,14,seed+i);n2=noise(w,h,40,seed+9+i);cy=y+.20*(n2-.5);ww=wd*(.55+.55*np.clip(cy/ln,0,1)**1.4)+.20*(n-.5);q=np.maximum(np.abs(x-cx-.14*np.sin(y*2.1+i))-ww,cy-ln-.25*np.cos((x-cx)/wd*1.3));m=np.clip(-q/.03,0,1)*np.clip(y/.05,0,1);l=np.clip(1-np.abs(q+.05)/.05,0,1);col=np.array(c,'f4')*(.78+.35*n2)[...,None]+l[...,None]*42;rgb=rgb*(1-m[...,None])+col*m[...,None];A=np.maximum(A,m)
    save(rgb,A*_edge(x,y,W,H,.12)*.93,name)
def snowpatch(W=3.0,H=2.4,name='rb_snowpatch',seed=11):
    """그 아파트 바닥에서 저 혼자 녹지 않는 눈: 얕고 성긴 한 뼘"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,9,seed);n2=noise(w,h,46,seed+1);q=np.hypot(u*1.05,v*1.08)+.50*(n-.5)+.14*(n2-.5);e=np.clip((.72-q)/.16,0,1);dy,dx=np.gradient(n*.6+n2*.2);l=np.clip(.5-(dx+dy)*9,0,1);save(np.array((150,164,184),'f4')*(.78+.34*l)[...,None],e*(.70+.28*n2)*_edge(x,y,W,H,.15),name)
def scraps(W=5,H=3.4,name='rb_scraps',seed=13):
    """장부에서 뜯긴 작은 종잇조각과 부스러기: 저마다 다른 각도, 가장자리가 찢겼다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(26):
        cx,cy=np.clip(W/2+r.normal(0,1.15),.4,W-.4),np.clip(H/2+r.normal(0,.72),.35,H-.35);s=r.uniform(.07,.20);a=r.uniform(0,6.28);s*=1.35;ca,sa=math.cos(a),math.sin(a);l,b=s,s*r.uniform(.55,.8);Q=[(-l,-b),(l*.7,-b),(l*.55,-b*.45),(l*.86,-b*.1),(l*.62,b*.4),(l*.8,b),(-l,b)] if i%3 else [(-l,-b),(l,-b),(l*.2,b*.2),(-l*.3,b)];P=[((cx+u*ca-v*sa)*k,(cy+u*sa+v*ca)*k) for u,v in Q];c=int(r.uniform(140,180))
        d.polygon([(p[0]+.022*k,p[1]+.030*k) for p in P],fill=(10,9,9,120));d.polygon(P,fill=(c,int(c*.93),int(c*.78),255))
        if s>.17:
            for j in range(2): e=.05*(j-.5);L=s*.5;d.line([((cx-L*math.cos(a)-e*math.sin(a))*k,(cy-L*math.sin(a)+e*math.cos(a))*k),((cx+L*.7*math.cos(a)-e*math.sin(a))*k,(cy+L*.7*math.sin(a)+e*math.cos(a))*k)],fill=(64,54,48,190),width=int(.012*k))
    _im(im,W,H,name,seed,.75,.96)
def snowblown(W=8,H=5,name='rb_snowblown',seed=15):
    """열린 주방 문으로 들이친 눈: 문간은 두껍고 안으로 갈수록 결만 남는다"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,11,seed);n2=noise(w,h,44,seed+1);t=y/H;q=np.abs(u+.22*(t-.2)+.18*(n-.5))/(.62+.30*t);str_=np.sin((x*2.2-y*.5+n*3.2)*3.6)*.5+.5;e=np.clip((1-q)/.30,0,1)*np.clip((1.02-t-.45*(n-.5)-.34*t*str_)/.42,0,1);dy,dx=np.gradient(n*.5+.12*str_+.2*n2);l=np.clip(.5-(dx+dy)*8,0,1);save(np.array((156,170,192),'f4')*(.76+.36*l)[...,None],e*(.80+.2*n2)*_edge(x,y,W,H,.2),name)
def addressfall(W=4.6,H=3.8,name='rb_addressfall',seed=17):
    """거울에서 쏟아진 주소들: 술집 전화번호와 주소를 적은 쪽지가 겹쳐 흩어졌다"""
    im,d,k=_aa(W,H,80,3);r=np.random.RandomState(seed);T=['종로 4가','본정통','光 2-714','서린동 19','술집 뒷문','명치정','다시 오시오','황금정']
    for i in range(15):
        t=r.rand();cx,cy=W/2+r.normal(0,.35+.75*t),.55+t*(H-1.15);cx=float(np.clip(cx,.62,W-.62));a=r.uniform(-34,34);pw,ph=r.uniform(.62,.86),r.uniform(.34,.46);n=int(1.3*k);L=Image.new('RGBA',(n,n),(0,0,0,0));e=ImageDraw.Draw(L);c=int(r.uniform(140,178));X0,Y0=n/2-pw*k/2,n/2-ph*k/2
        e.rectangle([X0,Y0,X0+pw*k,Y0+ph*k],fill=(c,int(c*.93),int(c*.78),255));e.text((n/2,n/2),T[i%8],font=F(int(.15*k)),fill=(58,34,34,255),anchor='mm');e.line([(X0+.06*k,Y0+ph*k*.84),(X0+pw*k*.8,Y0+ph*k*.84)],fill=(96,74,64,255),width=int(.012*k));L=L.rotate(a,resample=Image.BICUBIC);s=Image.new('RGBA',L.size,(8,7,8,0));s.putalpha(L.split()[3].point(lambda v:int(v*.42)))
        q=(int(cx*k-n/2),int(cy*k-n/2))
        for z,o in((s,(int(.03*k),int(.045*k))),(L,(0,0))): bx,by=max(0,q[0]+o[0]),max(0,q[1]+o[1]);im.alpha_composite(z.crop((bx-q[0]-o[0],by-q[1]-o[1],n,n)),(bx,by))
    _im(im,W,H,name,seed,.78,.97)
def clothtorn(W=6.4,H=4.2,name='rb_clothtorn',seed=19):
    """끌려 내려온 흰 식탁보: 한쪽이 찢겼고 주름마다 그늘이 진다. 포도주 얼룩 하나"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,7,seed);n2=noise(w,h,60,seed+1);an=np.arctan2(v,u);b=.76+.08*np.sin(3*an+1)+.05*np.sin(5*an)+.030*np.sin(11*an+2)+.03*(n-.5);q=(np.abs(u)**2.8+np.abs(v)**2.8)**(1/2.8);rip=(u>.12)*np.clip(.05+.18*(u-.12)-np.abs(v-.12-.16*np.sin(u*11)),0,1)*9;m=np.clip((b-q)/.018,0,1)*(1-np.clip(rip,0,1))
    nb=np.asarray(Image.fromarray((n*255).astype('u1')).filter(ImageFilter.GaussianBlur(.22*K))).astype('f4')/255;f=np.sin((x*.95+y*.55+nb*5.0)*2.5)*.55+.35*np.sin((x*.35-y*1.25+nb*6)*2.1+1)+.16*np.sin((x*1.9-y*.4+nb*7)*2.7);f=np.sign(f)*np.abs(f)**.8;f=np.asarray(Image.fromarray(((f+1.2)*100).astype('u1')).filter(ImageFilter.GaussianBlur(.05*K))).astype('f4')/100;dy,dx=np.gradient(f);l=np.clip(-(dx+dy)*8.5,-1,1);c=np.array((158,154,148),'f4')*(.74+.26*l+.05*(n2-.5))[...,None];st=np.clip((.17-np.hypot(u+.30,(v+.12)*.8)-.16*(n-.5))/.03,0,1);c=c*(1-st[...,None]*.9)+np.array((74,22,32),'f4')*(.75+.25*l)[...,None]*st[...,None]*.9;sh=np.roll(np.roll(m,4,0),3,1)*(1-m);save(np.where((m<.03)[...,None],np.array((8,7,8),'f4'),c),np.maximum(m*.97,sh*.42),name)
def names(W=6.6,H=4.6,name='rb_names',seed=21):
    """바닥에 떨어진 붉은 이름들: 한 사람씩 다른 손글씨, 번지고 끊겼다"""
    im,d,k=_aa(W,H,80,2);r=np.random.RandomState(seed);T=['','','','','지현','','','','서윤','','',''];P=[(.55,.62),(2.75,.95),(4.55,.55),(.75,1.62),(2.55,1.95),(4.45,1.55),(.60,2.72),(2.60,2.92),(4.60,2.55),(1.0,3.72),(3.0,3.86),(4.75,3.52)]
    P=[(a*W/6.6,b*H/4.6) for a,b in P]
    for i,(s,(a,b)) in enumerate(zip(T,P)):
        if s: hand(im,k,s,a+r.uniform(-.1,.1),b,.62,(140,24,26,255),seed+i,r.uniform(-12,12),1.0);continue
        for g in range(r.randint(2,4)):   # 문질러져 못 읽는 글자
            x0,y0=a+.40*g,b+r.uniform(-.08,.08)
            for _ in range(r.randint(3,6)):
                p,q=x0+r.uniform(0,.24),y0+r.uniform(-.16,.12);t=r.choice([0,1.57,.6,2.4])+r.uniform(-.2,.2);l=r.uniform(.10,.24);d.line([(p*k,q*k),((p+l*math.cos(t))*k,(q+l*math.sin(t))*k)],fill=(255,)*4,width=int(r.uniform(.03,.055)*k))
    w,h,x,y=_grid(W,H);a=_down(im,w,h)[...,3]/255;n=noise(w,h,40,seed);bl=np.asarray(Image.fromarray((a*255).astype('u1')).filter(ImageFilter.GaussianBlur(.05*K))).astype('f4')/255;dr=np.maximum.reduce([np.roll(a,int(t*K),0)*(1-t/.42) for t in np.linspace(.05,.4,9)])*(noise(w,h,70,seed+2)>.60);A=np.maximum.reduce([a*(1-.45*np.clip((n-.6)/.12,0,1)),bl*.38,dr*.55]);save(np.array((122,22,26),'f4')*(.75+.5*n)[...,None],A*.92,name)
def plazaclock(W=13.2,H=13.2,name='rb_plazaclock',seed=23):
    """광장 바닥에 박힌 역 시계: 돌과 놋쇠로 새긴 글자판이 한쪽으로 녹아내린다. 시침과 분침은 따로 떨어져 멈췄다"""
    w,h,x,y=_grid(W,H);c=W/2;X,Y=x-c,y-c+.55;n=noise(w,h,40,seed);n1=noise(w,h,7,seed+1);n2=noise(w,h,150,seed+2);g=np.clip((X*.6+Y*.8)/4.5,0,1.2)**2;g=g*np.clip((6.7-Y)/2.2,0,1);Y2=Y-g*(1.0+.5*np.sin(X*1.7+.6))*.95;X2=X+g*.35*np.sin(Y*1.3);q=np.hypot(X2,Y2);a=np.arctan2(X2,-Y2)%(2*math.pi);A=np.zeros((h,w),'f4');rgb=np.zeros((h,w,3),'f4')
    def lay(m,col,k_=1.0):
        nonlocal rgb,A; m=np.clip(m,0,1)*k_;t=np.array(col,'f4')*(.72+.42*n+.22*(n2-.5))[...,None];rgb=rgb*(1-m[...,None])+t*m[...,None];A=np.maximum(A,m)
    R=5.1;aa=lambda d,e=.03:np.clip(d/e,0,1);jt=1-.55*np.clip(1-np.abs(((a/(math.pi/12))%1)-.0)/.015,0,1)-.55*np.clip(1-np.abs(((a/(math.pi/12))%1)-1)/.015,0,1)
    lay(aa(R-q),(92,88,82));lay(aa(q-R+.62)*aa(R-q),(64,62,62));lay(aa(.045-np.abs(q-R+.62)),(138,108,58));lay(aa(.06-np.abs(q-R+.05)),(132,102,54));lay(aa(.035-np.abs(q-2.35)),(120,94,52));lay(aa(2.33-q),(82,78,74))
    rgb*=np.where(q>2.35,jt,1)[...,None]
    im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im);yy,xx=np.arange(h)[:,None],np.arange(w)[None,:]
    R12=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];S=2;pl=Image.new('L',(w*S,h*S),0)
    for i,s in enumerate(R12):
        t=i*math.pi/6;f=F(int(.86*K*S));m=Image.new('L',(int(3*K*S),)*2,0);ImageDraw.Draw(m).text((1.5*K*S,1.5*K*S),s,font=f,fill=255,anchor='mm',stroke_width=int(.02*K*S));m=m.rotate(-math.degrees(t),resample=Image.BICUBIC);p=3.62;pl.paste(255,(int((c+p*math.sin(t)-1.5)*K*S),int((c-p*math.cos(t)-1.5)*K*S)),m)
    P=np.asarray(pl.resize((w,h),Image.LANCZOS)).astype('f4')/255;ix=np.clip(((X2+c)*K).astype(int),0,w-1);iy=np.clip(((Y2+c)*K).astype(int),0,h-1);lay(P[iy,ix],(150,120,66))
    mi=np.abs(((a/(math.pi/30)+.5)%1)-.5)*(math.pi/30)*q;lay(aa(.030-mi)*aa(.17-np.abs(q-R+.33)),(138,110,60))
    def seg(x0,y0,x1,y1,w0,w1,col):
        dx,dy=x1-x0,y1-y0;L=math.hypot(dx,dy);t=np.clip(((X-x0)*dx+(Y-y0)*dy)/L/L,0,1);dd=np.abs((X-x0)*dy-(Y-y0)*dx)/L;e=np.maximum(-((X-x0)*dx+(Y-y0)*dy)/L,((X-x0)*dx+(Y-y0)*dy)/L-L);m=np.maximum(dd-(w0+(w1-w0)*t+.05*np.sin(t*9)*t),e);lay(aa(.05-np.abs(m-.02)),(18,17,18),.6);lay(aa(-m),col)
    seg(-.15,.1,-2.55,-1.25,.17,.05,(38,36,38));seg(.35,.55,2.1,3.55,.12,.04,(38,36,38));lay(aa(.24-np.hypot(X+.1,Y-.05)),(126,98,54))
    # 녹아내린 가장자리의 방울, 닳고 깨진 자리
    cr=np.clip((noise(w,h,5,seed+5)-.60)/.05,0,1)*np.clip((q-1.2)/.5,0,1);rgb*=(1-.22*cr)[...,None];rgb*=(.90+.20*n1)[...,None];dy,dx=np.gradient(rgb.mean(-1));rgb+=np.clip(-(dx+dy)*.5,-10,14)[...,None];save(rgb,A*(.96-.42*cr)*np.clip((c-.02-np.maximum(np.abs(X),np.abs(Y)))/.12,0,1),name)
def unpainted(W=9,H=6,name='rb_unpainted',seed=25):
    """칠하다 만 자리: 붓질이 끊긴 곳부터 바탕 천이 드러나고, 옅은 연필 밑그림만 남았다"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,7,seed);n2=noise(w,h,30,seed+1);br=np.sin(v*17+n*5)*.5+.5;q=np.hypot(u*1.0,v*1.02)+.42*(n-.5)+.16*(br-.5)+.07*(n2-.5);m=np.clip((.74-q)/.035,0,1);wv=(np.sin(x*K*1.05)*np.sin(y*K*1.05))*.5+.5;c=np.array((146,138,120),'f4')*(.86+.10*wv+.14*(n2-.5))[...,None]
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);L=lambda P,q=.020,a=190:d.line([(p[0]*k,p[1]*k) for p in P],fill=(62,58,60,a),width=int(q*k),joint='curve')
    for j in range(2):   # 연필로 그린 길가의 나무와 성벽 끝: 겹친 선
        L([(2.2+t*4.2,3.9-.5*math.sin(t*2.2)+.05*j+.03*math.sin(t*23+j)) for t in np.linspace(0,1,60)]);L([(3.2+.30*math.sin(t*6.283)*(1-.75*abs(math.cos(t*3.1416)))+.03*j,3.3-1.9*(.5-.5*math.cos(t*6.283))) for t in np.linspace(0,1,50)]);L([(5.0+.02*j,3.5),(5.0,2.1),(5.22,2.1),(5.22,2.32),(5.44,2.32),(5.44,2.1),(5.68,2.1),(5.68,2.32),(5.92,2.32),(5.92,3.35)])
    for i in range(14): a=4.3+i*.10;L([(a,4.35),(a+.42,3.98)],.014,140)
    pn=_down(im,w,h)[...,3]/255;c=c*(1-pn[...,None]*.7)+np.array((60,56,58),'f4')*pn[...,None]*.7;rim=np.exp(-((q-.75)/.018)**2)*.6;c=np.where((rim>m)[...,None],np.array((40,34,34),'f4'),c);save(c,np.maximum(m*.94,rim)*_edge(x,y,W,H,.15),name)
def redcarpet(W=9,H=4.2,name='rb_redcarpet',seed=27):
    """호텔 복도의 붉은 융단이 눈 속으로 풀려 든 끝: 가장자리가 해져 올이 풀리고, 눈이 덮어 들어온다"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,9,seed);n2=noise(w,h,50,seed+1);n3=noise(w,h,140,seed+2);wob=.10*np.sin(x*1.1+1)+.12*(n-.5);e=H/2-.42-np.abs(y-H/2+wob);end=.42+.75*(n-.5)+.18*(np.sin(y*24)*.5+.5);ex=np.minimum(x,W-x)-end;m=np.clip(np.minimum(e,ex)/.05,0,1);c=np.array((112,26,32),'f4')*(.72+.30*n+.20*(n3-.5))[...,None]
    bd=np.clip((.07-np.abs(e-.26))/.02,0,1)*np.clip(.3+1.2*n2,0,1);c=c*(1-bd[...,None])+np.array((160,122,64),'f4')*bd[...,None]
    yy=y-H/2+wob;p=1.5;a=((x+.0)%p)-p/2;fl=np.zeros((h,w),'f4')
    for t in range(6): b=t*math.pi/3;fl=np.maximum(fl,np.clip((.13-np.hypot(a-.24*math.cos(b),yy-.24*math.sin(b)))/.03,0,1))
    fl=np.maximum(fl,np.clip((.07-np.abs(np.hypot(a,yy)-.55))/.03,0,1)*.7);c=c*(1-fl[...,None]*.55)+np.array((150,104,58),'f4')*fl[...,None]*.55
    sn=np.clip((noise(w,h,8,seed+4)+.35*np.clip(1-e/.9,0,1)+.45*np.clip(1-ex/1.6,0,1)-.84)/.20,0,1)*(.75+.25*n2);c=c*(1-sn[...,None]*.97)+np.array((146,160,184),'f4')*(.85+.3*n2)[...,None]*sn[...,None]*.97;sh=np.roll(np.roll(m,3,0),2,1)*(1-m);save(np.where((m<.03)[...,None],np.array((8,7,9),'f4'),c),np.maximum(m*.96,sh*.35)*np.clip(np.minimum(np.minimum(x,W-x),np.minimum(y,H-y))/.06,0,1),name)
def snowfield(W=11,H=7,name='rb_snowfield',seed=29):
    """길을 덮은 새벽 눈밭: 바람결, 여기저기 돌이 비친다. 앞서간 사람의 발자국 한 줄"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,8,seed);n2=noise(w,h,40,seed+1);n3=noise(w,h,14,seed+2);q=np.hypot(u*1.02,v*1.04)+.46*(n-.5)+.12*(n2-.5);e=np.clip((.86-q)/.26,0,1);hol=np.clip((n3-.62)/.12,0,1)*.55;rp=np.sin((v*4+u*2.4+n*3)*3.2)*.5+.5;dy,dx=np.gradient(n*.7+.16*rp);l=np.clip(.5-(dx+dy)*8,0,1);c=np.array((152,166,190),'f4')*(.78+.32*l)[...,None]
    im,d,k=_aa(W,H)
    for i in range(12): s=1 if i%2 else -1;_sole(d,k,2.0+i*.60,H/2+.5*math.sin(i*.32)+.17*s,.10*s,1.1,(255,)*4,1)
    f=_down(im,w,h)[...,3]/255;c=c*(1-.52*f[...,None]);save(c,e*(1-hol)*(.80+.2*n2)*_edge(x,y,W,H,.25),name)
ALL=(veins,wetfeet,spillsign,framedrip,snowpatch,scraps,snowblown,addressfall,clothtorn,names,plazaclock,unpainted,redcarpet,snowfield)
if __name__=='__main__':
    for f in ALL:
        if len(sys.argv)<2 or f.__name__ in sys.argv[1:]: f()
    if len(sys.argv)<2 or 'veins' in sys.argv[1:]: veins(5.4,4.0,'rb_veins2',31)
    if len(sys.argv)<2 or 'names' in sys.argv[1:]: names(5.6,4.2,'rb_names2',33)
    if len(sys.argv)<2 or 'unpainted' in sys.argv[1:]: unpainted(6.4,5.0,'rb_unpainted2',35)
