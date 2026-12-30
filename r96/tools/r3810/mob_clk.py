"""태엽 수집자(clockworkScavenger): 굽은 등에 누더기 두건, 열쇠구멍 얼굴과 초록 눈, 오른어깨의 부서진 용수철 덫, 두 갈래 놋쇠 집게팔, 붕대 감은 왼팔로 끌어안은 태엽 열쇠 셋. 몸을 웅크렸다가 집게를 앞으로 뻗어 덥석 문다."""
from core import *
from anim import *
from ghost import cloth,teeth
from bake import fbm,mixc,field,finish,noise3
HC=V(0,1.075,.235);EY=V(.0,1.075,.0);CL=.50
KY=((V(.105,.905,.400),V(-.13,1,-.05),.0),(V(.235,.985,.350),V(.06,1,-.10),.35),(V(.330,.880,.345),V(.22,1,.02),-.25))   # 열쇠: 머리 자리, 위쪽, 돌아간 각
def skeleton():
    human(hip=.64,spine=.76,chest=.90,neck=1.06,head=1.08,sx=.300,sy=1.120,sz=.010,tx=.150,ty=.620,kn=(.222,.375,.065),an=(.262,.135,-.020),toe=.215,palm=.075)
    for n,z in (('hips',-.05),('spine',-.05),('chest',-.03),('neck',.10),('head',.15)):J[n]=(J[n][0],V(0,J[n][1][1],z))
    for n,e,w,pm in (('L',(.490,.780,-.030),(.580,.455,.060),.075),('R',(-.430,.865,-.035),(-.520,.610,.050),.27)):
        J['fa'+n]=('ua'+n,V(*e));J['ha'+n]=('fa'+n,V(*w));d=nz(V(*w)-V(*e));HAND[n]=V(*w)+d*pm
        if n=='L':J['k1L']=('haL',V(*w)+d*.090);J['k2L']=('k1L',V(*w)+d*.140);J['tbL']=('haL',V(*w)+d*.03+V(0,0,.03))
        else:J['cA']=('haR',V(*w)+d*.075);J['cB']=('haR',V(*w)+d*.075)
    J['pd']=('chest',J['uaR'][1]+V(0,.06,0));J['jw']=('pd',TP(0,.045,-.075))
    for i,(p,u,r) in enumerate(KY):J[f'ky{i}']=('chest',p.copy())
    ring(8,.800,.235,.205,.42,(.030,.070),K=60.,C=6.5,g=.55);chain('lp','hips',[(-.10,.745,.305),(-.10,.67,.318),(-.10,.60,.322)],K=90.,C=7.,g=.7)
TR=np.stack([nz(V(.93,.30,.05)),nz(V(-.30,.95,-.10)),V(0,0,1.)],1);TR[:,2]=np.cross(TR[:,0],TR[:,1]);TC=V(-.335,1.262,-.015)   # 덫 판의 틀(옆, 위, 앞)
def TP(x,y,z):return TC+TR@V(x,y,z)
G=Grid((-.70,-.01,-.46),(.72,1.50,.50),.0070);H=Grid((-.20,.84,-.02),(.20,1.32,.46),.0046);T_=Grid((-.60,1.08,-.24),(-.06,1.74,.22),.0050);C=Grid((-.75,.0,-.12),(-.38,.72,.34),.0050);Q=Grid((-.04,.46,.24),(.50,1.12,.48),.0048)
def mask(x,y,z):
    X,Y,Z_=np.abs(x-HC[0]),y-HC[1],z-HC[2];w=np.interp(Y,[-.190,-.165,-.09,.03,.10,.155],[.022,.050,.088,.122,.112,.060]);f=.158-1.35*X*X*2.2-1.1*np.maximum(Y-.02,0)**1.6*1.6-.35*np.maximum(-.02-Y,0);return np.maximum(np.maximum((X-w)*.86,(Z_-f)*.80),np.maximum(-.02-Z_,np.abs(Y+.0175)-.1725))
def keyhole(x,y):   # 눈 아래 열쇠구멍
    Y=y-HC[1];X=np.abs(x);return np.minimum(np.hypot(X,Y+.052)-.0185,np.maximum(X-np.interp(-Y,[.050,.125],[.0095,.0175]),np.maximum(-Y-.128,Y+.05)))
