# R-04 바닥 깔개: 병원 장판, 닳은 발판(가로·세로), 수련 잎, 회초리 든 그림자, 작업 지시서 이음매, 검은 물줄기, 불씨 금, 원고지 융단
from decals_re import *
from decals_re import _grid
from decals_rf import GL
def wardtile(W=13,H=13,q=.8125,name='wardtile',seed=3):
    """다리 널 위로 번져 온 병원 장판: 네모 타일이 가장자리에서 한 장씩 빠졌다"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);n=int(W/q);m=int(H/q);n0=noise(w,h,26,seed);n1=noise(w,h,90,seed+1);rgb=np.zeros((h,w,3),'f4');al=np.zeros((h,w),'f4');sh=np.zeros((h,w),'f4');C=((150,154,143),(128,140,133))
    for j in range(m):
        for i in range(n):
            cx,cy=(i+.5)*q,(j+.5)*q;u=max(abs(cx-W/2)/(W/2),abs(cy-H/2)/(H/2));z=math.hypot((cx-W/2)/(W/2),(cy-H/2)/(H/2));keep=1.30-.62*u-.42*z+r.uniform(-.20,.20)
            if keep<.32: continue
            t=0 if keep>.46 else r.uniform(-.14,.14);dx,dy=(0,0) if t==0 else r.uniform(-.06,.06,2);X=(x-cx-dx)*math.cos(t)+(y-cy-dy)*math.sin(t);Y=-(x-cx-dx)*math.sin(t)+(y-cy-dy)*math.cos(t);e=q/2-.030-np.maximum(np.abs(X),np.abs(Y));a=np.clip(e/.030,0,1);g=np.clip((q/2+.004-np.maximum(np.abs(X),np.abs(Y)))/.012,0,1) if t==0 else a
            if t!=0: s=np.clip((e.copy()*0+q/2-np.maximum(np.abs(X-.035),np.abs(Y-.045)))/.05,0,1);sh=np.maximum(sh,s*.5)
            c=np.array(C[(i+j)%2],'f4')*(1+r.uniform(-.05,.05));L=1+.10*np.clip(1-(X+q/2)/.05,0,1)-.10*np.clip(1-(q/2-X)/.05,0,1)+.08*np.clip(1-(Y+q/2)/.05,0,1)-.10*np.clip(1-(q/2-Y)/.05,0,1)
            new=(g>al);rgb=np.where((new&(al<.02))[...,None],c*.62,rgb);rgb=rgb*(1-a[...,None])+c*(L*(.95+.07*n0))[...,None]*a[...,None];al=np.maximum(al,g)
    rgb*=(1-.10*np.clip((n1-.55)*4,0,1))[...,None];a=np.maximum(al*.94,sh*(1-al));rgb=np.where((al>.02)[...,None],rgb,np.array((14,10,10)));save(rgb*.98,a,name)
def plank(along='x',L=9,V=2.3,seed=5,name=None):
    """사람들이 실제로 디딘 길: 가로로 놓인 닳은 발판과 발자리 두 줄, 도겸이 그어 놓은 투박한 물감 선"""
    W,H=(L,V) if along=='x' else (V,L);w,h,x,y=_grid(W,H);u,v=(x,y) if along=='x' else (y,x);r=np.random.RandomState(seed);nn=noise(w,h,20,seed);st=noise(w,h,60,seed+3);rgb=np.zeros((h,w,3),'f4')+np.array((9,12,12));al=np.zeros((h,w),'f4');p=0.;P=[]
    n=round(L/.64);W0=r.uniform(.46,.60,n);G=r.uniform(.07,.14,n);k=L/(W0+G).sum()
    for b,g in zip(W0*k,G*k): P.append((p+g/2,b));p+=b+g
    rgb+=np.array((26,24,20))
    for i,(a0,b) in enumerate(P):
        c=a0+b/2;hw=V/2-.12-r.uniform(0,.16);off=r.uniform(-.07,.07);tl=r.uniform(-.035,.035);U=u-c-(v-V/2)*tl;Y=v-V/2-off;e=np.minimum(b/2-np.abs(U),hw-np.abs(Y));s=np.clip((b/2+.05-np.abs(U-.05))/.07,0,1)*np.clip((hw+.05-np.abs(Y-.05))/.07,0,1);al=np.maximum(al,s*.86);m=np.clip(e/.034,0,1)
        gr=np.sin((U*62+3*np.sin(v*2.1+i))+4*nn)*.5+.5;t=np.array(((150,118,84),(134,106,78),(162,128,92),(142,108,74))[r.randint(4)],'f4')*(1+r.uniform(-.06,.06));W0=np.exp(-((Y-.42)/.27)**2)+np.exp(-((Y+.42)/.27)**2)
        L0=.80+.16*gr+.22*W0+.16*(st-.5)+.22*np.clip(1-(U+b/2)/.035,0,1)-.30*np.clip(1-(b/2-U)/.05,0,1)+.12*np.clip(1-(Y+hw)/.05,0,1)-.22*np.clip(1-(hw-Y)/.07,0,1)-.10*np.clip(np.abs(Y)/hw-.72,0,1)*3
        rgb=rgb*(1-m[...,None])+t*L0[...,None]*m[...,None];al=np.maximum(al,m)
        for yy in(-hw+.12,hw-.12): d=np.hypot(U,Y-yy);k=np.clip((.026-d)/.012,0,1)*m;rgb=rgb*(1-k[...,None]*.85)
    line=.055*np.sin(u*1.7)+.025*np.sin(u*5.1+1);k=np.clip((.062+.018*np.sin(u*9)-np.abs(v-V/2-line))/.018,0,1)*np.clip((nn-.14)*6,0,1)*(al>.8)*.86;rgb=rgb*(1-k[...,None])+np.array((226,150,48))*(.72+.5*nn)[...,None]*k[...,None]
    save(rgb,al,name or 'plank'+along)
def lilypads(W=6.4,H=5,name='lilypads',seed=11):
    """검은 물에 뜬 수련 잎: 한쪽이 갈라진 둥근 잎, 도드라진 잎맥, 물에 비친 가장자리"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);rgb=np.zeros((h,w,3),'f4')+np.array((6,9,9));al=np.zeros((h,w),'f4');n=noise(w,h,20,seed);P=[]
    while len(P)<11:
        q=r.uniform(.28,.78);cx,cy=r.uniform(q+.1,W-q-.1),r.uniform(q+.1,H-q-.1)
        if all(math.hypot(cx-a,cy-b)>(q+c)*.90 for a,b,c in P): P.append((cx,cy,q))
        elif r.rand()<.004: break
    for i,(cx,cy,q) in enumerate(P):
        X,Y=x-cx,y-cy;d=np.hypot(X,Y);a0=r.uniform(0,6.28);a=np.mod(np.arctan2(Y,X)-a0+math.pi,2*math.pi)-math.pi;R=q*(1+.025*np.sin(7*a+i));cut=np.clip((np.abs(a)-.16)*d/.015,0,1);m=np.clip((R-d)/.018,0,1)*cut;s=np.clip((R+.02-np.hypot(X-.05,Y-.07))/.09,0,1);al=np.maximum(al,s*.55)
        vein=np.zeros_like(d)
        for k in range(9): b=.35+k*(2*math.pi-.7)/8;b=b if b<math.pi else b-2*math.pi;vein=np.maximum(vein,np.clip(1-np.abs(np.sin(a-b))*d/(.020),0,1)*(np.cos(a-b)>0)*np.clip(1-d/q*.7,0,1))
        c=np.array(((84,124,70),(66,108,72),(112,128,62),(128,88,60))[r.choice(4,p=(.38,.32,.18,.12))],'f4');L=.74+.26*n+.18*np.clip(-(X+Y)/q*.5,-1,1)+.24*np.clip(1-(R-d)/.05,0,1)*(-(X+Y)>0)-.10*np.clip(1-(R-d)/.05,0,1)*((X+Y)>0);co=c*L[...,None]*(1+.42*vein[...,None])
        rgb=rgb*(1-m[...,None])+co*m[...,None];al=np.maximum(al,m)
    save(rgb,al,name)
