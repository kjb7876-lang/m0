"""피로 꿰맨 전령(stitchedHerald): 눈 감은 가면 머리 셋을 붉은 실로 한 몸에 꿰맨 전령. 찢긴 누런 천을 겹겹이 두르고 갈고리 손을 늘어뜨렸다. 세 머리가 제각각 까딱이고, 웅크렸다가 몸째 덮쳐 할퀸다."""
from core import *
from anim import *
from core import _two as core_two
from bake import fbm,mixc,field,finish,noise3
def skeleton():
    human(hip=.90,spine=1.02,chest=1.15,neck=1.375,head=1.45,sx=.170,sy=1.330,sz=-.012,el=(.335,1.105,-.035),wr=(.465,.890,.020),tx=.085,ty=.875,kn=(.105,.490,.030),an=(.115,.085,-.025),toe=.175,palm=.075,fingers=True)
    for n,s in (('L',1),('R',-1)):J['hd'+n]=('chest',V(s*.185,1.375,.010))
    ring(10,.965,.125,.110,.40,(.060,.115),K=60.,C=6.5,g=.5)
    for n,s in (('L',1),('R',-1)):
        w=J['ha'+n][1];e=J['fa'+n][1];q=e*.25+w*.75;chain('sl'+n,'fa'+n,[q+V(s*.01,-.03,-.02),q+V(s*.03,-.13,-.045),q+V(s*.04,-.24,-.055)],K=55.,C=5.,g=.9)
G=Grid((-.62,-.01,-.30),(.62,1.82,.32),.0056)
HD={'M':(V(0,1.625,.022),1.),'L':(V(.200,1.490,.020),.66),'R':(V(-.200,1.500,.018),.68)}
RO={'M':0.,'L':.30,'R':-.30}   # 옆머리는 바깥을 보게 돌아감
def loc(k,x,y,z):
    c,s=HD[k];a=RO[k];X,Y,Z_=x-c[0],y-c[1],z-c[2];return (X*np.cos(a)-Z_*np.sin(a))/s,Y/s,(X*np.sin(a)+Z_*np.cos(a))/s
def mw(t):return .076*np.sqrt(np.clip(1-((t-.34)/np.where(t<.34,.365,.72))**2,0,1))*np.where(t>.34,1-.62*(np.clip(t-.34,0,1)/.66)**1.4,1)+.004
def mask(k):   # 부리처럼 앞으로 내려온 뾰족한 턱, 볼록한 이마, 감은 눈두덩
    def f(x,y,z):
        X,Y,Z_=loc(k,x,y,z);t=np.clip((.095-Y)/.245,0,1);w=mw(t);d=.066+.016*np.exp(-((t-.25)/.25)**2)+.012*np.clip(t-.45,0,1)*2
        q=np.sqrt((X/w)**2+(np.clip(Z_-.010,0,1)/d)**2);ridge=.007*np.exp(-(X/.009)**2)*np.clip(t*2.2-.55,0,1);ax=np.abs(X)-.034;eye=.0070*np.exp(-((ax/.021)**2+((Y+.004)/.013)**2));sock=.0045*np.exp(-((ax/.030)**2+((Y-.018)/.007)**2))
        return np.maximum(np.maximum((q-1)*np.minimum(w,d)*.8-ridge-eye+sock,np.abs(Y+.0275)-.1225),.004-Z_)*HD[k][1]
    return f
def hood(k):
    def f(x,y,z):
        X,Y,Z_=loc(k,x,y,z);an=np.arctan2(X,Z_+.012);r=np.sqrt(X**2+((Z_+.014)/1.08)**2);R=np.interp(Y,[-.24,-.16,-.08,.0,.06,.105,.128,.136],[.128,.110,.100,.099,.092,.066,.032,.002]);fo=(.0045*np.sin(an*7+2.6*np.sin(Y*9+an))+.0022*np.sin(an*17+Y*17))*np.clip(.9-Y*5,.25,1.3);d=(r-R-fo*np.clip((.13-Y)/.08,0,1))*.85
        o=np.maximum(np.maximum(d,Y-.136),-.24-Y);t=np.clip((.095-Y)/.245,0,1);cut=np.maximum(np.abs(X)-mw(t)-.0015,np.maximum(Y-.100,-.152-Y));return np.maximum(o,np.minimum(np.minimum(-cut*.9,Z_-.026),.05))*HD[k][1]
    return f
SEW=[]
CY=[1.455,1.425,1.375,1.300,1.215,1.130];CX=[.070,.125,.215,.275,.315,.340];CZ=([.075,.098,.112,.126,.134,.138],[.075,.100,.122,.135,.146,.158])   # 어깨 망토 자락: 높이, 옆 반지름, 앞뒤 반지름
def capz(x,y,zf):
    rx=np.interp(-y,-np.array(CY),CX);rz=np.interp(-y,-np.array(CY),CZ[0 if zf>0 else 1]);return rz*np.sqrt(max(0,1-(abs(x)/rx)**2.6))+.008
