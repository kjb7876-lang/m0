"""새빛호텔 화재 기록의 잔향(relief162): 타다 만 종이를 겹겹이 두른 유령. 종이 두건 속 검은 얼굴에 눈빛 둘, 오른어깨 뒤에 얹힌 낡은 장부와 객실 열쇠패, 마른 월계 가지. 왼손 하나를 크게 벌려 내리덮는다. 쓰러지면 종이 더미로 주저앉고 장부만 남는다."""
from core import *
from anim import *
from ghost import *
from bake import fbm,mixc,field,finish,noise3
HC=V(0,1.500,.090);BC=V(-.300,1.350,-.075);BR_=frame((.40,1,.10),(-.42,.12,.90))*1.
def narrow(P,am,k=float(__import__('os').environ.get('NK','.6'))):
    """종이 한 장의 뼈 무게: 옆 너비를 k 배로만 보아 한 장이 옆으로 늘어나지 않게"""
    r=np.hypot(P[:,0],P[:,2]);d=(np.arctan2(P[:,0],P[:,2])-am+np.pi)%(2*np.pi)-np.pi;a=am+k*d
    return rw(np.stack([np.sin(a)*r,P[:,1],np.cos(a)*r],1),skip=('head',)+tuple(ARM),up=.32)
def skeleton():
    human(hip=.84,spine=.95,chest=1.06,neck=1.270,head=1.345,sx=.180,sy=1.200,sz=.0,el=(.345,1.010,.070),wr=(.490,.905,.250),tx=.05,ty=.78,kn=(.06,.58,.06),an=(.06,.40,-.02),toe=.10,palm=.105,fingers=True)
    ring3(10,.880,.215,.200,.72,out=.32)
    J['bk']=('chest',BC.copy());J['cv']=('bk',BC+BR_@V(-.125,.0,.066))
    k0=BC+BR_@V(.085,-.150,.075);chain('ky','bk',[k0,k0+V(.0,-.070,.012),k0+V(0,-.225,.014)],'free',K=34.,C=3.2,g=1.,floor=.04)
    for i in range(4):b=BC+BR_@V(-.12+.055*i,-.14,.0);chain(f'pg{i}_','bk',[b,b+V(-.012,-.075,-.01),b+V(-.02,-.155,-.02)],'free',K=70.,C=6.,g=.6,floor=.04)
    w=J['haL'][1];e=J['faL'][1];q=e*.35+w*.65;chain('sl','faL',[q+V(.0,-.05,-.03),q+V(.01,-.13,-.06),q+V(.02,-.21,-.08)],'free',K=60.,C=6.,g=.8,floor=.05)
G=Grid((-.46,.20,-.44),(.46,1.42,.46),.0066);H=Grid((-.19,1.26,-.16),(.19,1.70,.30),.0050);B=Grid((-.66,.98,-.40),(.06,1.68,.24),.0056);A_=Grid((.20,.66,-.04),(.80,1.14,.60),.0050)
SP=[]
def hood(x,y,z):
    X,Y,Z_=x-HC[0],y-HC[1],z-HC[2];an=np.arctan2(X,Z_+.02);r=np.sqrt(X*X+((Z_+.02)/1.10)**2);R=np.interp(Y,[-.20,-.13,-.05,.03,.09,.13,.155,.165],[.150,.138,.134,.130,.108,.074,.034,.002]);st=.008*(((Y*17+.9*np.sin(an*2)+.5*np.sin(an*5))%1)-.5);d=(r-R+st*np.clip((.15-Y)/.06,0,1))*.8;o=np.maximum(np.maximum(d,Y-.165),-.21-Y);op=np.sqrt((X/.088)**2+((Y+.030)/.120)**2)-1+.05*np.sin(an*0+np.arctan2(Y+.03,X)*9);return np.maximum(o,np.minimum(-op*.08,Z_-.0))
