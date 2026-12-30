"""기계재판 연결자(trialConnector): 반달로 휜 황동 재판석 난간. 양옆에는 천으로 싸매고 밧줄로 묶은 사람 꾸러미가 줄에 매여 있고, 아래에는 구리 고리들이 다리 노릇을 한다. 재판석을 뒤로 젖혔다가 앞으로 내리찍으며 두 꾸러미를 줄 길이만큼 내던진다."""
from rope import *
import rope
from snake import Snake
from anim import *
from bake import field,finish,noise3
G=None;FG={}
SG=(('L',1),('R',-1));NC=7
HP=[(-.42,.13),(.42,.13),(-.15,.23),(.15,.23),(-.27,-.17),(.27,-.17)];HR=.170;HY=.36
CL={s:V(k*.385,.905,.085) for s,k in SG};NK={s:V(k*.775,.640,.020) for s,k in SG};FP={s:V(k*.74,.40,.06) for s,k in SG}
CP={s:[CL[s],V(k*.56,.965,-.03),V(k*.82,.935,-.10),V(k*.965,.78,-.10),V(k*.94,.64,-.07),NK[s]] for s,k in SG};LC={}
arc=lambda a,r=.62:V(np.sin(a)*r,0,-.35+np.cos(a)*r)
def skeleton():
    human(hip=.36,spine=.42,chest=.50,neck=.70,head=.78,sx=.12,sy=.62,sz=0.,el=(.20,.55,0),wr=(.22,.48,.02),tx=.10,ty=.34,kn=(.11,.18,.02),an=(.11,.05,0),toe=.04)
    for n in('spine','chest','neck','head'):J[n]=(J[n][0],J[n][1]*V(1,1,0))
    for i,(x,z) in enumerate(HP):J[f'q{i}']=('root',V(x,HY,z))
    for s,k in SG:
        J['f'+s]=('root',FP[s].copy());J['b'+s]=('f'+s,V(k*.80,.68,.10));C=Snake.dense(CP[s]);LC[s]=Snake.len(C);X=resample(C,NC)
        for i in range(NC+1):J[f'c{s}{i}']=('root',X[i].copy())
        chain(f'ta{s}','f'+s,[FP[s]+V(k*.05,.04,-.05),FP[s]+V(k*.13,-.06,-.07),FP[s]+V(k*.17,-.20,-.06)],K=45.,C=5.,g=.7,vmax=3.5,floor=.085);chain(f'tb{s}','f'+s,[FP[s]+V(k*.08,.02,.03),FP[s]+V(k*.15,-.08,.06),FP[s]+V(k*.17,-.21,.09)],K=45.,C=5.,g=.7,vmax=3.5,floor=.085)
    for i,a in enumerate(np.radians([-30,0,30])):p=arc(a,.60);chain(f'sk{i}','chest',[p+V(0,.35,0),p+V(np.sin(a)*.012,.26,np.cos(a)*.012),p+V(np.sin(a)*.018,.155,np.cos(a)*.018)],K=55.,C=5.5,g=.8,vmax=3.,floor=.125,lay=1)