def cloth(f,nu,nv,W,sd,kind='tail',den=1.,th=.005):
    """둘러 감긴 천 두 겹. f(각,길이 비율,줄 번호) -> 자리, 바깥쪽"""
    A=[];O=[];uv=[];uw=[]
    for side in (1,-1):
        for it in range(nv+1):
            for i in range(nu+1):
                a=2*np.pi*(i%nu)/nu;t=it/nv;p_,o=f(a,t,i%nu);A.append(p_+(o*th*(1 if it<nv else 0) if side>0 else 0));O.append(o);uv.append((2*i/nu-1,t));uw.append((2*np.pi*i/nu*.20,t*.30))
    A=np.array(A,float);core_two(A,nv+1,nu+1,W(A),np.array(uv),np.array(uw),kind,sd,den,np.array(O))
def shape():
    g=G;Z=(0,0,1)
    for k in 'MLR':
        c,s=HD[k];g.add('mask'+k,c-V(.12,.17,.05)*s,c+V(.12,.14,.13)*s,mask(k),.002);g.add('hood'+k,c-V(.16,.26,.16)*s,c+V(.16,.16,.14)*s,hood(k),.004)
    # 몸통: 홀쭉한 허리, 비틀어 감은 천
    tw=lambda am,ph:(lambda t,a:am*np.sin(3*a+9*t+ph)+am*.8*np.sin(7*a-13*t+2*ph))
    g.cone('robe',(0,1.29,-.012),(0,1.09,.0),.112,.084,.05,(1.22,1,.90),tw(.0065,.5));g.cone('robe',(0,1.09,0),(0,.93,0),.080,.108,.05,(1.12,1,.96),tw(.006,1.9));g.cone('robe',(-.135,1.330,-.012),(.135,1.330,-.012),.056,.056,.05);g.cone('robe',(0,1.33,-.004),(0,1.50,.010),.080,.064,.04)
    g.cone('robe',(-.03,.92,0),(.03,.92,0),.100,.100,.04,(1.1,1,.95))
    for s,n in ((1,'L'),(-1,'R')):
        a,e,w,t,k,c=(J[q+n][1] for q in ('ua','fa','ha','th','si','ft'));T=TOE[n];d=nz(w-e);m=lambda x,y,z:V(s*x,y,z)
        g.cone('slv',a,e,.054,.048,.04,fold=wr(.0070,24,1.3+s,1.));g.cone('slv',e,e*.30+w*.70,.050,.056,.03,fold=wr(.0070,22,2.4+s,.5));g.cone('ha'+n,e*.45+w*.55,w+d*.02,.029,.025,.01)
        # 마른 갈고리 손
        z=nz(V(0,0,1.)-d*d[2]);xo=np.cross(d,z);xo=xo*np.sign(xo[0])*s;g.slab('ha'+n,w+d*.048,np.stack([np.cross(d,z),d,z],1),(.0135,.040,.036),.012,(0,-.12),sm=.018);g.cone('ha'+n,w+d*.02+z*.026,w+d*.045+z*.044,.015,.013,.02)
        for i in range(4):
            q=w+d*(.086-.004*abs(i-1.4))+z*(.031-.0205*i);l=(.060,.068,.064,.052)[i];g.cone('ha'+n,q-d*.055,q,.006,.0105,.008);g.cone('k1'+n,q-d*.004,q+d*l,.0108,.0082,.001);g.ball('k1'+n,q+d*l,.0108,.005);g.cone('k2'+n,q+d*l,q+d*l*1.62,.0092,.0085,.001);g.cone('k2'+n,q+d*l*1.62,q+d*l*2.10,.0086,.0024,.003)
        g.cone('tb'+n,w+d*.032+z*.038,w+d*.070+z*.070,.0130,.0102,.001);g.cone('tb'+n,w+d*.070+z*.070,w+d*.122+z*.088,.0100,.0030,.003)
        # 휘감긴 다리: 나선으로 두른 천
        sp=lambda am,fr,ph:(lambda t_,a_:am*np.maximum(np.sin(a_*s+fr*t_+ph),-.2)+.0025*np.sin(5*a_+20*t_))
        g.cone('leg',t+V(0,.02,0),k,.082,.058,.05,(1,1,1.05),sp(.0020,5,.4));g.cone('leg',k,k*.45+c*.55,.056,.050,.03,(1,1,1.12),sp(.0024,6,1.6));g.cone('leg',k*.45+c*.55,c+V(0,.01,0),.050,.034,.03,(1,1,1.05),sp(.0024,6,2.9));g.cone('leg',k+V(0,.0,.035),k+V(0,-.07,.040),.024,.010,.03)
        f='ft'+n;g.cone(f,c+V(0,-.038,-.030),T+V(0,.010,-.060),.041,.036,.03,(1,1,1));g.cone(f,T+V(0,.010,-.075),T+V(0,.0,.004),.038,.017,.03,(1.10,.85,1));g.cone(f,c+V(0,.030,0),c+V(0,-.03,0),.041,.043,.02);g.slab(f,V(.5*(c[0]+T[0]),.007,.5*(c[2]+T[2])+.002),np.eye(3),(.033,.007,.120),.004,sm=.002,tp=(0,0));g.slab(f,(c[0],.012,c[2]-.032),np.eye(3),(.031,.013,.032),.003,sm=.002)
    # 붉은 실: 옆머리에서 가슴을 지나 반대쪽 허리로, 다시 골반으로(앞과 뒤)
    arm=lambda k:k[:2] in('ha','k1','k2','tb');g.F['arm']=np.min([g.F[k] for k in list(g.F) if arm(k)]+[g.F['slv']],0);g.F['all']=np.min([g.F[k] for k in list(g.F) if not arm(k) and k!='arm'],0)
    p=lambda k,t,b,kind='cloth',**z:part(g,k if isinstance(k,list) else [k],t,b,kind,id=k if isinstance(k,str) else k[0],**z)
    p(['robe','slv','leg'],3300,wbody,ao='all');SEW.append(V(0,-9,0))
    for k,b in (('M','head'),('L','hdL'),('R','hdR')):p('mask'+k,360 if k=='M' else 260,b,'mask',ao='all',den=1.6 if k=='M' else 1.5);p('hood'+k,820 if k=='M' else 520,(lambda P,k=k,b=b:hw(P,k,b)),ao='all',den=1.1)
    for n in 'LR':
        p('ft'+n,420,'ft'+n,'shoe',ao='all')
        for k,t in (('ha',260),('k1',240),('k2',260),('tb',130)):p(k+n,t,k+n,'skin',ao='arm',den=1.)
    # 겹겹의 찢긴 천: 어깨 망토 둘레, 소매 층, 허리 자락 두 겹
    r_=np.random.default_rng(11);bw=lambda P:wbody(np.atleast_2d(P))[0]
    def teeth(n,sd,am):   # 찢긴 밑단: 긴 이와 짧은 이가 섞임
        r=np.random.default_rng(sd);b=1+am*np.sin(np.arange(n)*2*np.pi*3/n+sd)*.6;return b*np.where(np.arange(n)%2,1-am*r.uniform(.3,1.2,n),1+am*r.uniform(.1,1.,n))
    for lay,(y0,L0,ga,nu) in enumerate(((0,.215,.004,34),(.055,.250,-.004,30))):
        tt=teeth(nu,5+lay,.24)
        def f(a,t,i,lay=lay,L0=L0,ga=ga,tt=tt,y0=y0):
            sn,cs=np.sin(a),np.cos(a);y=1.455-y0-(L0*tt[i]+.065)*t**1.0-.045*abs(sn)*t*t;rx=np.interp(-y,-np.array(CY),CX);rz=np.interp(-y,-np.array(CY),CZ[0 if cs>0 else 1]);k=(abs(sn)**2.6+abs(cs)**2.6)**(-1/2.6);wv=(.012*np.sin(a*7+lay*2+1.5*t)+.006*np.sin(a*13+lay))*np.clip(t*1.5-.3,0,1);o=nz(V(sn/rx,.25,cs/rz));return V(sn*k*rx,y,cs*k*rz-.004)+o*(ga+wv+.010*t*t),o
        cloth(f,nu,6,lambda A:wbody(A,.034),90+lay)
    for n,s in (('L',1),('R',-1)):
        a,e,w=(J[q+n][1] for q in ('ua','fa','ha'));d1=nz(e-a);d2=nz(w-e)
        for lay,(u,d,R,L0,fl) in enumerate(((a*.30+e*.70,nz(d1*.6+d2*.4),.058,.125,.045),(e*.60+w*.40,d2,.056,.150,.070))):
            z=nz(V(0,0,1.)-d*d[2]);x=np.cross(d,z);nu=14;tt=teeth(nu,20+lay+3*(s>0),.22)
            def f(an,t,i,u=u,d=d,R=R,L0=L0,fl=fl,x=x,z=z,tt=tt,lay=lay):
                o=x*np.sin(an)+z*np.cos(an);low=np.clip(-o[1]*1.2+.1,0,1);L=L0*tt[i]*(1+.55*low*(lay+.3));return u+o*(R*min(1,.80+t)+fl*t*t+.006*np.sin(an*5+lay)*t)+d*L*t*(1-.35*low*lay)+V(0,-1,0)*L*.50*low*lay*t,o
            def W(P,u=u,n=n,lay=lay,L0=L0):
                if not lay:return wbody(P,.022)
                ww=np.zeros((len(P),len(NAMES)));q_=np.clip((u[1]-.03-P[:,1])/.15,0,1);k=np.clip(q_*1.4-.5,0,1);ww[:,IX['fa'+n]]=1-q_;ww[:,IX[f'sl{n}0']]=q_*(1-k);ww[:,IX[f'sl{n}1']]=q_*k;return ww
            cloth(f,nu,4,W,100+lay)
    LL=lambda u:.300+.095*np.sin(u*2*np.pi*3+.8)*1.+.05*np.sin(u*2*np.pi*7)
    drape(g,['robe','leg'],0,2*np.pi,40,6,1.010,LL,.018,lambda u:.36,'tail',31,ns=10,seg0=.47,L0=.40,wav=.016,th=.005,jag=.11,over=.86,den=1.)
    drape(g,['robe','leg'],0,2*np.pi,36,4,1.050,lambda u:.175+.045*np.sin(u*2*np.pi*2+2.)+.03*np.sin(u*2*np.pi*5),.022,lambda u:.50,'tail',32,ns=10,seg0=.47,L0=.40,wav=.016,th=.005,jag=.20,over=.86,den=1.)
    thread(g)