def caneshadow(W=3.4,H=8.2,name='caneshadow'):
    """문에서 의자 쪽으로 길게 누운 선생의 그림자: 넓은 어깨, 챙 있는 모자, 치켜든 가는 회초리"""
    S=2;k=K*S;im=Image.new('L',(int(W*k),int(H*k)),0);d=ImageDraw.Draw(im);c=1.55;pl=lambda P:d.polygon([(a*k,b*k) for a,b in P],fill=255)
    pl([(c-.40,0),(c-.10,0),(c-.03,2.3),(c-.30,2.3)]);pl([(c+.10,0),(c+.40,0),(c+.30,2.3),(c+.03,2.3)]);pl([(c-.42,1.6),(c+.42,1.6),(c+.38,3.4),(c+.62,4.9),(c+.52,5.25),(c-.52,5.25),(c-.62,4.9),(c-.38,3.4)])
    pl([(c-.60,4.95),(c-.44,5.05),(c-.62,3.2),(c-.80,2.4),(c-.92,2.5),(c-.80,3.4)]);pl([(c+.46,5.2),(c+.60,4.8),(c+1.08,5.3),(c+1.22,6.0),(c+1.05,6.08),(c+.92,5.6)])
    d.ellipse(((c-.13)*k,5.0*k,(c+.13)*k,5.6*k),fill=255);d.ellipse(((c-.29)*k,5.35*k,(c+.29)*k,6.45*k),fill=255);pl([(c-.62,6.10),(c+.62,6.10),(c+.58,6.28),(c+.30,6.32),(c+.26,7.0),(c-.26,7.0),(c-.30,6.32),(c-.58,6.28)]);d.line([((c+1.12)*k,5.9*k),((c+1.62)*k,8.0*k)],fill=255,width=int(.055*k));d.line([((c+1.12)*k,5.9*k),((c+.98)*k,5.2*k)],fill=255,width=int(.055*k))
    a=np.zeros((int(H*K),int(W*K)),'f4');yy=np.linspace(0,1,a.shape[0])[:,None]
    B=[np.asarray(im.filter(ImageFilter.GaussianBlur(b*S)).resize((a.shape[1],a.shape[0]),1)).astype('f4')/255 for b in(1.6,4.5)];a=B[0]*(1-yy)+B[1]*yy;save(np.zeros(a.shape+(3,))+np.array((8,5,7)),a*(.74-.22*yy),name)
