# 사몽 S-03·S-04 광장·길 깔개: 닳은 원 · 칼이 지나간 줄 · 검은 입장 매트 · 번진 먹 · 링 자국 · 단풍 낙엽 · 붕대 줄 · 디딤돌 · 층 원판 · 갱도 레일 · 층 번호 · 흩어진 편지
import sys
from decals_xb import *
from decals_xb import _uv,_aa,_im,_grid,_sole
from PIL import ImageFont
FONT='/tmp/w/bl/font.ttf'
def footring(W=27,name='xd_footring'):
    """수련하는 발이 끝없이 돌며 판 원: 두 줄로 파인 고랑, 비빈 반달 자국들, 안쪽은 다져져 밝다"""
    w,h,x,y=_grid(W,W);u,v=x-W/2,y-W/2;q=np.hypot(u,v);t=np.arctan2(v,u);n=noise(w,h,60,3);n2=noise(w,h,150,4);n3=noise(w,h,16,5);r=np.random.RandomState(6)
    d1=q-11.6-.35*np.sin(t*5+1)-.5*(n-.5);d2=q-9.9-.25*np.sin(t*4+2)-.4*(n-.5);g=np.maximum(np.exp(-(d1/.52)**2),.8*np.exp(-(d2/.36)**2))*(.55+.75*n3);im,d,k=_aa(W,W)
    for i in range(170):
        a=r.uniform(0,6.283);R=11.6+r.normal(0,.55) if r.rand()<.65 else 9.9+r.normal(0,.35);l=r.uniform(.05,.11);b=r.uniform(-.25,.25);P=[(W/2+(R+b*(s-.5)**2*6)*math.cos(a+l*(s-.5)*2),W/2+(R+b*(s-.5)**2*6)*math.sin(a+l*(s-.5)*2)) for s in np.linspace(0,1,8)];d.line([(p[0]*k,p[1]*k) for p in P],fill=(255,255,255,int(r.uniform(70,190))),width=int(r.uniform(.05,.12)*k))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')[...,3]/255;al=np.clip(g*.60+a*.42*(.4+.8*n2),0,.80);l=np.clip(-(u+v)/np.maximum(q,.1)*(d1/.5),-1,1)*np.exp(-(d1/.7)**2);rgb=np.array((52,42,34),'f4')*(.8+.4*n2)[...,None]*(1+.5*np.clip(l,-.6,1))[...,None];save(rgb,al*np.clip((W/2-q)/.6,0,1),name)
