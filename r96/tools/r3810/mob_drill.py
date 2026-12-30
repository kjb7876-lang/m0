"""최초명령 훈련파동(drillKnight): 다리 대신 추가 달린 청동 갑주 사내. 등에 진 기관, 가슴의 불빛, 허리의 밧줄과 사슬. 추가 박자를 재듯 흔들리고, 망치도끼를 머리 뒤까지 넘겼다가 내리찍는다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
from manhead import manhead
def skeleton():
    human(hip=1.10,spine=1.19,chest=1.30,neck=1.590,head=1.635,sx=.248,sy=1.505,sz=-.015,el=(.350,1.225,-.050),wr=(.402,.985,.035),tx=.05,ty=1.06,kn=(.06,.70,.02),an=(.06,.34,-.02),toe=.12,palm=.090,fingers=True);weapon()
    for n in 'LR':J['pd'+n]=('chest',J['ua'+n][1]+V(0,.02,0))
    chain('rod','hips',[(0,1.045,-.005),(0,.075,-.005)],K=75.,C=8.,g=.4,floor=.135)
    for i,(a,y,L) in enumerate(CHN):o=V(np.sin(a),0,np.cos(a));b=V(o[0]*.150,y,o[2]*.130);chain(f'cn{i}_','hips',[b,b+V(o[0]*.02,-L*.5,o[2]*.02),b+V(o[0]*.035,-L,o[2]*.035)],K=60.,C=6.5,g=.7)
    ring(8,1.150,.185,.155,.30,(.025,.050),K=120.,C=8.,g=.5)
CHN=((.55,1.06,.52),(1.50,1.06,.44),(2.50,1.05,.36),(-2.40,1.05,.50),(-1.40,1.06,.40),(-.50,1.06,.46))
G=Grid((-.60,.72,-.40),(.60,2.10,.32),.0062);K=Grid((-.075,-.90,-.30),(.075,.27,.25),.0052);PG=Grid((-.16,.05,-.16),(.16,1.10,.15),.0056);C=Grid((-.24,.50,-.22),(.24,1.10,.22),.0044);H=Grid((-.17,1.56,-.14),(.17,1.92,.22),.0044)
HC=V(0,1.742,.050);HS=1.16;EM=V(0,1.372,.0);BY=-.66
def hand(g,n,s,w,d,sz=1.1):
    zz=nz(V(0,0,1.)-d*d[2]);xo=nz(np.cross(d,zz));xo=xo*np.sign(xo[0])*s;R=np.stack([np.cross(d,zz),d,zz],1)
    g.slab('ha'+n,w+d*.045*sz,R,V(.027,.046,.052)*sz,.010,(0,-.05));g.slab('ha'+n,w+d*.045*sz+xo*.024*sz,R,V(.010,.038,.046)*sz,.005)
    for i in range(4):
        q=w+(d*(.088-.003*abs(i-1.4))+zz*(.039-.026*i))*sz;l=(.046,.050,.048,.040)[i]*sz;g.cyl('k1'+n,q,q+d*l,.0150*sz,.0142*sz,rd=.004,sm=.001);g.ball('k1'+n,q+xo*.006,.0165*sz);g.cyl('k2'+n,q+d*(l+.002),q+d*(l+l*.9),.0140*sz,.0100*sz,rd=.005,sm=.001)
    g.cyl('tb'+n,w+(d*.028+zz*.046)*sz,w+(d*.066+zz*.076)*sz,.0185*sz,.016*sz,rd=.005);g.cyl('tb'+n,w+(d*.064+zz*.075)*sz,w+(d*.104+zz*.080)*sz,.0160*sz,.0115*sz,rd=.005)
def shape():
    g=G;h=H;Z=(0,0,1)
    manhead(h,HC,HS,k='head',gaunt=.9,stern=2.0,wide=1.02);h.cone('head',(0,1.57,-.005),(0,1.68,.020),.082,.076,.02)
    for s in (1,-1):h.cone('head',(s*.066,1.70,.012),(s*.022,1.585,.075),.018,.018,.018);h.cone('head',HC+V(s*.012,.030,.100)*HS,HC+V(s*.056,.046,.066)*HS,.0085*HS,.0070*HS,.006)
    h.F['all']=h.F['head']
    # 흉갑: 넓은 가슴, 잘록한 배, 목가리개 두 겹
    g.cone('chest',(0,1.450,-.020),(0,1.265,.004),.178,.150,.05,(1.20,1,.94));g.cone('chest',(-.150,1.490,-.022),(.150,1.490,-.022),.108,.108,.05)
    for s in (1,-1):g.cone('chest',(s*.050,1.425,.088),(s*.135,1.440,.066),.070,.074,.030)
    g.lathe('chest',V(0,1.545,.006),[(-.020,.150),(.012,.156),(.030,.140),(.044,.142),(.052,.134)],sm=.012,sq=(1.10,1.0));g.lathe('chest',V(0,1.590,.012),[(-.02,.120),(.016,.124),(.034,.130),(.042,.124)],sm=.006,sq=(1.04,1.0));g.lathe('chest',V(0,1.60,.014),[(0,.108),(.05,.112)],cut=True,sq=(1.04,1.0))
    ln=lambda f,w,d:g.band('chest','chest',lambda x,y,z:np.maximum(np.abs(f(x,y))-w,-z),d)
    ln(lambda x,y:y-1.318+.30*np.abs(x)*(np.abs(x)<9),.0105,.010);ln(lambda x,y:y-1.500+.55*np.maximum(np.abs(x)-.03,0)**1.4,.0085,.0085);ln(lambda x,y:np.abs(x)-.004,.0075,.008)   # 가슴판의 두른 테와 가운데 이음
    for t in (-1,1):g.band('chest','chest',lambda x,y,z,t=t:np.maximum(np.abs(np.hypot((x-t*.112)*1.0,y-1.405)-.066)-.0065,-z),.0075)
    g.band('chest','chest',lambda x,y,z:np.maximum(np.abs(x)-.0085,z)+0*y,.010);[g.band('chest','chest',lambda x,y,z,y0=y0:np.maximum(np.abs(y-y0)-.009,z)+0*x,.008) for y0 in (1.505,1.265)]
    for s in (1,-1):
        for y in (1.30,1.37,1.44):r=g.surf(['chest'],y,np.pi-s*.62);g.ball('rv',V(s*np.sin(.62)*r,y,-np.cos(.62)*r),.0105,.002);
    for i,(y,r) in enumerate(((1.265,.152),(1.222,.143),(1.180,.138))):
        for t in (-1,0,1):a=t*.72;o=V(np.sin(a),0,np.cos(a));g.slab('belly',V(o[0]*r*1.10,y,o[2]*r*.92+.002),frame((0,1,0),o),(.052,.031,.012),.006,(-.12,0),bow=.30)
    g.cone('belly',(0,1.28,.0),(0,1.12,-.002),.140,.130,.02,(1.12,1,.92),wr(.005,20,.8,.5))
    r=g.surf(['chest'],EM[1],0);EM[2]=r;E=V(0,EM[1],r-.022);g.cyl('chest',E,E+V(0,0,.036),.080,.075,rd=.006,sm=.004);g.cyl('chest',E+V(0,0,.026),E+V(0,0,.06),.058,cut=True,rd=.003);g.ball('emb',E+V(0,0,.024),.057,.002,(1,1,.34))
    for a in range(4):v=np.pi/2*a;g.cone('chest',E+V(np.sin(v)*.046,np.cos(v)*.062,.032),E+V(np.sin(v)*.026,np.cos(v)*.026,.042),.0060,.0050,.002)
    # 등의 기관: 양쪽 고리 진 통, 가운데 곧은 관 둘과 꼭대기 굴대
    for s in (1,-1):
        X=lambda x,y=0,z=0:V(s*x,1.640+y,-.185+z);g.cyl('eng',X(.05),X(.165),.068,rd=.012)
        for x in (.070,.105,.140):g.cyl('eng',X(x-.010),X(x+.010),.084,rd=.007)
        g.cyl('eng',X(.160),X(.192),.050,.040,rd=.008);g.cyl('eng',X(.186),X(.204),.022,n=6,rd=.003);g.tube('eng',[X(.12,.03,.05),X(.165,.05,.10),X(.170,-.03,.150),X(.140,-.10,.160)],[.020]*4)
        g.cyl('eng',V(s*.034,1.62,-.205),V(s*.034,1.945,-.190),.0235,rd=.004);g.cyl('eng',V(s*.034,1.76,-.20),V(s*.034,1.80,-.198),.031,rd=.005);g.ball('eng',V(s*.066,1.995,-.178),.030,.004);g.cyl('eng',V(s*.012,1.940,-.188),V(s*.052,1.940,-.188),.034,rd=.006)
    g.cyl('eng',(-.070,1.995,-.178),(.070,1.995,-.178),.024,rd=.005);g.slab('eng',(0,1.965,-.185),np.eye(3),(.024,.075,.030),.012);g.cone('eng',(0,2.03,-.178),(0,1.985,-.178),.030,.034,.006);g.slab('eng',(0,1.70,-.150),frame((0,1,.12),Z),(.030,.13,.020),.006)
    for n,s in (('L',1),('R',-1)):
        a,e,w=(J[q+n][1] for q in('ua','fa','ha'));m=lambda x,y,z:V(s*x,y,z);d=nz(w-e);u=nz(e-a);ax=nz(m(.62,-.78,.0))
        # 어깨: 위로 치솟은 깃과 겹판 셋
        for i,(r,lo,hi) in enumerate(((.112,.050,.120),(.124,.000,.066),(.142,-.110,.014))):
            def f(x,y,z,r=r,lo=lo,hi=hi):
                x0,y0,z0=x-a[0]+ax[0]*.010,y-a[1]-.014,z-a[2];h_=x0*ax[0]+y0*ax[1];q=np.sqrt((x0/1.06)**2+(y0/1.0)**2+(z0/1.16)**2)-.010*np.clip((lo+.020-h_)/.012,0,1);return np.maximum(np.maximum(np.abs(q-r+.008)-.0095,h_-hi),np.maximum(lo-h_-.10*np.abs(z0)*(lo<-.05),-(x0*s*.92+y0*.60+.070)))*.9
            g.add('pd'+n,a-.19,a+.19,f,.002)
        for z in (-.085,0,.085):g.ball('rv',a+m(.088-.35*abs(z)**1.2,.105-.3*abs(z),z*1.05),.0125,.002)
        # 위팔: 겹친 고리판
        g.cone('ua'+n,a,e,.070,.060,.02)
        for i,t in enumerate((.42,.60,.78)):g.cyl('ua'+n,a*(1-t+.10)+e*(t-.10),a*(1-t-.10)+e*(t+.10),.079-.004*i,.086-.004*i,rd=.007,sm=.003)
        g.ball('fa'+n,e+m(.012,.004,-.012),.074,.004);g.cyl('fa'+n,e+m(.060,.004,-.01),e+m(.094,.004,-.01),.034,.028,rd=.006)
        g.cone('fa'+n,e,w,.062,.046,.02);g.cyl('fa'+n,e*.80+w*.20,e*.50+w*.50,.080,.070,rd=.006,sm=.003);g.cyl('fa'+n,e*.54+w*.46,e*.10+w*.90,.066,.056,rd=.006,sm=.003);g.cyl('fa'+n,e*.16+w*.84,e*.0+w*1.0,.058,.068,rd=.006,sm=.003);hand(g,n,s,w,d)
    # 허리: 꼰 밧줄 세 줄, 앞매듭, 추가 매달린 종 모양 받침
    def rope(k,P,r,tw,seg=None):
        P=np.array(P);T=nz(np.gradient(P,axis=0));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
        for ph in (0,2.094,4.189):
            Q=[]
            for p,t,l in zip(P,T,L):n1=nz(np.cross(t,V(.02,1,.01)));n2=np.cross(t,n1);b=l*tw+ph;Q.append(p+(n1*np.cos(b)+n2*np.sin(b))*r*.55)
            for x,y in zip(Q,Q[1:]):g.cone(k,x,y,r*.60,r*.60,.002)
    A=np.linspace(0,2*np.pi,73)
    for j,(y,rr,ti,ph) in enumerate(((1.175,.166,.012,0.),(1.140,.172,-.016,1.2),(1.105,.164,.010,2.6))):rope('rope',[V(np.sin(a)*rr*1.14,y+ti*np.sin(a+ph),np.cos(a)*rr*.97) for a in A],.0245,52.)
    rope('rope',[V(-.040+.080*t,1.185-.075*t,.176+.030*np.sin(np.pi*t)) for t in np.linspace(0,1,9)],.0250,52.);rope('rope',[V(.045-.080*t,1.180-.07*t,.182+.026*np.sin(np.pi*t)) for t in np.linspace(0,1,9)],.0235,52.)
    g.lathe('cup',V(0,1.0,-.005),[(-.075,.050),(-.060,.078),(-.040,.080),(-.030,.072),(.0,.092),(.012,.094),(.024,.088),(.10,.108)],sm=.004)
    q=PG;q.cyl('rod',(0,1.02,-.005),(0,.40,-.005),.0165,rd=.003);q.lathe('rod',V(0,.0,-.005),[(.405,.050),(.418,.050),(.424,.024),(.440,.024),(.446,.036),(.460,.036),(.466,.022),(.50,.022),(.505,.030),(.52,.030),(.525,.016)],sm=.002);q.lathe('rod',V(0,.94,-.005),[(-.04,.022),(-.02,.032),(.0,.032),(.05,.040)],sm=.002)
    B=V(0,.292,-.005);q.ball('rod',B,.118,.004);q.band('rod','rod',lambda x,y,z:np.abs(np.hypot(x,y-.292)-.092)-.007+0*z,.007);q.band('rod','rod',lambda x,y,z:np.maximum(np.abs(z+.005)-.012,.18-y),.009);q.cone('rod',(0,.165,-.005),(0,.150,-.005),.034,.032,.004);q.cone('rod',(0,.140,-.005),(0,.078,-.005),.028,.004,.004);q.cyl('rod',(0,.176,-.005),(0,.160,-.005),.042,rd=.004)
    r_=np.random.default_rng(4);P=[V(.012,.372,.0),V(.030,.338,0),V(.008,.312,0),V(.046,.286,0),V(.026,.258,0),V(.052,.232,0)]
    for a_,b_ in zip(P,P[1:]):q.cone('rod',V(a_[0],a_[1],.106),V(b_[0],b_[1],.106),.0085,.0095,.002,cut=True)
    q.cone('rod',V(.040,.292,.112),V(.030,.262,.112),.019,.021,.002,cut=True);q.F['all']=q.F['rod']
    # 사슬
    LK=[]
    for i,(a,y,L) in enumerate(CHN):
        o=V(np.sin(a),0,np.cos(a));b=V(o[0]*.150,y,o[2]*.130);e=b+V(o[0]*.035,-L,o[2]*.035);d=nz(e-b);n_=int(L/.053);t_=nz(np.cross(d,o));k=f'cn{i}';w1,w2=t_,np.cross(d,t_)
        for j in range(n_):
            c=b+d*(.022+j*.053);x=w1 if j%2 else w2;R=np.stack([x,d,np.cross(x,d)],1);C.slab(k,c,R,(.0200,.0350,.0078),.007,sm=.0005);C.slab(k,c,R,(.0095,.0235,.03),.006,cut=True,sm=.0005)
        LK.append((k,b,d,n_))
    C.F['all']=np.min([C.F[k] for k,*_ in LK],0)
    # 망치도끼: 자루 끝 = +y, 머리 = -y, 날 = -z, 망치 = +z
    q=K;q.cyl('wp',(0,.20,0),(0,-.60,0),.0185,rd=.003);q.cyl('wp',(0,.235,0),(0,.185,0),.034,rd=.010);q.cyl('wp',(0,.180,0),(0,.165,0),.026,rd=.004)
    for y in (-.46,-.50,.05):q.cyl('wp',(0,y+.012,0),(0,y-.012,0),.0265,rd=.004)
    q.cyl('wp',(0,-.525,0),(0,-.59,0),.027,.036,rd=.005);I_=np.eye(3);q.slab('wp',(0,BY,.005),I_,(.040,.066,.062),.010,ch=.02)
    q.cyl('wp',(0,BY,.04),(0,BY,.150),.056,.060,n=8,rd=.005,fr=(0,1,0));q.cyl('wp',(0,BY,.140),(0,BY,.205),.074,rd=.008);q.cyl('wp',(0,BY,.158),(0,BY,.176),.080,rd=.004)
    def blade(x,y,z):
        yy=y-BY;t=np.clip(-z/.24,0,1);hw=.052+.145*t**1.7;e=np.hypot(yy*.80,z+.02)-.236;th=.026*(1-.86*t**1.2);n=.012*np.maximum(0,1-np.abs((yy+.07)/.010))+.010*np.maximum(0,1-np.abs((yy-.035)/.008))+.014*np.maximum(0,1-np.abs((yy-.115)/.012));return np.maximum(np.maximum(np.abs(yy)-hw,np.abs(x)-th),np.maximum(e+n,z))*.8
    q.add('wp',V(-.03,BY-.2,-.27),V(.03,BY+.2,0),blade,.004);q.band('wp','wp',lambda x,y,z:np.maximum(np.abs(np.hypot((y-BY)*.8,z+.02)-.178)-.005,z+.05),.0045);q.F['all']=q.F['wp']
    arm=lambda k:k[:2] in('fa','ha','k1','k2','tb');g.F['arm']=np.min([g.F[k] for k in list(g.F) if arm(k)],0);g.F['all']=np.min([g.F[k] for k in list(g.F) if not arm(k) and k!='arm'],0)
    p=lambda k,t,b,kind='brz',gg=g,**z:part(gg,[k],t,b,kind,**{**dict(hard=62,ao='arm' if arm(k) else 'all',id=k),**z})
    p('head',1400,'head','face',h,hard=80,ao='all',den=1.6);p('chest',1300,'chest');p('belly',330,'spine');p('emb',90,'chest','emb',den=1.3);p('eng',1050,'chest','eng');p('rope',900,'hips','rope',hard=170,den=.8);p('cup',150,'hips')
    for n in 'LR':
        p('pd'+n,480,'pd'+n);p('ua'+n,270,'ua'+n);p('fa'+n,360,'fa'+n);p('ha'+n,150,'ha'+n);p('k1'+n,170,'k1'+n,den=.8);p('k2'+n,110,'k2'+n,den=.8);p('tb'+n,100,'tb'+n,den=.8)
    p('rod',540,'rod0','rod',PG,ao='all')
    for i,(k,b,d,n_) in enumerate(LK):
        def cw(P,i=i,b=b,d=d,L=CHN[i][2]):
            j=np.round(((P-b)@d-.022)/.053);t=(j*.053+.022)/L;w=np.clip((t-.36)/.28,0,1);W=np.zeros((len(P),len(NAMES)));W[:,IX[f'cn{i}_0']]=1-w;W[:,IX[f'cn{i}_1']]=w;return W
        p(k,n_*26,cw,'chain',C,hard=170,ao='all',den=.6)
    p("rv",160,"chest");part(K,["wp"],640,'wp','fork',1.15,hard=56,ao='all',id='wp',off=HAND['R'])
    # 허리 아래로 흩어지는 밧줄 술
    r2=np.random.default_rng(9)
    for i in range(17):
        a=2*np.pi*(i+.5+r2.uniform(-.3,.3))/17;L=r2.uniform(.18,.34)*(1.12 if abs(np.sin(a))>.6 else .85);o=V(np.sin(a),0,np.cos(a));t_=V(np.cos(a),0,-np.sin(a));ph=r2.uniform(0,6.28);n=6;t=np.linspace(0,1,n);CC=[V(o[0]*.186,1.110-L*x,o[2]*.160)+o*(.020*np.sin(min(1,x*3)*1.57)+r2.uniform(.02,.07)*0+.055*x*x)+t_*(.016*np.sin(ph+x*5)*x) for x in t];f=(a/(2*np.pi)*8-.5)%8;j=int(f);q_=f-j
        def b(t,j=j,q_=q_,L=L):
            k=np.clip((t*L/.30-.35)/.26,0,1);h_=max(0,1-t*L/.05);d={'hips':h_}
            for jj,x in ((j%8,1-q_),((j+1)%8,q_)):d[f'sk{jj}_0']=x*(1-h_)*(1-k);d[f'sk{jj}_1']=x*(1-h_)*k
            return d
        leaf(CC,r2.uniform(.026,.036)*np.array([.8,1.,1.05,1.0,.85,.12]),o,b,'rag',200+i,fold=.55,jag=.30,th=.012,nu=1,den=.8)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k=='rag':
        u,t=lu[:,0],lu[:,1];f=fbm(q,34,p['seed']%9);tw=np.sin(t*34+u*2.6);c=np.tile(V(84,58,50)*np.random.default_rng(p['seed']).uniform(.8,1.12),(m,1));c=mixc(c,(40,24,26),np.clip(-tw*.8+.1+.4*f,0,1)*.75);c=mixc(c,(134,100,82),np.clip(tw*.9-.45+.3*f,0,1)*.6);return c*((1-.4*np.clip((abs(u)-.75)/.25,0,1))*np.where(I>=p['half'],.6,1.)*(.62+.5*np.clip(t*3,0,1)))[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,16,1),fbm(Q,55,4);x,y,z=q.T
    if k=='emb':
        X,Y=x/.057,(y-EM[1])/.057;r=np.hypot(X,Y);c=mixc(np.tile(V(255,196,92),(m,1)),(214,96,26),np.clip(r*1.25-.25,0,1));c=mixc(c,(255,240,190),np.exp(-(r/.34)**2)*.9);dm=abs(X)+abs(Y);ln=np.exp(-((dm-.80)/.07)**2)+np.exp(-((r-.42)/.05)**2)+np.exp(-(np.minimum(abs(X),abs(Y))/.05)**2)*(r>.45);return mixc(c,(92,36,14),np.clip(ln,0,1)*.85)
    if k=='rope':c=mixc(np.tile(V(94,64,54),(m,1)),(40,26,26),np.clip(.35+f1*.8,0,1)*.6);c=mixc(c,(160,112,92),np.clip(cv*1.2+.35*np.sin((x+y*2+z)*420)*.5,0,1)*.5);return finish(c,N,n,ao*1.05,cv,cw,1.2)
    base=dict(brz=V(92,75,62),eng=V(82,66,55),face=V(128,106,90),rod=V(110,86,62),fork=V(92,80,74),chain=V(88,68,52))[k]
    c=mixc(np.tile(base,(m,1)),base*V(.50,.46,.46),np.clip(.32+f0*.7+f1*.40,0,1)*.75);c=mixc(c,base*V(1.95,1.85,1.68)+14,np.clip(cv*1.6+cw*.04+.20*f2-.28,0,1)*.80);c=mixc(c,(26,19,19),np.clip(ao*1.35-.20+.2*f1,0,1)*.78);c=mixc(c,(110,60,40),np.clip(f1*1.2-.42+.4*ao,0,1)*.30)
    if k in('brz','rod','fork') and p['id'] not in('haL','haR','k1L','k1R','k2L','k2R','tbL','tbR','belly'):   # 새김 덩굴무늬: 물결 등고선
        v=noise3(Q,20,11)+.40*noise3(Q,46,3);fl=np.exp(-((np.abs(v)-.16)/.045)**2)*np.clip(1-ao*1.3,0,1)*np.clip(1.2-cv*1.6,0,1);c=mixc(c,(34,25,23),fl*.80);c=mixc(c,base*1.55,np.exp(-((np.abs(v)-.27)/.05)**2)*np.clip(1-ao*1.6,0,1)*.55)
    if k=='rod':
        b=(y<.41)&(y>.17);cr=np.exp(-np.maximum(0,.0)*0)*np.clip((.111-np.hypot(np.hypot(x,y-.292),z+.005))/.006,0,1)*b*(z>.03);c=mixc(c,(14,9,9),cr*.95)
    if k=='face':
        cr=np.abs(noise3(Q,17,5)+.42*noise3(Q,44,2));up=np.clip((y-HC[1]-.01)/.04,0,1);c=mixc(c,(36,26,26),np.clip(1-cr/.05,0,1)*(.30+.55*up));X,Y,Z=((q-HC)/HS).T;X=X/1.02;ax=abs(X);f=Z>.04;e=((ax-.030)/.0165)**2+((Y-.0015)/.0072)**2
        c=mixc(c,(22,15,16),np.clip(np.exp(-(((ax-.030)/.025)**2+((Y-.005)/.016)**2)*1.0),0,1)*f*.85);c=mixc(c,(196,170,138),np.clip((1-e)*5,0,1)*f*.85);c=mixc(c,(12,9,10),np.clip((.0062-np.hypot(ax-.029,Y-.002))/.0016,0,1)*f);c=mixc(c,(14,9,10),np.exp(-((e-1.05)/.30)**2)*(Y>.0003)*f*.95)
        c=mixc(c,(18,12,12),np.exp(-((Y+.0662+.12*X*X/.02)/.0019)**2)*(ax<.024)*f*.95);c=mixc(c,(30,21,20),np.exp(-(((ax-.034-.10*(Y+.05))/.0045)**2+((Y+.050)/.020)**2))*f*.6);c=mixc(c,(28,20,20),np.exp(-((ax-.0075)/.0022)**2)*np.exp(-((Y-.032)/.010)**2)*f*.7)
        return finish(c,N,n,ao*.8,cv,cw,1.05,.6)
    return finish(c,N,n,ao,cv,cw,1.05,1.)
# ── 동작
F0=dict(fL=(0,0,0,0,0),fR=(0,0,0,0,0))
ST=dict(F0,hip=(0,.0,0),hipR=(4,-10,0),spine=(3,2,0),chest=(5,4,0),neck=(2,0,0),head=(-8,6,0),aL=(.330,-.340,.200),aR=(-.330,-.330,.180),poL=(.9,-.1,-.6),poR=(-.9,-.1,-.6),wd=(-40,8),wr=0,hL=(0,-10,0),kL=(34,40,14),kR=(82,84,36),shL=(0,0,0),shR=(0,0,0))
def idle(t):
    """추가 좌우로 박자를 재고, 몸은 그 반대로 살짝 기운다"""
    p=t/3.2;return plus(ST,hip=(.016*S_(2*p),.022*S_(2*p,.05),0),hipR=(1.2*S_(2*p,.1),2*S_(p),7*S_(2*p,.0)),spine=(1.6*S_(2*p),0,-3.5*S_(2*p,-.03)),chest=(1.8*S_(2*p,-.06),0,-3.5*S_(2*p,-.05)),head=(1.6*S_(2*p,-.15),5*S_(p,.2),0),aL=(0,.012*S_(2*p,-.12),.012*S_(2*p,-.2)),aR=(0,.010*S_(2*p,-.1),0),wd=(3*S_(2*p,-.12),2*S_(p)),kL=(8*S_(2*p,-.2),10*S_(2*p,-.25),0))
WT=1.10
def walk(t):
    """앞으로 기울어 떠 가며 반 박자마다 어깨를 밀어 넣는다"""
    p=t/WT;return plus(ST,hip=(.020*S_(p),.026*S_(2*p,-.02),.03+.022*S_(2*p,.1)),hipR=(15+3*S_(2*p,.05),12*S_(p,.02),4*S_(p)),spine=(4+2*S_(2*p,-.02),-5*S_(p,-.02),-2*S_(p)),chest=(4+2.5*S_(2*p,-.08),-11*S_(p,-.06),-3*S_(p,-.05)),head=(-19-3*S_(2*p,-.16),5*S_(p,-.1),2*S_(p,-.15)),aL=(.01,.03+.015*S_(2*p),-.04-.13*S_(p,-.10)),aR=(-.01,.015*S_(2*p,-.05),-.02+.10*S_(p,-.10)),wd=(-4+5*S_(2*p,-.15),3*S_(p,-.1)),kL=(18,18,8))
AT=track([(0,dict(ST,gR=0)),
 (.12,dict(hip=(-.01,-.030,-.05),hipR=(6,-24,0),spine=(5,-8,0),chest=(8,-14,-2),head=(-12,26,0),aR=(-.36,-.24,.10),wd=(30,-6),aL=(.30,-.14,.36),gR=0,wR=(-.42,1.42,.0))),
 (.25,dict(hip=(-.02,.070,-.15),hipR=(-6,-34,2),spine=(-5,-12,0),chest=(-6,-20,-3),neck=(-2,0,0),head=(2,48,0),gR=1,wR=(-.38,1.80,-.20),wd=(112,-6),aL=(.26,.00,.44),poR=(-.8,.1,-.6),kL=(16,20,8),shR=(0,.03,-.01))),
 (.40,dict(hip=(-.02,.100,-.175),hipR=(-9,-37,2),spine=(-7,-13,0),chest=(-9,-23,-3),head=(6,54,0),wR=(-.37,1.88,-.27),wd=(138,-8),aL=(.26,.03,.46),shR=(0,.035,-.015))),
 (.455,dict(hip=(0,.040,.03),hipR=(12,-4,0),spine=(8,0,0),chest=(10,0,0),head=(-16,6,0),wR=(-.27,1.76,.36),wd=(62,-2),aL=(.36,-.22,.12),poR=(-1,-.1,-.4),shR=(0,.01,.02))),
 (.50,dict(hip=(.01,-.110,.150),hipR=(23,16,-1),spine=(12,8,0),chest=(15,14,1),neck=(4,0,0),head=(-34,-30,0),wR=(-.14,1.30,.78),wd=(-16,2),aL=(.42,-.30,-.18),shR=(0,-.01,.05),kL=(50,56,20))),
 (.54,dict(hip=(.01,-.130,.165),chest=(21,16,1),wR=(-.14,1.265,.79),wd=(-21,2))),
 (.70,dict(hip=(.01,-.105,.140),hipR=(24,15,-1),spine=(13,7,0),chest=(17,13,1),head=(-34,-26,0),wR=(-.145,1.27,.74),wd=(-19,2),aL=(.42,-.30,-.16),gR=1,aR=(-.34,-.26,.26),shR=(0,-.01,.05))),
 (.85,dict(hip=(0,-.030,.04),hipR=(12,-2,0),spine=(7,3,0),chest=(10,6,0),neck=(2,0,0),head=(-18,0,0),gR=0,aR=(-.330,-.300,.230),wR=(-.32,1.18,.42),wd=(-30,6),aL=(.34,-.33,.10),shR=(0,0,0),poR=ST['poR'],kL=(36,42,14))),(1.,dict(ST,gR=0))],1.)
HT=track([(0,ST),(.05,dict(hip=(.01,.02,-.12),hipR=(-9,2,4),spine=(-5,5,1),chest=(-10,12,4),head=(-22,-14,-9),aR=(-.40,-.25,.14),aL=(.42,-.24,.22),wd=(-4,20))),(.14,dict(hip=(0,-.03,-.085),hipR=(9,-8,0),spine=(7,2,0),chest=(13,5,-2),head=(-2,9,6),aL=(.33,-.35,.16),wd=(-36,10))),(.27,dict(hip=(0,-.005,-.03),chest=(6,4,0),head=(-10,6,1))),(.44,ST)],.44)
DT=track([(0,dict(ST,limp=0,gR=0,gL=0)),(.10,dict(hip=(0,.03,-.10),hipR=(-9,-4,3),spine=(-6,2,2),chest=(-10,8,4),head=(-26,-10,-12),aR=(-.42,-.26,.14),aL=(.44,-.24,.20),wd=(-10,16),limp=0,gR=0,gL=0,wR=(-.52,.20,.50),wL=(.50,.20,.55))),
 (.36,dict(hip=(0,-.30,-.06),hipR=(24,0,2),spine=(14,0,0),chest=(18,0,0),head=(10,4,8),aR=(-.36,-.36,.24),aL=(.36,-.36,.24),wd=(-10,4),limp=.2,gR=.1,gL=.1)),
 (.60,dict(hip=(0,-.70,.0),hipR=(52,0,4),spine=(12,0,2),chest=(14,0,2),head=(-10,6,10),wd=(-2,-4),limp=.5,gR=1,gL=1,wR=(-.54,.16,.74),wL=(.56,.14,.78))),
 (.86,dict(hip=(.01,-.935,.05),hipR=(76,-3,5),spine=(6,0,2),chest=(4,0,2),head=(-26,16,12),wd=(-1,-10),wr=84,limp=.8,wR=(-.60,.085,.88),wL=(.62,.075,.92),kL=(20,24,8))),
 (.96,dict(hip=(.01,-.915,.055),chest=(0,0,2),head=(-32,20,14))),(1.12,dict(hip=(.01,-.938,.06),hipR=(78,-3,5),chest=(4,0,2),head=(-28,24,16))),(1.6,dict(limp=.85,wd=(-1,-11),wr=86,wR=(-.605,.080,.88),wL=(.625,.070,.92)))],1.6)
def clips():
    OPT.update(sole=((0,0),),leg=.02,floor=.03,vmax=5.)
    def post(G,T,q):
        for n in 'LR':G['pd'+n]=half(G['chest'],G['ua'+n],.40);T['pd'+n]=T['chest']+G['chest']@(RP['pd'+n]-RP['chest'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.70,1.05)