def ray(x,y,zf):
    """앞뒤로 쏘아 맨 바깥 겉면의 z 와 그 자리 뼈 무게"""
    b=(-1.,None)
    for q in PARTS:
        if q['kind'] not in('cloth','tail') or str(q.get('id','')).startswith('hood'):continue
        P,T=q['P'],q['T'];A,B,C=P[T[:,0]],P[T[:,1]],P[T[:,2]];d=(B[:,1]-C[:,1])*(A[:,0]-C[:,0])+(C[:,0]-B[:,0])*(A[:,1]-C[:,1]);d=np.where(abs(d)<1e-12,1e-12,d)
        u=((B[:,1]-C[:,1])*(x-C[:,0])+(C[:,0]-B[:,0])*(y-C[:,1]))/d;v=((C[:,1]-A[:,1])*(x-C[:,0])+(A[:,0]-C[:,0])*(y-C[:,1]))/d;w=1-u-v;ok=np.where((u>=0)&(v>=0)&(w>=0))[0]
        if len(ok):
            z=(u*A[:,2]+v*B[:,2]+w*C[:,2])[ok]*zf;i=z.argmax()
            if z[i]>b[0]:t=ok[i];b=(z[i],q['W'][T[t]].T@V(u[t],v[t],w[t]))
    return b