def slash(W=24,H=3.4,name='xd_slash'):
    """서늘한 칼날이 고리를 끊고 지나간 한 줄: 바닥이 좁고 곧게 갈라졌고, 갈라진 틈에서 흰빛이 샌다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,18,8);n2=noise(w,h,90,9);t=np.clip(x/W,0,1);v=y-H/2-.07*(n-.5);wd=.19*np.sin(t*math.pi)**.55*(.75+.5*n);e=np.abs(v)-wd;core=np.clip(-e/.03,0,1);lip=np.exp(-(e/.07)**2)*(1-core);gl=np.exp(-(np.abs(v)/.62)**1.5)*np.sin(t*math.pi)**.8
    rgb=np.zeros((h,w,3),'f4')+np.array((214,224,232),'f4');rgb=np.where((lip>.35)[...,None],np.array((40,36,34),'f4')*(.8+.5*n2)[...,None],rgb);c=np.clip((wd-np.abs(v))/np.maximum(wd,.01),0,1);rgb=np.where((core>.4)[...,None],(np.array((120,132,146),'f4')*(1-c)[...,None]+np.array((250,252,255),'f4')*c[...,None]),rgb);save(rgb,np.maximum.reduce([core*.98,lip*.85,gl*.20]),name)
def blackmat(d=8.0,name='xd_blackmat',k=46,top=0):
    """입장 매트(이어 붙인다): 검은 고무 깔개, 양옆 흰 줄, 이음매의 은빛 테이프, 가운데로 닳은 길"""
    S=d*Z2;W=6.0;w,h,x,q=strip(S,W,k);n=pn(w,h,24,41);n2=pn(w,h,120,42);n3=pn(w,h,60,43);al=np.clip((2.62-np.abs(q)+.03*(n3-.5))/.04,0,1);rgb=np.array((56,58,64),'f4')*(.82+.22*n+.22*n2)[...,None];rgb*=(1+.26*np.exp(-(q/.95)**2)*np.clip((n3-.30)/.4,0,1))[...,None]
    rb=np.abs(((q/.14)%1)-.5)>.36;rgb=np.where(rb[...,None],rgb*.72,rgb);e=np.abs(np.abs(q)-2.32);ln=(e<.075);rgb=np.where(ln[...,None],np.array((186,184,176),'f4')*(.62+.45*n3)[...,None],rgb)
    for a in(S*.5,):
        m=np.abs(x-a-.03*np.sin(q*3))<.11;rgb=np.where((m&(np.abs(q)<2.5))[...,None],np.array((128,130,134),'f4')*(.72+.4*n2)[...,None],rgb);m=np.abs(x-a)<.012;rgb=np.where(m[...,None],rgb*.4,rgb)
    if top:          # 매트 머리: 모서리를 둥글게 재단하고 은빛 쇠막대로 눌러 끝냈다
        X0=S*top;cr=np.hypot(np.minimum(x-X0-.5,0),np.maximum(np.abs(q)-2.12,0));al=al*np.where(x>X0+.5,1,np.clip((.5-cr+.02*(n3-.5))/.04,0,1));e=np.abs(x-X0-.34);m=(e<.17)&(np.abs(q)<2.42);c=np.array((150,152,156),'f4')*((1.05-1.6*(x-X0-.34))*(.70+.35*n2))[...,None];rgb=np.where(m[...,None],c,rgb)
        for a_ in(-2.0,-1.0,0,1.0,2.0): rgb=np.where((np.hypot(x-X0-.34,q-a_)<.065)[...,None],np.array((34,35,38),'f4'),rgb)
        sh=np.clip((.86-cr)/.36,0,1)*(al<.5)*.40*(x<=X0+.5)+np.clip((2.95-np.abs(q))/.30,0,1)*(al<.5)*.40*(x>X0+.5)
    else: sh=np.clip((2.95-np.abs(q))/.30,0,1)*(al<.5)*.40
    rgb=np.where((al<.5)[...,None],np.array((10,10,12),'f4'),rgb);diag(rgb,np.maximum(al*.97,sh),d+W/Z2+.2,name,k,ext=1)
def headcut(n,q):
    """이어 붙이는 여분(ext)이 매트 머리 바깥에 남긴 실선을 지운다"""
    p='/tmp/w/bl/decal/'+n+'.webp';im=Image.open(p).convert('RGBA');f=np.asarray(im).copy();h,w=f.shape[:2];y,x=np.mgrid[0:h,0:w];f[(x/w+y/h)/2<q]=0;Image.fromarray(f,'RGBA').save(p,quality=90,method=6,alpha_quality=100)
def matend(): blackmat(name='xd_blackmat_end',top=.16);headcut('xd_blackmat_end',.22)
def inkbleed(W=9,H=9,name='xd_inkbleed',seed=51):
    """도복에서 배어 나온 먹빛: 쓰러졌던 자리에서 실핏줄처럼 사방으로 번졌다"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,26,seed);n2=noise(w,h,90,seed+1);r=np.random.RandomState(seed);q=np.hypot(u*1.35,v*1.05)+.62*(n-.5)+.10*(n2-.5);m=np.clip((.40-q)/.10,0,1);im,d,k=_aa(W,H)
    def go(a,b,t,l,wd):
        P=[(a,b)];s=0
        while s<l: e=r.uniform(.10,.22);t+=r.uniform(-.42,.42);a+=e*math.cos(t);b+=e*math.sin(t);P.append((a,b));s+=e
        for i in range(len(P)-1): d.line([(P[i][0]*k,P[i][1]*k),(P[i+1][0]*k,P[i+1][1]*k)],fill=(255,255,255,235),width=max(1,int(wd*(1-i/len(P))*k)))
        return P
    for i in range(17):
        t=i*6.283/17+r.uniform(-.2,.2);P=go(W/2+.9*math.cos(t),H/2+1.1*math.sin(t),t,r.uniform(1.6,2.9),.15)
        for _ in range(2): z=P[r.randint(3,len(P))];go(*z,t+r.choice((-1,1))*r.uniform(.5,1.0),r.uniform(.5,1.1),.075)
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')[...,3]/255;f=np.clip((1-np.hypot(u,v))/.25,0,1);al=np.maximum(m*.95,a*.88)*f;save(np.array((12,11,15),'f4')*(.8+.7*n2)[...,None],np.maximum(al,np.clip((.70-q)/.35,0,1)*.30*f),name)
def ringmark(W=13,name='xd_ringmark'):
    """링이 섰던 자리: 둥근 흰 경계선과 넷으로 나뉜 붉은·푸른 모서리 표시 대신 닳은 흰 줄, 가운데 마주 선 두 짧은 줄, 수없이 끌린 자국"""
    w,h,x,y=_grid(W,W);u,v=x-W/2,y-W/2;q=np.hypot(u,v);n=noise(w,h,30,61);n2=noise(w,h,130,62);wear=np.clip((n-.28)/.25,0,1);mat=np.clip((6.2-q)/.06,0,1);rgb=np.array((58,60,66),'f4')*(.76+.32*n+.22*n2)[...,None]
    ln=(np.abs(q-5.55)<.11);a45=(u+v)/Z2;b45=(u-v)/Z2;st=((np.abs(np.abs(a45)-.95)<.075)&(np.abs(b45)<.80));rgb=np.where((ln|st)[...,None],np.array((206,203,194),'f4')*(.80+.20*wear)[...,None],rgb)
    im,d,k=_aa(W,W);r=np.random.RandomState(8)
    for _ in range(60): a=r.uniform(0,6.28);R=r.uniform(0,4.8);l=r.uniform(.4,1.4);b=r.uniform(0,6.28);X,Y=W/2+R*math.cos(a),W/2+R*math.sin(a);d.line([((X+l*s*math.cos(b+s*.4))*k,(Y+l*s*math.sin(b+s*.4))*k) for s in np.linspace(0,1,7)],fill=(255,255,255,int(r.uniform(60,170))),width=int(r.uniform(.03,.09)*k))
    c=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4')[...,3:]/255;rgb=rgb*(1-.62*c)+np.array((16,15,19),'f4')*.62*c;edge=(q>6.0);rgb=np.where(edge[...,None],rgb*.55,rgb);sh=np.clip((6.46-q)/.28,0,1)*(1-mat)*.42;save(np.where((mat>.5)[...,None],rgb,np.array((9,9,11),'f4')),np.maximum(mat*.96,sh),name)