def resample(C,N):d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];x=np.linspace(0,d[-1],N+1);return np.stack([np.interp(x,d,C[:,k]) for k in range(3)],1)
def bones():BS.clear();BS.update({'chest':(V(0,.4,0),V(0,.6,0),.4)})
def shape():
    global G
    bones();LINES.clear();TREE.clear();r=np.random.default_rng(9)
    G=g=Grid((-.74,.22,-.38),(.74,1.04,.46),.0074);RY=lambda a:.735+.085*(np.abs(a)/.87)**2.2
    def sect(k,r0,r1,y0,y1,a1=.87,rd=.010,sm=.004,cut=False,ry=False,zmin=-.24):   # 부채꼴 고리
        def f(x,y,z):
            rr=np.hypot(x,z+.35);a=np.arctan2(x,z+.35);o=RY(np.clip(a,-.9,.9)) if ry else 0.;q=np.stack(np.broadcast_arrays(np.abs(rr-(r0+r1)/2)-(r1-r0)/2+rd,np.abs(y-o-(y0+y1)/2)-(y1-y0)/2+rd,np.maximum((np.abs(a)-a1)*rr,zmin-z)+rd));return np.linalg.norm(np.maximum(q,0),axis=0)+np.minimum(q.max(0),0)-rd
        g.add(k,V(-.62,.24 if not ry else .60,-.33),V(.62,1.0,.40),f,sm,cut)
    # 안쪽 몸통(어두운 칸)과 뒷벽
    sect('dark',.10,.525,.36,.74,.98,.02);sect('dark',.0,.455,.60,.95,1.2,.01,.004,True,False,-.185)
    # 바닥 턱 두 단, 윗난간
    sect('brass',.40,.700,.345,.385,.90,.012);sect('brass',.40,.670,.383,.412,.88,.008);sect('brass',.565,.690,-.024,.024,.88,.013,ry=True);sect('brass',.585,.670,-.040,-.020,.86,.006,ry=True)
    for a in np.radians([-31,-10.5,10.5,31]):   # 난간 동자
        p=arc(a,.628);h=RY(a)-.05-.408;pr=[(0,.040),(.035,.040),(.045,.026),(.075,.024),(.105,.046),(.150,.050),(.185,.036),(.205,.020),(.225,.032),(.240,.020),(.275,.026),(.290,.038),(h,.040)];g.lathe('brass',(p[0],.408,p[2]),pr,.003)
    for s,k in SG:   # 옆 기둥과 둥근 꼭지
        x=k*.545;z=.055;R=frame((0,1,0),(k*.62,0,.78));g.slab('post',(x,.52,z),R,(.050,.20,.050),.008);g.slab('post',(x+k*.012,.345,z),R,(.076,.040,.070),.010);g.cone('post',(x+k*.03,.40,z),(x,.50,z),.085,.052,.03);g.slab('brass',(x,.715,z),R,(.064,.016,.064),.006);g.slab('brass',(x,.742,z),R,(.052,.014,.052),.006);g.lathe('brass',(x,.750,z),[(0,.030),(.016,.020),(.028,.034),(.050,.048),(.075,.046),(.095,.028),(.104,.014),(.120,.018),(.134,.004)],.003)
        g.slab('post',(k*.47,.55,-.08),frame((0,1,0),(k*.92,0,.35)),(.12,.19,.022),.008)
    for a in np.radians([-38,0,38]):   # 줄을 잡아 주는 걸쇠
        p=arc(a,.625);y=RY(a);R=frame((0,1,0),(np.sin(a),0,np.cos(a)));f_=R[:,2];g.slab('brass',p+V(0,y+.030,0)+f_*.052,R,(.026,.062,.009),.004);g.slab('brass',p+V(0,y+.030,0)-f_*.052,R,(.026,.062,.009),.004);g.cyl('brass',p+V(0,y+.088,0)-R[:,0]*.026,p+V(0,y+.088,0)+R[:,0]*.026,.056,None,.004,.006);g.cyl('brass',p+V(0,y+.075,0)-R[:,0]*.05,p+V(0,y+.075,0)+R[:,0]*.05,.026,None,.002,.002,cut=True)
    for x in(-.30,-.10,.10,.30):   # 등판을 조인 쇠띠
        g.slab('brass',(x,.55,-.243),np.eye(3),(.024,.20,.010),.004)
        for y in(.40,.55,.70):g.ball('brass',(x,y,-.254),.011,.002)
    for y in(.385,.735):g.slab('brass',(0,y,-.236),np.eye(3),(.44,.020,.018),.005)
    g.F['all']=np.min([g.F[k] for k in('brass','post','dark')],0)
    part(g,['brass'],3500,'chest','brass',1.25);part(g,['post'],700,'chest','post',1.);part(g,['dark'],420,'chest','dark',.6)
    # 천 조각: 난간 뒤에 걸린 것, 아래로 늘어진 것, 등판에 걸린 것
    for i,a in enumerate(np.radians(np.linspace(-44,44,14))):
        L=r.uniform(.16,.30);y=RY(a)-.03;p=arc(a,.550);n=nz(V(np.sin(a),0,np.cos(a)));leaf([p+V(0,y,0)-V(0,L*t,0)+n*(.012*np.sin(t*4+i)) for t in np.linspace(0,1,5)],V(1.,1.,.85,.55,.06)*r.uniform(.026,.036),n,lambda t:{'chest':1.},'creamc' if i%5 in(0,3) else 'redc',100+i,fold=.12,th=.003,jag=.25)
    for i,x in enumerate((-.38,-.20,.0,.20,.38)):L=r.uniform(.20,.30);leaf([V(x,.70,-.232)-V(0,L*t,.006*np.sin(3*t)) for t in np.linspace(0,1,4)],V(1.,1.,.7,.06)*.05,V(0,0,-1),lambda t:{'chest':1.},'creamc' if i%2 else 'redc',130+i,fold=.05,th=.003,jag=.2)
    for i,a in enumerate(np.radians(np.linspace(-44,44,11))):
        L=r.uniform(.12,.20)*(1.15 if i%3 else .8);p=arc(a,.655);n=nz(V(np.sin(a),.05,np.cos(a)));x=(np.degrees(a)+30)/30;k0=int(np.clip(x,0,1));h=float(np.clip(x-k0,0,1))
        def w(t,k0=k0,h=h):
            lo=min(1,t*1.6);a_=max(0,min(1,(t-.25)*1.6));d={}
            for k,m in((k0,1-h),(min(k0+1,2),h)):d[f'sk{k}0']=d.get(f'sk{k}0',0)+m*(1-a_);d[f'sk{k}1']=d.get(f'sk{k}1',0)+m*a_
            return d
        leaf([p+V(0,.372,0)-V(0,L*t,0)+n*(.010*np.sin(t*3+i*2)) for t in np.linspace(0,1,5)],V(1.,1.05,.95,.7,.10)*r.uniform(.052,.064),n,w,'creamc' if i%4 else 'redc',160+i,fold=.16,th=.004,jag=.22)
    # 구리 고리
    for i,(x,z) in enumerate(HP):
        an=np.linspace(-1.75,1.75,15);tl=(.10 if z>0 else -.10);sx=1.25 if i<4 else 1.1;P=[V(x+np.sin(a)*HR*sx,.012+HR-np.cos(a)*HR,z+tl*(HR-np.cos(a)*HR)*-1) for a in an];P=[p if 0 else p for p in P];rope.rope([V(P[0][0]*.96+x*.04,HY+.01,z-tl*.2)]+P+[V(P[-1][0]*.96+x*.04,HY+.01,z-tl*.2)],[.0145]*17,lambda A,C,i=i:one(A,f'q{i}'),'hoop',200+i,ns=5,m=1)
        for a in(-1.0,0,1.0)[(1 if i>3 else 0):(2 if i>3 else 3)]:
            c=V(x+np.sin(a)*HR*sx,.012+HR-np.cos(a)*HR,z-tl*(HR-np.cos(a)*HR));t=V(np.cos(a),np.sin(a),0);rope.rope([c-t*.018,c-t*.012,c+t*.012,c+t*.018],[.017,.022,.022,.017],lambda A,C,i=i:one(A,f'q{i}'),'hoop',220+i,ns=6,m=1)
    # 꾸러미
    for s,k in SG:
        fg=FG[s]=Grid(tuple(np.minimum((k*.52,.24,-.16),(k*1.04,.24,-.16))),tuple(np.maximum((k*.52,.86,.34),(k*1.04,.86,.34))),.0062);c=lambda x,y,z:V(k*x,y,z);wr_=lambda A,f,p:(lambda t,a:.62*A*np.sin(a*f+t*9+p)+A*.6*np.sin(a*(f*2+1)-t*6+p*2))
        fg.cone('wrap',c(.72,.42,.03),c(.755,.585,.05),.122,.104,.03,(1.10,1,1.),wr_(.006,5,k));fg.cone('wrap',c(.72,.38,.06),c(.80,.365,.21),.085,.066,.03,(1,.85,1),wr_(.005,4,1));fg.cone('wrap',c(.80,.375,.02),c(.90,.36,.17),.075,.058,.03,(1,.85,1),wr_(.005,4,2));fg.cone('wrap',c(.69,.55,.06),c(.75,.46,.18),.045,.040,.02,(1,1,1),wr_(.003,3,3));fg.cone('wrap',c(.82,.56,.05),c(.82,.46,.17),.045,.040,.02,(1,1,1),wr_(.003,3,4))
        hc=c(.80,.715,.10);fg.add('hd',tuple(hc-.12),tuple(hc+.12),lambda x,y,z:hball(x-hc[0],y-hc[1],z-hc[2],k),.006);fg.cone('wrap',c(.765,.60,.055),hc,.060,.052,.02)
        fg.slab('brass',c(.80,.292,.10),np.eye(3),(.150,.012,.130),.010) if 0 else None
        an=np.linspace(0,2*np.pi,25);fg.tube('ring',[c(.80,.295,.10)+V(np.sin(a)*.165,0,np.cos(a)*.150) for a in an],[.014]*25,.003,m=2);fg.cone('ring',c(.80,.300,.10),c(.80,.306,.10),.150,.146,.004,(1.05,.10,1.))
        for j_,(y0,t,q) in enumerate(((.50,.25,.0165),(.535,-.20,.0155),(.565,.10,.016),(.47,-.35,.015),(.635,.05,.013))):
            P=[]
            for a in np.linspace(0,2*np.pi,29):
                cc=c(.752 if y0<.6 else .775,y0+t*.10*np.sin(a),.055 if y0<.6 else .062);d=V(np.sin(a),0,np.cos(a));P.append(cc+d*(cast(fg,['wrap'],cc,d,.24)+q*.35))
            note(fg.tube('cord',P,[q]*29,.003,m=2),q,j_+(0 if k>0 else 20))
        fg.F['all']=np.min([fg.F[n] for n in('wrap','hd','cord','ring')],0)
        def w(P,s=s):
            t=np.clip((P[:,1]-.585)/.09,0,1);t=t*t*(3-2*t);W=np.zeros((len(P),len(NAMES)));W[:,IX['f'+s]]=1-t;W[:,IX['b'+s]]=t;return W
        part(fg,['wrap'],900,w,'wrap'+s,1.);part(fg,['hd'],620,'b'+s,'hd'+s,1.);part(fg,['cord'],760,w,'cord'+s,.8);part(fg,['ring'],340,'f'+s,'ring'+s,.6)
        for i in range(11):   # 붉게 해진 천
            n_='ta' if i%2 else 'tb';b=J[n_+s+'0'][1];e=J[n_+s+'1'][1]+(J[n_+s+'1'][1]-b)*.9;a=r.uniform(-1,1);q=V(k*.03*a,.02*a,.10*(i-5)/5)
            leaf([b+q*.6,(b+e)*.5+q+V(k*.035,.02,0),e+q*1.4+V(k*.02*a,-.02*r.uniform(),0),e+q*1.6+V(k*.03,-.05-.04*r.uniform(),0)],V(.026,.036,.030,.004)*r.uniform(.8,1.2),V(k*.8,.3,.3*a),lambda t,n_=n_,s=s:{n_+s+'0':1-min(1,t*1.2),n_+s+'1':min(1,t*1.2)},'redt',260+i,fold=.2,th=.003,jag=.3)
        C=Snake.dense(CP[s]);X=resample(C,10);Tn=nz(np.gradient(X,axis=0));u=nz(np.cross(Tn,V(.1,.2,1)));v=np.cross(Tn,u)
        for i,(du,dv,ph) in enumerate(((.022,.0,0),(-.016,.020,2.),(-.010,-.024,4.))):
            tt=np.linspace(0,1,11);m=np.sin(np.pi*tt)[:,None]**.6;O=u*(du*np.cos(tt*5+ph)-dv*np.sin(tt*5+ph))[:,None]+v*(du*np.sin(tt*5+ph)+dv*np.cos(tt*5+ph))[:,None];rope.rope(X+O*(.45+1.1*m),[.0125]*11,along([f'c{s}{q}' for q in range(NC+1)]),'rope',300+i,ns=5,m=2)
    for x0,x1 in((-.385,0),(0,.385)):   # 걸쇠 사이에 늘어진 줄
        for i in range(2):
            z0,z1=(.085 if x0<0 else .275),(.275 if x0<0 else .085);y0,y1=(.905 if x0<0 else .820),(.820 if x0<0 else .905);rope.rope([V(x0+(x1-x0)*t,y0+(y1-y0)*t+.012*i-(.075+.02*i)*np.sin(np.pi*t)+.02*np.sin(t*9+i)*np.sin(np.pi*t),z0+(z1-z0)*t+.018*(2*i-1)) for t in np.linspace(0,1,8)],[.0125]*8,lambda A,C:one(A,'chest'),'rope',320+i,ns=5,m=2)