def shape():
    g=G;h=H;b=B;ar=A_
    h.add('hood',HC-V(.17,.23,.17),HC+V(.17,.18,.18),hood,.002);h.cone('face',HC+V(0,.02,.010),HC+V(0,-.06,.020),.090,.074,.03,(1,1.05,1));h.F['all']=np.minimum(h.F['hood'],h.F['face'])
    g.cone('core',(0,1.18,-.01),(0,.90,0),.160,.150,.05,(1.12,1,1));g.cone('core',(0,.90,0),(0,.76,0),.150,.165,.05,(1.06,1,1));g.cone('core',(-.15,1.205,0),(.15,1.205,0),.075,.075,.05);g.cone('core',(0,1.18,0),(0,1.33,.03),.115,.110,.04);g.F['all']=g.F['core']
    ar.cone('slv',J['uaL'][1],J['faL'][1],.062,.056,.03);claw(ar,'L',1,1.30,1.80);ar.F['arm']=np.min([ar.F[k] for k in ar.F],0)
    # 장부 두 권: 표지 두 장 사이 종이 뭉치. 틀 BR_: x 폭, y 높이, z 두께
    L=lambda x,y,z:BC+BR_@V(x,y,z);R2=BR_@Ro.from_euler('z',14,degrees=True).as_matrix()
    b.slab('page',L(.006,.0,.0),BR_,(.118,.150,.050),.004);b.slab('cover',L(.0,.0,.060),BR_,(.136,.168,.010),.005);b.slab('cover',L(.0,.0,-.058),BR_,(.136,.168,.010),.005);b.slab('cover',L(-.128,.0,.0),BR_,(.012,.166,.064),.008)
    b.slab('page',L(.02,.045,-.092),R2,(.112,.142,.020),.004);b.slab('cover',L(.015,.045,-.118),R2,(.130,.160,.009),.005);b.slab('cover',L(-.105,.02,-.095),R2,(.010,.155,.028),.006)
    for x in (.112,-.112):
        for y in (.142,-.142):b.slab('metal',L(x,y,.064),BR_,(.030,.032,.011),.003,ch=.0);b.ball('metal',L(x*1.0,y*1.0,.077),.0075,.001)
    b.slab('metal',L(.100,-.150,.040),BR_,(.018,.022,.040),.005);b.F['all']=np.min([b.F[k] for k in('page','cover','metal')],0)
    # 고리 둘과 객실 열쇠패
    k0=L(.085,-.150,.075);xz=nz(BR_[:,0]*V(1,0,1));nm=nz(np.cross(xz,V(0,1,0)))
    for c,ax in ((k0+V(0,-.028,.004),nm),(k0+V(0,-.070,.012),xz)):P=[c+(ax*np.sin(v)*.020+V(0,np.cos(v)*.030,0)) for v in np.linspace(0,2*np.pi,13)];b.tube('ring',P,[.0085]*13,.001,m=2)
    Kc=k0+V(0,-.160,.014);RK=np.stack([xz,V(0,1,0),np.cross(xz,V(0,1,0))],1);b.slab('key',Kc,RK,(.036,.066,.0080),.004,ch=0);[b.cyl('key',Kc+xz*s*.041+V(0,t*.070,0)-RK[:,2]*.02,Kc+xz*s*.041+V(0,t*.070,0)+RK[:,2]*.02,.020,cut=True,rd=.002) for s in(1,-1) for t in(1,-1)];b.cyl('key',Kc+V(0,.052,0)-RK[:,2]*.03,Kc+V(0,.052,0)+RK[:,2]*.03,.009,cut=True,rd=.001);b.F['k']=np.minimum(b.F['key'],b.F['ring'])
    p=lambda k,t,bn,kind,gg=g,**z:part(gg,[k],t,bn,kind,id=k,**{**dict(ao='all'),**z})
    p('core',360,lambda P:wbody(P,.045,tuple(ARM)+('head','thL','thR','siL','siR','ftL','ftR')),'dark',den=.3);p('hood',900,'head','hood',h,den=1.1);p('face',260,'head','face',h,den=1.3);p('page',420,'bk','page',b,hard=34);p('cover',420,'bk','cover',b,hard=34,den=1.2);p('metal',320,'bk','brz',b,hard=34);p('ring',240,'ky0','brz',b,ao='k');p('key',260,'ky1','key',b,ao='k',hard=40,den=1.4)
    for k,t in (('ha',360),('k1',300),('k2',320),('tb',150)):p(k+'L',t,k+'L','skin',ar,ao='arm',den=1.1,hard=34)
    # 종이 겹: 한 장씩 꺾인 조각을 돌려 가며 붙인 층들
    def tier(y0,y1,R,n,sd,W=None,am=.42,skew=0.,tilt=.95,drop=0,sc=1.):
        r=np.random.default_rng(sd);Y=-np.array([q[0] for q in R]);A=[];
        for i in range(n):
            a=2*np.pi*(i+r.uniform(-.25,.25))/n+sd;w=2*np.pi/n*r.uniform(.95,1.35)*sc*1.18;l=(y0-y1)*(1+am*r.uniform(-1,.8));sk=skew*l+r.uniform(-.30,.30)*l;N=6;t=np.linspace(0,1,N);CC=[];WW=[];lf=.010+.010*(i%2)
            for q in t:
                y=y0-l*q;rx=np.interp(-y,Y,[v[1] for v in R]);rz=np.interp(-y,Y,[v[2] for v in R]);aa=a+sk*q/rx;CC.append(V(np.sin(aa)*rx,y,np.cos(aa)*rz)*V(1+tilt*.16*q*q,1,1+tilt*.16*q*q)+V(np.sin(aa),0,np.cos(aa))*(lf+.012*np.sin(3*q+i)*q));WW.append(.5*w*(rx+rz)*.5*(1.0+.12*np.sin(q*5+i))*(1 if q<.99 else r.uniform(.12,.60)))
            am_=a+sk*.55/np.interp(-(y0-l*.55),Y,[v[1] for v in R]);o=nz(V(np.sin(am_),.15,np.cos(am_)));leaf(CC,WW,o,(lambda t:{'chest':1.}),'paper',sd*100+i,fold=r.uniform(.15,.48),th=.0055,nu=2,jag=.30,den=1.);q=PARTS[-1];q['W']=W(q['P']) if W else narrow(q['P'],am_)   # 종이 한 장은 한 방향으로만 움직인다: 옆으로 늘어나지 않게;q['lay']=sd
    body=[(1.30,.150,.150),(1.18,.235,.200),(1.05,.225,.195),(.92,.205,.190),(.75,.280,.265),(.50,.390,.370),(.25,.47,.45),(.0,.52,.50)]
    ex=lambda e:[(y,a+e,c+e) for y,a,c in body];ch=lambda P:wbody(P,.045,ARM2)
    tier(.62,.22,ex(-.02),9,1,skew=.25);tier(.78,.36,ex(.0),9,2,skew=.22);tier(.95,.47,ex(.010),9,3,skew=.18);tier(1.08,.66,ex(.016),9,4,skew=.15);tier(1.19,.86,ex(.020),10,5,skew=.10);tier(1.285,1.02,ex(.024),10,6,ch,skew=.05)
    # 깃과 두건의 종이 조각
    r=np.random.default_rng(12)
    for i in range(13):
        a=2*np.pi*(i+r.uniform(-.2,.2))/13;o=V(np.sin(a),0,np.cos(a));b0=V(0,1.245,.02)+o*.155;u=V(0,1,0)*(1-.35*max(0,np.cos(a)))+o*.75;l=r.uniform(.12,.17);leaf([b0,b0+u*l*.4,b0+u*l*.8+o*.008,b0+u*l*1.05+o*.025],[.050,.056,.046,.016],o*.8-V(0,.5,0),lambda t:{'chest':1-.5*t,'neck':.5*t},'paper',700+i,fold=.2,th=.0055,nu=1,jag=.16)
    for ly,(y,n,l,up) in enumerate(((-.03,9,.15,.10),(.045,9,.14,.10),(.100,7,.12,.07))):
        for i in range(n):
            a=np.pi+(i-(n-1)/2)*(4.9/n)+r.uniform(-.1,.1);o=V(np.sin(a),0,np.cos(a));R0=np.interp(y,[-.20,-.13,-.05,.03,.09,.13],[.150,.138,.134,.130,.108,.074]);R1=np.interp(y-l,[-.20,-.13,-.05,.03,.09,.13],[.150,.138,.134,.130,.108,.074]);cz=HC+V(0,0,-.02);b0=cz+o*(R0*.96)*V(1,1,1.1)+V(0,y+.03,0);e_=cz+o*(max(R0,R1)+.022)*V(1,1,1.1)+V(0,y-l*.75,0);leaf([b0,b0*.6+e_*.4+o*.014,e_,e_+V(0,-.02,0)+o*r.uniform(.012,.035)],[.030,.050,.046,.012],o+V(0,.3,0),lambda t:{'head':1.},'paper',720+ly*20+i,fold=.25,th=.005,nu=1,jag=.2)
    for i,a in enumerate((-1.25,-.62,0.,.60,1.22)):   # 이마를 덮는 앞쪽 종이
        o=V(np.sin(a),0,np.cos(a));cz=HC+V(0,0,-.02);b0=cz+V(0,.168,0)-o*.02;e_=cz+o*V(1,1,1.16)*.128+V(0,.088+.03*(1-np.cos(a)),0);m_=cz+o*.085+V(0,.158,0);leaf([b0,m_,e_,e_+o*.020+V(0,-.022-.012*(i%2),0)],[.040,.056,.052,.014],nz(o+V(0,.9,0)),lambda t:{'head':1.},'paper',850+i,fold=.25,th=.0055,nu=2,jag=.25)
    for i in range(0):   # 두건 꼭대기 깃은 뿔처럼 보여 뺐다
        a=(i/11)*2*np.pi+.3;o=V(np.sin(a),0,np.cos(a));f=max(0,np.cos(a))
        if f>.45:continue
        b0=HC+V(0,.075-.02*(i%2),-.02)+o*(.088+.02*(i%2));u=nz(V(0,.75,0)+o*.9+V(0,0,-.35));l=r.uniform(.075,.105);leaf([b0-u*.02,b0+u*l*.45,b0+u*l*.85+V(0,-.006,0),b0+u*l*1.15+V(0,-.016,0)],[.046,.052,.036,.006],nz(V(0,1,0)*.8+o*.3),lambda t:{'head':1.},'paper',780+i,fold=.25,th=.0055,nu=1,jag=.3)
    # 팔: 감긴 종이 소매
    a,e,w=(J[k][1] for k in('uaL','faL','haL'));path=lambda q:cr([a*1.3-e*.3,a,e,w,w*1.6-e*.6],1+q*2)
    for i in range(15):
        q=i/15;c=path(q);d=nz(path(min(1,q+.05))-path(max(0,q-.05)));z=nz(V(0,1,0)-d*d[1]);x=np.cross(d,z);an=i*2.05+r.uniform(-.3,.3);o=x*np.sin(an)+z*np.cos(an);R0=.092-.040*q;l=r.uniform(.12,.17);fl=.020+.030*q+.045*max(0,-o[1]);leaf([c+o*R0*.8-d*.02,c+o*(R0+.008)+d*l*.35,c+o*(R0+fl*.7)+d*l*.75+V(0,-.02*max(0,-o[1])-.01,0),c+o*(R0+fl)+d*l*1.05+V(0,-.05*max(0,-o[1]),0)],[.050,.058,.050,.014],o,lambda t:{'faL':1.},'paper',800+i,fold=.32,th=.0055,nu=1,jag=.16);PARTS[-1]['W']=wbody(PARTS[-1]['P'],.07,('head','hips','spine'))
    # 장부 밑으로 삐져나온 종이 띠
    for i in range(4):b0=L(-.12+.055*i,-.12,.0);leaf([b0,b0+V(-.008,-.055,-.01),b0+V(-.014,-.115,-.014),b0+V(-.022,-.185,-.02)],[.030,.032,.030,.024],BR_[:,2]+V(-.4,0,0),(lambda t,i=i:{f'pg{i}_0':1-np.clip(t*2-.5,0,1),f'pg{i}_1':np.clip(t*2-.5,0,1)}),'paper',900+i,fold=.12,th=.005,nu=1,jag=.12)
    # 월계 가지: 줄기와 잎 아홉
    s0=V(-.205,1.315,.185);s1=V(-.085,1.135,.262);dn=nz(V(-.25,.25,1))
    for i in range(9):
        q=.08+.86*i/8;c=s1*(1-q)+s0*q;u=nz(s0-s1);sd=np.cross(u,dn)*(1 if i%2 else -1);v=nz(u*.8+sd*(.95 if i<8 else 0));l=.105-.030*q;leaf([c,c+v*l*.45+dn*.010,c+v*l+dn*.002],[.0060,.0230,.002],dn,lambda t:{'chest':1.},'leaf',950+i,fold=.4,th=.003,nu=1,den=1.6)
    leaf([s1-nz(s0-s1)*.03,s1*.5+s0*.5+dn*.004,s0],[.0075,.0060,.004],dn,lambda t:{'chest':1.},'stem',990,fold=.1,th=.005,nu=1)
