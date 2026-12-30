"""은폐기록 연결체(relief165): 사슬 세 줄로 이어진 반쪽짜리 장부 둘. 찢긴 낱장이 부채처럼 펼쳐져 있고, 표지 아래 모서리를 발 삼아 번갈아 내디딘다. 날개처럼 뒤로 젖혔다가 앞으로 덮치며 낱장을 칼날처럼 쏟아 낸다."""
from core import *
from anim import *
from snake import link
from bake import fbm,mixc,field,finish,noise3
G={};SG=(('L',1),('R',-1));PV=V(.105,.012,0);LY=(.30,.50,.70);NP=4
TH=lambda x:np.radians(50-108*x)   # x 0 위 ~ 1 아래: 낱장의 각
Y0=lambda x:.80-.53*x
def skeleton():
    human(hip=.40,spine=.46,chest=.55,neck=.72,head=.78,sx=.10,sy=.66,sz=0.,el=(.16,.58,0),wr=(.18,.5,.02),tx=.08,ty=.36,kn=(.09,.18,.02),an=(.09,.05,0),toe=.04)
    for n in('spine','chest','neck','head'):J[n]=(J[n][0],J[n][1]*V(1,1,0))
    for s,k in SG:
        J['b'+s]=('root',PV*V(k,1,1))
        J['cv'+s]=('b'+s,V(k*.055,.5,-.030))   # 뒤표지는 책등에서 따로 젖혀진다
        for i in range(NP):
            x=(i+.5)/NP
            for n in('pg','pl'):J[f'{n}{s}{i}']=('b'+s,V(k*.07,Y0(x),.02))
    for j,y in enumerate(LY):J[f'lk{j}']=('root',V(0,y,0))
def bones():BS.clear();BS.update({'chest':(V(0,.4,0),V(0,.6,0),.4)})
PG=np.array([(.050,.10),(.085,.004),(.130,.0),(.215,.075),(.395,.250),(.470,.55),(.478,.78),(.440,1.075),(.365,1.060),(.215,.955),(.060,.885)])
def poly(x,y):
    d=np.full(np.broadcast(x,y).shape,9.,np.float32);inn=np.zeros(d.shape,bool);n=len(PG)
    for i in range(n):
        a,b=PG[i],PG[(i+1)%n];e=b-a;wx,wy=x-a[0],y-a[1];t=np.clip((wx*e[0]+wy*e[1])/(e@e),0,1);d=np.minimum(d,np.hypot(wx-e[0]*t,wy-e[1]*t));c=((a[1]<=y)&(b[1]>y)&(e[0]*wy>e[1]*wx))|((a[1]>y)&(b[1]<=y)&(e[0]*wy<e[1]*wx));inn^=c
    return np.where(inn,-d,d)
