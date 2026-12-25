"""R1795 늪의 염소머리 악마 — 2D 원화(r1395/050) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소.
뿔·팔·다리는 원화를 마디를 따라 펴서 윤곽 폭 그대로 두께로 쓰고, 몸통과 얼굴은 원화를 앞뒤에서 투영한다. 늪풀은 굵은 다발로만 단다. 투명 판은 쓰지 않는다."""
from lib import *
from swt import SW,WID,S as AS,F as AF,B as AB
from proj import View,orth,fit,texpos,at as at_
rs=np.random.RandomState(1795);R=Rig();M=Model();A_=R.add;SX={'R':-1,'L':1};MR=lambda p,s:np.asarray(p,float)*V(SX[s],1,1)
# ================= 뼈대 =================
A_('root',V(0,0,0),V(0,.1,0));A_('hips',V(0,.70,-.03),V(0,.82,-.02),'root');A_('spine',V(0,.86,-.01),V(0,1.00,.06),'hips');A_('chest',V(0,1.04,.08),V(0,1.22,.22),'spine');A_('head',V(0,1.25,.36),V(0,1.05,.66),'chest')
AR=(V(.29,1.16,.15),V(.455,.875,-.01),V(.455,.575,.16));LG=(V(.145,.69,-.02),V(.225,.445,.165),V(.205,.215,-.045),V(.215,.115,.030),V(.215,0,.10))
for s in 'RL':
    a,e,w=[MR(p,s) for p in AR];A_('arm'+s,a,e,'chest');A_('fore'+s,e,w,'arm'+s);A_('hand'+s,w,w+nz(w-e)*.18,'fore'+s)
    h,k,c,f,g=[MR(p,s) for p in LG];A_('thigh'+s,h,k,'hips');A_('shin'+s,k,c,'thigh'+s);A_('foot'+s,c,f,'shin'+s);A_('hoof'+s,f,g,'foot'+s)
for n,a,b in (('skF',V(0,.76,.14),V(0,.44,.24)),('skB',V(0,.78,-.18),V(0,.40,-.30)),('skR',V(-.19,.76,-.02),V(-.30,.46,-.04)),('skL',V(.19,.76,-.02),V(.30,.46,-.04))):A_(n,a,b,'hips')
for n,a,b in (('maB',V(0,1.28,.06),V(0,.95,-.20)),('maR',V(-.22,1.28,.14),V(-.42,1.02,.08)),('maL',V(.22,1.28,.14),V(.42,1.02,.08))):A_(n,a,b,'chest')
# ================= 원화에서 부위 오리기 =================
VW={'S':View(AS,-62,6,True),'F':View(AF,-8,18),'B':View(AB,180,18)};VS,VF,VB=VW['S'],VW['F'],VW['B']
VF.lay('body',[[(206,236),(240,228),(262,250),(275,285),(295,262),(318,235),(336,242),(332,290),(318,320),(318,345),(200,345),(196,320),(215,290),(222,262)]]);VB.lay('body',[[(218,212),(262,200),(300,215),(318,250),(305,280),(300,310),(312,345),(205,345),(225,310),(222,280),(200,262)]])
VF.lay('head',[[(262,232),(283,222),(305,235),(300,258),(289,282),(283,285),(275,262)]]);VS.lay('head',[[(338,222),(362,232),(384,236),(394,258),(384,285),(376,306),(366,285),(350,270),(338,250)]])
def P_frond(P,N,names,g,tint=(1,1,1)):
    """따로 떨어진 가지 한 줄기: 원화 가지 그대로, 밑동은 잠기고 가장자리는 눌러 선다"""
    def f(o,H,W,hm,wm,r):
        c=SW[names[r.randint(len(names))]].astype(np.float32);c=c[:,::-1] if r.rand()<.5 else c;c=cv2.resize(c,(W,H),interpolation=cv2.INTER_AREA if c.shape[0]>H else cv2.INTER_CUBIC);l=(c@np.array([.3,.59,.11],np.float32))[...,None];m=l.mean();c=c*(1+.10*(np.clip(m/np.maximum(l,20),.5,2)-1))
        v=(np.arange(H)+.5)/H;u=np.abs((np.arange(W)+.5)/W*2-1);k=(.42+.72*np.clip(v/.55,0,1)**1.2)[:,None]*(1.06-.34*np.clip((u-.35)/.65,0,1)**1.4)[None];return c*k[...,None]*g*np.array(tint,np.float32)
    return Paint(names[0],fn=f,grain=0,ao=.7,top=1.)