BR=dict(dk=V(34,20,8),md=V(98,72,24),hi=V(178,142,56),gr=V(62,60,46))
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);l=np.clip(n@V(-.42,.80,.43),-.6,1)
    if k=='rope':a,s=lu[:,0],lu[:,1];w=weave(s,a,p.get('rad',.0115),2.,2);b=mixc(np.tile(V(58,48,40),(m,1)),(132,114,94),np.clip(w*1.5-.5,0,1)*.7);return b*(.75+.6*l)[:,None]
    if k=='hoop':f=fbm(q,18);b=mixc(np.tile(V(128,74,42),(m,1)),(190,122,72),np.clip(.3+f,0,1)*.6);b=mixc(b,(52,34,26),np.clip(fbm(q,30,3)*1.6-.2,0,1)*.6);return b*(.72+.75*np.clip(l,-.5,1)**1.)[:,None]
    if k in('creamc','redc','redt'):
        u,t=lu[:,0],lu[:,1];f=fbm(q,16);g_=fbm(q*V(6,1,6),9,4);B,H,D=((V(190,168,132),V(232,214,180),V(96,70,48)) if k=='creamc' else (V(112,42,40),V(158,70,62),V(46,18,20)));b=mixc(np.tile(B,(m,1)),H,np.clip(.35+f+g_*.6,0,1)*.6);b=mixc(b,D,np.clip(t*1.2-.45+f*.6,0,1)*.6);b=mixc(b,D,np.clip(-g_*2-.1,0,1)*.45)
        return b*((.60 if k!='redt' else .85)+.45*np.clip(l,-.3,1)+(.12 if k=='redt' else .05))[:,None]
    s=k[-1] if k[:-1] in('wrap','hd','cord','ring') else '';g=FG[s] if s else G;q2,N,ao,cv,cw=field(g,q,n);f0,f1=fbm(q2,6,1),fbm(q2,26,2)
    if s:
        k=k[:-1]
        if k=='cord':w,h,e=braid(q2,N,1.9);b=mixc(np.tile(V(74,56,42),(m,1)),(150,120,90),np.clip(w*1.5-.5+f1*.3,0,1)*.7);return finish(b,N,n,ao,cv,cw,1.2,1.)
        if k=='ring':b=mixc(np.tile(V(128,74,42),(m,1)),(196,128,76),np.clip(.3+f0+f1*.5,0,1)*.6);return finish(b,N,n,ao,cv,cw,1.1,1.)
        c0=q2-(V(0,.715,.10)+V((.80 if s=='L' else -.80),0,0) if k=='hd' else V((.76 if s=='L' else -.76),.5,.05))
        
        if k=='hd':
            kk=1 if s=='L' else -1;hc=V(kk*.80,.715,.10);d=q2-hc;H,F,I=hband(d[:,0],d[:,1],d[:,2],kk);b=mixc(np.tile(V(146,122,98),(m,1)),(196,172,142),np.clip(.15+F*.7+f0*.6+f1*.4,0,1)*.7);b=mixc(b,(34,24,20),np.clip((F-.78)/.12,0,1)*.95);b=mixc(b,(60,44,35),np.clip((.26-F)/.20,0,1)*.85)   # 띠가 겹친 그늘
            b=mixc(b,(112,66,50),np.clip(fbm(d,14,7)*2-.6,0,1)*.4);sm=np.abs(d[:,0]*.8-d[:,1]*.35*kk+.012*np.sin(d[:,1]*40));on=(d[:,2]>-.02);b=mixc(b,(38,26,24),np.clip(1-sm/.0045,0,1)*on*.9);st=np.clip(1-np.abs(((d[:,1]*62)%1)-.5)/.13,0,1)*(sm<.015);b=mixc(b,(30,20,20),st*on*.9)   # 꿰맨 선
            ey=np.exp(-((np.abs(d[:,0])-.030)/.017)**2-((d[:,1]-.012)/.013)**2)*(d[:,2]>0);b=mixc(b,(46,30,28),ey*.75);return finish(b,N,n,ao,cv,cw,1.4,1.)
        x=(c0[:,1]*V(1)+c0[:,0]*(.45 if k=='hd' else -.5)+.012*np.sin(np.arctan2(c0[:,0],c0[:,2])*3))/(.021 if k=='hd' else .034);e=np.abs(((x)%1)-.5)*2;b=mixc(np.tile(V(112,90,70),(m,1)),(156,132,106),np.clip(.3+f0+f1*.4,0,1)*.55);b=mixc(b,(120,92,66),np.clip((e-.80)/.2,0,1)*.55);b=mixc(b,(150,112,78),np.clip(f0*1.7-.15,0,1)*.4);b=mixc(b,(112,52,42),np.clip(fbm(q2,9,7)*2-.7,0,1)*.4);return finish(b,N,n,ao,cv,cw,1.25,1.)
    if k=='dark':
        st=np.clip(np.sin(q2[:,0]*70+f0*3),0,1)*(q2[:,2]<-.2);b=mixc(np.tile(V(34,22,20),(m,1)),(96,36,34),np.clip(f0+.2,0,1)*.5+st*.4);return finish(b,N,n,ao,cv,cw,1.,1.)
    if k=='post':b=mixc(np.tile(V(70,48,24),(m,1)),(120,84,40),np.clip(.2+f1*1.4+f0*.5,0,1)*.7);b=mixc(b,(54,44,30),np.clip(-f1*2-.1,0,1)*.6)
    else:b=mixc(np.tile(BR['md'],(m,1)),BR['hi'],np.clip(.15+f0*.7+f1*.4+N[:,1]*.25,0,1)*.65);b=mixc(b,BR['dk'],np.clip(-f1*1.8-.15+ao*.35,0,1)*.7);b=mixc(b,BR['gr'],np.clip(fbm(q2,11,9)*2-.75,0,1)*.4)
    b=mixc(b,BR['hi']*1.05,np.clip(cv*2.2-.25,0,1)*.6);return finish(b,N,n,ao,cv,cw,1.15,1.)