def shape():
    g=G;h=H;Z=(0,0,1);I3=np.eye(3)
    # 머리: 갈비처럼 겹친 녹슨 투구, 놋쇠 얼굴판
    h.cone('helm',(0,1.09,.10),(0,1.10,.22),.140,.142,.03,(1,1.06,1))
    for i,z in enumerate((.115,.160,.205,.250)):h.cyl('helm',(0,1.095,z-.013),(0,1.100,z+.013),.156-.003*abs(i-1)-.012*(i==3),rd=.006,sq=(1,1.07),fr=(0,1,0))
    h.add('face',HC-V(.14,.20,.03),HC+V(.14,.17,.18),mask,.002);h.band('face','face',lambda x,y,z:np.maximum(np.abs(np.abs(x)-np.interp(y-HC[1],[-.19,-.165,-.09,.03,.10,.155],[.010,.034,.070,.103,.094,.045]))-.0055,.02-z+HC[2]),.006)
    h.band('face','face',lambda x,y,z:np.maximum(np.abs(x)-.026,np.maximum(y*-1+HC[1]+.045,HC[2]-z)),.012);[h.band('face','face',lambda x,y,z,y0=y0:np.maximum(np.abs(x)-.030,np.maximum(np.abs(y-HC[1]-y0)-.0075,HC[2]-z)),.021) for y0 in (.070,.098,.126)]
    zf=lambda y:float(HC[2]+max(z for z in np.linspace(0,.17,80) if mask(0.,y,HC[2]+z)<0));ze=zf(HC[1]);EY[2]=ze
    h.add('face',V(-.03,HC[1]-.14,.30),V(.03,HC[1]-.02,.46),lambda x,y,z:np.maximum(keyhole(x,y),ze-.030-z),.003,cut=True);h.cyl('face',(0,HC[1],ze-.022),(0,HC[1],ze+.012),.0365,.0335,rd=.004);h.cyl('face',(0,HC[1],ze-.002),(0,HC[1],ze+.03),.0235,rd=.002,cut=True);h.ball('eye',(0,HC[1],ze-.004),.0235,.002,(1,1,.55))
    for s in (1,-1):
        for y in (.085,-.02):h.ball('helm',(s*.150,HC[1]+y,.215),.0110,.002)
    h.F['all']=np.min([h.F[k] for k in('helm','face')],0)
    # 몸통: 녹슨 판을 덧댄 통, 배의 태엽 상자
    g.cone('trunk',(0,1.12,-.06),(0,.84,-.045),.225,.215,.06,(1.18,1,1));g.cone('trunk',(-.26,1.12,.0),(.26,1.12,.0),.100,.100,.06);g.cone('trunk',(0,.84,-.045),(0,.66,-.045),.205,.170,.05,(1.10,1,1))
    for y in (.905,.805):g.band('trunk','trunk',lambda x,yy,z,y=y:np.maximum(np.abs(yy-y)-.012,-z)+0*x,.011)
    g.band('trunk','trunk',lambda x,y,z:np.maximum(np.maximum(np.abs(x+.10)-.055,np.abs(y-.86)-.032),-z),.015);[g.ball('trunk',V(x,y,g.surf(['trunk'],y,np.arctan2(x,.18))*np.cos(np.arctan2(x,.18))),.013,.002) for x,y in ((-.17,.905),(.02,.905),(-.17,.805),(.05,.805))]
    # 두건: 등허리를 덮고 얼굴 둘레가 벌어진 두꺼운 천
    fo=None
    g.cone('hood',(0,1.150,-.130),(0,1.245,.105),.262,.212,.05,(1.12,1.02,1),fo);g.cone('hood',(0,1.245,.105),(0,1.180,.235),.200,.176,.05,(1.06,1,1),fo);g.cone('hood',(.10,1.150,-.075),(.285,1.110,-.010),.190,.155,.09,(1,1.02,1),fo);g.cone('hood',(-.05,1.02,-.16),(.06,1.02,-.16),.170,.170,.10);g.cone('hood',(0,1.10,.42),(0,1.105,.02),.196,.150,.018,(1,1.06,1),cut=True);X=g.P((slice(None),)*3);ho=g.F['hood'];sh=ho.shape;ix=np.argwhere(np.abs(ho)<.045);pp=ix*g.h+g.lo;al_=np.arctan2(pp[:,0],pp[:,2]+.05);wv=pp[:,1]*1.;nn=noise3(pp*V(1,.40,1),4.5,3);d_=.0075*(np.abs(np.sin(al_*3.5+2.0*nn+5*(1.45-wv)*np.sin(al_)))**.8-.55)*np.clip((1.47-wv)/.12,.25,1)+.0045*noise3(pp*V(1,.6,1),9,5);ho[tuple(ix.T)]-=d_.astype(np.float32)
    g.plane('hood',p=(0,1.010,0),n=(-.22,-1,.30),sm=.01)
    for i in range(22):   # 두건 가장자리의 두꺼운 단
        a0,a1=[-2.05+4.10*k/22 for k in (i,i+1)];q=lambda a,k:V(np.sin(a)*(.184+.008*np.sin(k*2.4)),1.105+np.cos(a)*(.196+.010*np.sin(k*1.7+1)),.305-.035*np.cos(a)-.055*(1-np.cos(a))*.5+.012*np.sin(k*3.1));g.cone('hood',q(a0,i),q(a1,i+1),.0185,.0185,.012)
    # 오른어깨 덫: 녹슨 판, 용수철, 부러진 고리
    t=T_;t.slab('trap',TP(0,0,0),TR,(.150,.024,.130),.006);t.slab('trap',TP(0,.024,-.085),TR,(.142,.012,.030),.004);t.slab('trap',TP(0,.022,.095),TR,(.142,.010,.022),.004)
    for x in (-.132,.132):t.slab('trap',TP(x,.026,.0),TR,(.014,.012,.126),.004);[t.ball('trap',TP(x,.040,z),.0125,.002) for z in (-.10,.0,.10)]
    for i in range(15):t.cyl('coil',TP(-.105+.015*i-.0052,.058,-.030),TP(-.105+.015*i+.0052,.058,-.030),.031-.0015*(i%2),rd=.005,sm=.001)
    t.cyl('coil',TP(-.135,.058,-.030),TP(.135,.058,-.030),.0165,rd=.003);[t.cyl('coil',TP(x-.012,.058,-.030),TP(x+.012,.058,-.030),.036,rd=.005) for x in (-.128,.128)]
    j=[TP(-.125,.050,-.075),TP(-.150,.185,-.085),TP(-.105,.250,-.088)];k2=[TP(.125,.050,-.075),TP(.150,.215,-.085),TP(.050,.345,-.092),TP(-.030,.330,-.092)]
    for P in (j,k2):
        for a,b in zip(P,P[1:]):t.cone('jaw',a,b,.0160,.0150,.002);t.ball('jaw',b,.0165,.002)
    for P,o in ((j,V(.6,.8,0)),(k2,V(-.9,-.35,0))):e=P[-1];[t.cone('jaw',e,e+TR@(nz(o+V(q_,-q_*.6,0))*.045),.0115,.002,.002) for q_ in (-.35,.4)]
    for P in (j,k2):t.cyl('jaw',P[0]-TR@V(.02,0,0),P[0]+TR@V(.02,0,0),.024,rd=.004)
    t.F['all']=np.min([t.F[k] for k in('trap','coil','jaw')],0)
    # 다리: 놋쇠 넓적다리판, 이음쇠 무릎, 벌어진 정강이받이, 네모 발가락
    for n,s in (('L',1),('R',-1)):
        a,e,w,th,k,c=(J[q_+n][1] for q_ in ('ua','fa','ha','th','si','ft'));m=lambda x,y,z:V(s*x,y,z);u=nz(k-th);v=nz(c-k)
        g.cone('th'+n,th+V(0,.03,0),k,.100,.062,.03);g.cyl('th'+n,th*.80+k*.20,th*.22+k*.78,.118,.104,rd=.008,fr=Z);g.cyl('th'+n,th*.34+k*.66,th*.16+k*.84,.112,.108,rd=.006,fr=Z)
        g.cyl('si'+n,k+m(-.085,0,0),k+m(.085,0,0),.054,rd=.008);g.cyl('si'+n,k+m(.080,0,0),k+m(.102,0,0),.034,n=6,rd=.003);g.ball('si'+n,k+V(0,.0,.022),.070,.006)
        g.cyl('si'+n,k*.80+c*.20,k*.10+c*.90,.112,.080,rd=.007,fr=Z,sq=(1,1.08));g.cyl('si'+n,k*.86+c*.14,k*.70+c*.30,.122,.116,rd=.006,fr=Z,sq=(1,1.08));g.cyl('si'+n,k*.24+c*.76,k*.10+c*.90,.092,.094,rd=.006,fr=Z)
        g.slab('si'+n,k*.62+c*.38+V(0,.03,.112),frame(-v+V(0,0,-.10),Z),(.062,.075,.014),.006,(-.25,0),bow=.30);[g.ball('si'+n,k*.40+c*.60+V(x,0,.100),.0125,.002) for x in (-.05,.05)]
        f='ft'+n;b=c*V(1,0,1);g.cone(f,c,c+V(0,-.04,.01),.062,.076,.02);g.slab(f,b+V(0,.050,.015),I3,(.092,.046,.100),.016,(.16,.05));g.slab(f,b+V(0,.092,.055),frame((0,1,.55),Z),(.080,.020,.072),.010,(.1,0));g.slab(f,b+V(0,.050,-.085),I3,(.070,.044,.022),.010)
        for i in range(4):x=(-.0750+.050*i);l=(.088,.112,.108,.084)[i if s>0 else 3-i];R=frame((0,1,.42),Z);g.slab(f,b+V(x*1.08,.044,.105+l*.45),R,(.0225,.026,l*.52),.006,(.12,.05));g.slab(f,b+V(x*1.12,.026,.110+l*.92),I3,(.0215,.023,.020),.005)
    # 오른팔: 놋쇠 겹판과 집게 받침
    a,e,w=(J[q_+'R'][1] for q_ in('ua','fa','ha'));d1,d2=nz(e-a),nz(w-e);FW=nz(V(0,0,1.)-d2*d2[2]);SD=np.cross(d2,FW)
    g.cone('uaR',a,e,.070,.058,.02);g.ball('uaR',a+d1*.03,.098,.01);g.cyl('uaR',a+d1*.095,a+d1*.165,.108,.112,rd=.008,fr=Z);g.cyl('uaR',a+d1*.150,a+d1*.225,.094,.100,rd=.007,fr=Z)
    g.cyl('faR',e+SD*-.082,e+SD*.082,.052,rd=.008);g.ball('faR',e,.068,.004);g.cone('faR',e,w,.050,.044,.02);g.cyl('faR',e+d2*.075,e+d2*.225,.066,.080,rd=.007,fr=Z);g.cyl('faR',e+d2*.095,e+d2*.125,.084,rd=.006,fr=Z);g.cyl('faR',e+d2*.195,e+d2*.245,.092,rd=.007,fr=Z)
    for i in range(5):v_=2*np.pi*i/5;g.ball('faR',e+d2*.220+(SD*np.cos(v_)+FW*np.sin(v_))*.092,.0110,.002)
    q=C;q.cone('haR',w-d2*.03,w+d2*.05,.046,.050,.01);q.cyl('haR',w+d2*.030,w+d2*.085,.058,.066,rd=.007,fr=Z);q.cyl('haR',w+d2*.075-FW*.055,w+d2*.075+FW*.055,.030,rd=.005,fr=tuple(d2))
    for b_,s in (('cA',1),('cB',-1)):   # 두 갈래: 밖으로 벌어졌다가 안으로 모이는 네모 날
        P=[w+d2*x+SD*(s*y) for x,y in ((.070,.022),(.190,.088),(.345,.088),(CL+.045,.026))];wd=(.030,.032,.027,.004);tk=(.026,.026,.021,.004)
        for i in range(3):
            o=nz(P[i+1]-P[i]);L_=np.linalg.norm(P[i+1]-P[i]);r0,r1=wd[i],wd[i+1];k0,k1=tk[i],tk[i+1];lat=np.cross(FW,o)
            def f(x,y,z,p=P[i],o=o,L_=L_,r0=r0,r1=r1,k0=k0,k1=k1,lat=lat):
                D=[x-p[0],y-p[1],z-p[2]];t_=sum(D[i_]*o[i_] for i_ in range(3));A=np.abs(sum(D[i_]*lat[i_] for i_ in range(3)));B=np.abs(sum(D[i_]*FW[i_] for i_ in range(3)));u_=np.clip(t_/L_,0,1);ra,rb=r0+(r1-r0)*u_,k0+(k1-k0)*u_;return np.maximum(np.maximum(np.maximum(A-ra,B-rb),(A+B-(ra+rb)*.80)*.7071),np.abs(t_-L_/2)-L_/2-.004)*.94
            q.add(b_,np.minimum(P[i],P[i+1])-.05,np.maximum(P[i],P[i+1])+.05,f,.002)
        q.ball(b_,P[0]+d2*.006,.036,.003);[q.ball(b_,P[1]+FW*(z*.024)-d2*.02,.0110,.002) for z in (1,-1)]
    q.F['all']=np.min([q.F[k] for k in('haR','cA','cB')],0)
    # 왼팔: 붕대를 겹겹이 감은 굵은 팔, 뭉툭한 손가락
    a,e,w=(J[q_+'L'][1] for q_ in('ua','fa','ha'));d1,d2=nz(e-a),nz(w-e)
    g.cone('uaL',a,e,.094,.080,.02,fold=wr(.006,20,.6,.8))
    bw=lambda t,a_:.0065*(1-2*np.abs(((t*7+a_/(2*np.pi)*1.0+.18*np.sin(a_*2))%1)-.42))
    g.cone('faL',e,w,.082,.060,.02,fold=bw);g.ball('faL',e,.086,.02)
    zz=nz(V(0,0,1.)-d2*d2[2]);R=np.stack([np.cross(d2,zz),d2,zz],1);xo=np.cross(d2,zz);xo=xo*np.sign(xo[0])
    g.slab('haL',w+d2*.045,R,V(.038,.058,.062),.020,(0,-.06),sm=.02)
    for i in range(4):q_=w+d2*(.092-.004*abs(i-1.4))+zz*(.046-.031*i);l=(.050,.055,.053,.045)[i];g.cyl('k1L',q_-d2*.01,q_+d2*l,.0205,.0195,rd=.006,sm=.001);g.ball('k1L',q_+xo*.004,.0212);g.cyl('k2L',q_+d2*(l-.003),q_+d2*(l*1.95),.0195,.0150,rd=.009,sm=.001)
    g.cone('tbL',w+d2*.028+zz*.050,w+d2*.070+zz*.086,.0225,.0200,.004);g.cone('tbL',w+d2*.070+zz*.086,w+d2*.118+zz*.094,.0195,.0140,.004)
    # 열쇠 셋: 세 잎 머리와 속 빈 대, 톱니
    q=Q
    for i,(p,u,r) in enumerate(KY):
        R=frame(u,V(np.sin(r),0,np.cos(r)));X=lambda x,y,z=0.:p+R@V(x,y,z);k=f'ky{i}'
        for x,y in ((-.062,.0),(.062,.0),(0,.072)):q.cyl(k,X(x,y,-.015),X(x,y,.015),.055,rd=.005,fr=(0,1,0))
        q.slab(k,X(0,.005),R,(.042,.046,.0165),.005)
        for x,y in ((-.066,.0),(.066,.0),(0,.076)):q.cyl(k,X(x,y,-.03),X(x,y,.03),.0225,rd=.001,sm=.004,fr=(0,1,0),cut=True)
        q.cyl(k,X(0,-.035),X(0,-.375),.0225,.0215,rd=.004);[q.cyl(k,X(0,-y-.014),X(0,-y+.014),.032,rd=.005) for y in (.055,.105)];q.cyl(k,X(0,-.335),X(0,-.385),.0125,rd=.001,cut=True)
        for y in (.285,.330):q.slab(k,X(.040,-y),R,(.024,.014,.009),.003)
    q.F['all']=np.min([q.F[f'ky{i}'] for i in range(3)],0)
    # 허리 밧줄
    A=np.linspace(0,2*np.pi,49)
    for y0,ti,ph in ((.795,.022,0.),(.770,-.030,1.)):
        P=[V(np.sin(a)*(.356+.040*max(0,np.sin(a))),y0+ti*np.sin(a+ph),np.cos(a)*.314-.035) for a in A]
        for ph2 in (0,2.094,4.189):
            S=[]
            for i,a in enumerate(A):o=V(np.sin(a),0,np.cos(a));b=i*1.15+ph2;S.append(P[i]+(o*np.cos(b)+V(0,1,0)*np.sin(b))*.0095)
            for x,y in zip(S,S[1:]):g.cone('rope',x,y,.0105,.0105,.002)
    lo=[V(-.10+.030*np.sin(v),.672+.070*np.cos(v),.318) for v in np.linspace(0,2*np.pi,15)]
    for x,y in zip(lo,lo[1:]):g.cone('loop',x,y,.0120,.0120,.002)
    g.ball('loop',(-.10,.742,.300),.024,.004)
    arm=lambda k_:k_ in('uaR','faR','uaL','faL','haL','k1L','k2L','tbL');g.F['arm']=np.min([g.F[k_] for k_ in list(g.F) if arm(k_)],0);g.F['all']=np.min([g.F[k_] for k_ in list(g.F) if not arm(k_) and k_!='arm'],0)
    p=lambda k_,t_,b,kind='brass',gg=g,**z:part(gg,[k_],t_,b,kind,**{**dict(hard=44,ao='arm' if arm(k_) and gg is g else 'all',id=k_),**z})
    p('helm',560,'head','rust',h);p('face',900,'head','face',h,den=1.7);p('eye',70,'head','eye',h,den=1.6)
    p('trunk',560,lambda P:wbody(P,.03,ARMS+LEGS),'rust',hard=70);hw=lambda P:top4(one(P,'chest')*.86+one(P,'head')*.14*np.clip((P[:,2]-.10)/.2,0,1)[:,None]);p('hood',1000,hw,'cloth',hard=110,den=1.1)
    p('trap',420,'pd','plank',t);p('coil',620,'pd','rust',t,den=.9);p('jaw',420,'jw','rust',t)
    for n in 'LR':p('th'+n,260,'th'+n);p('si'+n,540,'si'+n,'rustb');p('ft'+n,560,'ft'+n)
    p('uaR',300,'uaR');p('faR',480,'faR');p('haR',190,'haR','brass',C);p('cA',210,'cA','claw',C,den=1.1);p('cB',210,'cB','claw',C,den=1.1)
    p('uaL',200,'uaL','rust',hard=80);p('faL',420,lambda P:one(P,'faL'),'wrap',hard=80,den=1.1);p('haL',170,'haL','wrap',hard=80);p('k1L',190,'k1L','wrap',den=.9,hard=80);p('k2L',150,'k2L','wrap',den=.9,hard=80);p('tbL',90,'tbL','wrap',den=.9,hard=80)
    for i in range(3):p(f'ky{i}',470,f'ky{i}','rustk',q)
    p('rope',640,lambda P:wbody(P,.03,ARMS+LEGS),'rope',hard=170,den=.8);lb=lambda P:(lambda k:one(P,'lp0')*(1-k)+one(P,'lp1')*k)(np.clip((.70-P[:,1])/.05,0,1)[:,None]);p('loop',150,lb,'rope',hard=170,den=.8)
    # 어깨 천 두 겹과 허리 아래 누더기
    def tier(nu,nv,y0,L0,r0,r1,sd,am,th,right,kind='cloth'):
        tt=teeth(nu,sd,am);jr=np.random.default_rng(sd+5).uniform(-1,1,nu)
        def f(a,t,i):
            s,c=np.sin(a),np.cos(a);fr=max(0,c);rt=np.clip((-s-.45)/.45,0,1);L=L0*tt[i]*(1-right*rt);y=y0-.150*fr**1.5+.02*rt;e=t**.8;cx=(abs(s)**2.3+abs(c)**2.3)**(-1/2.3);RX=(r0[0]+(r1[0]-r0[0])*e)*(1+.16*max(0,s));RZ=r0[1]+(r1[1]-r0[1])*e;o=nz(V(s/RX,.35,c/RZ));w_=(.012*np.sin(a*8+sd)+.006*jr[i])*t;return V(s*cx*(RX+w_),y-L*t**1.15,c*cx*(RZ+w_)-.035),o
        cloth(f,nu,nv,lambda P:top4(wbody(P,.05,ARMS+LEGS)*.35+one(P,'chest')*.65),sd,kind,th=th,uw=(.36,L0*1.1))
    tier(38,4,1.040,.330,(.270,.235),(.375,.310),61,.17,.012,.55);tier(38,3,1.120,.235,(.262,.235),(.350,.310),62,.24,.012,.35)
    fr_=np.random.default_rng(12)
    for i in range(20):
        a=-2.55+5.1*(i+.5)/20+np.pi;y=1.045+.05*max(0,np.cos(a))+fr_.uniform(-.015,.02);r_=g.surf(['hood'],y,a,(0,-.04),.55);o=V(np.sin(a),0,np.cos(a));L=fr_.uniform(.085,.145);b=V(0,y+.03,-.04)+o*(r_-.012);leaf([b,b+o*.012+V(0,-.045,0),b+o*.016+V(0,-.03-L*.75,0),b+o*.010+V(0,-.03-L,0)],[.050,.052,.030,.006],o,lambda t:{'chest':1.},'cloth',300+i,fold=.12,th=.007,nu=1,jag=.2,den=.8)
    sk=[(-.55,.62,.37,0),(.62,1.75,.43,1),(1.75,2.85,.41,2),(2.85,3.85,.44,3),(3.85,4.80,.42,4),(4.80,5.80,.38,5)]
    for a0,a1,L,i in sk:drape(g,['trunk'],a0-.06,a1+.06,8,5,.800,lambda u,L=L,i=i:L*(1-.16*abs(2*u-1)+.05*np.sin(u*17+i*2)),.030+.004*(i%2),lambda u:.27,'cloth',91+i,ns=8,seg0=.47,L0=.42,wav=.014,th=.009,jag=.13,den=1.)
    for a0,a1,L,i in ((-.26,.24,.57,0),(2.72,3.40,.55,1)):drape(g,['trunk'],a0,a1,5,6,.785,lambda u,L=L:L*(1-.25*abs(2*u-1)**1.4),.052,lambda u:.22,'red',101+i,ns=8,seg0=.47,L0=.42,wav=.012,th=.009,jag=.12,den=1.)