BW=lambda x:-.050+.055*(np.abs(x)/.45)**2
def shape():
    bones();r=np.random.default_rng(21)
    for s,k in SG:
        g=G[s]=Grid((min(k*.0,k*.54),-.03,-.12),(max(k*.0,k*.56),1.13,.14),.0062)
        ed=lambda x,y:.007*np.sin(y*31+k)+.007*np.sin(y*83+x*41+k*2)+.006*np.sin(x*71+1)
        f=lambda x,y,z:np.maximum(poly(k*x,y)+ed(x,y),np.abs(z-BW(x))-.0135)+0*x
        g.add('cover',(min(0,k*.52),-.02,-.11),(max(0,k*.52),1.11,.12),f,.004)
        fr=lambda x,y,z:np.maximum(np.maximum(poly(k*x,y)+ed(x,y),-(poly(k*x,y)+.030)),np.abs(z-BW(x))-.0165)   # 가장자리 테
        g.add('cover',(min(0,k*.52),-.02,-.11),(max(0,k*.52),1.11,.12),fr,.003)
        g.cone('cover',(k*.055,.125,-.030),(k*.055,.880,-.030),.034,.034,.01,(.95,1,1.1),lambda t,a:.0035*np.sin(t*46)+.002*np.sin(a*5))
        for y in LY:g.cyl('iron',(k*.055,y-.020,-.030),(k*.055,y+.020,-.030),.043,None,.003,.005);g.ball('iron',(k*.050,y,.014),.017,.003)
        # 낱장 다발의 속: 부채꼴로 두껍게 쌓인 종이
        def bl(x,y,z):
            a=np.arctan2(y-.50,k*x-.03);rr=np.hypot(k*x-.03,(y-.50)*.80);R_=.335+.018*np.sin(a*19)+.010*np.sin(a*41+1);return np.maximum(np.maximum(rr-R_,.055-k*x),np.abs(z-(BW(x)+.030+.010*np.sin(a*26)))-.022)
        g.add('block',(min(0,k*.45),.05,-.08),(max(0,k*.45),.97,.11),bl,.004)
        for (x0,y0,w,h,q) in ((.415,.93,.062,.075,.3),(.33,.21,.070,.060,-.5),(.450,.52,.034,.060,.1),(.11,.055,.030,.045,.2)):   # 뒤표지의 찢긴 종이 딱지
            g.band('cover','patch',lambda x,y,z,x0=x0,y0=y0,w=w,h=h,q=q:np.maximum(np.maximum(np.abs((k*x-x0)+q*(y-y0))-w+.012*np.sin(y*90+x0*50),np.abs((y-y0)-q*(k*x-x0))-h+.012*np.sin(x*95+y0*50)),-9),.005,.002)
        g.F['all']=np.min([g.F[n] for n in('cover','iron','block','patch')],0);b='b'+s
        def wc(P,s=s,k=k):t=np.clip((k*P[:,0]-.070)/.030,0,1);W=np.zeros((len(P),len(NAMES)));W[:,IX['b'+s]]=1-t;W[:,IX['cv'+s]]=t;return W
        part(g,['cover'],1700,wc,'cover'+s,1.15);part(g,['iron'],420,b,'iron'+s,.8);part(g,['block'],500,b,'block'+s,.8);part(g,['patch'],420,wc,'patch'+s,.9)
        # 낱장: 뒤(길고 누름) → 앞(밝고 짧음)
        for ly,(n,z0,L0,wd,kn) in enumerate(((9,.030,.415,.066,'pl'),(9,.050,.385,.064,'pg'),(7,.076,.345,.072,'pg'))):
            for j in range(n):
                x=(j+.5*(ly==1))/(n-1+.5*(ly==1)) if ly!=1 else (j+.25)/n;a=TH(x)+r.uniform(-.05,.05);L=L0*r.uniform(.90,1.10)*(.90+.16*np.cos((a+.1)*1.5));L=min(L,(Y0(x)-.035)/max(1e-3,-np.sin(a)) if a<0 else 9);o=V(k*.066,Y0(x),0);d=V(k*np.cos(a),np.sin(a),0);t=np.array([0,.2,.42,.64,.82,.93,1.]);cu=r.uniform(.012,.030);N=nz(V(-d[1]*k*.20,d[0]*k*.20,1.) if 1 else V(0,0,1))
                C=[o+d*L*u+V(0,0,z0+BW(L*u*np.cos(a)+.066)*.55+.027+cu*np.sin(np.pi*u*.9)-.020*u*u*(ly==0)) for u in t];w=np.interp(t,[0,.5,.80,.93,1],[.34,.76,.96,1.02,1.])*wd*r.uniform(.92,1.10);y=np.clip(x*NP-.5,0,NP-1);i0=int(min(y,NP-2));h=float(y-i0);bn={f'{kn}{s}{i0}':1-h,f'{kn}{s}{i0+1}':h}
                leaf(C,w,N,lambda u,bn=bn,b=b,kn=kn:({**{q:v*min(1,.15+u*1.7) for q,v in bn.items()},b:1-min(1,.15+u*1.7)} if kn=='pg' else bn),'page%d'%ly,400+j+20*ly+(100 if k<0 else 0),fold=.045,th=.0030,nu=2,jag=.05,den=1.05)
                pp=PARTS[-1]['P'];zz=np.array([r.uniform(-.055,.0),r.uniform(-.012,.030),r.uniform(-.045,-.010),r.uniform(-.012,.030),r.uniform(-.055,.0)])*(L/.38)   # 찢긴 끝
                for sd_ in(0,1):
                    for i_,m_ in((5,.45),(6,1.)):pp[(sd_*7+i_)*5:(sd_*7+i_)*5+5]+=d*(zz*m_)[:,None]
    for j,y in enumerate(LY):   # 사슬 고리
        for s,k in SG:link(V(k*.028,y,.016),np.stack([V(0,0,1),V(1,0,0),V(0,-1,0)],1),.0165,.027,.0068,'b'+s,'chain',500+j)
        link(V(0,y,.016),np.stack([V(0,1,0),V(1,0,0),V(0,0,1)],1),.0165,.026,.0068,f'lk{j}','chain',510+j)