def orderseam(W=2.4,H=9,name='orderseam',seed=4):
    """세계와 세계가 맞붙은 거친 이음매: 찢어 붙인 종이 두 장 사이의 검은 틈, 양옆에 빽빽한 작업 지시 활자"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);c=W/2+.16*np.sin(y*2*math.pi/H*2)+.09*np.sin(y*2*math.pi/H*5+1)+.035*np.sin(y*2*math.pi/H*17+2);d=x-c;n=noise(w,h,18,seed);j=.035*(n-.5);tp=np.clip(np.minimum(y-.05,H-.25-y)/1.7,0,1)**.75
    gap=np.clip(((.075+j)*tp-np.abs(d))/.014,0,1)*np.clip(tp*8,0,1);lipL=np.clip(((.20+2*j)*tp-np.abs(d+.05*tp))/.016,0,1)*np.clip(tp*8,0,1);rgb=np.zeros((h,w,3),'f4')+np.array((12,10,11));edge=np.array((188,178,152))*(.84+.22*n)[...,None];al=lipL.copy();rgb=rgb*(1-lipL[...,None])+edge*lipL[...,None]
    s=np.clip((d-.02)/.03,0,1)*np.clip((.42-d)/.30,0,1)*.42*(1-lipL)*tp;al=np.maximum(al,s);rgb=rgb*(1-gap[...,None])+np.array((9,7,9))*gap[...,None];al=np.maximum(al,gap)
    S=3;k=K*S;im=Image.new('L',(w*S,h*S),0);g=ImageDraw.Draw(im);G=list(GL.values());cc=lambda t:W/2+.16*math.sin(t*2*math.pi/H*2)+.09*math.sin(t*2*math.pi/H*5+1)
    for sd in(-1,1):
        for col in range(3):
            t=.12+.06*col
            while t<H-.18:
                if r.rand()<.88:
                    q=.150;X=cc(t)+sd*(.36+.235*col);gl=G[r.randint(len(G))]
                    for L in gl:
                        P=[((X+(v-.5)*q)*k,(t-(u-.5)*q*sd)*k) for u,v in L]
                        g.line(P,fill=255,width=int(.026*k),joint='curve')
                t+=.205
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)).resize((w,h),1)).astype('f4')/255*np.clip((n-.10)*5,0,1)*.90*np.clip(tp*1.3,0,1);f=m*(1-al);rgb=rgb*(1-f[...,None])+np.array((22,17,18))*f[...,None];rgb=np.where((al+m>.02)[...,None],rgb,np.array((22,17,18)));al=np.maximum(al,m);save(rgb,al,name)
def blackflow(W=4.6,H=11,name='blackflow',seed=8):
    """화로로 쏟아져 가는 검은 물줄기: 위아래로 이어 붙는다. 길에서 뜯겨 온 활자 조각이 떠내려간다"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);t=2*math.pi/H;s0=.52+.16*np.sin(y*t+1)+.09*np.sin(y*t*3)+.03*np.sin(y*t*8);s1=.50+.17*np.sin(y*t+3.4)+.08*np.sin(y*t*4+1)+.03*np.sin(y*t*9);e=np.minimum(x-s0,W-s1-x);al=np.clip(e/.05,0,1)
    fl=np.zeros((h,w),'f4')
    for i in range(16): a,b,c=r.uniform(.9,W-.9),r.uniform(.05,.20),r.uniform(0,6.28);k=r.choice((1,2,3));fl+=np.exp(-((x-a-b*np.sin(y*t*k+c)-.05*np.sin(y*t*7+c))/r.uniform(.018,.05))**2)*np.clip(np.sin(y*t*r.choice((1,2,3))+c*2),0,1)
    rim=np.clip(1-np.abs(e-.07)/.05,0,1);L=np.clip(fl,0,1.4);rgb=np.zeros((h,w,3),'f4')+np.array((9,8,11));rgb+=L[...,None]*np.array((78,84,104))+rim[...,None]*np.array((50,44,46))*np.clip(.4+.6*np.sin(y*t*5+x),0,1)[...,None]
    im=Image.new('L',(w*3,h*3),0);g=ImageDraw.Draw(im);G=list(GL.values());k=K*3
    for i in range(26):
        X,Y,q,a=r.uniform(1.0,W-1.0),r.uniform(.3,H-.3),r.uniform(.16,.26),r.uniform(0,6.28)
        for Ln in G[r.randint(len(G))]: g.line([((X+(u-.5)*q*math.cos(a)+(v-.5)*q*math.sin(a))*k,(Y+(u-.5)*q*math.sin(a)-(v-.5)*q*math.cos(a))*k) for u,v in Ln],fill=255,width=int(.034*k),joint='curve')
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(1.3)).resize((w,h),1)).astype('f4')/255*.60*al;rgb=rgb*(1-m[...,None])+np.array((150,140,118))*m[...,None];save(rgb,al*.95,name)
def flowend(W=4.6,H=6,name='blackflow-end',seed=8):
    """물길이 시작되는 곳: 책장 이음에서 스며 나온 여러 갈래가 하나로 모여 위로 흘러간다(위 끝이 blackflow 아래 끝과 맞는다)"""
    w,h,x,y=_grid(W,H);t=2*math.pi/11;Y0=y+11;s0=.52+.16*np.sin(Y0*t+1)+.09*np.sin(Y0*t*3)+.03*np.sin(Y0*t*8);s1=.50+.17*np.sin(Y0*t+3.4)+.08*np.sin(Y0*t*4+1)+.03*np.sin(Y0*t*9);d=np.full((h,w),9.,'f4');n=noise(w,h,30,seed)
    for a,b,L in((.12,.17,3.2),(.30,.10,4.7),(.46,.20,5.7),(.66,.09,3.9),(.84,.15,4.8)):      # 갈래마다 길이가 다르다
        u=np.clip(y/L,0,1);lo,hi=s0,W-s1;c=lo+(hi-lo)*a+(a-.5)*.7*u+.12*np.sin(y*2.1+a*20);g=((hi-lo)*.30*(1-u)**.8+b*1.0*u)*np.sqrt(np.clip(1-(y/L)**3,0,1));d=np.minimum(d,np.where(y<L,np.abs(x-c)-g,9))
    d=np.maximum(d,np.maximum(s0-x,x-(W-s1)));d+=.08*(n-.5)*np.clip(y/1.0,0,1);m=np.clip(-d/.05,0,1);wet=np.clip(-(d-.12)/.16,0,1)*.42*np.clip(y/1.2,0,1);rgb=np.zeros((h,w,3),'f4')+np.array((9,8,11));q=np.clip(np.sin(x*9+1.2*np.sin(y*1.1)+2*n)-.55,0,1)*2;rim=np.clip(1-np.abs(d+.07)/.05,0,1);rgb+=(q*np.clip(-d/.2,0,1))[...,None]*np.array((62,68,84))+rim[...,None]*np.array((52,52,62));save(rgb,np.maximum(m*.95,wet)*np.clip((H-.15-y)/2.2,0,1)**.8,name)