ARMS=tuple(k+n for k in('ua','fa','ha') for n in 'LR');LEGS=tuple(k+n for k in('th','si','ft') for n in 'LR')
BR,RU,TA=V(184,130,60),V(122,72,46),V(128,98,68)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);sd=p.get('seed',0)
    if k in('cloth','red') and lu is not None:
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,7,2),fbm(q,19,1),fbm(q,70,4);b=V(128,58,48) if k=='red' else TA
        c=mixc(np.tile(b,(m,1)),b*V(.48,.44,.44),np.clip(.18+f0*.55+.35*f1,0,1)*.6);c=c*(1+.17*np.sin(np.arctan2(q[:,0],q[:,2]+.04)*17+3*t+sd+1.5*f0))[:,None]*(.42+.70*np.clip(t*(1.25 if p['P'][:,1].max()<.9 else 1.05)+.08,0,1))[:,None];c=mixc(c,b*1.22+8,np.clip((t-.90)/.06,0,1)*.45+np.clip(f2-.55,0,1)*.4);wv=np.sin(q[:,1]*760+f1*3)*np.sin(np.arctan2(q[:,0],q[:,2])*230);c=c*(1+.05*wv)[:,None];return c*np.where(I>=p['half'],.45,1.)[:,None]
    g=p['g'];Q_,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q_,6,2),fbm(Q_,18,1),fbm(Q_,60,4);x,y,z=q.T
    if k=='eye':r=np.hypot(x,y-HC[1])/.0235;c=mixc(np.tile(V(52,214,96),(m,1)),(12,70,40),np.clip(r*1.5-.55,0,1));c=mixc(c,(8,26,18),np.clip((.30-r)/.08,0,1)*.9);return mixc(c,(214,255,214),np.exp(-(((x-.007)/.0045)**2+((y-HC[1]-.008)/.0045)**2)))
    if k=='rope':c=mixc(np.tile(V(152,112,70),(m,1)),(70,46,34),np.clip(.3+f1*.8,0,1)*.6);return finish(c,N,n,ao,cv,cw,1.2)
    if k=='cloth':
        c=mixc(np.tile(TA,(m,1)),TA*V(.48,.44,.44),np.clip(.18+f0*.55+.35*f1,0,1)*.6);c=mixc(c,TA*1.2+8,np.clip(cv*1.6+.1*f2-.15,0,1)*.45)
        if p['id']=='hood':   # 굵은 꿰맨 자국 둘과 덧댄 조각
            for w_,s_,sg in ((x+.055+.22*(z+.02),z,1),(x-.13+.10*np.sin(z*11),z,1)):
                on=(y>1.20);c=mixc(c,(58,38,32),np.exp(-(w_/.0042)**2)*on*.8);tk=np.abs((s_/.034)%1-.5);c=mixc(c,(66,42,34),np.clip((.13-tk)/.05,0,1)*np.clip((.021-np.abs(w_))/.004,0,1)*on*.95)
            c=mixc(c,V(150,60,52),np.clip((-x-.16)/.012,0,1)*np.clip((.10-np.abs(z-.13))/.01,0,1)*(y<1.16)*.8)
        return finish(c,N,n,ao,cv,cw,1.1,.8)
    if k=='wrap':c=mixc(np.tile(V(150,122,106),(m,1)),(120,94,84),np.clip(.15+f0*.6+.4*f1,0,1)*.55);c=mixc(c,(92,66,58),np.clip(-cv*2.2-.1,0,1)*.6);c=mixc(c,(140,84,66),np.clip(f1*1.6-.75,0,1)*.5);return finish(c,N,n,ao,cv,cw,1.2,.9)
    brass=k in('brass','claw','face');b=dict(brass=BR,claw=BR*1.05,face=BR*1.12,rust=RU,rustb=RU,rustk=V(142,84,54),plank=V(112,70,52))[k];c=mixc(np.tile(b,(m,1)),b*V(.46,.42,.44),np.clip(.20+f0*.6+f1*.25,0,1)*.6)
    pat=np.clip(fbm(Q_,13,6)*1.9-.62+.5*ao,0,1);c=mixc(c,(128,82,40) if brass else (166,92,54),pat*(.70 if brass else .45))
    if k in('rustb',):h_=np.clip((y-.285)/.01,0,1)*np.clip((.345-y)/.01,0,1);c=mixc(c,BR*(.8+.3*f0)[:,None] if False else BR,h_*.75)
    if k=='rustk':c=mixc(c,(196,122,66),np.clip(.4*f0+.35*f1-.12,0,1)*.6)
    if k=='plank':L_=(q-TC)@TR;c=c*(1-.55*np.exp(-((np.abs((L_[:,0]/.068)%1-.5)-.5)/.05)**2)*(np.abs(L_[:,2])<.12))[:,None]
    c=mixc(c,(244,200,118) if brass else (206,150,104),np.clip(cv*1.6+cw*.05+.10*f2-.30,0,1)*.62);c=mixc(c,(36,22,20),np.clip(ao*1.35-.22+.2*f1,0,1)*.75)
    if k=='claw':e=np.clip(cv*2.-.2,0,1);c=mixc(c,(250,222,150),e*.5)
    if k=='face':c=mixc(c,(10,7,8),np.clip((.0015-keyhole(x,y))/.002,0,1)*(z>.27));c=mixc(c,(20,60,34),np.exp(-(np.maximum(np.hypot(x,y-HC[1])-.030,0)/.014)**2)*.35)
    return finish(c,N,n,ao,cv,cw,1.05,.9)