def ink(u,t,sd):
    r=np.random.default_rng(int(sd)*7+3);o=np.zeros(len(u))
    for _ in range(1+int(r.random()<.45)):
        a,b,w,l=r.uniform(-.45,.45),r.uniform(.42,.78),r.uniform(.10,.17),r.uniform(.12,.22);x=(t-b)/l;o=np.maximum(o,np.clip(1.15-np.abs(x)**2-((u-a-.12*x)/(w*(1.1-.5*x)))**2,0,1))
    return o
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);l=np.clip(n@V(-.42,.80,.43),-.6,1)
    if k.startswith('page'):
        ly=int(k[-1]);u,t=lu[:,0],lu[:,1];sd=p['seed'];f=fbm(q,17,sd%7);fi=noise3(np.stack([u*9,t*1.6,0*u+sd],1),1.,sd%11);b=mixc(np.tile((V(170,140,98),V(206,180,138),V(222,200,160))[ly],(m,1)),(246,232,200),np.clip(.30+f*.8+fi*.5,0,1)*.6)
        b=mixc(b,(120,86,54),np.clip((np.abs(u)-.82)/.18,0,1)**1.5*.45);b=mixc(b,(120,82,50),np.clip((t-.93)/.07+f*.5,0,1)*.35);b=mixc(b,(70,46,30),np.clip(1-t/.30,0,1)**1.3*.75);b=mixc(b,(34,29,27),np.clip(ink(u,t,sd)*2.2+f*.5*(ink(u,t,sd)>.05),0,1)*(.92 if ly else .45))
        return b*(.80+.24*np.clip(l,-.3,1))[:,None]
    if k=='chain':f=fbm(q,40);b=mixc(np.tile(V(66,58,50),(m,1)),(150,136,116),np.clip(l*1.2-.25+f,0,1)*.6);b=mixc(b,(132,74,34),np.clip(f*2-.1,0,1)*.5);return b*(.7+.5*l)[:,None]
    g=G[k[-1]];s_=1 if k[-1]=='L' else -1;k=k[:-1]
    if k in('cover','patch'):   # 뒤표지는 게임에서 책장과 벌어지니 책장 그늘을 넣지 않는다
        import copy;g=copy.copy(g);g.F=dict(g.F);g.F['all']=np.minimum(g.F['cover'],g.F['patch'])
    elif k=='block':import copy;g=copy.copy(g);g.F=dict(all=g.F['block'])
    q2,N,ao,cv,cw=field(g,q,n);f0,f1=fbm(q2,6,1),fbm(q2,30,2);x=q2[:,0]*s_;y=q2[:,1]
    if k=='iron':b=mixc(np.tile(V(74,62,52),(m,1)),(150,92,44),np.clip(f1*1.6+.15,0,1)*.6);return finish(b,N,n,ao,cv,cw,1.1,1.)
    if k=='patch':b=mixc(np.tile(V(176,154,118),(m,1)),(120,92,62),np.clip(f0*1.5+f1*.6,0,1)*.6);return finish(b,N,n,ao,cv,cw,1.1,1.)
    if k=='block':a=np.arctan2(y-.5,x-.03);st=np.abs(np.sin(a*60+f0*4));b=mixc(np.tile(V(150,122,84),(m,1)),(84,60,40),np.clip(1-st*1.6,0,1)*.7);return finish(b,N,n,ao,cv,cw,1.1,1.)
    sc=np.abs(noise3(q2*V(16,60,16)@np.array([[1,.6,0],[-.6,1,0],[0,0,1.]]),1.,5));b=mixc(np.tile(V(48,42,40),(m,1)),(92,80,72),np.clip(f0*.9+f1*.9+.1,0,1)*.6);b=mixc(b,(150,132,112),np.clip(sc*2.2-1.25,0,1)*.55);b=mixc(b,(150,120,86),np.clip(cv*2.0-.2,0,1)*.55)
    sx=np.exp(-((x-.108)/.0045)**2)*(q2[:,2]<BW(q2[:,0]));b=mixc(b,(186,104,40),sx*(np.sin(y*190)>-.2)*.9);b=mixc(b,(132,72,32),np.exp(-((x-.06)/.035)**2)*np.clip(f1*1.6+.1,0,1)*.6);return finish(b,N,n,ao,cv,cw,1.2,1.)