# ── 동작
def hband(x,y,z,k):
    """머리를 감은 천: 세 방향으로 감은 띠의 (높이 0~1, 띠 안 자리 0~1, 띠 번호)"""
    H=None
    for i,(ax,n,ph,w) in enumerate((((.30*k,.94,.16),4.6,.0,1.),((.80*k,.42,-.42),3.8,.35,.9),((-.62*k,.62,.48),3.4,.1,.8))):
        a=nz(V(*ax));u=(x*a[0]+y*a[1]+z*a[2])/.088;q=u*n*.5+ph+.05*np.sin(np.arctan2(x,z)*3+i);f=q%1;on=np.clip((np.sin(np.floor(q)*2.4+i*1.9+1.2*np.sin(np.arctan2(z,x)+i))+(.9 if i==0 else -.15))*4,0,1);h=on*(.30+.24*i)*(.35+.65*f)*np.clip((1-f)/.07,0,1)
        if H is None:H,F,I=h,f,np.zeros(np.shape(h))
        else:m=h>H;H,F,I=np.where(m,h,H),np.where(m,f,F),np.where(m,i,I)
    return H,F,I
def hball(x,y,z,k):
    H,F,I=hband(x,y,z,k);dent=.007*np.exp(-(((x-.0)/.050)**2+((y-.012)/.016)**2))*(z>0)+.006*np.exp(-((x/.026)**2+((y+.036)/.014)**2))*(z>0);return (np.sqrt(x*x+(y/1.10)**2+(z/1.04)**2)-.078-.0125*H+dent)*.75