# ── 동작. cl 집게 벌림(도), cr 집게 돌림, jw 덫 고리, kd 열쇠가 떨어진 몫
ST=dict(hip=(0,-.030,-.010),hipR=(3,-10,0),spine=(3,-2,0),chest=(4,-3,1),neck=(2,0,0),head=(-15,10,0),fL=(.055,0,-.010,0,26),fR=(-.040,0,.085,0,12),aL=(.150,-.265,.415),aR=(-.560,-.440,.170),poL=(.9,-.35,-.1),poR=(-.9,.05,-.45),kL=(62,52,30),kn=.35,cl=2,cr=0,jw=0,kd0=0,kd1=0,kd2=0)
def idle(t):
    """열쇠를 추스르고, 집게가 두 번 짧게 딸깍인다"""
    p=t/3.2;ck=np.exp(-(((p-.62)/.022))**2)+np.exp(-(((p-.70)/.022))**2);return plus(ST,hip=(.010*S_(p),.012*S_(p,.1),0),hipR=(.8*S_(p),1.5*S_(p,.1),1.2*S_(p)),spine=(1.6*S_(p,-.04),0,0),chest=(2.2*S_(p,-.08),1.5*S_(p,-.1),1.2*S_(p)),head=(2.5*S_(p,-.18),9*S_(p,.12),5*S_(p,.3)),aR=(.0,.014*S_(p,-.14),.010*S_(p,-.2)),aL=(0,.006*S_(p,-.1),0),cl=6+5*S_(p,-.1)-12*ck,jw=1.6*S_(2*p,-.1)+3*ck)