# ── 동작
def post(G_,T_,q):
    for s,k in SG:
        v=np.asarray(q['b'+s],float);R=E_(v[3],-v[4]*k,v[5]*k);G_['b'+s]=R;T_['b'+s]=RP['b'+s]+v[:3]*V(k,1,1);sp=float(q.get('sp'+s,0.));fl=float(q.get('fl'+s,0.));sl=float(q.get('sl'+s,0.));tt=float(q.get('tt',0.));A=float(q.get('A',1.));G_['cv'+s]=R@E_(0,float(q.get('cv',62.))*k,0);T_['cv'+s]=T_['b'+s]+R@(RP['cv'+s]-RP['b'+s])
        for i in range(NP):
            x=(i+.5)/NP;a=TH(x);ax=V(k*np.sin(a),-np.cos(a),0)
            for n,e in(('pg',0.),('pl',.13)):
                w=fl+A*3.2*np.sin(2*np.pi*(tt-.13*i-e))+(0 if n=='pg' else fl*.25);M=Ro.from_rotvec(nz(V(-np.sin(a)*k,np.cos(a),0))*np.radians(-w)*k).as_matrix()@Ro.from_rotvec(V(0,0,1)*np.radians(sp*(.5-x)*2*k+A*1.2*np.sin(2*np.pi*(tt-.2*i-e)))).as_matrix()
                N_=f'{n}{s}{i}';G_[N_]=R@M;T_[N_]=T_['b'+s]+R@(RP[N_]-RP['b'+s]+(V(k*np.cos(a),np.sin(a),0)*sl*(1 if n=='pl' else .42)*(1-.55*x)))
    for j,y in enumerate(LY):
        a=[T_['b'+s]+G_['b'+s]@(V(k*.040,y,.016)-RP['b'+s]) for s,k in SG];d=nz(a[0]-a[1]);T_[f'lk{j}']=(a[0]+a[1])/2+(G_['bL']@V(0,0,1)+G_['bR']@V(0,0,1))*.008;G_[f'lk{j}']=al(V(1,0,0),d)
def B(dx,dy,dz,p,y,r):return np.array([dx,dy,dz,p,y,r],float)
def idle(t):
    """두 표지가 숨 쉬듯 벌어졌다 오므라들고 낱장이 물결처럼 들썩인다"""
    p=t/3.2;return dict(hip=(0,0,0),hipR=(0,0,0),spine=(0,0,0),chest=(0,0,0),neck=(0,0,0),head=(0,0,0),bL=B(0,.013+.008*S_(p),0,-3+1.5*S_(p,.1),31+5*S_(p),2+1.5*S_(p,.2)),bR=B(0,.013+.008*S_(p,.4),0,-3+1.5*S_(p,.5),31+5*S_(p,.08),2+1.5*S_(p,.6)),spL=3*S_(p,.1),spR=3*S_(p,.2),flL=3+3*S_(p),flR=3+3*S_(p,.1),slL=0.,slR=0.,tt=2*p,A=1.,cv=62.+4*S_(p,.15))