def leaf(C,N,w,W,names,seed,g=1.,k=17,tag='leaf',curl=.10,tint=(1,1,1)):
    """길게 늘어진 가지: 폭은 가운데가 넓고 끝이 가늘며, 가장자리에 앞으로 누운 잔잎이 잘게 선다"""
    q=np.random.RandomState(seed);t=np.linspace(0,1,k);C=cat(np.asarray(C,float),t*(len(C)-1));T=nz(np.gradient(C,axis=0));N=nz(cat(np.asarray(N,float),t*(len(N)-1)));Xd=nz(np.cross(T,N));N=np.cross(Xd,T);env=np.interp(t,[0,.10,.38,.75,1],[.45,.82,1.,.60,.03])*w;sg=np.linalg.norm(C[-1]-C[0])/(k-1);P=np.zeros((k,3,3));O=np.zeros_like(P)
    for i in range(k):
        for j,sd_ in ((0,-1),(2,1)):
            big=((i+(j==2))%2==0);e=env[i]*(1.12-.16*q.rand() if big else .70+.08*q.rand());P[i,j]=C[i]+Xd[i]*sd_*e+T[i]*(sg*(.95 if big else 0) if 0<i<k-1 else 0)-N[i]*((.22+curl)*e)
        P[i,1]=C[i]+N[i]*.16*env[i];O[i]=N[i]
    WW=[W(x) for x in t];M.add(P,lambda p,i,j:WW[i],Paint('fb'),O,tag=tag,dens=1.15,nb=.35);p=M.parts[-1];p['paint']=P_frond(p['P'],p['N'],names,g,tint)
def seg(name,ctrl,W,up,nv,nu,tag,rk=1.,flat=.92,dens=1.5,gain=1.,vd=None,mir=False,mod=None):
    """원화의 좌우 윤곽을 그대로 폭으로 쓰는 관. up = 보이는 바깥쪽(원화 그림의 한가운데)"""
    el,er,_=WID[name];el,er=(er,el) if mir else (el,er);t=np.linspace(0,1,nv);path=cat(np.asarray(ctrl,float),t*(len(ctrl)-1));l=np.interp(t,np.linspace(0,1,len(el)),el)*rk;r=np.interp(t,np.linspace(0,1,len(er)),er)*rk;l[-1]=r[-1]=max(.004,0 if mod is None else l[-1])
    if mod is not None:m_=np.array([mod(x) for x in t]);l=l*m_;r=r*m_
    Tn=nz(np.gradient(path,axis=0));th=np.linspace(0,2*np.pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i in range(nv):
        a=nz(np.cross(Tn[i],up));b=np.cross(a,Tn[i]);c,s_=np.cos(th),np.sin(th);w=np.where(c>0,r[i],l[i]);h=(l[i]+r[i])/2*flat;o=np.outer(c*w,a)+np.outer(s_*h,b);P[i]=path[i]+o;O[i]=o+1e-6*b
    P[:,-1]=P[:,0];Wl=[[W(x)]*(nu+1) for x in t];c0=SW[name].astype(np.float32);c0=c0[:,::-1] if mir else c0
    def f(o,H,W_,hm,wm,rr):
        u=(np.arange(W_)+.5)/W_;u=np.where(u<.5,1-2*u,2*u-1);v=(np.arange(H)+.5)/H;im=c0 if c0.shape[0]<=H*1.3 else cv2.GaussianBlur(c0,(0,0),c0.shape[0]/H*.4);q=cv2.remap(im,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c0.shape[0]-1))[:,None],(1,W_)).astype(np.float32),cv2.INTER_LINEAR)
        back=((np.arange(W_)+.5)/W_>.5);k=np.where(back,.80 if tag=='horn' else .68,1.)[None,:,None];k=k*(1 if vd is None else np.interp(v,np.linspace(0,1,len(vd)),vd)[:,None,None]);return q*k*gain
    M.add(P,Wl,Paint('leg1',fn=f,grain=0,ao=.45,top=.55),O,True,dens,tag)