def cord(A,B,L,dr):
    """두 끝을 잇는 늘 같은 길이의 줄. dr 쪽으로 남는 만큼 휜다"""
    t=np.linspace(0,1,49)[:,None];d=nz(dr);lo,hi=0.,1.2;f=lambda h:A+(B-A)*t+d*h*np.sin(np.pi*t)**.75+np.cross(d,nz(B-A))*0
    for _ in range(18):
        m=(lo+hi)/2
        if Snake.len(f(m))<L:lo=m
        else:hi=m
    return f(lo)
RIM=lambda k,j:V(k*.76+.37*np.cos(j*np.pi/12),.13 if j%2 else .11,.05+.33*np.sin(j*np.pi/12))
def post(G_,T_,q):
    Gc,Tc=G_['chest'],T_['chest'];at=lambda p:Tc+Gc@(p-RP['chest'])
    for i,(x,z) in enumerate(HP):
        u=np.asarray(q['ft'],float)[i];lf=np.asarray(q['fl'],float)[i];ix=float(np.asarray(q.get('sp',0.)));piv=at(V(x,HY,z));bt=V(x*(1+ix),lf,z+u);R=al(V(0,-1,0),nz((bt-piv)*V(0,1,1)-V(0,.02,0)));bo=R@V(0,-HY,0);G_[f'q{i}']=R;T_[f'q{i}']=bt-bo
    for s,k in SG:
        v=np.asarray(q['p'+s],float);d,r=v[:3],v[3:6];c=.30;R=Gc@E_(*r);G_['f'+s]=R;up=V(0,.10,0);T_['f'+s]=at(FP[s]+up+d*V(k,1,1))-R@up;lo=min(float((T_['f'+s]+R@(RIM(k,j)-FP[s]))[1]) for j in range(24));T_['f'+s]=T_['f'+s]+V(0,max(0.,-.025-lo),0)   # 꾸러미 받침이 바닥에 얹힌다
        G_['b'+s]=R@E_(*np.asarray(q.get('h'+s,(0,0,0)),float));T_['b'+s]=T_['f'+s]+R@(RP['b'+s]-RP['f'+s])
        A=at(CL[s]);B=T_['f'+s]+R@(NK[s]-FP[s]);P=cord(A,B,LC[s],np.asarray(q['c'+s],float)*V(k,1,1));C=Snake.dense(CP[s]);w=float(q.get('cw',1.))
        if w>0:C=A+(C-CL[s])@Gc.T+(B-A-Gc@(NK[s]-CL[s]))*np.linspace(0,1,len(C))[:,None]
        P=resample(P,48);X=resample(P*(1-w)+resample(C,48)*w,NC);tn=nz(np.gradient(X,axis=0));X0=resample(Snake.dense(CP[s]),NC);t0=nz(np.gradient(X0,axis=0));R_=None
        for i in range(NC+1):
            if i==0:R_=al(Gc@t0[0],tn[0])@Gc
            else:M=al(t0[i-1],t0[i]);R_=al(R_@t0[i],tn[i])@R_
            G_[f'c{s}{i}']=R_;T_[f'c{s}{i}']=X[i]