WT=1.06
def walk(t):
    """표지 아래 모서리를 발 삼아 한쪽씩 들어 앞으로 내딛는다"""
    p=t/WT;q=idle(p*3.2);D={}
    for s,k,o in(('L',1,0.),('R',-1,.5)):
        u=(p+o)%1
        if u<.56:z=.13*(1-2*u/.56);l=0.;w=0.
        else:e=(u-.56)/.44;e2=e*e*(3-2*e);z=.13*(-1+2*e2);l=.085*np.sin(np.pi*e);w=np.sin(np.pi*e)
        D['b'+s]=B(.012*w,.004+l,z,4-z*62-5*w,33+8*S_(p,o+.1),2+7*w);D['fl'+s]=6+11*S_(p,o-.05);D['sp'+s]=6*S_(p,o)
    q.update(D,tt=2*p,A=1.7,cv=60.+9*S_(2*p,.1));return q
def clips():
    OPT['post']=post;R=idle(0);f=lambda b,sp,fl,sl,A=1.,bR=None,**k:dict(bL=B(*b),bR=B(*(bR or b)),spL=sp,spR=sp,flL=fl,flR=fl,slL=sl,slR=sl,A=A,**k)
    AT=track([(0,R),(.17,f((.01,.012,-.04,-9,18,5),-6,-6,-.02,cv=48.)),(.34,f((.02,.035,-.12,-18,-6,9),-10,-3,-.05,.6,cv=16.)),(.405,f((.02,.04,-.13,-20,-9,10),-12,-4,-.055,.6,cv=12.)),(.455,f((.03,.09,.14,0,14,4),6,-4,.03,.3,cv=50.)),(.50,f((.045,.185,.31,10,44,0),26,6,.215,.3,cv=84.)),(.555,f((.05,.185,.315,9,47,-1),24,9,.205,.4,cv=92.)),(.68,f((.04,.135,.28,6,44,0),16,10,.15,.8,cv=82.)),(.84,f((.01,.045,.12,-2,37,3),6,6,.04,cv=68.)),(1.,R)],1.)
    HT=track([(0,R),(.06,f((.03,.02,-.09,-17,14,11),12,20,.03,2.,bR=(.04,.045,-.12,-22,8,17))),(.16,f((.01,.008,-.05,7,50,-3),-4,-10,.0,1.6,bR=(.01,.01,-.06,8,52,-4))),(.29,f((0,.008,-.01,-4,37,3),2,5,0.,1.2)),(.44,R)],.44)
    DT=track([(0,R),(.14,f((.03,.03,-.06,-14,-4,9),12,16,.03,2.,bR=(.04,.05,-.08,-18,-8,14),cv=50.)),(.34,f((.05,.02,-.03,-24,6,14),4,-6,.02,1.4,bR=(.06,.02,-.02,-34,4,20),cv=30.)),(.56,f((.08,.050,.0,-62,4,24),14,18,.05,.8,bR=(.09,.070,.02,-84,2,28),cv=10.)),(.68,f((.09,.062,.02,-88,2,28),20,-4,.07,.5,bR=(.10,.075,.03,-81,2,30),cv=4.)),(.80,f((.09,.070,.02,-83,2,28),18,8,.08,.3,bR=(.10,.062,.03,-88,2,30),cv=4.)),(.94,f((.09,.062,.02,-88,2,28),20,-2,.08,.15,bR=(.10,.062,.03,-88,2,30),cv=4.)),(1.6,f((.09,.062,.02,-88,2,28),20,-3,.08,0.,bR=(.10,.062,.03,-88,2,30),cv=4.))],1.6)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
SIZE=1.50
TONE=(.96,1.06)