ARM=[k+n for k in('ua','fa','ha') for n in 'LR'];ARM2=('uaR','faR','haR','haL','faL')
PA_=V(166,149,138)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);sd=p.get('seed',0)
    if 'half' in p:
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,6,2),fbm(q,17,1),fbm(q,60,4);inn=np.where(I>=p['half'],.40,1.)[:,None]
        if k=='leaf':c=mixc(np.tile(V(134,142,116),(m,1)),(74,84,66),np.clip(.3+f1+.5*(abs(u)<.12),0,1)*.6);return mixc(c,(188,192,160),np.clip((abs(u)-.7)/.25,0,1)*.4)*inn
        if k=='stem':return np.tile(V(92,80,58),(m,1))
        r=np.random.default_rng(sd);b=PA_*r.uniform(.72,1.16)*V(1,r.uniform(.97,1.01),r.uniform(.94,1.0));lay=p.get('lay',9);dk=np.interp(lay,[1,2,3,4,5,6,7],[.50,.66,.82,.90,.98,1.08,1.16]) if lay<9 else 1.
        c=mixc(np.tile(b*dk,(m,1)),b*dk*.55,np.clip(.25+f0*.6+.45*f1,0,1)*.55);c=c*(1+.10*np.sign(u)*(1 if sd%2 else -1))[:,None]*(.42+.68*np.clip(t*1.25,0,1))[:,None]
        l=np.sin(t*62)**8*(np.sin(u*9+np.floor(t*9.9)*2.4+sd)>-.35)*(np.abs(u)<.80);c=mixc(c,(70,58,54),l*.38);c=mixc(c,(92,74,66),(np.abs(np.sin(u*3.1+sd))<.035)*.4)   # 바랜 글줄과 접힌 금
        c=c*np.interp(q[:,1],[.12,.55,.95,1.25],[.50,.62,.84,1.])[:,None]   # 밑으로 갈수록 그을려, 밝은 타일 바닥과 갈라져 보이게
        e=np.maximum(np.abs(u),t);e=np.clip((e-.86+.10*f1)/.10,0,1);c=mixc(c,(214,200,186),np.exp(-((e-.30)/.18)**2)*.35);c=mixc(c,(74,54,46),np.clip(e*1.6-.75+.5*f0,0,1)*.70);c=mixc(c,(216,200,186),np.clip(f2-.45,0,1)*.4);return c*inn   # 타들어 간 가장자리
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,16,1),fbm(Q,55,4);x,y,z=q.T
    if k=='face':
        X,Y=x-HC[0],y-HC[1]+.022;c=mixc(np.tile(V(34,29,32),(m,1)),(12,10,13),np.clip(.4+f2*.9+f1,0,1)*.7);an=np.arctan2(Y,X);c=mixc(c,(52,44,48),np.clip(np.sin(np.hypot(X,Y)*160+3*np.sin(an*5))*.8-.4,0,1)*.5*np.clip(np.hypot(X,Y)*14-.3,0,1))
        for s in (1,-1):r=np.hypot(X-s*.036,Y);c=mixc(c,(150,140,168),np.exp(-(r/.027)**2)*.8);c=mixc(c,(255,250,255),np.clip((.0165-r)/.004,0,1))
        return c
    if k=='hood':
        c=mixc(np.tile(PA_*.62,(m,1)),PA_*.34,np.clip(.3+f0*.6+.45*f1,0,1)*.6);c=mixc(c,(20,16,18),np.clip(ao*1.8-.35,0,1)*.9);return finish(c,N,n,ao,cv,cw,1.)
    if k=='skin':c=mixc(np.tile(V(140,124,112),(m,1)),(82,68,62),np.clip(.30+f1*.8,0,1)*.6);v=np.abs(noise3(Q,24,3)+.4*noise3(Q,52,1));c=mixc(c,(84,68,62),np.clip(1-v/.07,0,1)*.55);c=mixc(c,(178,162,148),np.clip(cv*1.3+.12*f2,0,1)*.5);return finish(c,N,n,ao*.8,cv,cw,1.1)
    if k=='page':yy=(q-BC)@BR_;c=mixc(np.tile(V(168,146,124),(m,1)),(88,70,60),np.clip(np.sin(yy[:,2]*520+2*f0)*.6+.25*f1,0,1)*.75);return finish(c,N,n,ao*.8,cv*.5,cw,1.)
    if k=='cover':
        yy=(q-BC)@BR_;c=mixc(np.tile(V(84,60,54),(m,1)),(46,33,35),np.clip(.35+f0*.6+.5*f1,0,1)*.65);c=mixc(c,(150,104,72),np.clip(cv*1.4+.15*f2,0,1)*.5);e=np.maximum(np.abs(yy[:,0])/.136,np.abs(yy[:,1])/.168);c=mixc(c,(168,112,64),np.exp(-((e-.80)/.018)**2)*.6);dm=np.sin(yy[:,0]*95)*np.sin(yy[:,1]*95);c=mixc(c,(132,92,64),np.clip(dm*1.2-.6,0,1)*(e<.75)*.35);return finish(c,N,n,ao,cv,cw,1.1)
    if k in('brz','key'):
        c=mixc(np.tile(V(112,82,54),(m,1)),(60,43,34),np.clip(.30+f1*.8,0,1)*.6);c=mixc(c,(168,130,84),np.clip(cv*1.4,0,1)*.6)
        if k=='key':Kc=BC+BR_@V(.085,-.150,.075)+V(0,-.160,.014);Y=y-Kc[1];xz=nz(BR_[:,0]*V(1,0,1));X=(q-Kc)@xz;d3=lambda a,b_:np.linalg.norm(np.stack([X,Y],1)-np.array(a)-np.clip(((np.stack([X,Y],1)-np.array(a))@(np.array(b_)-np.array(a)))/((np.array(b_)-np.array(a))@(np.array(b_)-np.array(a))),0,1)[:,None]*(np.array(b_)-np.array(a)),axis=1);ln=np.minimum.reduce([d3((-.012,.018),(.012,.018)),d3((.012,.018),(-.004,-.030))]);c=mixc(c,(58,36,28),np.clip((.0050-ln)/.002,0,1)*.9);c=mixc(c,(70,44,32),np.exp(-((np.maximum(np.abs(X)/.036,np.abs(Y)/.066)-.80)/.04)**2)*.6)
        return finish(c,N,n,ao,cv,cw,1.1)
    c=np.tile(V(34,28,28),(m,1));return finish(c,N,n,ao*.5,cv*.3,cw,1.)