def thread(g):
    """붉은 실: 옆머리에서 가슴을 지나 반대쪽 허리로, 다시 골반으로(앞과 뒤). 다 지은 천 위에 얹는다"""
    WS=[];SEW.clear()
    for zf in (1,-1):
        for path in ([(-.150,1.390),(-.090,1.345),(.0,1.275),(.075,1.190),(.085,1.120),(.0,1.050),(-.115,1.000)],[(-.115,1.000),(-.040,.985),(.050,.945),(.130,.880)]):
            P=[np.array(p) for p in path];n=int(sum(np.linalg.norm(b-a) for a,b in zip(P,P[1:]))/.0105);xy=np.array([cr(P,i/n*(len(P)-1)) for i in range(n+1)]);h=[ray(x,y,zf) for x,y in xy];z=np.array([a for a,_ in h]);z2=np.convolve(np.pad(z,2,'edge'),[.1,.2,.4,.2,.1],'valid');z=np.maximum(z,z2)
            for i in range(n+1):
                c=V(xy[i,0],xy[i,1],(z[i]+.0025)*zf);SEW.append(c);WS.append(h[i][1]);d=xy[min(i+1,n)]-xy[max(i-1,0)];d=d/np.linalg.norm(d);o=V(-d[1],d[0],0)*.0032*(1 if i%2 else -1);g.ball('sew',c+o,.0072,.004)
    S=np.array(SEW);WS=np.array(WS);part(g,['sew'],1300,lambda P:top4(WS[np.linalg.norm(P[:,None]-S[None],axis=2).argmin(1)].copy()),'sew',id='sew',ao='sew',den=.8)