def ember(W=3.6,H=3.6,name='ember',seed=6):
    """기둥이 뚫고 올라온 자리: 그을린 바닥에 부챗살 금, 틈 속의 불"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);n=noise(w,h,40,seed);R=np.hypot(x-W/2,y-H/2);so=np.clip((1.62+.30*(n-.5)-R)/.75,0,1)*.80;S=3;k=K*S;im=Image.new('L',(w*S,h*S),0);g=ImageDraw.Draw(im)
    for i in range(13):
        a=i*2*math.pi/13+r.uniform(-.15,.15);X,Y=W/2+.40*math.cos(a),H/2+.40*math.sin(a);L=r.uniform(.55,1.20);wd=.075
        while L>0:
            s=.13;a+=r.normal(0,.24);X2,Y2=X+s*math.cos(a),Y+s*math.sin(a);g.line([(X*k,Y*k),(X2*k,Y2*k)],fill=255,width=max(2,int(wd*k)));X,Y=X2,Y2;L-=s;wd*=.84
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)).resize((w,h),1)).astype('f4')/255;gl=np.asarray(im.filter(ImageFilter.GaussianBlur(16)).resize((w,h),1)).astype('f4')/255;hot=np.clip(1.25-R/1.55,0,1);rgb=np.zeros((h,w,3),'f4')+np.array((13,10,11));rgb+=(gl*hot)[...,None]*np.array((150,46,10))*1.4;rgb=rgb*(1-m[...,None])+(np.array((255,122,34))*hot[...,None]+np.array((60,16,8))*(1-hot)[...,None])*m[...,None];save(rgb,np.maximum(so,m*np.clip(hot*1.6,0,1)),name)
def manuscript(W=4.6,H=7.6,name='manuscript',seed=9):
    """제단에서 흘러내린 원고지 융단: 붉은 칸, 듬성한 글자, 아래 끝은 찢겨 나갔다"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);n=noise(w,h,24,seed);f=noise(w,h,70,seed+2);b=H-.45+.16*np.sin(x*3.1)+.09*np.sin(x*8+1)+.05*np.sin(x*19);e=np.minimum(np.minimum(x-.10-.02*np.sin(y*3),W-.10-x-.02*np.sin(y*2.3+1)),np.minimum(y-.02,b-y));al=np.clip(e/.02,0,1);L=.90+.10*n+.08*(f-.5)-.16*np.clip(1-(b-y)/.10,0,1)
    rgb=np.array((132,122,98))*L[...,None];nx=8;cw=(W-.70)/nx;ln=np.zeros((h,w),'f4');X=x-.35;rows=[]
    yy=.30
    while yy<H-.3: rows.append(yy);ln=np.maximum(ln,np.clip((.010-np.abs(y-yy))/.008,0,1));ln=np.maximum(ln,np.clip((.010-np.abs(y-yy-cw*.92))/.008,0,1));u=np.mod(X+cw/2,cw)-cw/2;ln=np.maximum(ln,np.clip((.008-np.abs(u))/.008,0,1)*(y>yy)*(y<yy+cw*.92));yy+=cw*1.22
    ln*=(X>-.012)*(X<nx*cw+.012);rgb=rgb*(1-.72*ln[...,None])+np.array((128,48,40))*.72*ln[...,None];S=3;k=K*S;im=Image.new('L',(w*S,h*S),0);g=ImageDraw.Draw(im);G=list(GL.values())
    for j,yy in enumerate(rows[1:]):
        for i in range(nx):
            if r.rand()<.56-.05*j: q=cw*.60;cx,cy=.35+(i+.5)*cw,yy+cw*.46;[g.line([((cx+(u-.5)*q)*k,(cy-(v-.5)*q)*k) for u,v in Ln],fill=255,width=int(.046*k),joint='curve') for Ln in G[r.randint(len(G))]]
    m=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)).resize((w,h),1)).astype('f4')/255*.86;rgb=rgb*(1-m[...,None])+np.array((24,19,19))*m[...,None];save(rgb,al*.95,name)