# ── 동작. bk = 장부가 들썩이는 각
L0=dict(fL=(0,0,.0,0,0),fR=(0,0,.0,0,0))
ST=dict(L0,hip=(0,.078,0),hipR=(8,4,2),spine=(8,2,0),chest=(12,4,2),neck=(8,0,0),head=(-18,-8,-3),aL=(.290,-.150,.420),aR=(-.24,-.34,.10),poL=(.9,-.5,-.4),hL=(-14,-10,0),kL=(18,28,8),shL=(0,0,.02),shR=(0,0,0),kn=.1,bk=(0,0))
tk=lambda p,a,w:np.exp(-((p-a)/w)**2)
def idle(t):
    """종이가 숨 쉬듯 부풀고, 손가락이 하나씩 꿈틀댄다. 장부가 한 번 들썩인다"""
    p=t/3.2;a=tk(p,.62,.03)+.6*tk(p,.70,.03);return plus(ST,hip=(.016*S_(p,.1),.026*S_(p),.008*S_(2*p)),hipR=(2*S_(p,-.1),4*S_(p,.2),2.5*S_(p,.05)),spine=(2*S_(p,-.15),0,-2*S_(p)),chest=(2*S_(p,-.2)+2*a,2*S_(p,.1),0),head=(3*S_(p,-.3)-3*a,9*S_(p,-.1),8*S_(p,-.15)),aL=(.012*S_(p,.3),.024*S_(p,-.2),.022*S_(p,-.1)),hL=(8*S_(p,-.35),0,0),kL=(10*S_(2*p,-.2),18*S_(2*p,-.25),6*S_(2*p,-.2)),bk=(-9*a+1.5*S_(p,-.3),0))