def _mleaf(d,k,X,Y,R,a,c):
    """단풍잎 하나: 다섯 갈래"""
    P=[]
    for i,(t,l) in enumerate(((-90,1.0),(-62,.42),(-38,.92),(-12,.38),(14,.66),(52,.26),(90,.16),(128,.26),(166,.66),(192,.38),(218,.92),(242,.42))): t=math.radians(t);P.append((l*math.cos(t),l*math.sin(t)))
    ca,sa=math.cos(a),math.sin(a);T=[((X+R*(p*ca-q*sa))*k,(Y+R*(p*sa+q*ca))*k) for p,q in P];d.polygon([(p+.025*k,q+.03*k) for p,q in T],fill=(18,12,11,130));d.polygon(T,fill=(*c,255));cc=tuple(int(v*.62) for v in c)
    for t,l in((-90,.85),(-38,.75),(218,.75)): t=math.radians(t);p,q=l*math.cos(t),l*math.sin(t);d.line([(X*k,Y*k),((X+R*(p*ca-q*sa))*k,(Y+R*(p*sa+q*ca))*k)],fill=(*cc,255),width=max(1,int(R*.07*k)))
    d.line([(X*k,Y*k),((X-R*.75*sa*-1*-1)*k,(Y+R*.75*ca)*k)],fill=(*cc,255),width=max(1,int(R*.08*k)))
