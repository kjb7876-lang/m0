"""세이렌 모르(kair03) — 눈을 가린 흰 머리, 가시 후광, 검붉은 가운. 발 없이 떠다닌다
두 팔은 늘 몸에 붙인 채 두고 봉만 오르내린다(사용자가 정한 규칙). 봉과 가시 후광은 몸 원화에서 떼어 제 뼈에 단다:
칠 때는 봉이 머리 위로 치솟았다가 영웅에게 곧게 내리꽂히고, 부를 때는 후광이 돌며 떠오른다"""
import math,numpy as np,cv2,arts as A
from scipy import ndimage as nd
N='039';H=2.00;NAME='세이렌 모르';ZONE='kair03'
SX=dict(side=417,down=367,up=663)   # 원화마다 봉의 가운데 줄
def cells(k):return np.stack([A.cell(N,'atk_'+k+'6',i) for i in range(6)])
_c={}
def tops(k):
    """여섯 장에서 봉이 얼마나 올라가 있는지(0번 장을 기준으로 잰 값): 봉 머리가 있는 줄을 맞대어 찾는다"""
    F=cells(k)[...,3];x=SX[k];p=F[:,:320,x-4:x+5].mean(-1);t=[int(np.argmax(q>150)) for q in p];return [q-t[0] for q in t],t[0]
def staff():
    """온전한 봉: 여섯 장(높이가 다 다르다)과 앞·뒤 두 보기에서 가려지지 않은 자리만 모아 짓는다"""
    if 'staff' in _c:return _c['staff']
    L=[]
    for k in('down','up'):
        F=cells(k);d,t0=tops(k);x=SX[k]
        for f,q in zip(F,d):L.append(f[t0+q-6:t0+q-6+640,x-24:x+25] if t0+q-6>=0 else None)
    L=np.stack(L);lo=np.percentile(L[...,3],20,axis=0).astype(np.float32);h=L.shape[1];c=np.zeros(L.shape[1:3]+(3,),np.float32);w=np.zeros((h,1,1),np.float32)
    for a,b,fr in((-20,262,(2,3,7,8,9,10)),(262,345,(2,3,4,8,9,10)),(345,398,(0,1,5,6,7,11)),(398,474,(1,2,3,6,11)),(474,700,(2,3,4,7,8,9))):   # 높이마다 가려지지 않은 장들만
        y=np.arange(h);k=np.clip(np.minimum((y-a)/8+.5,(b-y)/8+.5),0,1).astype(np.float32)[:,None,None];c+=np.median(L[list(fr)][...,:3],0)*k;w+=k
    c/=np.maximum(w,1e-3);x=np.arange(49)-24;y=np.arange(h)[:,None];hw=np.interp(np.arange(h),(0,14,20,44,58,64,72,350,372,385,418,440,470,500,609,616),(2,10,11,8,11,10,8,8,9,17,23,17,12,10,3,0))[:,None]
    m=np.clip(hw+1-np.abs(x-.2),0,1)*np.clip((lo-110)/120,0,1);n=A.nd.uniform_filter(m,3) if hasattr(A,'nd') else m;_c['staff']=np.dstack([c,m*255]).astype(np.float32);return _c['staff']
def onto(a,x,y):
    """봉 그림을 봉 머리 끝이 (x,y) 에 오도록 큰 판에 놓는다"""
    o=np.zeros((1024,1024,4),np.float32);h,w=a.shape[:2];y0,x0=int(y)-6,int(x)-24;o[max(y0,0):y0+h,x0:x0+w]=a[max(-y0,0):1024-y0];return o