# ================= 몸통 =================
TW=lambda y:ramp(y,[(.72,'hips'),(.88,'spine'),(1.08,'chest')])
TR=[(V(0,.60,-.03),.10,.09),(V(0,.67,-.035),.185,.150),(V(0,.78,-.03),.200,.170),(V(0,.92,.02),.215,.185),(V(0,1.05,.085),.265,.215),(V(0,1.17,.165),.300,.225),(V(0,1.265,.255),.250,.190),(V(0,1.300,.345),.165,.150),(V(0,1.285,.42),.110,.110)]
loft(M,[(c,a,b,X,nz(V(0,-.30,1)) if c[1]>1 else Z) for c,a,b in TR],lambda t:TW(np.interp(t,np.linspace(0,1,len(TR)),[c[1] for c,_,_ in TR])),Paint('legf'),nu=20,nv=22,disp=lambda t,v:1+.035*np.sin(t*4+v*8)+.02*np.sin(t*9),tag='torso',dens=1.2)
M.parts[-1]['paint']=orth(M.parts[-1],{'F':VF,'B':VB},'body',fit(M.parts[-1:],{'F':VF,'B':VB},'body'),ao=.5,top=.35,g=1.15)
# ================= 얼굴: 부리 같은 해골 =================
i0=len(M.parts);loft(M,[(V(0,1.265,.40),.085,.085,X,Y),(V(0,1.255,.48),.105,.095,X,Y),(V(0,1.205,.560),.092,.090,X,nz(V(0,1,.45))),(V(0,1.130,.620),.066,.070,X,nz(V(0,.8,.7))),(V(0,1.050,.660),.043,.048,X,nz(V(0,.6,.9))),(V(0,.975,.680),.022,.028,X,nz(V(0,.5,1))),(V(0,.925,.680),.003,.003,X,Z)],lambda t:{'head':1.},Paint('hoof'),nu=14,nv=18,tag='face',dens=1.9)
T=fit(M.parts[i0:],{'F':VF,'S':VS},'head')
for p in M.parts[i0:]:p['paint']=orth(p,{'F':VF,'S':VS},'head',T,ao=.45,top=.35,g=1.12,fn=lambda c,q,n,H,W:np.clip((c-95)*1.3+80,0,255)*np.array([1.0,1.0,.94],np.float32))
EYE=lambda o,H,W,hm,wm,rr:np.stack([np.interp(np.linspace(0,1,H),[0,.3,.6,1],c_) for c_ in ((255,240,150,40),(214,166,70,20),(110,50,20,10))],-1)[:,None].repeat(W,1).astype(np.float32)
for k in (-1,1):
    c=V(k*.067,1.150,.632);n=nz(V(k*1.1,.25,.8));E1=nz(np.cross(Y,n));E2=np.cross(n,E1);Q=np.array([[c+.0165*(math.cos(t)*n*.7+math.sin(t)*(math.cos(q)*E1*1.35+math.sin(q)*E2*.8)) for q in np.linspace(0,2*np.pi,8)] for t in np.linspace(0,np.pi,5)]);M.add(Q,{'head':1.},Paint('hoof',fn=EYE,grain=0,ao=.1,top=0),Q-c,True,1.6,'eye')
    tube(M,[V(k*.030,1.205,.655),V(k*.075,1.190,.640),V(k*.108,1.175,.585)],[.012,.020,.008],lambda t:{'head':1.},Paint('claw',len_=.2,wid=.08,around=1,grain=.05,ao=.35,gain=1.3),nu=6,nv=6,up=Y,tag='brow')
# ================= 뿔: 이마에서 뒤로 넘어가 어깨 앞으로 말려 내려오는 숫양 뿔 =================
HN=[V(.045,1.245,.565),V(.105,1.385,.490),V(.185,1.500,.350),V(.285,1.555,.170),V(.365,1.530,-.010),V(.415,1.415,-.130),V(.425,1.275,-.130),V(.395,1.180,-.030),V(.345,1.150,.075)]
for s in 'RL':
    pts=[MR(p,s) for p in HN];seg('horn',pts,lambda v:{'head':1.},nz(V(SX[s],.25,.15)),54,10,'horn',np.interp(np.linspace(0,1,54),[0,.12,.45,.75,1],[1.22,1.10,1.12,1.10,.9]),1.0,1.5,1.22,None,s=='L',None)
    P=M.parts[-1]['P'];c=P[:,:-1].mean(1,keepdims=True);v=np.linspace(0,1,54)[:,None,None];rg=1+.085*(np.abs(((v*26)%1)-.5)*2-.5)*np.clip((1-v)*4,0,1);P[:]=c+(P-c)*rg