def leaves(W=8,H=8,name='xd_leaves',seed=71,N=150):
    """나무 밑에 내려앉은 단풍잎: 가운데로 갈수록 겹친다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed);C_=((158,48,36),(132,36,32),(176,74,40),(112,30,30),(166,96,48))
    for _ in range(N): a=r.uniform(0,6.28);z=abs(r.normal(0,.42));z=min(z,.93);_mleaf(d,k,W/2+z*(W/2-.4)*math.cos(a),H/2+z*(H/2-.4)*math.sin(a),r.uniform(.13,.20),r.uniform(0,6.28),C_[r.choice(5,p=(.3,.26,.2,.14,.10))])
    im.resize((w_:=int(W*K),int(H*K)),Image.LANCZOS).save(f'{OUT}/{name}.webp',quality=90,method=6);print(name,w_)
def leaves1(): leaves(W=7,H=5,name='xd_leaves1',seed=73,N=60)
def bandage(d=8.0,name='xd_bandage',k=46):
    """풀려 나간 흰 붕대 한 줄(이어 붙인다): 느슨하게 굽이치고 한 번 접혀 뒤집힌다. 가장자리에 기운 땀"""
    S=d*Z2;W=4.6;w,h,x,q=strip(S,W,k);n=pn(w,h,60,81);n2=pn(w,h,150,82);p=2*math.pi/S;c=.62*np.sin(x*p+.6)+.24*np.sin(x*p*2+1.4);tw=np.cos(x*p*2+.5);wd=.215*(.42+.58*np.abs(tw)**.55);e=np.abs(q-c)-wd;m=np.clip(-e/.022,0,1);s=(q-c)/np.maximum(wd,.02)
    rgb=np.array((214,209,196),'f4')*(.82+.16*n+.10*n2)[...,None]*(1-.22*np.clip(s*np.sign(tw),-1,1))[...,None];we=np.abs(((x/.045)%1)-.5)>.42;rgb=np.where(we[...,None],rgb*.93,rgb);st=(np.abs(np.abs(s)-.80)<.07)&((x/.22)%1<.5);rgb=np.where(st[...,None],np.array((96,90,86),'f4'),rgb)
    e2=np.abs(q-c-.10)-wd;sh=np.clip((.10-e2)/.16,0,1)*(1-m)*.42;diag(np.where((m>.02)[...,None],rgb,np.array((12,11,12),'f4')),np.maximum(m*.98,sh),d+W/Z2+.2,name,k)
def slabs(d=8.0,name='xd_slabs',k=46,seed=91):
    """자갈길 가운데 놓인 넓적한 디딤돌(이어 붙인다): 저마다 다른 모난 돌, 왼쪽 위가 밝다"""
    S=d*Z2;W=4.6;w,h,x,q=strip(S,W,k);S2=3;K2=k*S2;im=Image.new('RGBA',(w*S2,h*S2),(0,0,0,0));D=ImageDraw.Draw(im);r=np.random.RandomState(seed);n=pn(w,h,30,seed);n2=pn(w,h,110,seed+1);m=6
    for i in range(m):
        cx=(i+.5)*S/m;cy=W/2+(.42 if i%2 else -.42)+r.uniform(-.1,.1);j=8;P=[((cx+r.uniform(.70,.84)*math.cos(t+.2)*1.0),(cy+r.uniform(.68,.84)*math.sin(t+.2))) for t in np.arange(j)*6.283/j];c=r.choice((0,1,2));c=((138,136,130),(122,121,118),(150,146,138))[c]
        D.polygon([((a+.09)*K2,(b+.02)*K2) for a,b in P],fill=(26,25,24,170));D.polygon([(a*K2,b*K2) for a,b in P],fill=(*[int(v*.62) for v in c],255));D.polygon([((cx+(a-cx)*.93-.035)*K2,(cy+(b-cy)*.93)*K2) for a,b in P],fill=(*c,255))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');diag(a[...,:3]*(.80+.26*n+.16*n2)[...,None],a[...,3]/255*.98,d+W/Z2+.2,name,k)
def floordial(W=25,name='xd_floordial'):
    """바닥에 내려앉은 거대한 층수 표시판: 1 에서 16 까지 반원이 아니라 한 바퀴. 놋쇠 테, 우윳빛 판, 검은 바늘은 16 에 멈췄다"""
    k0=62;S2=2;N=W*k0*S2;im=Image.new('RGBA',(N,N),(0,0,0,0));D=ImageDraw.Draw(im);k=k0*S2;c=W/2
    def el(R,f,o=None,wd=0): D.ellipse(((c-R)*k,(c-R)*k,(c+R)*k,(c+R)*k),fill=f,outline=o,width=int(wd*k))
    el(12.25,(8,8,10,150));el(12.05,(74,58,34,255));el(11.95,(150,118,64,255));el(11.55,(88,68,38,255));el(11.45,(196,188,166,255));el(7.70,(120,94,50,255));el(7.55,(60,58,56,255))
    for i in range(16):
        a=math.radians(-135+i*360/16+11.25);D.line([((c+7.7*math.cos(a+math.radians(11.25)))*k,(c+7.7*math.sin(a+math.radians(11.25)))*k),((c+11.45*math.cos(a+math.radians(11.25)))*k,(c+11.45*math.sin(a+math.radians(11.25)))*k)],fill=(120,94,50,255),width=int(.09*k))
        for j in range(1,4): b=a+math.radians(-11.25+j*5.625);D.line([((c+11.05*math.cos(b))*k,(c+11.05*math.sin(b))*k),((c+11.40*math.cos(b))*k,(c+11.40*math.sin(b))*k)],fill=(70,62,54,255),width=int(.05*k))
        f=ImageFont.truetype(FONT,int(1.75*k));t=Image.new('RGBA',(int(3.6*k),int(3.6*k)),(0,0,0,0));ImageDraw.Draw(t).text((t.width/2,t.height/2),str(i+1),font=f,fill=(38,34,34,255) if i<15 else (128,26,24,255),anchor='mm',stroke_width=int(.045*k),stroke_fill=(38,34,34,255) if i<15 else (128,26,24,255));t=t.rotate(45,Image.BICUBIC);im.alpha_composite(t,(int((c+9.45*math.cos(a))*k-t.width/2),int((c+9.45*math.sin(a))*k-t.height/2)))
    a=math.radians(-135+15*22.5+11.25);p=lambda R,t:((c+R*math.cos(a)-t*math.sin(a))*k,(c+R*math.sin(a)+t*math.cos(a))*k)
    for o,f in((.10,(20,18,18,140)),(0,(26,22,24,255))): D.polygon([(x+o*k,y+o*k) for x,y in(p(2.6,-.34),p(7.0,-.22),p(6.9,-.52),p(8.15,0),p(6.9,.52),p(7.0,.22),p(2.6,.34))],fill=f)
    im=im.resize((W*k0,W*k0),Image.LANCZOS);a_=np.asarray(im).astype('f4');h=w=a_.shape[0];n=noise(w,h,40,31);n2=noise(w,h,170,32);n3=noise(w,h,260,33);rgb=a_[...,:3]*(.86+.12*n+.14*n2)[...,None];yy,xx=np.mgrid[0:h,0:w].astype('f4')/k0;q=np.hypot(xx-c,yy-c)
    # 무너지며 난 금 셋과 비어 버린 조각 하나
    r=np.random.RandomState(5);cr=Image.new('L',(w,h),0);dc=ImageDraw.Draw(cr)
    for t0,R0 in((.5,11.4),(2.5,11.4),(4.4,11.4)):
        t,R=t0,R0;P=[]
        while R>3.4: P.append(((c+R*math.cos(t))*k0,(c+R*math.sin(t))*k0));R-=r.uniform(.3,.7);t+=r.uniform(-.055,.055)
        for i in range(len(P)-1): dc.line([P[i],P[i+1]],fill=235,width=max(2,int(.10*k0*(1-i/len(P)*.7))))
    cr=np.asarray(cr).astype('f4')/255;rgb=rgb*(1-.86*cr[...,None]);dt=np.clip((n3-.55)/.2,0,1);rgb=rgb*(1-.10*dt[...,None]);save(rgb,a_[...,3]/255*np.where(q<7.5,.92,.97),name)
def shaftrail(d=8.0,name='xd_shaftrail',k=46):
    """갱도의 안내 레일과 굵은 줄(이어 붙인다): 양옆 T 자 레일, 안쪽에 기름 먹은 줄 세 가닥씩, 층마다 조임쇠"""
    S=d*Z2;W=9.4;w,h,x,q=strip(S,W,k);n=pw(w,h,30,101);n2=pw(w,h,120,102);rgb=np.zeros((h,w,3),'f4')+np.array((12,12,14),'f4');al=np.zeros((h,w),'f4')
    for t in(-1,1):
        v=q-t*3.95;m=np.abs(v)<.36;al=np.where(np.abs(v)<.52,np.maximum(al,.5*np.clip((.52-np.abs(v))/.14,0,1)),al);rgb=np.where(m[...,None],np.array((76,80,86),'f4')*(.72+.45*n2)[...,None],rgb);al=np.where(m,.97,al);m=np.abs(v)<.10;rgb=np.where(m[...,None],np.array((166,170,174),'f4')*(.74+.34*n2)[...,None],rgb);m=np.abs(v-.13)<.035;rgb=np.where(m[...,None],np.array((22,23,26),'f4'),rgb)
        ph=(x/S*4)%1;br=(np.abs(ph-.5)<.055)&(np.abs(v)<.66);rgb=np.where(br[...,None],np.array((104,86,62),'f4')*(.7+.4*n2)[...,None],rgb);al=np.where(br,.97,al);bo=((np.hypot((ph-.5)*S/4,np.abs(v)-.50))<.055);rgb=np.where(bo[...,None],np.array((190,170,130),'f4'),rgb)
        for i,o in enumerate((2.62,2.92,3.22)):
            c=t*o+.05*np.sin(x*2*math.pi/S*(i+1)+i*2+t);z=q-c;R=.088;m=np.abs(z)<R;tw=np.abs((((x*1.0+z*1.3)/.17)%1)-.5)*2;f=np.sqrt(np.clip(1-(z/R)**2,0,1));sh=np.clip((.20-np.abs(z-.05))/.10,0,1)*.5;al=np.where((al<.5)&(sh>0),np.maximum(al,sh),al);rgb=np.where(m[...,None],np.array((112,108,102),'f4')*((.32+.66*tw)*(.35+.75*f)*(.8+.3*n)*(1-.25*np.clip(z/R,0,1)))[...,None],rgb);al=np.where(m,.98,al)
    diag(rgb,al,d+W/Z2+.2,name,k,ext=1)
def ropeend(j=0,W=2.7,H=1.7,k=60):
    """갱도 안내 레일과 줄 세 가닥이 끝나는 자리의 고정판: 볼트로 박은 강판, 줄마다 쐐기 소켓, 레일 끝의 멈춤쇠. j 0 화면 왼쪽 줄, 1 오른쪽 줄"""
    S2=4;K2=k*S2;im=Image.new('RGBA',(int(H*K2),int(W*K2)),(0,0,0,0));d=ImageDraw.Draw(im);s=1 if j==0 else -1;X=lambda a,b:((H/2+a)*K2,(W/2+s*b)*K2)
    def box(a0,b0,a1,b1,c,r=0,o=None):
        p,q=X(a0,b0),X(a1,b1);d.rounded_rectangle((min(p[0],q[0]),min(p[1],q[1]),max(p[0],q[0]),max(p[1],q[1])),r*K2,fill=c,outline=o,width=int(.022*K2))
    for i in range(6): box(-.52+.02*i,-1.31+.02*i,.58-.02*i,1.18-.02*i,(4,5,7,34+16*i),.10)          # 판 밑 그늘
    box(-.47,-1.26,.47,1.09,(66,70,76,255),.07,(20,22,25,255));box(-.44,-1.23,.44,1.06,(92,97,103,255),.06);box(-.41,-1.20,.44,1.06,(74,79,85,255),.05)
    box(-.40,-1.17,-.34,1.00,(150,128,62,255));[box(-.40,b,-.34,b+.10,(34,32,28,255)) for b in np.arange(-1.12,.98,.24)]      # 닳은 경고띠
    box(.34,-1.17,.40,1.00,(150,128,62,255));[box(.34,b,.40,b+.10,(34,32,28,255)) for b in np.arange(-1.12,.98,.24)]
    for o in(2.62,2.92,3.22):                                                                      # 줄 소켓(가운데에서 잰 자리 3.43)
        b=o-3.43;box(-.30,b-.125,.32,b+.145,(16,17,20,190),.05);box(-.29,b-.115,.29,b+.115,(112,106,94,255),.05,(30,29,27,255));box(-.27,b-.095,.27,b-.045,(176,168,148,255),.02);box(-.10,b-.15,.10,b+.15,(84,86,90,255),.03,(26,27,30,255));box(-.08,b-.13,.08,b-.08,(150,154,158,255),.02)
    b=3.95-3.43;box(-.31,b-.24,.33,b+.26,(16,17,20,190),.04);box(-.30,b-.22,.30,b+.22,(118,66,46,255),.03,(34,22,18,255));box(-.28,b-.20,.28,b-.13,(172,108,78,255),.02);box(-.10,b-.10,.10,b+.12,(84,50,38,255),.02)                       # 레일 멈춤쇠
    for a in(-.22,.22):
        for b in(-1.09,.93): p=X(a,b);r=.060*K2;d.ellipse((p[0]-r,p[1]-r,p[0]+r*1.25,p[1]+r*1.25),fill=(20,21,24,255));d.ellipse((p[0]-r,p[1]-r,p[0]+r,p[1]+r),fill=(136,138,140,255));d.ellipse((p[0]-r*.6,p[1]-r*.7,p[0]+r*.2,p[1]+r*.1),fill=(190,192,192,255))
    w,h=int(H*k),int(W*k);a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');n=noise(w,h,9,171+j);n2=noise(w,h,3,173);diag(a[...,:3]*(.74+.26*n+.12*n2)[...,None],a[...,3]/255,(W+H)/Z2+.2,'xd_ropeend%d'%j,k)
def fnum(i,W=6.4):
    """바닥에 찍힌 층 번호: 화면에서 바로 읽히게 비스듬히 돌려 그린 닳은 흰 글자"""
    k0=52;S2=3;N=int(W*k0*S2);t=Image.new('L',(N,N),0);f=ImageFont.truetype(FONT,int(3.1*k0*S2));D=ImageDraw.Draw(t);D.text((N/2,N/2),str(i),font=f,fill=255,anchor='mm',stroke_width=int(.07*k0*S2),stroke_fill=255);bb=D.textbbox((N/2,N/2),str(i),font=f,anchor='mm');e=.30*k0*S2
    D.rectangle((bb[0]-e*.4,bb[3]+e*1.1,bb[2]+e*.4,bb[3]+e*1.7),fill=255)
    t=t.rotate(45,Image.BICUBIC).resize((int(W*k0),)*2,Image.LANCZOS);a=np.asarray(t).astype('f4')/255;h,w=a.shape;n=noise(w,h,30,200+i);n2=noise(w,h,110,230+i);wear=np.clip((n-.24)/.22,0,1)*np.clip((n2-.20)/.2,0,1);save(np.array((188,180,152),'f4')*(.80+.25*n2)[...,None],a*(.55+.38*wear),'xd_fnum%d'%i)
def letters(W=6.4,H=4.6,name='xd_letters',seed=111):
    """우편함에서 쏟아진 편지와 배달 영수증: 겹친 봉투 열댓 장"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(17):
        a=r.uniform(0,6.28);z=r.uniform(0,1)**.7;X,Y=W/2+z*(W/2-.8)*math.cos(a),H/2+z*(H/2-.7)*math.sin(a);b=r.uniform(0,3.14);long_=r.rand()<.3;l,s=(.34,.105) if long_ else (.30,.20);c=((244,236,214),(226,210,176),(250,246,234),(200,210,214))[r.randint(4)];T=lambda p,q:((X+p*math.cos(b)-q*math.sin(b))*k,(Y+p*math.sin(b)+q*math.cos(b))*k)
        d.polygon([(p+.035*k,q+.045*k) for p,q in(T(-l,-s),T(l,-s),T(l,s),T(-l,s))],fill=(16,14,13,130));d.polygon([T(-l,-s),T(l,-s),T(l,s),T(-l,s)],fill=(*c,255));dk=tuple(int(v*.66) for v in c)
        if long_: [d.line([T(-l*.85+j*.09,-s*.6),T(-l*.85+j*.09,s*(.6 if j%3 else .2))],fill=(*dk,255),width=int(.018*k)) for j in range(6)]
        else: d.line([T(-l,-s),T(0,s*.15),T(l,-s)],fill=(*dk,255),width=int(.018*k));d.ellipse((T(0,s*.15)[0]-.035*k,T(0,s*.15)[1]-.035*k,T(0,s*.15)[0]+.035*k,T(0,s*.15)[1]+.035*k),fill=(118,34,30,255)) if r.rand()<.35 else None
        d.line([T(-l,-s),T(l,-s),T(l,s),T(-l,s),T(-l,-s)],fill=(*dk,255),width=int(.010*k))
    im.resize((int(W*K),int(H*K)),Image.LANCZOS).save(f'{OUT}/{name}.webp',quality=90,method=6);print(name)