def nostaff(k,i=0):
    """봉을 뗀 몸: 여섯 장에서 몸은 같고 봉만 움직이므로, 장마다 달라지는 자리와 봉이 늘 지나는 줄을 몸의 결로 메운다"""
    F=cells(k);x=SX[k];d,t0=tops(k);st=staff()[...,3];lo=F[...,3].min(0);b=F[0].copy();band=np.zeros((1024,1024),bool);band[:,x-26:x+27]=True
    S=np.stack([onto(staff(),x,t0+q)[...,3]>40 for q in d]);S=np.stack([nd.binary_dilation(q,iterations=3) for q in S])
    # 봉이 비켜난 장의 값
    see=~S;n=see.sum(0);pm=np.where(see[...,None],F,0).sum(0)/np.maximum(n,1)[...,None];same=(np.abs(F-F[:1]).max(-1).max(0)<14)
    alls=(n==0)&~same;one=S.any(0)&(n>0)&~same;b[one]=pm[one]
    # 늘 봉에 가려지는 자리: 좌우가 모두 천이면 이어 메우고 아니면 비운다
    ys,xs=np.where(alls);
    if len(ys):
        L_=x-14;R_=x+14;al=b[...,3];hole=alls
        op=nd.uniform_filter1d(((al[:,L_-3:L_+1].mean(1)>150)&(al[:,R_:R_+4].mean(1)>150)).astype(float),9)
        rgb=cv2.inpaint(np.clip(b[...,:3],0,255).astype(np.uint8),hole.astype(np.uint8),7,cv2.INPAINT_TELEA);b[...,:3][hole]=rgb[hole];b[...,3]=np.where(hole,255*np.clip((op[:,None]-.35)/.3,0,1),al)
    b[925:,:,3]=0
    # 봉 둘레에 남은 부스러기: 봉이 지나던 줄 안의 작은 섬을 지운다
    l,n=nd.label(b[...,3]>60);z=nd.sum(np.ones_like(l),l,range(1,n+1));bad=np.isin(l,[j+1 for j,q in enumerate(z) if q<900]);b[...,3][nd.binary_dilation(bad,iterations=2)&band]=0
    e=band&(b[...,3]>0)&(b[...,3]<120);b[...,3][e]*=.4;return b
# 가시 후광의 한가운데와, 후광을 지울 때의 경계(이 선 위가 후광, 아래가 머리와 어깨)
HC=dict(side=(538,188),down=(517,178),up=(508,189))
HP=dict(side=[(430,60),(640,60),(640,176),(602,176),(597,175),(590,173),(580,167),(568,161),(555,159),(540,163),(527,171),(517,184),(509,194),(503,203),(500,212),(503,222),(501,235),(499,243),(492,243),(480,237),(474,231),(462,229),(430,229)],
 down=[(395,60),(640,60),(640,232),(567,230),(563,218),(562,200),(559,182),(554,168),(544,155),(531,146),(513,144),(497,147),(483,155),(473,169),(471,185),(468,203),(468,215),(463,229),(452,225),(440,215),(430,211),(395,211)],
 up=[(395,60),(640,60),(640,244),(585,240),(566,238),(556,232),(553,222),(553,205),(550,180),(546,178),(537,173),(526,163),(511,158),(499,159),(487,165),(479,176),(470,180),(468,195),(467,218),(467,232),(456,236),(440,236),(395,240)])
def body(k):
    if ('b',k) not in _c:
        b=A.wipe(nostaff(k),[HP[k]],.9);l,n=nd.label(b[...,3]>40);z=nd.sum(np.ones_like(l),l,range(1,n+1));b[...,3]*=~np.isin(l,[j+1 for j,q in enumerate(z) if q<260]);_c[('b',k)]=b
    return _c[('b',k)].copy()
def ring():
    """온전한 가시 후광: 뒷모습에서 머리에 거의 가리지 않은 고리를 떼고, 뒷머리에 묻힌 아래쪽만 위쪽 고리를 뒤집어 잇는다. 한가운데가 (512,512), 갈라진 가지가 왼쪽"""
    if 'ring' in _c:return _c['ring'].copy()
    a=A.cell(N,'atk_up6',0);cx,cy=HC['up'];y,x=np.mgrid[0:1024,0:1024].astype(np.float32);r=np.hypot((x-cx)/70,(y-cy)/63);th=np.degrees(np.arctan2(x-cx,cy-y))   # th 0 = 위
    q=A.keep(a,[HP['up']],.9);q[...,3]*=np.clip((r-.86)/.05,0,1);l,n=nd.label(q[...,3]>40);z=nd.sum(np.ones_like(l),l,range(1,n+1));q[...,3]*=nd.binary_dilation(np.isin(l,[j+1 for j,v in enumerate(z) if v>500]),iterations=2)
    top=a.copy();top[...,3]*=np.clip((r-.86)/.05,0,1)*np.clip((1.24-r)/.05,0,1)*np.clip((56-np.abs(th))/5,0,1);bot=A.aff(top,[[1,0,1],[0,-1,2*cy+1.5]]);o=A.over(bot,q)
    _c['ring']=A.aff(o,[[-1,0,512+cx],[0,1,512-cy]]);return _c['ring'].copy()