Z6=np.zeros(6)
def idle(t):
    """재판석이 느리게 기우뚱거리고 두 꾸러미의 머리가 어긋나게 흔들린다"""
    p=t/3.2;return dict(hip=(.010*S_(p),.010*C_(2*p),0),hipR=(1.2*S_(p,.1),0,1.6*S_(p)),spine=(0,0,0),chest=(0,0,0),neck=(0,0,0),head=(0,0,0),ft=np.zeros(6),fl=np.zeros(6),sp=0.,pL=np.array([0,.012*S_(p,.2),0,3*S_(p,.1),0,3*S_(p,.25)]),pR=np.array([0,.012*S_(p,.6),0,3*S_(p,.5),0,-3*S_(p,.7)]),hL=(6*S_(p,.1),4*S_(p),7*S_(2*p,.1)),hR=(6*S_(p,.55),-4*S_(p,.4),-7*S_(2*p,.45)),cL=(.8,.6,-.4),cR=(.8,.6,-.4),cw=1.)
WT=1.12
def walk(t):
    """구리 고리를 번갈아 내디디며 요람처럼 앞뒤로 흔들린다"""
    p=t/WT;q=idle(p*3.2);ft=[];fl=[]
    for i in range(6):u=(p+.14+(.5 if i in(0,3,5) else 0))%1;ft.append(.105*(1-2*u/.58) if u<.58 else .105*(-1+2*((u-.58)/.42)**2*(3-2*(u-.58)/.42)));fl.append(0 if u<.58 else .075*np.sin(np.pi*(u-.58)/.42))
    q.update(hip=(.016*S_(p),.012+.016*C_(2*p),.015*S_(2*p)),hipR=(3+4*S_(2*p,.1),3*S_(p),4.5*S_(p,.02)),ft=np.array(ft),fl=np.array(fl),pL=np.array([.01,.028*S_(p,-.12),.02*S_(2*p),7*S_(2*p,-.1),0,7*S_(p,-.12)]),pR=np.array([.01,-.028*S_(p,-.12),.02*S_(2*p),7*S_(2*p,-.1),0,7*S_(p,-.12)]),hL=(12*S_(2*p,-.2),0,8*S_(p,-.2)),hR=(12*S_(2*p,-.2),0,8*S_(p,-.2)));return q