WT=1.16
def walk(t):
    """짧고 무거운 걸음. 디딜 때마다 어깨가 내려앉고 덫 고리가 덜컹인다"""
    p=t/WT;b=dict(ST);b.update(fL=np.add(foot(p,.185,.60,.075,14,30,20,.014),(.030,0,.02,0,0)),fR=np.add(foot(p+.5,.185,.60,.075,14,30,16,-.014),(-.025,0,.02,0,0)))
    b.update(hip=(.045*S_(p,-.03),-.045-.022*C_(2*p,-.08),.0+.012*S_(2*p,.1)),hipR=(6+2*S_(2*p,.05),-10*C_(p,-.02),6*S_(p,-.04)),spine=(5+2*S_(2*p,-.05),4*C_(p,-.06),-4*S_(p,-.06)),chest=(6+3*S_(2*p,-.12),8*C_(p,-.10),-5*S_(p,-.09)),head=(-11-4*S_(2*p,-.22),-4*C_(p,-.16),4*S_(p,-.22)),aR=(-.550+.01*S_(p),-.430+.02*C_(2*p,.1),.200+.130*C_(p,-.08)),cl=4+4*S_(p,-.2),jw=5*S_(2*p,-.18));return b
AT=track([(0,dict(ST,gR=0,gL=0)),
 (.13,dict(hip=(-.010,-.075,-.060),hipR=(6,-22,0),spine=(5,-6,0),chest=(6,-12,-2),head=(-10,26,0),aR=(-.66,-.26,-.02),cl=14,cr=20,gR=0,wR=(-.78,.90,-.12),fL=(.045,.03,.0,-4,24),jw=4)),
 (.27,dict(hip=(-.030,-.090,-.140),hipR=(2,-38,2),spine=(1,-13,0),chest=(0,-22,-5),neck=(0,0,0),head=(0,54,2),gR=1,wR=(-.80,1.10,-.42),poR=(-.7,.55,-.1),cl=26,cr=60,jw=-14,shR=(0,.02,-.03),fL=(.045,.055,.02,-10,20))),
 (.40,dict(hip=(-.032,-.095,-.160),hipR=(1,-41,2),chest=(-2,-25,-5),head=(2,58,2),gR=1,wR=(-.80,1.13,-.47),cl=30,cr=70,jw=-18,shR=(0,.025,-.04),fL=(.045,.065,.04,-12,18))),
 (.455,dict(hip=(-.01,-.085,.060),hipR=(8,-4,0),spine=(6,0,0),chest=(6,0,0),head=(-15,4,0),wR=(-.52,1.02,.52),poR=(-.95,.2,-.2),cl=30,cr=84,jw=-10,shR=(0,.01,.03),fL=(.045,.03,.24,-6,16),fR=(-.030,0,.060,16,18))),
 (.50,dict(hip=(.010,-.115,.225),hipR=(5,22,0),spine=(3,12,0),chest=(3,24,2),neck=(0,0,0),head=(-16,-50,0),wR=(.060,1.065,1.30),poR=(-1,-.05,.0),cl=17,cr=90,jw=20,shR=(0,-.01,.09),fL=(.045,0,.33,0,14),fR=(-.030,0,.020,38,16))),
 (.56,dict(hip=(.010,-.130,.235),chest=(4,25,2),wR=(.070,1.045,1.32),cl=-4,jw=6)),
 (.70,dict(hip=(.010,-.125,.215),hipR=(5,21,0),spine=(3,12,0),chest=(3,23,2),head=(-16,-48,0),gR=1,wR=(.060,1.055,1.26),cl=-5,cr=90,jw=0,shR=(0,-.01,.08),fL=(.045,0,.33,0,14),fR=(-.030,0,.020,36,16))),
 (.86,dict(hip=(0,-.080,.070),hipR=(6,-2,0),spine=(4,0,0),chest=(5,2,0),neck=(2,0,0),head=(-14,2,0),gR=0,aR=(-.52,-.34,.36),wR=(-.52,.68,.55),poR=ST['poR'],cl=8,cr=30,jw=2,shR=(0,0,0),fL=(.045,.045,.16,4,20),fR=(-.030,0,.070,6,14))),(1.,dict(ST,gR=0,wR=(-.5,.6,.3)))],1.)