# ================= 팔 =================
for s in 'RL':
    a,e,w=[MR(p,s) for p in AR];d=nz(w-e);nm='armf' if s=='R' else 'arm';sd=V(SX[s],0,0)
    seg(nm,[a-nz(e-a)*.10+V(-SX[s]*.05,.02,0),a+V(0,-.01,0),a*.45+e*.55+sd*.012,e,e*.5+w*.5+sd*.010,w,w+d*.05],lambda v,s=s:ramp(v,[(.06,'chest'),(.20,'arm'+s),(.50,'arm'+s),(.66,'fore'+s),(.90,'fore'+s),(1.,'hand'+s)]),nz(V(SX[s],.1,.35)),24,10,'arm',np.interp(np.linspace(0,1,24),[0,.15,.35,.55,.72,1],[1.15,1.25,1.05,.92,1.02,.74]),.95,1.35,1.30,None,s=='L',lambda t:1.)
    # 손: 바위 같은 손바닥과 큰 손톱 셋, 엄지 하나
    f=nz(V(-SX[s]*.25,0,1)-d*(V(-SX[s]*.25,0,1)@d));l=np.cross(d,f);H={'hand'+s:1.}
    loft(M,[(w-d*.01,.050,.050,l,f),(w+d*.04,.066,.056,l,f),(w+d*.09,.070,.054,l,f),(w+d*.125,.046,.036,l,f),(w+d*.135,.004,.004,l,f)],lambda t,H=H:H,Paint('claw',len_=.2,wid=.16,around=1,grain=.08,ao=.45,gain=1.25),nu=10,nv=8,tag='palm')
    for q,(o,ln) in enumerate(((-.048,.92),(0,1.05),(.048,.95))):
        b=w+d*.085+l*o+f*.012;tube(M,[b,b+d*.065*ln+f*.040+l*o*.35,b+d*.140*ln+f*.030+l*o*.45,b+d*.205*ln-f*.022+l*o*.3],[.030,.031,.022,.002],lambda t,H=H:H,Paint(['claw','clawb'][q%2],len_=.22,wid=.12,around=1,grain=.05,ao=.3,top=.4,gain=1.45),nu=7,nv=9,up=f,tag='claw',dens=1.3)
    b=w+d*.035+f*.040-l*SX[s]*0;tube(M,[b,b+f*.055+d*.035,b+f*.075+d*.095,b+f*.045+d*.145],[.026,.027,.019,.002],lambda t,H=H:H,Paint('clawb',len_=.2,wid=.12,around=1,grain=.05,ao=.3,top=.4,gain=1.4),nu=7,nv=8,up=l,tag='claw',dens=1.3)