def hw(P,k,b):
    """두건: 위는 머리를, 목 아래는 가슴을 따라간다"""
    c,s=HD[k];t=np.clip((P[:,1]-(c[1]-.215*s))/(.13*s),0,1);t=t*t*(3-2*t);W=wbody(P,.03,skip=('neck',))*(1-t)[:,None]
    W[:,IX[b]]+=t
    if k=='M':q=t*(1-t)*4*.4;W=W*(1-q)[:,None];W[:,IX['neck']]+=q
    return top4(W)
BR=(V(94,78,59),V(54,43,35),V(192,161,114))
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k in('rag','tail'):
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,6,2),fbm(q,17,1),fbm(q,60,4);sd=p.get('seed',1);r=np.random.default_rng(sd).uniform(.88,1.12) if k=='rag' else 1.;c=mixc(np.tile(BR[0]*r,(m,1)),BR[1],np.clip(.42+f0*.45+.35*f1,0,1)*.70)
        a=(u+1)*np.pi if k=='tail' else u*4+sd;v=np.sin(a*(11 if k=='tail' else 2.6)+2.2*np.sin(t*4+a)+1.4*f0);vein=np.clip(1-np.abs(v)/.16,0,1)*np.clip(.35+t,0,1)
        c=mixc(c,BR[2],np.clip(vein*.75+.12*f2,0,1)*.62);e=np.clip((t-.84)/.13,0,1)**1.5 if k=='tail' else np.maximum(np.clip((abs(u)-.72)/.28,0,1),np.clip((t-.72)/.28,0,1));c=mixc(c,(222,192,136),e*np.clip(.65+.8*f1,0,1)*.78)   # 해진 가장자리가 밝게 도드라짐
        s=(1+.36*np.sin(a*(8 if k=='tail' else 2.)+f1*2+t*3)*np.clip(t*1.6,.1,1))*np.clip(.34+t*1.35,0,1.02)*(.84+.26*np.clip(n@V(-.45,.45,.75),-.5,1));inn=I>=p['half'];return c*np.where(inn,.46,1.)[:,None]*s[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,14,1),fbm(Q,52,4);x,y,z=q.T
    if k=='sew':c=mixc(np.tile(V(122,28,28),(m,1)),(66,14,18),np.clip(.4+f2,0,1)*.6);c=mixc(c,(176,62,54),np.clip(cv*1.1,0,1)*.4);return finish(c,N,n,ao*.7,cv,cw,.9)
    if k=='skin':
        c=mixc(np.tile(V(84,70,64),(m,1)),(50,40,42),np.clip(.4+f1*.8,0,1)*.6);c=mixc(c,(146,122,100),np.clip(cv*1.3+.15*f2,0,1)*.42);h=HAND[p['id'][-1]];r=np.linalg.norm(q-h,axis=1);c=mixc(c,(34,27,30),np.clip((r-.105)/.05,0,1)*.75);return finish(c,N,n,ao*.85,cv,cw,1.2)
    if k=='mask':
        kk=p['id'][-1];X,Y,Z_=loc(kk,x,y,z);c=mixc(np.tile(V(146,128,106),(m,1)),(96,82,70),np.clip(.30+f1*.8+f0*.4,0,1)*.6);c=mixc(c,(196,170,128),np.exp(-(X/.006)**2)*np.clip(-Y*18,0,1)*.45+np.clip(f2-.5,0,1)*.3)
        ax=(abs(X)-.034)/.024;lid=np.exp(-((Y+.016-.011*ax*ax)/.0032)**2)*(abs(ax)<1.08);c=mixc(c,(20,14,16),np.clip(lid*1.3,0,1));c=mixc(c,(70,56,48),np.exp(-((Y-.022+.010*ax*ax)/.0040)**2)*(abs(ax)<1.15)*.7);c=mixc(c,(70,52,46),np.exp(-(((Y+.006)/.014)**2+ax*ax*.9))*.35)
        c=mixc(c,(44,34,32),np.exp(-((Y+.092)/.0028)**2)*(abs(X)<.022)*.8)
        c=c*np.clip(1.12-.35*(X/.075)**2-.9*np.clip(-Y-.09,0,1)*3,.55,1.1)[:,None]
        if kk!='M':w=np.clip(1.2-np.abs(X*(1 if kk=='R' else -1)-.030-.012*np.sin(Y*60))/.004,0,1)*(Y<-.03);c=mixc(c,(126,24,26),w*.8)   # 꿰맨 데서 흐른 피
        return finish(c,N,n,ao*.45,cv*.35,cw*.5,.8,.6)
    if k=='shoe':
        c=mixc(np.tile(V(98,78,54),(m,1))*.86,(50,39,31),np.clip(.4+f1*.8,0,1)*.6);v=np.clip(1-np.abs(noise3(Q,30,5))/.10,0,1);c=mixc(c,(204,172,116),v*.5);c=mixc(c,(196,164,110),np.clip(cv*1.3,0,1)*.4);c=mixc(c,(30,23,20),np.clip((.017-y)/.004,0,1)*.8);return finish(c,N,n,ao,cv,cw,1.1)
    c=mixc(np.tile(BR[0],(m,1)),BR[1],np.clip(.40+f0*.45+.35*f1,0,1)*.70);v=np.abs(noise3(Q*V(1,.45,1),15,6)+.4*noise3(Q,34,2));c=mixc(c,BR[2],np.clip(1-v/.10,0,1)*.50);c=mixc(c,(210,180,126),np.clip(cv*1.1+cw*.08+.2*f2-.06,0,1)*.45)
    if p['id'].startswith('hood'):
        X,Y,Z_=loc(p['id'][-1],x,y,z);an=np.arctan2(X,Z_+.014);st=np.sin(an*9+2.6*np.sin(Y*11+an));st=np.sin(an*7+2.6*np.sin(Y*9+an));c=c*(1+.07*st)[:,None];c=mixc(c,(214,184,132),np.clip(np.clip(st*1.2-.75,0,1)*.7+np.clip((Y-.03)/.10,0,1)*np.clip(.5+f1,0,1)*.45,0,1)*.55);c=c*np.clip(.80+(Y+.2)*1.1,.6,1.12)[:,None]
    else:
        d=np.min(np.linalg.norm(q[:,None]-np.array(SEW)[None,::3],axis=2),1);c=mixc(c,(112,34,30),np.clip((.045-d)/.035,0,1)*np.clip(.4+f1,0,1)*.55)   # 실 둘레에 밴 피
    return finish(c,N,n,ao,cv,cw,1.15)