def nametags(W=4.4,H=3.4,name='nametags',seed=21):
    """제단 앞에 흩어진 이름 조각: 손바닥만 한 종이, 저마다 다른 각으로 떨어졌고 몇 장은 비었다"""
    w,h=int(W*K),int(H*K);r=np.random.RandomState(seed);S=3;k=K*S;im=Image.new('RGBA',(w*S,h*S),(0,0,0,0));sh=Image.new('L',(w*S,h*S),0);d=ImageDraw.Draw(im);g=ImageDraw.Draw(sh);G=list(GL.values());P=[]
    while len(P)<17:
        x,y=r.uniform(.3,W-.3),r.uniform(.3,H-.3)
        if ((x-W/2)/(W/2))**2+((y-H/2)/(H/2))**2<.9 and all(math.hypot(x-a,y-b)>.52 for a,b in P): P.append((x,y))
    for i,(x,y) in enumerate(P):
        a=r.uniform(0,6.28);u,v=r.uniform(.13,.17),r.uniform(.10,.13);R=lambda p,q,o=0:((x+o+p*math.cos(a)-q*math.sin(a))*k,(y+o+p*math.sin(a)+q*math.cos(a))*k);Q=[(-u,-v),(u*.86,-v*1.05),(u,v*.8),(u*.2,v),(-u*.95,v*.92)];c=np.array((168,158,132))*r.uniform(.86,1.04)
        g.polygon([R(p,q,.025) for p,q in Q],fill=170);d.polygon([R(p,q) for p,q in Q],fill=tuple(int(t) for t in c)+(255,))
        if i%4!=3:
            for L in G[r.randint(len(G))]: d.line([R((s-.5)*v*1.5,(.5-t)*v*1.5) for s,t in L],fill=(30,24,24,235),width=int(.022*k),joint='curve')
    s=np.asarray(sh.filter(ImageFilter.GaussianBlur(4)).resize((w,h),1)).astype('f4')/255*.55;o=np.asarray(im.resize((w,h),1)).astype('f4');a=o[...,3]/255;save(o[...,:3]*(a[...,None]>0),np.maximum(a,s*(1-a)),name)