# ================= 다리와 갈라진 발굽 =================
for s in 'RL':
    h,k,c,f,g=[MR(p,s) for p in LG];q=[h+V(0,.055,0),h*.72+k*.28+V(0,0,.028),k+V(0,.012,.012),k*.5+c*.5+V(0,0,.006),c,f+V(0,.012,0)]
    seg('legf',q,lambda v,s=s:ramp(v,[(.03,'hips'),(.16,'thigh'+s),(.34,'thigh'+s),(.50,'shin'+s),(.74,'shin'+s),(.88,'foot'+s),(1.,'hoof'+s)]),nz(V(SX[s]*.45,.1,1)),26,12,'leg',np.interp(np.linspace(0,1,26),[0,.12,.30,.42,.60,.80,1],[1.10,1.22,1.08,.92,.86,.72,.86]),1.0,1.35,1.42,None,s=='R',lambda t:1.)
    for z in (-1,1):      # 두 쪽
        o=V(z*.034,0,0);rg=[(f+V(0,.020,0)+o*.55,.030,.040),(f+V(0,-.010,.006)+o*.8,.040,.058),(V(f[0],.055,.052)+o,.045,.076),(V(f[0],.012,.066)+o*1.05,.048,.094),(V(f[0],.0,.066)+o*1.05,.044,.088),(V(f[0],.0,.066)+o*1.05,.003,.003)]
        loft(M,[(p,a,b,X,Z) for p,a,b in rg],lambda t,s=s:{'hoof'+s:1.},Paint('hoof',len_=.14,wid=.14,around=1,grain=.06,ao=.45,top=.35,gain=1.35),nu=10,nv=9,tag='hoof',dens=1.2)
    for j,(p,r) in enumerate(((c*.45+f*.55,.060),(c*.10+f*.90+V(0,.012,0),.064))):
        a=np.linspace(0,2*np.pi,13);tl=.25*(1 if j else -1);tube(M,[p+V(math.cos(x)*r,math.sin(x*1+1)*.012+tl*math.cos(x)*r,math.sin(x)*r*1.1) for x in a],[.013]*13,lambda t,s=s:{'foot'+s:.5,'hoof'+s:.5},Paint('band',len_=.4,wid=.06,around=1,grain=.05,ao=.35,gain=1.4),nu=5,nv=13,up=Y,tag='band')
    for j in range(7):
        a=j/7*2*np.pi+.3;u=V(math.cos(a),0,math.sin(a)*1.15);b=c*.2+f*.8;leaf([b+u*.045+V(0,.045,0),b+u*.082+V(0,.005,0),b+u*.112+V(0,-.050,0)],[u,u+Y*.2,u+Y*.3],.034,lambda v,s=s:{'hoof'+s:1.},['weed4','weed3'],1000+j+(9 if s=='R' else 0),1.25,8,'cuff')
# ================= 늪풀 =================
def swing(a,ch,base,sc):
    """돌레 각도로 이웃한 두 사슬을 섞는다. a=0 앞, 시계 방향으로 왼쪽(+X)"""
    d={}
    for n,c in ch:x=math.cos(a-c);d[n]=max(0,x)**1.5
    S=sum(d.values());return lambda v:mix((1-sc*float(smooth(min(1,v*1.25))),base),(sc*float(smooth(min(1,v*1.25))),{n:x/S for n,x in d.items() if x>0}))
SK=(('skF',0),('skL',np.pi/2),('skB',np.pi),('skR',-np.pi/2));MA=(('maL',np.pi/2),('maB',np.pi),('maR',-np.pi/2))
# 허리 치마 두 겹: 뒤와 앞 가운데가 길다
for row,(n,y0,L0,w0,o0) in enumerate(((13,.775,.37,.074,.018),(11,.80,.27,.070,.045))):
    for j in range(n):
        a=(j+.5*row)/n*2*np.pi+rs.uniform(-.07,.07);u=V(math.sin(a),0,math.cos(a));L=L0*(1+.34*max(0,-math.cos(a))**2+.30*max(0,math.cos(a))**6)*rs.uniform(.92,1.08);r=lambda k:V(u[0]*(.205+k),0,u[2]*(.172+k));b=V(0,y0,-.03)
        leaf([b+r(o0-.01),b+r(o0+.060)-Y*L*.26,b+r(o0+.120)-Y*L*.64,b+r(o0+.150)-Y*L*.96],[nz(u+Y*.5),nz(u+Y*.2),u,u],w0*rs.uniform(.9,1.1),swing(a,SK,{'hips':1.},.85),['weed1','weed2','weed5'],100+row*50+j,1.12+.10*row,15,'skirt')