HT=track([(0,dict(ST,shR=(0,0,0))),(.05,dict(hip=(.010,-.045,-.090),hipR=(-6,-4,3),spine=(-4,3,2),chest=(-9,9,5),neck=(-4,0,0),head=(-22,-2,-10),aR=(-.64,-.36,.10),cl=24,jw=-20,fL=(.045,0,-.010,-6,24))),(.14,dict(hip=(0,-.075,-.060),hipR=(8,-12,0),spine=(7,-2,0),chest=(10,-4,-2),neck=(5,0,0),head=(2,16,6),aR=(-.54,-.46,.16),cl=-2,jw=12,fL=(.045,0,-.010,0,24))),(.27,dict(hip=(0,-.045,-.028),chest=(6,-3,1),head=(-8,15,1),cl=6,jw=-4)),(.44,ST)],.44)
DT=track([(0,dict(ST,gR=0,gL=0,shR=(0,0,0))),(.10,dict(hip=(.008,-.030,-.090),hipR=(-7,-4,3),spine=(-5,3,2),chest=(-10,8,5),neck=(-5,0,0),head=(-24,-4,-10),aR=(-.64,-.32,.10),cl=30,jw=-24,gR=0,gL=0,wR=(-.62,.40,.36),wL=(.40,.40,.44),kd0=0,kd1=0,kd2=0)),
 (.34,dict(hip=(-.010,-.230,-.040),hipR=(10,-2,2),spine=(10,2,2),chest=(14,2,3),neck=(6,0,0),head=(10,0,8),cl=10,jw=14,fL=(.050,0,-.06,26,18),fR=(-.040,0,-.04,34,16),gR=.8,wR=(-.62,.34,.40),aL=(.22,-.30,.38),kL=(30,26,20),kd0=.35,kd1=.18,kd2=.05)),
 (.52,dict(hip=(-.012,-.335,-.02),hipR=(8,0,0),spine=(9,0,0),chest=(12,0,1),head=(8,0,-4),gR=1,gL=.7,wR=(-.62,.28,.44),wL=(.42,.24,.42),fL=(.055,0,-.18,62,14),fR=(-.045,0,-.18,62,14),kd0=1,kd1=.7,kd2=.45,cl=20)),
 (.76,dict(hip=(-.02,-.340,.0),hipR=(12,0,-4),spine=(10,0,-2),chest=(15,0,-3),neck=(8,0,0),head=(16,4,-4),kd0=1,kd1=1,kd2=1,wR=(-.62,.24,.46),wL=(.42,.16,.44),gL=1,cl=12,jw=0)),
 (1.00,dict(hip=(-.05,-.430,.06),hipR=(38,-6,-16),spine=(12,0,-4),chest=(14,0,-6),neck=(4,0,0),head=(4,14,-8),wR=(-.72,.190,.62),wL=(.40,.085,.54),cl=26,jw=-18,fL=(.055,0,-.33,72,14),fR=(-.045,0,-.33,72,14))),
 (1.10,dict(hip=(-.05,-.438,.065),chest=(11,0,-6),head=(-2,18,-6),cl=16,jw=10)),(1.24,dict(hip=(-.05,-.436,.065),hipR=(39,-6,-16),chest=(14,0,-6),head=(5,20,-8),cl=21,jw=-3)),(1.6,dict(cl=22,jw=0,head=(7,21,-9)))],1.6)