# ── 동작: 세 머리가 따로 논다. h2L/h2R = 옆머리 각도
ST=dict(hip=(0,-.030,-.010),hipR=(8,-4,0),spine=(9,2,0),chest=(14,2,0),neck=(6,0,0),head=(-10,2,3),fL=(.012,0,.085,0,10),fR=(-.012,0,-.075,0,14),aL=(.300,-.470,.130),aR=(-.300,-.470,.130),hL=(0,0,0),hR=(0,0,0),kL=(16,34,6),kR=(16,34,6),shL=(0,-.010,.012),shR=(0,-.010,.012),poL=(.7,-.05,-1),poR=(-.7,-.05,-1),kn=.22,h2L=(-8,4,-6),h2R=(-8,-4,6))
tk=lambda p,a,w:np.exp(-((p-a)/w)**2)
def idle(t):
    p=t/3.2;a,b,c=tk(p,.30,.035),tk(p,.55,.04),tk(p,.80,.035);return plus(ST,hip=(.012*S_(p),.008*S_(p,.05),0),hipR=(0,2*S_(p),1.4*S_(p)),chest=(2.4*S_(p,-.06),0,-1.8*S_(p)),spine=(1.4*S_(p),0,0),head=(2*S_(p,-.18)+3*b,7*S_(p,.1),4*S_(p,-.1)-18*b),h2L=(4*S_(p,.3)-6*a,14*a,16*a+5*S_(p,.2)),h2R=(4*S_(p,.55)-8*c,-16*c,-18*c-5*S_(p,.45)),
      aL=(0,.012*S_(p,-.12),.012*S_(p,-.2)),aR=(0,.012*S_(p,-.2),.012*S_(p,-.3)),kL=(7*S_(p,.2),12*S_(p,.1)+16*a,0),kR=(7*S_(p,.4),12*S_(p,.3)+16*c,0),shL=(0,.008*S_(p,-.1)+.012*a,0),shR=(0,.008*S_(p,-.1)+.012*c,0))
WT=1.12
def walk(t):
    """소리 없이 미끄러지듯, 무릎을 높이 들고 발끝부터 디딘다"""
    p=t/WT;b=dict(ST);b.update(fL=np.add(foot(p,.225,.60,.105,-6,38,8,.014),(.006,0,.01,0,0)),fR=np.add(foot(p+.5,.225,.60,.105,-6,38,8,-.014),(-.006,0,.01,0,0)))
    b.update(hip=(.026*S_(p,-.03),-.066-.022*C_(2*p,-.10),.0+.012*S_(2*p,.1)),hipR=(11+2*S_(2*p,.05),-11*C_(p,-.02),4*S_(p,-.04)),spine=(11+2*S_(2*p,-.05),5*C_(p,-.06),-3*S_(p,-.06)),chest=(17+3*S_(2*p,-.12),14*C_(p,-.10),-5*S_(p,-.09)),neck=(8,0,0),head=(-20-4*S_(2*p,-.22),-9*C_(p,-.16),5*S_(p,-.22)),h2L=(-10+7*S_(2*p,-.30),6*S_(p,.1),-8+9*S_(p,-.28)),h2R=(-10+7*S_(2*p,-.36),6*S_(p,.1),8+9*S_(p,-.33)),
      aL=(.330,-.415+.02*C_(2*p,.1),.200-.13*C_(p,-.08)),aR=(-.330,-.415+.02*C_(2*p,.1),.200+.13*C_(p,-.08)),hL=(-20+10*C_(p,-.2),0,0),hR=(-20-10*C_(p,-.2),0,0),kL=(8,38+6*S_(p),2),kR=(8,38-6*S_(p),2));return b