# 어깨 망토: 목에서 어깨·등으로 흘러내린다. 가슴 앞은 비운다
for row,(aa,y0,L0,w0,o0) in enumerate(((np.linspace(1.15,2*np.pi-1.15,11),1.225,.40,.086,.018),(np.linspace(.95,2*np.pi-.95,10),1.275,.30,.082,.050))):
    for j,a in enumerate(aa):
        a=a+rs.uniform(-.06,.06);u=V(math.sin(a),0,math.cos(a));L=L0*(1+.22*max(0,-math.cos(a)))*rs.uniform(.92,1.08);b=V(0,y0,.215);sdx=abs(u[0]);bk=max(0,-u[2])
        P0=b+V(u[0]*.165,.035,u[2]*.13);P1=b+V(u[0]*(.275+o0),.005-.02*bk,u[2]*(.235+o0));P2=b+V(u[0]*(.390+o0),-L*.36,u[2]*(.330+o0)-.05*bk);P3=b+V(u[0]*(.455+o0),-L*.92,u[2]*(.390+o0)-.09*bk)
        leaf([P0,P1,P2,P3],[nz(u*.3+Y),nz(u*.7+Y*.8),nz(u+Y*.3),u],w0*rs.uniform(.92,1.08),swing(a,MA,{'chest':1.},.75),['weed3','weed2','weed4'],300+row*50+j,1.15+.10*row,15,'mantle')
# 등 가운데 한 겹 더, 턱수염, 팔꿈치 다발
for j,x in enumerate((-.15,-.05,.05,.15)):
    leaf([V(x*.8,1.115,-.075),V(x,1.02,-.150),V(x*1.05,.90,-.190),V(x*1.05,.79,-.215)],[nz(V(x,.4,-1)),nz(V(x,.3,-1)),nz(V(x,.2,-1)),nz(V(x,.1,-1))],.066,lambda v:mix((.6,{'chest':1.}),(.4,{'maB':1.})) if v>.4 else {'chest':1.},['weed2','weed3'],420+j,1.12,13,'back')
for j,(x,L) in enumerate(((-.075,.17),(-.028,.23),(.028,.21),(.075,.16))):
    leaf([V(x*.8,1.165,.50),V(x,1.105,.535),V(x*1.1,1.10-L*.5,.530),V(x*1.1,1.10-L,.505)],[nz(V(x*4,.2,1))]*4,.038,lambda v:{'head':1.} if v<.3 else mix((.6,{'head':1.}),(.4,{'chest':1.})),['weed4','weed5'],440+j,1.0,10,'beard')
for s in 'RL':
    a,e,w=[MR(p,s) for p in AR]
    for j,(k,L) in enumerate(((.35,.17),(.62,.19),(.86,.15))):
        p=a*(1-k)+e*k;o=nz(V(SX[s]*.45,0,-1));leaf([p+o*.070+Y*.02,p+o*.118-Y*L*.35,p+o*.150-Y*L],[nz(o+Y*.5),nz(o+Y*.3),o],.044,lambda v,s=s:{'arm'+s:1.},['weed3','weed4'],460+j+(5 if s=='R' else 0),1.12,10,'tuft')
# ================= 허리끈과 고리 =================
a=np.linspace(0,2*np.pi,25);tube(M,[V(math.sin(x)*.212,.795+.012*math.sin(2*x),-.03+math.cos(x)*.182) for x in a],[.017]*25,lambda t:{'hips':1.},Paint('band',len_=1.2,wid=.08,around=1,grain=.08,ao=.35,gain=1.35),nu=6,nv=25,up=Y,tag='belt')
def ring(c,r,n,W,g=1.6):
    n=nz(n);u=nz(np.cross(Y,n));v=np.cross(n,u);a=np.linspace(0,2*np.pi,13);tube(M,[c+u*math.cos(x)*r+v*math.sin(x)*r for x in a],[r*.24]*13,lambda t:W,Paint('horn',len_=.3,wid=.05,around=1,grain=.05,ao=.25,gain=g,tint=(1.1,.95,.62)),nu=5,nv=13,up=n,tag='ring')
ring(V(0,.785,.170),.040,V(0,.1,1),{'hips':1.});ring(V(-.085,.790,.150),.026,V(-.4,.1,1),{'hips':1.});ring(V(.085,.790,.150),.026,V(.4,.1,1),{'hips':1.})
tube(M,[V(-.200,1.20,.330),V(-.10,1.08,.345),V(-.01,.96,.250),V(.09,.85,.195)],[.014,.015,.014,.012],lambda t:TW(1.2-.35*t),Paint('band',len_=.6,wid=.06,around=1,grain=.08,ao=.35,gain=1.4),nu=5,nv=12,up=Z,tag='strap');ring(V(-.055,1.02,.315),.030,V(0,-.1,1),{'chest':1.})
if __name__=='__main__':print(M.tris(),len(M.parts))