def fG(im):
    """몸을 떠나 제 뼈로 움직이는 것 둘: 가시 후광(왼쪽)과 봉(오른쪽)"""
    return A.over(A.aff(ring(),[[1,0,-232],[0,1,0]]),onto(staff(),720,205))
Warp=A.Warp
W=dict(
 SP=('side',Warp(545,560,[(60,24,1,1),(300,21,1,1),(450,16,1,1),(560,9,1,1),(700,13,1.02,1),(900,33,1.06,1)])),
 SA=('side',Warp(545,560,[(60,-22,1,1),(300,-21,1,1),(450,-22,1,1),(560,-27,1,1),(740,-46,1.05,1),(900,-64,1.12,1.02)])),
 H=('side',Warp(545,560,[(60,44,1,1),(200,36,1,1),(300,20,1,1),(400,10,1,1),(560,-3,1.05,1),(720,-9,1.2,1),(900,-14,1.45,.98)])),
 E=('side',Warp(545,560,[(60,-66,1,1),(300,-60,1,1),(430,-50,1,1),(540,-30,1.05,.8),(640,-10,1.2,.52),(760,-2,1.42,.4),(900,2,1.66,.36)],at=(470,600))),
 D=('side',Warp(545,560,[(60,-97,1,1),(200,-92,1,1),(330,-86,.96,1),(450,-80,.92,1),(560,-80,.86,1),(740,-88,.66,1),(900,-95,.62,1)],at=(505,640))),
 FP=('down',Warp(517,560,[(60,4,.97,.96),(450,3,.98,.97),(560,2,.96,1),(900,-9,.9,1.03)])),
 FA=('down',Warp(517,560,[(60,-3,1.12,.97),(300,-3,1.12,.94),(560,-2,1.1,.86),(740,2,1.2,.8),(900,5,1.36,.8)])),
 BP=('up',Warp(508,560,[(60,-4,1.03,1),(450,-3,1.02,1),(560,-2,1,1),(900,9,.94,1.02)])),
 BA=('up',Warp(508,560,[(60,3,.95,.86),(300,3,.96,.86),(560,2,1.02,.93),(740,-2,1.14,.97),(900,-5,1.3,.98)])))
def pose(k):return W[k][1].im(body(W[k][0]))
FIX=dict(S=lambda im:body('side'),F=lambda im:body('down'),B=lambda im:body('up'),G=fG,**{k:(lambda im,k=k:pose(k)) for k in W})
def lit(a,k):o=a.copy();o[...,:3]=np.minimum(255,o[...,:3]*k);return o
FIX['FA']=lambda im:A.over(pose('FA'),onto(lit(staff(),1.5),900,205))   # 앞에서 내리꽂을 때 몸 앞에 서는 봉 한 벌(층의 앞뒤는 그림마다 고정이라 따로 단다). 어두운 자락 앞에서 읽히게 밝힌다
ART=dict(S=('atk_side6',0),F=('atk_down6',0),B=('atk_up6',0),G=('atk_up6',0),**{k:('atk_'+W[k][0]+'6',0) for k in W})
xf=A.xf
_g=dict(gy=970,only=1)
def hx(k):c=HC[k];x=SX[k];return dict(halo=(c,(c[0],c[1]-70)),staff=((x,851),(x,248)))
_S=dict(_g,hip=(548,520),waist=(560,425),chest=(556,340),neck=(560,256),top=(556,162),R=[(470,325),(492,425),(503,498),(502,556)],L=[(615,390),(640,460),(650,510),(655,552)],xb=hx('side'),
 hem=[[(470,590),(385,660),(368,750)],[(490,640),(425,745),(465,885)],[(540,660),(525,790),(550,900)],[(590,650),(618,790),(575,890)],[(612,610),(640,700),(628,770)],[(625,560),(665,660),(650,760)]],cp=[[(440,320),(390,390),(362,480)],[(445,400),(415,480),(385,545)]])