WT=1.16
def walk(t):
    p=t/WT;return plus(ST,hip=(.026*S_(p),.030*S_(2*p),.03),hipR=(15+3*S_(2*p,-.1),6*S_(p,.02),7*S_(p)),spine=(5+2*S_(2*p,-.15),-3*S_(p),-4*S_(p)),chest=(4+3*S_(2*p,-.2),-3*S_(p,-.05),0),head=(-20-4*S_(2*p,-.28),3*S_(p,-.1),6*S_(p,-.2)),aL=(.0,.05+.024*S_(2*p,-.2),.05+.05*S_(p,-.1)),hL=(10*S_(2*p,-.3),0,0),kL=(8*S_(p),10*S_(p,-.1),4*S_(p)),bk=(4*S_(2*p,-.25),3*S_(p,-.2)))
AT=track([(0,ST),
 # 손을 머리 위로 높이 치켜들며 몸을 젖힌다
 (.13,dict(hip=(.01,.020,-.08),hipR=(-2,14,0),spine=(0,6,0),chest=(-2,8,0),head=(-10,-18,-6),aL=(.36,.12,.24),hL=(-30,0,0),kL=(4,6,-16),gL=0,wL=(.42,1.34,.18),bk=(-6,0))),
 (.26,dict(hip=(.02,.100,-.17),hipR=(-14,24,-2),spine=(-8,9,0),chest=(-12,12,3),neck=(-3,0,0),head=(4,-34,-8),aL=(.34,.44,.02),hL=(-52,0,0),kL=(-8,-6,-30),gL=1,wL=(.44,1.72,-.16),poL=(1,.1,-.4),shL=(0,.05,-.02),bk=(-14,0))),
 (.40,dict(hip=(.02,.120,-.20),hipR=(-17,27,-2),chest=(-15,14,3),head=(6,-38,-9),wL=(.44,1.78,-.22),hL=(-60,0,0),bk=(-16,0))),
 (.455,dict(hip=(0,.05,.08),hipR=(16,6,0),spine=(9,2,0),chest=(13,2,0),head=(-26,-8,0),wL=(.30,1.60,.62),hL=(-16,0,0),kL=(-10,-8,-34),shL=(0,.03,.05),bk=(6,0))),
 # 벌린 손으로 내리덮는다
 (.50,dict(hip=(0,-.07,.30),hipR=(27,-14,0),spine=(18,-6,0),chest=(21,-12,0),neck=(6,0,0),head=(-52,28,0),wL=(.06,.96,1.28),hL=(-24,0,0),kL=(6,14,-26),shL=(0,0,.12),poL=(1,-.1,-.1),bk=(16,0))),
 (.55,dict(hip=(0,-.10,.32),hipR=(29,-15,0),chest=(24,-13,0),wL=(.02,.80,1.24),kL=(42,58,22),hL=(6,0,0))),
 (.68,dict(hip=(0,-.09,.27),hipR=(26,-10,0),spine=(17,-4,0),chest=(18,-9,0),head=(-46,20,0),wL=(.06,.72,.98),kL=(54,72,34),hL=(16,0,0),gL=1,bk=(2,0))),
 (.85,dict(hip=(0,-.02,.10),hipR=(18,2,0),spine=(10,1,0),chest=(14,2,1),neck=(8,0,0),head=(-26,0,0),gL=0,aL=(.27,-.17,.38),wL=(.22,.88,.62),hL=(-6,-6,0),kL=(28,40,14),shL=ST['shL'],poL=ST['poL'],bk=(-2,0))),(1.,dict(ST,gL=0,wL=(.28,1.0,.45)))],1.)