AT=track([(0,ST),
 # 웅크리며 두 팔을 뒤로 벌림
 (.11,dict(hip=(0,-.115,-.045),hipR=(14,-6,0),spine=(14,-3,0),chest=(20,-6,0),head=(-30,8,0),aL=(.42,-.30,.00),aR=(-.42,-.30,-.04),kL=(2,26,-14),kR=(2,26,-14),h2L=(-18,10,-14),h2R=(-18,-10,14),gR=0,wR=(-.44,1.00,-.10),gL=0,wL=(.44,1.00,-.06))),
 (.24,dict(hip=(-.010,-.205,-.130),hipR=(16,-16,0),spine=(12,-8,0),chest=(12,-14,-3),neck=(2,0,0),head=(-30,26,2),gR=1,gL=1,wR=(-.50,1.24,-.42),wL=(.52,1.02,-.20),poR=(-.6,.4,-.9),poL=(.7,.2,-.9),hR=(-30,0,0),hL=(-20,0,0),kR=(-4,20,-24),kL=(-4,20,-24),h2L=(-22,22,-20),h2R=(-22,-6,18),fL=(.012,.02,.03,-4,12),fR=(-.012,0,-.075,16,20),shR=(0,.02,-.02),shL=(0,.01,-.02))),
 (.40,dict(hip=(-.012,-.225,-.155),chest=(9,-17,-3),head=(-28,30,2),wR=(-.49,1.31,-.46),wL=(.52,1.05,-.25),h2L=(-26,26,-24),h2R=(-26,-4,22),fL=(.012,.05,-.02,-6,8),fR=(-.012,0,-.075,20,20))),
 (.455,dict(hip=(0,-.135,.090),hipR=(18,-2,0),spine=(14,0,0),chest=(18,-1,0),neck=(6,0,0),head=(-34,6,0),wR=(-.32,1.42,.30),wL=(.40,1.20,.24),hR=(-30,40,0),kR=(-8,14,-30),kL=(-6,14,-26),fL=(.012,.055,.46,-8,8),fR=(-.012,0,-.075,34,22),poR=(-.9,.1,-.5),poL=(.9,0,-.5),h2L=(-14,8,-8),h2R=(-14,-2,8))),
 (.50,dict(hip=(.0,-.165,.265),hipR=(24,18,0),spine=(17,8,0),chest=(20,20,0),neck=(6,0,0),head=(-46,-32,2),wR=(-.06,1.14,1.15),wL=(.26,1.06,.86),hR=(-10,76,0),hL=(-16,-40,0),kR=(8,22,-24),kL=(6,22,-20),fL=(.012,0,.52,0,10),fR=(-.012,0,-.075,46,24),shR=(0,.01,.085),shL=(0,.0,.055),h2L=(10,-10,6),h2R=(12,8,-6))),
 # 긁어내림
 (.56,dict(hip=(.0,-.205,.290),chest=(27,24,0),head=(-52,-34,4),wR=(.06,.84,1.00),wL=(.18,.80,.80),kR=(34,50,4),kL=(34,50,4),h2L=(22,-10,14),h2R=(24,8,-14))),
 (.68,dict(hip=(.0,-.205,.235),hipR=(22,14,0),spine=(17,6,0),chest=(26,14,0),neck=(6,0,0),head=(-44,-16,4),wR=(.0,.66,.62),wL=(.22,.66,.56),hR=(10,50,0),hL=(6,-20,0),gR=1,gL=1,aR=(-.22,-.40,.26),aL=(.24,-.42,.26),kR=(48,62,20),kL=(46,60,20),shR=(0,0,.03),shL=(0,0,.02),fL=(.012,0,.52,0,10),fR=(-.012,0,-.075,40,22),h2L=(4,-4,-4),h2R=(4,4,4),poR=ST['poR'],poL=ST['poL'])),
 (.84,dict(hip=(0,-.105,.085),hipR=(13,0,0),spine=(12,2,0),chest=(18,4,0),head=(-20,0,3),gR=0,gL=0,aR=(-.27,-.45,.20),aL=(.28,-.46,.18),wR=(-.2,.7,.4),wL=(.28,.7,.36),hR=(0,10,0),hL=(0,0,0),kR=(28,44,10),kL=(26,42,10),fL=(.012,.055,.26,4,10),fR=(-.012,0,-.075,8,16),shR=ST['shR'],shL=ST['shL'],h2L=(-14,8,-12),h2R=(-14,-8,12))),(1.,dict(ST,gR=0,gL=0))],1.)