_F=dict(_g,hip=(520,520),waist=(523,420),chest=(516,335),neck=(516,246),top=(516,150),R=[(440,330),(405,420),(391,460),(366,522)],L=[(600,330),(625,420),(641,470),(650,532)],xb=hx('down'),
 hem=[[(396,600),(346,660),(331,710)],[(430,640),(361,765),(400,845)],[(506,690),(492,790),(496,885)],[(556,660),(611,765),(570,855)],[(616,610),(676,690),(650,760)],[(656,500),(686,560),(696,600)]],cp=[[(436,330),(376,375),(340,450)],[(596,335),(646,390),(656,425)]])
_B=dict(_g,hip=(508,520),waist=(508,420),chest=(510,340),neck=(510,246),top=(510,162),L=[(430,330),(395,430),(370,500),(355,560)],R=[(590,330),(630,430),(660,500),(685,560)],xb=hx('up'),
 hem=[[(372,580),(342,650),(342,710)],[(442,700),(402,760),(392,820)],[(492,700),(462,790),(487,875)],[(522,700),(552,800),(537,890)],[(582,700),(617,760),(602,830)],[(652,580),(687,650),(677,710)]],cp=[[(512,440),(502,520),(507,580)],None])
_0=dict(side=_S,down=_F,up=_B)
J=dict(S=_S,F=_F,B=_B,**{k:xf(_0[W[k][0]],W[k][1]) for k in W})
J['FA']['xb']['staff']=((900,808),(900,205));J['FA'].update(seed=dict(staff=[([(900,230),(900,790)],10)]),poly=dict(staff=[[(870,190),(930,190),(930,830),(870,830)]]))
J['E']['gy']=760;J['D']['gy']=752
J['G']=dict(_g,**{k:_S[k] for k in('hip','waist','chest','neck','top')},slot=0,seed=dict(halo=[([(210,512),(350,512)],40),([(280,440),(280,584)],40)],staff=[([(720,230),(720,790)],10)]),xb=dict(halo=((280,512),(280,442)),staff=((720,808),(720,205))),
  poly=dict(halo=[[(150,380),(420,380),(420,640),(150,640)]],staff=[[(690,190),(750,190),(750,830),(690,830)]]))
CPAR=dict(p0='chest',p1='chest')
XB=dict(halo='head',staff='head');ZB=dict(halo=-.10,staff=-.06);Z=dict(G=dict(halo=-.10,staff=-.06),FA=dict(staff=.22));REACH=['head','halo','staff'];DROP=('body_G',)
CUT=dict(S=[],F=[],B=[],G=['halo','staff'],FA=['staff'])
SPECK=150
# ---- 봉과 가시 후광
S_=math.sin;C_=math.cos;P2=2*math.pi
sm=lambda x:(lambda u:u*u*(3-2*u))(max(0.,min(1.,x)))
def key(t,K):
    if t<=K[0][0]:return np.array(K[0][1:],float)
    for a,b in zip(K,K[1:]):
        if t<=b[0]:u=sm((t-a[0])/(b[0]-a[0]));return np.array(a[1:],float)*(1-u)+np.array(b[1:],float)*u
    return np.array(K[-1][1:],float)
PM=392.;X0=dict(S=(417-548)/PM,F=(367-520)/PM,B=(663-508)/PM);Y0=(970-851)/PM
# 내리꽂는 자리(가로 m, 봉 끝 높이 m, 깊이 m): 옆은 영웅이 선 곳, 앞은 몸 앞 바닥, 뒤는 몸 너머 바닥
AT=dict(S=(.86,.0,.10),F=(-.06,-.32,.34),B=(.47,.26,-.30))
def drop(t,t0,t1,a,b):
    """치켜든 자리 a 에서 b 로 갈수록 빠르게 떨어진다"""
    u=max(0.,min(1.,(t-t0)/(t1-t0)))**2.1;return a*(1-u)+b*u