def rubblering(W=9,H=7,name='xd_debris',seed=121):
    """벽이 뜯겨 나간 자리의 부스러기: 콘크리트 조각과 가루"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,20,seed);n2=noise(w,h,120,seed+1);q=np.hypot(u,v)+.55*(n-.5);e=np.clip((.75-q)/.5,0,1);im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for _ in range(90):
        a=r.uniform(0,6.28);z=abs(r.normal(0,.40));z=min(z,.9);X,Y=W/2+z*(W/2-.4)*math.cos(a),H/2+z*(H/2-.4)*math.sin(a);R=r.uniform(.04,.17);j=r.randint(4,7);P=[(X+R*r.uniform(.6,1.1)*math.cos(t),Y+R*r.uniform(.6,1.1)*math.sin(t)) for t in np.arange(j)*6.283/j];c=int(r.uniform(104,164));d.polygon([((p+R*.35)*k,(q_+R*.40)*k) for p,q_ in P],fill=(14,13,13,170));d.polygon([(p*k,q_*k) for p,q_ in P],fill=(c,c-3,c-9,255));d.polygon([((X+(p-X)*.62-R*.12)*k,(Y+(q_-Y)*.62-R*.14)*k) for p,q_ in P],fill=(min(255,c+26),min(255,c+23),c+16,255))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');A=a[...,3]/255;save(np.where((A>.05)[...,None],a[...,:3],np.array((142,138,130),'f4')*(.8+.3*n2)[...,None]),np.maximum(A,e*.34),name)
# ---- 심사 앞 다듬기: 우편함 복도 ---------------------------------------------------------------------------
def dawnpane(W=6.4,H=12.6,name='xd_dawnpatchb',seed=141,op=1):
    """열린 창으로 든 새벽빛이 바닥에 길게 누운 자리(창은 위쪽 y=0): 창살 넷이 그림자로 남고, 멀어질수록 흐려지며 넓어진다. op=0 은 널 틈으로 샌 가는 줄 셋"""
    w,h,x,y=_grid(W,H);n=noise(w,h,40,seed);n2=noise(w,h,140,seed+1);t=y/H;cx=W*.625-W*.14*t;hw=1.45+.85*t;u=(x-cx)/hw;so=.05+.17*t;e=np.clip((1-np.abs(u))/so,0,1);e=e*e*(3-2*e)
    if op:
        for c in(-.34,.34): e*=1-.86*np.exp(-((u-c)/(.055+.05*t))**2)
        for c in(.24,.55): e*=1-.80*np.exp(-((t-c)/(.018+.020*c))**2)
    else: e*=sum(np.exp(-((u-c)/(.085+.05*t))**2)*a for c,a in((-.55,.8),(-.02,1.),(.60,.65)))
    al=e*np.clip(t/.03,0,1)*np.clip((1-t)/.62,0,1)**.9*(.80+.28*(n-.5)*2)*(.92+.2*(n2-.5));save(np.array((255,226,190),'f4')*(.92+.10*n2)[...,None],np.clip(al,0,1)*.86,name)
def dawnslit(): dawnpane(name='xd_dawnslit',seed=145,op=0)
def lettertrail(d=16.0,name='xd_lettertrail',k=46,seed=151,N=30):
    """현관 쪽으로 불려 간 편지들: 가운데를 비껴 휘며 이어지는 한 줄. 위로 갈수록 듬성하고 구겨진 것이 섞인다"""
    S=d*Z2;W=6.4;w,h,x,q=strip(S,W,k);Q=3;kk=k*Q;im=Image.new('RGBA',(w*Q,h*Q),(0,0,0,0));D=ImageDraw.Draw(im);r=np.random.RandomState(seed)
    for i in range(N):
        X=.5+(S-1.0)*(i+r.uniform(-.3,.3))/N;Y=W/2+1.55*math.sin(X/S*6.283)+r.normal(0,.38);a=r.uniform(0,6.283);l,s=((.30,.20),(.34,.11),(.27,.19))[r.randint(3)];c=((238,230,208),(222,206,172),(246,241,228),(202,208,212))[r.randint(4)];ca,sa=math.cos(a),math.sin(a);T=lambda p,q_:((X+p*ca-q_*sa)*kk,(Y+p*sa+q_*ca)*kk);P=[T(-l,-s),T(l,-s*r.uniform(.8,1)),T(l*r.uniform(.86,1),s),T(-l,s)];dk=tuple(int(v*.64) for v in c)
        D.polygon([(p+.030*kk,q_+.050*kk) for p,q_ in P],fill=(14,12,12,140));D.polygon(P,fill=(*c,255))
        if s>.15: D.line([P[0],T(0,s*.2),P[1]],fill=(*dk,255),width=int(.018*kk));D.polygon([P[0],T(0,s*.2),P[1]],fill=tuple(int(v*.93) for v in c)+(255,)) if i%3 else None;D.ellipse((T(0,s*.2)[0]-.034*kk,T(0,s*.2)[1]-.034*kk,T(0,s*.2)[0]+.034*kk,T(0,s*.2)[1]+.034*kk),fill=(112,36,32,255)) if i%4==0 else None
        else: [D.line([T(-l*.8+j*.10,-s*.55),T(-l*.8+j*.10,s*(.55 if j%3 else .1))],fill=(*dk,255),width=int(.018*kk)) for j in range(6)]
        D.line(P+[P[0]],fill=(*dk,255),width=int(.012*kk))
    f=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');diag(f[...,:3],f[...,3]/255*.95,d+W/Z2+.2,name,k)
def matfoot(W=9.0,H=8.0,name='xd_matfoot',seed=161):
    """문턱 앞 바닥: 드나든 신발에 긁힌 고무 결과 흰 테이프 두 줄, 문빛은 아주 옅다. 밝은 얼룩 대신 결이 남는다"""
    w,h,x,y,u,v=_uv(W,H);n=noise(w,h,24,seed);n2=noise(w,h,120,seed+1);q=np.hypot(u,v)+.30*(n-.5);e=np.clip((.92-q)/.55,0,1);e=e*e*(3-2*e);im,D,k=_aa(W,H);r=np.random.RandomState(seed)
    for _ in range(120):
        X,Y=W/2+r.normal(0,W*.19),H/2+r.normal(0,H*.20);a=r.normal(math.pi/4,.5);l=r.uniform(.25,1.3);c=int(r.choice((26,30,150)));P=[((X+(t-.5)*l*math.cos(a)+.05*math.sin(t*3)*l)*k,(Y+(t-.5)*l*math.sin(a))*k) for t in np.linspace(0,1,7)];D.line(P,fill=(c,c,c+2,int(r.uniform(60,150))),width=max(1,int(r.uniform(.012,.034)*k)))
    a=np.asarray(im.resize((w,h),Image.LANCZOS)).astype('f4');A=a[...,3]/255*e;g=e*.16*(.6+.8*n2);t=A+g*(1-A);save((a[...,:3]*A[...,None]+np.array((34,35,38),'f4')*(g*(1-A))[...,None])/np.maximum(t,.004)[...,None],t,name)
ALLX={'footring':footring,'slash':slash,'blackmat':blackmat,'inkbleed':inkbleed,'ringmark':ringmark,'leaves':leaves,'leaves1':leaves1,'bandage':bandage,'slabs':slabs,'floordial':floordial,'shaftrail':shaftrail,'letters':letters,'debris':rubblering}
ALLX.update({'ropeend0':ropeend,'ropeend1':lambda:ropeend(1)});ALLX.update({'matend':matend,'dawnpane':dawnpane,'dawnslit':dawnslit,'lettertrail':lettertrail,'matfoot':matfoot});ALLX.update({'fnum%d'%i:(lambda i=i:fnum(i)) for i in(2,4,6,8,10,12,14,16)})
if __name__=='__main__':
    for n in(sys.argv[1:] or ALLX):
        try: ALLX[n]()
        except Exception: import traceback;print('ERR',n);traceback.print_exc()