def seep(W=6.4,H=4.2,name='blackwater-seep',seed=17):
    """널과 돌 틈을 따라 번진 검은 물: 물길 몇 갈래가 한쪽으로 뻗고, 가장자리는 젖어 어둡고, 물 위엔 하늘빛이 길게 어린다"""
    w,h,x,y=_grid(W,H);r=np.random.RandomState(seed);n=noise(w,h,46,seed);f=noise(w,h,16,seed+1);d=np.full((h,w),9.,'f4')
    for cx,cy,ln,wd in((2.1,2.0,1.5,.62),(3.4,1.5,2.2,.34),(3.0,2.7,2.5,.40),(1.7,3.1,1.1,.26),(4.6,2.1,1.2,.22),(1.5,1.2,.9,.20)):
        t=np.clip((x-cx)/ln,-1,1);q=np.hypot(np.maximum(np.abs(x-cx)-ln*.98,0),y-cy-.10*np.sin(x*1.7+cy*3))-wd*np.sqrt(np.maximum(1-t*t,.02));d=np.minimum(d,q)
    d+=.20*(n-.5)+.07*(f-.5);wet=np.clip(-(d-.12)/.14,0,1)*.30;m=np.clip(-d/.045,0,1);m=m*m*(3-2*m);rgb=np.zeros((h,w,3),'f4')+np.array((26,34,44))
    sh=np.zeros((h,w),'f4')
    for cx,cy,ln,wd,a in((2.3,1.72,.9,.085,.9),(3.7,1.40,1.0,.050,.7),(3.4,2.62,1.3,.060,.8),(1.7,3.05,.5,.040,.5),(2.0,2.30,.5,.030,.5)): sh+=a*np.exp(-((y-cy-.10*np.sin(x*1.7+cy*3))/wd)**2)*np.clip(1-((x-cx)/ln)**2,0,1)
    rim=np.clip(1-np.abs(d+.06)/.045,0,1)*np.clip(.3+.7*np.sin(x*2+y*3),0,1);rgb+=sh[...,None]*np.array((176,200,226))*(.7+.6*f)[...,None]+rim[...,None]*np.array((104,120,140));save(rgb,np.maximum(m*.93,wet),name)