def sat(c,v,t,T):
    """봉은 언제나 곧게 선 채 오르내리기만 한다. 칠 때는 치솟아 영웅 위로 옮겨 가서 곧게 내리꽂힌다. 후광은 늘 조금씩 흔들리고, 칠 때 뒤로 젖었다 튀고, 부를 때 떠올라 돈다"""
    a=P2*t/T;S=v=='S';g=1. if S else 0.;x0=X0[v];y0=Y0;ax,ay,az=AT[v];o={};x,y,z,r=x0,y0,-.06,0.;hr=hy=hX=hY=0.;fl=180. if v=='B' else 0.;hz=.24 if v=='B' else 0.
    if c=='idle':y=y0+.075*S_(a)+.02*S_(2*a);hr=3.2*S_(a-.5);hy=7*S_(a-1.1);hY=.010*S_(2*a-.4)
    elif c=='walk':x=x0-.05*g+.012*S_(2*a);y=y0+.05+.045*S_(a);hr=-5*g+3*S_(2*a-.6);hy=6*S_(a);hY=.012*S_(2*a);hX=-.02*g
    elif c in('atk1','atk2'):
        big=c=='atk2';top=1.78 if big else 1.10;t9=.745;out=1.46 if big else 1.32
        if t<=t9:x,y,z=key(t,[(0,x0,y0,-.06),(.12,x0-.02*g,y0-.13,-.06),(.40,x0+(ax-x0)*.45,top*.84,-.06),(.62,x0+(ax-x0)*.96,top,az*.6),(t9,ax,top+.03,az)])
        elif t<=.86:x,z=ax,az;y=drop(t,t9,.86,top+.03,ay-.02)
        else:
            x,y,z=key(t,[(.86,ax,ay-.02,az),(.90,ax,ay-.035,az),(out-.20,ax,ay-.03,az),(out+.02,ax+(x0-ax)*.25,ay+.42,az*.6),(T-.22,x0,y0+.09,-.06),(T,x0,y0,-.06)])
            if t<out-.2:r=(2.2 if big else 1.6)*math.exp(-(t-.86)/.09)*S_((t-.86)*70)
        k=1.3 if big else 1.
        hr,hy,hX,hY=key(t,[(0,0,0,0,0),(.30,9,-10,-.02,.01),(.72,20,-20,-.045,.035),(.80,2,0,.0,.02),(.88,-24,16,.05,-.02),(1.02,-16,8,.03,-.01),(1.20,-6,-4,.0,.01),(T,0,0,0,0)]);hr*=k;hX*=k*g;hY*=k
        if big:hr+=-360*sm((t-.74)/.62)
    elif c=='cast':
        top=1.30;cx=.66 if S else x0*1.12;cy=.0 if S else(-.12 if v=='F' else .10);cz=.06 if S else(.2 if v=='F' else -.2)
        if t<=.90:x,y,z=key(t,[(0,x0,y0,-.06),(.18,x0,y0-.12,-.06),(.56,x0+(cx-x0)*.7,top*.86,-.06),(.80,cx,top,cz),(.90,cx,top+.07,cz)])
        elif t<=.98:x,z=cx,cz;y=drop(t,.90,.98,top+.07,cy-.02)
        else:
            x,y,z=key(t,[(.98,cx,cy-.02,cz),(1.02,cx,cy-.035,cz),(1.44,cx,cy-.03,cz),(1.66,cx+(x0-cx)*.3,cy+.40,cz*.5),(T-.2,x0,y0+.08,-.06),(T,x0,y0,-.06)])
            if t<1.4:r=1.8*math.exp(-(t-.98)/.10)*S_((t-.98)*66)
        hr,hY=key(t,[(0,0,0),(.40,14,-.02),(.88,40,.05),(.98,-10,.13),(1.36,-250,.17),(1.72,-344,.07),(T,-360,0)])
    elif c=='hit':
        x,y,r=key(t,[(0,x0,y0,0),(.05,x0-.05*(1 if v!='B' else -1),y0-.12,2),(.17,x0-.03,y0-.06,-1.5),(.36,x0,y0+.06,.5),(T,x0,y0,0)]);hr,hX,hY=key(t,[(0,0,0,0),(.05,16,-.045,.02),(.16,-10,-.02,-.02),(.36,4,0,0),(T,0,0,0)]);hX*=1 if S else -.4
    if c!='death':
        o['#staff']=(1.,x,y,z,r,0.,0.);o['halo']=((-hr if v=='B' else hr),fl+hy,0.);o['@halo']=(hX,hY,hz);return o
    # 쓰러짐: 봉은 힘을 잃고 곧게 떨어져 땅에 꽂혔다가 뒤로 넘어지고, 후광은 벗겨져 떨어져 구르다 눕는다
    s=-1. if v=='B' else 1.;T0=.30
    if t<T0:o['#staff']=(1.,x0,y0+.02*S_(t*60)*sm(t/.06),-.06,2.5*S_(t*47)*sm(t/.06),0.,0.)
    else:
        u=t-T0;tf=math.sqrt(2*(y0+.03)/9.8);y=max(-.03,y0-4.9*u*u);w=u-tf;r=0.
        if w>0:r=2.6*math.exp(-w/.12)*S_(w*62)
        q=t-1.18
        if q>0:   # 넘어짐: 처음엔 느리게, 갈수록 빠르게
            L=min(1.,(q/.62)**2.6);r=88.*L;y=-.03+.06*L
            if q>.62:e=q-.62;r=88-6*abs(S_(e*15))*math.exp(-e/.10)
        o['#staff']=(1.,x0,y,-.06,s*r,0.,-34*min(1.,max(0.,r)/88))
    h0=(970-HC['side'][1])/PM;hx0=(HC['side'][0]-548)/PM if S else 0.;R=.185;T1=.24
    if t<T1:o['halo']=(12*S_(t*40)*sm(t/.06),fl,0.);o['@halo']=(-.02*sm(t/T1),.0,hz)
    else:
        u=t-T1;tf=math.sqrt(2*(h0-R)/9.8);y=h0-4.9*u*u;x=hx0-.02+.10*s*u/tf;z=hz-.10;th=30*u/tf;rx=0.
        if u>tf:
            w=u-tf;y=R+max(0.,.16*S_(math.pi*min(1.,w/.30)))+max(0.,.045*S_(math.pi*max(0.,min(1.,(w-.30)/.17))));X=(1.42 if v!='B' else 1.15)*(1-math.exp(-w/.46));x=hx0-.02+.10*s+X*s;th=30-s*math.degrees(X/R);z=hz-.10+(-.16-hz)*sm(w/.5)
            f=max(0.,w-.80);al=min(1.,(f/.36)**2.) if f>0 else 0.;wb=math.exp(-(f-.36)/.10)*10*abs(S_((f-.36)*24)) if f>.36 else 0.;rx=-(78*al-wb);y=y*C_(math.radians(min(78.,-rx)))+.02*al
        o['#halo']=(1.,x,y,z,th,0. if u>tf else fl*(1-sm(u/tf)),rx)
    return o