def clips():
    OPT['post']=post;R=idle(0);z=np.zeros(6);f=lambda *a:np.array(a,float);LR=lambda v,h,c,rr=None,**k:dict(pL=f(*v),pR=f(*rr) if rr else f(v[0],v[1],v[2],v[3],-v[4],-v[5]),hL=h,hR=(h[0],-h[1],-h[2]),cL=c,cR=c,**k)
    AT=track([(0,R),(.18,dict(hip=(0,.01,-.06),hipR=(-9,0,0),ft=f(.02,.02,.03,.03,0,0),fl=f(.03,.03,.05,.05,0,0),**LR((.06,.05,-.14,-14,0,10),(-10,0,0),(.8,.6,-.4),cw=.5))),(.34,dict(hip=(0,.045,-.12),hipR=(-21,0,0),ft=f(.03,.03,.05,.05,-.02,-.02),fl=f(.11,.11,.15,.15,0,0),**LR((.10,.12,-.30,-34,0,14),(-20,0,0),(.6,.9,-.5),cw=.0))),(.41,dict(hip=(0,.05,-.12),hipR=(-23,0,0),ft=f(.04,.04,.06,.06,-.02,-.02),fl=f(.12,.12,.16,.16,0,0),**LR((.10,.13,-.32,-36,0,14),(-24,0,0),(.6,.9,-.5),cw=.0))),
      (.455,dict(hip=(0,.04,.04),hipR=(-3,0,0),ft=f(.12,.12,.15,.15,0,0),fl=f(.06,.06,.08,.08,0,0),**LR((.02,.24,.26,20,-10,4),(-14,0,0),(.3,1.,-.1),cw=.0))),(.50,dict(hip=(0,-.03,.17),hipR=(14,0,0),ft=f(.18,.18,.20,.20,.04,.04),fl=f(0,0,0,0,.03,.03),**LR((-.34,.30,.58,62,-24,0),(-8,0,0),(.2,1.,.1),cw=.0,rr=(-.06,.10,.36,34,0,0)))),(.55,dict(hip=(0,-.045,.19),hipR=(17,0,0),ft=f(.18,.18,.20,.20,.05,.05),fl=f(0,0,0,0,.05,.05),**LR((-.46,.23,.60,76,-28,0),(16,0,0),(.2,1.,.1),cw=.0,rr=(-.08,.02,.40,42,0,0)))),
      (.66,dict(hip=(0,-.02,.17),hipR=(10,0,0),ft=f(.18,.18,.20,.20,.05,.05),fl=f(0,0,0,0,.02,.02),**LR((-.36,.02,.46,56,-16,0),(18,0,0),(.4,1.,.0),cw=.0,rr=(-.05,-.04,.30,26,0,0)))),(.84,dict(hip=(0,.01,.06),hipR=(-3,0,0),ft=f(.05,.05,.06,.06,.02,.02),fl=f(.03,.03,.0,.0,0,.02),**LR((-.04,.06,.16,14,-4,0),(6,0,0),(.8,.7,-.3),cw=.4))),(1.,R)],1.)
    HT=track([(0,R),(.06,dict(hip=(.02,.02,-.09),hipR=(-13,-7,6),ft=z,fl=f(.05,.02,.06,.03,0,0),**LR((.02,.06,.07,20,0,-10),(24,0,-12),(.8,.7,-.3),cw=.6))),(.16,dict(hip=(0,-.02,-.04),hipR=(7,3,-4),ft=z,fl=z,**LR((.01,-.02,-.05,-14,0,8),(-16,0,8),(.8,.7,-.3),cw=.8))),(.29,dict(hip=(0,.0,-.01),hipR=(-2,0,1),ft=z,fl=z,**LR((0,.01,.02,5,0,-3),(6,0,-3),(.8,.6,-.4),cw=.95))),(.44,R)],.44)
    DT=track([(0,R),(.14,dict(hip=(0,.03,-.05),hipR=(-9,3,5),ft=z,fl=f(.05,.03,.06,.04,0,0),sp=0.,**LR((.03,.06,.05,12,0,-10),(20,0,-8),(.8,.7,-.3),cw=.6))),(.36,dict(hip=(0,-.09,.01),hipR=(5,-2,-6),ft=f(.05,.05,.06,.06,-.05,-.05),fl=z,sp=.25,**LR((.05,.04,.03,14,0,-20),(26,0,-14),(.8,.7,-.2),cw=.5))),(.60,dict(hip=(0,-.285,.03),hipR=(7,-2,-4),ft=f(.10,.10,.13,.13,-.12,-.12),fl=z,sp=.42,**LR((.10,.09,.05,16,0,-66),(18,0,-20),(.9,.15,-.4),cw=.1))),(.72,dict(hip=(0,-.262,.03),hipR=(4,-2,-2),ft=f(.11,.11,.14,.14,-.13,-.13),fl=z,sp=.46,**LR((.12,.10,.05,12,0,-78),(6,0,-10),(.9,-.3,-.45),cw=.0))),(.86,dict(hip=(0,-.292,.03),hipR=(4,-2,-1),ft=f(.11,.11,.14,.14,-.13,-.13),fl=z,sp=.46,**LR((.13,.09,.05,14,0,-84),(12,0,-16),(.9,-.35,-.5),cw=.0))),(1.6,dict(hip=(0,-.292,.03),hipR=(4,-2,-1),ft=f(.11,.11,.14,.14,-.13,-.13),fl=z,sp=.46,**LR((.13,.09,.05,14,0,-84),(12,0,-18),(.9,-.35,-.5),cw=.0)))],1.6)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
SIZE=(1.17,1.20,1.40)
TONE=(.94,1.10,1.0)