def swampwater(cells,box=(-9,-9,87,75),name='swampwater',seed=23,q=14):
    """다리 밖의 검은 늪물: 다리 칸만 비워 두고 둘레를 물로 덮는다. 잔물결과 달빛 몇 줄"""
    x0,y0,x1,y1=box;w,h=int((x1-x0)*q),int((y1-y0)*q);yy,xx=np.mgrid[0:h,0:w].astype('f4')/q;m=np.zeros((h,w),'f4')
    for cx,cy in cells: m[int((cy-y0)*q):int((cy-y0+1)*q),int((cx-x0)*q):int((cx-x0+1)*q)]=1
    m=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MaxFilter(5))).astype('f4')/255
    n=noise(w,h,90,seed);n2=noise(w,h,30,seed+1);n3=noise(w,h,9,seed+2);v=(yy+xx)*1.0;u=xx-yy
    r1=np.clip(np.sin(v*2.2+6.5*n+2.6*n2+.55*np.sin(u*.62+2*n))-.78,0,1)*4.2*np.clip((n2-.46)*4.2,0,1)*np.clip(n*1.4,0,1);r2=np.clip(np.sin(v*5.3+7*n2+4*n+.4*np.sin(u*1.7))-.84,0,1)*5*np.clip((n3-.42)*2.6,0,1)*np.clip((n-.35)*2,0,1)
    rgb=np.zeros((h,w,3),'f4')+np.array((9,14,19));rgb+=(n*.9+.3*n3)[...,None]*np.array((8,12,16))+r1[...,None]*np.array((46,64,78))+r2[...,None]*np.array((30,42,52));save(rgb,1-m,name)
def doorwater(W=3.6,H=3.6,name='doorwater',seed=27):
    """물에 비친 문: 화면 아래쪽(+x+y)으로 길게 어리고 잔물결에 끊긴다"""
    w,h,x,y=_grid(W,H);n=noise(w,h,26,seed);a=(x+y)/2;b=(x-y)/1.414;a0=a+.0;s=b+.055*np.sin(a*15+3*n);e=np.clip((.40-np.abs(s))/.07,0,1);f=np.clip((a0-.25)/.18,0,1)*np.clip((3.0-a0)/2.3,0,1)**1.3;br=np.clip(.62+.55*np.sin(a*15+4*n),0,1);fr=np.clip(1-np.abs(np.abs(s)-.33)/.06,0,1)
    rgb=np.zeros((h,w,3),'f4')+np.array((120,132,130));rgb+=fr[...,None]*np.array((80,78,70));save(rgb,e*f*br*.50,name)
if __name__=='__main__':
    import sys;A=sys.argv[1:];D={'wardtile':wardtile,'plankx':lambda:plank('x'),'planky':lambda:plank('y',6.7,seed=8),'plankxe':lambda:plank('x',2.3,seed=12,name='plankxe'),'plankye':lambda:plank('y',2.3,seed=14,name='plankye'),'lilypads':lilypads,'caneshadow':caneshadow,'orderseam':orderseam,'blackflow':blackflow,'ember':ember,'manuscript':manuscript,'nametags':nametags,'seep':seep,'flowend':flowend,'doorwater':doorwater,'swampwater':lambda:swampwater(__import__('json').load(open('/tmp/w/tk/rd1cells.json')))}
    for k in A or D:D[k]()