def death(M,v,vs):
    """떠받치던 노래가 끊긴다: 몸이 뒤로 휘청이다 내려앉아 앞으로 숙이고, 잠깐 버티다 자락을 끌며 엎어진다"""
    N9=lambda **k:k;T=3.0;c1=.60;c2=1.62;S=v=='S';q=1. if S else .5
    a=[(0,{v:1},{}),(.07,{v:1},N9(x=-.07*q,y=.05,hips=6*q,spine=5*q,chest=10*q,neck=4*q,head=15*q)),(.26,{v:1},N9(x=-.10*q,y=.07,hips=7*q,spine=4*q,chest=6*q,neck=0,head=-4*q)),(.42,{v:1},N9(x=-.07*q,y=.02,hips=1*q,spine=-3*q,chest=-6*q,neck=-4*q,head=-14*q)),(c1-.01,{v:1},N9(x=-.02*q,y=-.24,hips=-12*q,spine=-8*q,chest=-14*q,neck=-6*q,head=-16*q))]
    b=[(c1,{'E':1},N9(x=-.02,y=.24,hips=12,spine=6,chest=8,neck=2,head=4)),(.76,{'E':1},N9(x=.0,y=-.02,hips=0,spine=-3,chest=-6,neck=-4,head=-14)),(.90,{'E':1},N9(x=.0,y=.03,hips=3,spine=2,chest=3,neck=0,head=-4)),(1.06,{'E':1},N9(x=0,y=0.,hips=1,spine=0,chest=0,neck=-2,head=-9)),(1.36,{'E':1},N9(x=0,y=0.,hips=2,spine=2,chest=3,neck=-3,head=-13)),(c2-.01,{'E':1},N9(x=.05,y=.0,hips=-9,spine=-8,chest=-10,neck=-4,head=-10))]
    d=[(c2,{'D':1},N9(x=.05,y=.05,hips=15,spine=6,chest=7,neck=3,head=6)),(1.80,{'D':1},N9(x=.10,y=-.075,hips=-10,spine=-5,chest=-6,neck=-4,head=-8)),(1.90,{'D':1},N9(x=.11,y=-.04,hips=-7.5,spine=-3,chest=-3,neck=-1,head=-2)),(2.06,{'D':1},N9(x=.11,y=-.075,hips=-10,spine=-5,chest=-6,neck=-5,head=-9)),(T,{'D':1},N9(x=.11,y=-.075,hips=-10,spine=-5,chest=-6,neck=-5,head=-9))]
    _,f1=M.play([(0,v)],a);_,f2=M.play([(0,'E')],[(0,b[0][1],b[0][2])]+b);_,f3=M.play([(0,'D')],[(0,d[0][1],d[0][2])]+d)
    bd={f'c{i}':[[0,0,0,0,0],[.26,-7*u,-5*u,0,0],[c1-.01,20*u,12*u,6*u,0],[c1,-10*u,-6*u,0,0],[.80,6*u,4*u,0,0],[1.2,0,0,0,0],[c2-.01,0,0,0,0],[c2,-8,-5,0,0],[1.84,k,k*.6,0,0],[2.1,k*.9,k*.5,0,0],[T,k*.9,k*.5,0,0]] for i,(u,k) in enumerate(((-1,16),(-.6,8),(-.2,2),(.2,-2),(.6,-4),(1,-4)))}
    return T,[(0,v,vs(v)),(c1,'E',vs('E')),(c2,'D',vs('D'))],(lambda t,i:(f1,f2,f3)[i](t,0)),dict(bend=bd)