HT=track([(0,ST),(.05,dict(hip=(.015,.040,-.130),hipR=(-12,12,4),spine=(-5,6,2),chest=(-8,12,4),neck=(-5,0,0),head=(-30,-20,-14),aL=(.38,.0,.32),kL=(0,8,-22),bk=(-20,0))),(.14,dict(hip=(0,-.010,-.090),hipR=(13,2,-1),spine=(11,0,0),chest=(18,2,0),head=(4,2,10),aL=(.26,-.24,.33),kL=(28,40,12),bk=(12,0))),(.27,dict(hip=(0,.022,-.035),chest=(12,4,2),head=(-18,-8,-4),bk=(-3,0))),(.44,ST)],.44)
DT=track([(0,dict(ST,limp=0,gL=0)),(.10,dict(hip=(.01,.070,-.110),hipR=(-13,12,4),spine=(-7,6,2),chest=(-10,12,4),neck=(-6,0,0),head=(-28,-18,-14),aL=(.40,.12,.28),kL=(-4,4,-26),bk=(-22,0),limp=0,gL=0,wL=(.46,1.10,.40))),
 (.34,dict(hip=(0,-.180,-.02),hipR=(12,4,2),spine=(14,0,0),chest=(20,0,2),neck=(10,0,0),head=(12,-4,10),aL=(.30,-.12,.38),wL=(.46,.66,.56),gL=.6,hL=(-20,0,0),kL=(12,20,4),bk=(14,0),limp=.1)),
 (.54,dict(hip=(0,-.420,.02),hipR=(26,2,3),spine=(18,0,0),chest=(20,0,2),head=(-4,0,6),limp=.3,gL=1,wL=(.50,.22,.80),hL=(-52,0,0),kL=(4,4,0),bk=(4,0))),
 (.74,dict(hip=(0,-.570,.05),hipR=(46,0,4),spine=(12,0,0),chest=(8,0,2),head=(-24,8,8),limp=.7,bk=(-12,0),wL=(.48,.150,1.02),hL=(-22,0,0),kL=(4,4,-6))),
 (.90,dict(hip=(0,-.580,.06),hipR=(68,0,4),chest=(1,0,2),head=(-26,12,10),bk=(10,0))),(1.08,dict(hip=(0,-.540,.06),hipR=(70,0,4),bk=(3,0),wL=(.48,.135,1.04))),(1.6,dict(kL=(10,16,4),bk=(3,0),limp=1.))],1.6)
def clips():
    OPT.update(sole=((0,0),),leg=.02,floor=.045,vmax=3.)
    def post(G,T,q):a=np.asarray(q.get('bk',(0,0)),float);G['bk']=G['chest']@E_(a[0],0,a[1]);T['bk']=T['chest']+G['chest']@(RP['bk']-RP['chest']);G['cv']=G['bk'];T['cv']=T['bk']+G['bk']@(RP['cv']-RP['bk'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.68,1.40)