KF=((V(.02,.030,.74),(88,20,0)),(V(.26,.032,.80),(88,-50,0)),(V(.46,.030,.56),(88,-110,0)))   # 바닥에 떨어진 열쇠의 자리와 각
def clips():
    OPT.update(sole=((-.115,.235),(-.115,-.115)),leg=.125,floor=.075,shin=(.135,.120),follow=.9,vmax=5.)
    def post(G,T,q):
        rt=lambda ax,d:Ro.from_rotvec(ax*np.radians(d)).as_matrix();d2=nz(RP['haR']-RP['faR']);FW=nz(V(0,0,1.)-d2*d2[2])
        G['haR']=G['haR']@rt(d2,float(q.get('cr',0)))
        for b,s in (('cA',1),('cB',-1)):G[b]=G['haR']@rt(FW,-s*float(q.get('cl',0)));T[b]=T['haR']+G['haR']@(RP[b]-RP['haR'])
        G['pd']=half(G['chest'],G['uaR'],.22);T['pd']=T['chest']+G['chest']@(RP['pd']-RP['chest']);G['jw']=G['pd']@rt(TR[:,0],float(q.get('jw',0)));T['jw']=T['pd']+G['pd']@(RP['jw']-RP['pd'])
        for i,(p,e) in enumerate(KF):
            b=f'ky{i}';u=float(np.clip(q.get(f'kd{i}',0),0,1));T0=T['chest']+G['chest']@(RP[b]-RP['chest']);G[b]=half(G['chest'],E_(*e)@frame(KY[i][1],V(np.sin(KY[i][2]),0,np.cos(KY[i][2]))).T,u) if u else G['chest'];T[b]=T0*(1-u)+p*u;T[b][1]=T0[1]*(1-u*u)+p[1]*u*u+.36*u*(1-u)
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.70,1.16,.92)