GAMEROW=dict(kid='sirenmor',file='kair03-siren-mor',size='039-siren-mor|k103-boss',art='assets/r1395/039-siren-mor/walk_side6.webp',old='r1322c:sirenMor',fit=2.12,fall=('0,13','0,13','0,13'),strike="{S:'0,3',F:'0,7'}")
SHEET=dict(dspan=2.75,dcy=1.12,mspan=4.0,mcy=1.35,a1='봉 내리꽂기',a2='높이 띄웠다 내리꽂기',c='노래하며 봉 꽂기')
FIX={k:(lambda im,f=f:lit(f(im),.90)) if k!='FA' else f for k,f in FIX.items()}      # 옷이 2D 보다 밝아 보이던 것을 낮춘다(앞에서 내리꽂는 봉은 읽히게 그대로)
MOVE=dict(NOARM=True,RISE2=.34,SAT=sat,SPIN=('halo',),DEATHF=death,CAST=dict(S='H'),castUp=.20,HITX=dict(S=dict(hips=-7,x=.06),F=dict(y=-.05)),HITX2=dict(S=dict(hips=-15,x=.10),F=dict(y=-.08)),fan=14,lean=11.,flow=1.2,TG=2.4)
CLOTH=dict(c=dict(w=8.,c=4.6,wind=1.1,max=14,fl=.034),p=dict(w=7.6,c=4.8,wind=1.,max=10,fl=.03))
if __name__=='__main__':
    import sys
    def show(a):bg=np.float32([105,112,120]);q=a[...,3:]/255;return (bg*(1-q)+a[...,:3]*q).astype(np.uint8)
    T=[show(pose(k))[60:960] for k in (sys.argv[1:] or W)];o=cv2.resize(np.hstack(T),None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA);cv2.imwrite('/tmp/bk/ck/st39.jpg',o[...,::-1]);print(o.shape)