HT=track([(0,ST),(.05,dict(hip=(.010,-.060,-.090),hipR=(-4,6,2),spine=(-4,6,2),chest=(-10,14,5),neck=(-7,0,0),head=(-22,-16,-14),aR=(-.38,-.34,.24),aL=(.40,-.36,.20),kR=(0,8,-16),kL=(0,8,-16),fL=(.012,0,.085,-8,10),h2L=(-28,-14,-24),h2R=(-24,-18,-16))),(.14,dict(hip=(0,-.080,-.060),hipR=(10,-5,0),spine=(11,2,0),chest=(18,2,-3),neck=(8,0,0),head=(4,10,12),aR=(-.33,-.45,.06),aL=(.35,-.44,.08),fL=(.012,0,.085,0,10),h2L=(14,10,18),h2R=(16,8,20))),(.27,dict(hip=(0,-.050,-.024),chest=(16,3,0),head=(-12,1,2),h2L=(-14,2,-10),h2R=(-14,-6,2))),(.44,ST)],.44)
DT=track([(0,ST),(.10,dict(hip=(.006,-.060,-.090),hipR=(-6,8,2),spine=(-6,4,2),chest=(-16,12,5),neck=(-9,0,0),head=(-24,-12,-12),aR=(-.42,-.20,.24),aL=(.44,-.20,.20),kR=(-6,4,-24),kL=(-6,4,-24),fL=(.012,0,.085,-8,10),h2L=(-30,-10,-28),h2R=(-30,-10,16))),
 (.34,dict(hip=(-.010,-.270,-.020),hipR=(12,8,4),spine=(14,4,2),chest=(22,4,3),neck=(8,0,0),head=(18,-6,10),aR=(-.24,-.22,.34),aL=(.24,-.24,.34),fL=(.012,0,.06,18,12),fR=(-.02,0,-.12,42,12),kR=(40,56,16),kL=(40,56,16),h2L=(24,6,22),h2R=(26,-6,-22))),
 (.52,dict(hip=(-.012,-.450,.02),hipR=(12,4,2),spine=(15,2,0),chest=(22,0,0),head=(10,2,-6),aR=(-.24,-.30,.32),aL=(.24,-.30,.32),fL=(.03,0,-.28,62,12),fR=(-.03,0,-.33,62,12),h2L=(10,4,30),h2R=(30,-4,-12))),
 (.72,dict(hip=(-.012,-.452,.045),hipR=(18,2,0),spine=(18,0,0),chest=(26,0,0),neck=(14,0,0),head=(20,4,-2),aR=(-.30,-.30,.30),aL=(.30,-.30,.30),poL=(1,.2,-.2),poR=(-1,.2,-.2),h2L=(30,0,18),h2R=(12,0,-28))),
 (.98,dict(hip=(-.01,-.715,.18),hipR=(72,-2,2),spine=(8,0,2),chest=(5,0,2),neck=(-6,0,0),head=(-12,22,6),aR=(-.40,.12,.10),aL=(.38,-.02,.12),fL=(.03,0,-.60,74,12),fR=(-.03,0,-.62,74,12),kR=(6,16,-12),kL=(20,30,4),h2L=(-16,20,10),h2R=(-20,-18,-8))),
 (1.09,dict(hip=(-.01,-.697,.185),hipR=(74,-2,2),chest=(2,0,2),head=(-18,26,8),h2L=(-24,22,2),h2R=(-26,-22,2))),(1.22,dict(hip=(-.01,-.722,.19),hipR=(76,-2,2),chest=(4,0,2),head=(-10,32,10),h2L=(-10,26,14),h2R=(-14,-26,-12),kR=(12,24,-4))),(1.6,dict(kR=(42,56,18),kL=(36,50,14),h2L=(-6,28,18),h2R=(-10,-28,-16)))],1.6)
def clips():
    OPT.update(sole=((-.090,.170),(-.090,-.060),(-.080,.180)),leg=.092,floor=.02,shin=(.105,.085),follow=.85)
    def post(G,T,q):
        for n in 'LR':G['hd'+n]=G['chest']@E_(*np.asarray(q.get('h2'+n,(0,0,0)),float));T['hd'+n]=T['chest']+G['chest']@(RP['hd'+n]-RP['chest'])
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.88,.74,.9)   # 게임 화면에서 원화보다 밝고 얼룩져 보여 낮춘다
