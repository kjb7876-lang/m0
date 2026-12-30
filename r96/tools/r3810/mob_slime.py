"""세뇌 신호 점액체(signalSlime): 굵은 신호선이 얽혀 주저앉은 무더기. 틈마다 회로 칩이 박혀 있고 꼭대기에서 가는 촉수가 흔들린다. 앞에 말아 둔 굵은 촉수를 등 뒤로 치켜들었다가 채찍처럼 내뻗는다."""
from rope import *
import rope
from snake import Snake
from anim import *
from bake import field,finish
G=S=None
NF=9;FA=[np.radians(a) for a in (4,46,88,128,168,208,248,290,330)]   # 바닥으로 퍼진 줄기의 방향
TT=[((-.13,.66,.05),(-.50,.40,.10),.50),((-.03,.70,.04),(-.16,.52,.05),.44),((.08,.69,.03),(.18,.52,.02),.46),((.20,.63,.02),(.55,.30,.05),.50),((-.26,.56,.0),(-.60,.16,.06),.46),((.14,.64,-.14),(.40,.40,-.28),.44),((-.10,.64,-.16),(-.28,.42,-.34),.46)]
IDL=[(.20,.34,.34),(.36,.30,.48),(.40,.19,.66),(.24,.13,.80),(.02,.13,.84),(-.20,.16,.80),(-.36,.25,.72),(-.40,.38,.68)]   # 뿌리→끝
RD=lambda f:float(np.interp(f,[0,.15,.5,.8,1.],[.074,.070,.056,.036,.009]))
def skeleton():
    global S
    human(hip=.12,spine=.30,chest=.48,neck=.60,head=.68,sx=.12,sy=.45,sz=0.,el=(.14,.32,0),wr=(.15,.22,.02),tx=.10,ty=.11,kn=(.11,.07,.02),an=(.11,.03,0),toe=.04)
    for n in('spine','chest','neck','head'):J[n]=(J[n][0],J[n][1]*V(1,1,0))
    for i,a in enumerate(FA):J[f'b{i}']=('root',V(np.sin(a)*.50,.06,np.cos(a)*.44));J[f'e{i}']=(f'b{i}',V(np.sin(a)*.74,.045,np.cos(a)*.66))
    for i,(b,d,l) in enumerate(TT):
        P=tpath(b,d,l)
        for k in range(4):J[f't{i}{k}']=('head' if k==0 else f't{i}{k-1}',P[k*3].copy())
    C=IDL[::-1];R=[(.20,.36,.34+1.75-.25*k) for k in range(7)]+[(.20,.34,.34)]
    S=Snake(C,14,RD,rest=R);J['hd']=('root',S.X0[-1].copy())
def tpath(b,d,l):
    """꼭대기 촉수: 밖으로 휘어 오르다 끝이 말린다"""
    b,d=V(*b),nz(V(*d));h=nz(d*V(1,0,1)+V(1e-3,0,0));t=np.linspace(0,1,13)[:,None];u=np.linspace(0,1,13)
    a=np.interp(u,[0,.18,.42,.62,.82,1],[1.30,.55,1.45,.70,-.25,-1.05]);st=h*np.cos(a)[:,None]+V(0,1,0)*np.sin(a)[:,None];return b+np.vstack([[0,0,0],np.cumsum((st[1:]+st[:-1])*.5,0)])*l*1.35/12
def bones():BS.clear();BS.update({'hips':(V(0,.02,0),V(0,.16,0),.40),'spine':(V(0,.24,0),V(0,.34,0),.34),'chest':(V(0,.44,0),V(0,.54,0),.24),'head':(V(0,.66,0),V(0,.74,0),.12)})
def shape():
    global G
    bones();LINES.clear();TREE.clear();r=np.random.default_rng(5);i=0
    G=g=Grid((-.90,.0,-.82),(.90,.90,.84),.0095);b='base'
    prof=[(.046,.60),(.065,.645),(.11,.61),(.22,.545),(.34,.475),(.46,.385),(.56,.285),(.635,.18),(.675,.05)]
    g.lathe(b,(0,0,0),prof,.02,(1.06,.90),fold=lambda a,h:.030*np.sin(3*a+1)+.022*np.sin(5*a+h*7)-.028);g.cone(b,(-.16,.20,.14),(-.26,.12,.26),.20,.16,.06);g.cone(b,(.24,.26,.10),(.30,.12,.20),.17,.15,.06)
    A=path([(0,.690,0),(0,.60,0),(0,.46,0),(0,.28,0),(0,.13,0),(0,.045,0)],8)
    for k in range(26):   # 꼭대기에서 바닥으로 비스듬히 흘러내리는 줄(두 방향이 엇갈려 그물이 된다)
        a0=2*np.pi*k/26+r.uniform(-.1,.1);d=(1 if k%2 else -1)*r.uniform(.55,1.25);ph=r.uniform(0,6);big=k%3==0
        lay(g,b,'cab',A,lambda t,a0=a0,d=d,ph=ph:a0+d*t+.17*np.sin(t*9+ph),r.uniform(.028,.035) if big else r.uniform(.017,.024),i,.02+.10*(k%3),1.,up=(0,0,1),n=20,out=.55 if big else .25,lim=.85,tip=.7,hump=lambda t,ph=ph:.026*np.sin(t*10+ph));i+=1
    for k,(h0,h1,a0,a1) in enumerate(((.46,.68,-.9,1.1),(.60,.42,-1.6,.5),(.72,.50,.2,2.2),(.38,.64,1.5,3.4),(.68,.42,2.6,4.6),(.52,.78,3.6,5.6),(.34,.50,-.6,1.4),(.82,.62,-1.2,1.0),(.84,.68,.9,2.9),(.78,.86,3.0,5.0),(.56,.80,-.2,1.6),(.28,.46,2.2,4.4),(.74,.56,4.2,6.0),(.88,.80,-1.0,.8))):   # 비스듬히 두르는 줄
        n=18;P=[]
        for t in np.linspace(0,1,n):
            x=(h0+(h1-h0)*t+.06*np.sin(np.pi*2*t+k))*(len(A)-1);c=A[min(int(max(x,0)),len(A)-1)]*V(0,1,0);a=a0+(a1-a0)*t;dr=V(np.sin(a),0,np.cos(a));P.append(c+dr*(cast(g,[b],c,dr,.85)+.012+.018*np.sin(np.pi*t)))
        q=r.uniform(.028,.034) if k%3==0 else r.uniform(.019,.025);note(g.tube('cab',P,[q*.6]+[q]*(n-2)+[q*.6],.007,m=3),q,i);i+=1
    for k,a in enumerate(FA):   # 바닥으로 퍼진 줄기
        w=r.uniform(-.25,.25);P=[V(np.sin(a+w*(1-t))*R,h,np.cos(a+w*(1-t))*R*.9) for t,R,h in((0,.46,.15),(.35,.61,.070),(.7,.72,.042),(1.,.84+.05*(k%3),.022))];note(g.tube('cab',P,[.034,.036,.030,.008],.012,m=5),.036,i);i+=1
        w=-w*1.5;P=[V(np.sin(a+.32+w*(1-t))*R,h,np.cos(a+.32+w*(1-t))*R*.9) for t,R,h in((0,.48,.12),(.5,.63,.050),(1.,.77,.030))];note(g.tube('cab',P,[.024,.026,.008],.012,m=5),.028,i);i+=1
    # 회로 칩
    for a,h,sz,tw in ((.60,.42,.070,.3),(-.60,.24,.064,-.3),(.05,.30,.048,.1),(.98,.22,.052,.2),(-.25,.44,.044,.4),(-1.05,.38,.048,-.2),(1.6,.34,.060,.1),(2.6,.36,.060,.2),(-2.3,.34,.062,0),(.35,.55,.042,.2)):
        d=V(np.sin(a),.35,np.cos(a));d=nz(d);c=V(0,h-.10,0);q=c+d*(cast(g,[b],c,d,.85)+.004);X=frame((np.sin(tw),1,.2),d);g.slab('chip',q,X,(sz,sz*.72,.014),.005)
        for sg in(1,-1):
            for e in np.linspace(-.75,.75,5):g.slab('pin',q+X[:,0]*sz*e+X[:,1]*sg*sz*.80,X,(.0065,.016,.012),.002)
    g.F['all']=np.min([g.F[k] for k in(b,'cab')],0)
    IB=[IX[f'b{k}'] for k in range(NF)];IE=[IX[f'e{k}'] for k in range(NF)]
    def wt(P):
        W=wbody(P,.07);rr=np.hypot(P[:,0]/1.05,P[:,2]/.92);k=np.clip((rr-.44)/.17,0,1)*np.clip((.24-P[:,1])/.18,0,1);k=k*k*(3-2*k);e=np.clip((rr-.62)/.16,0,1);an=np.arctan2(P[:,0],P[:,2]);O=np.zeros_like(W)
        D=np.abs((an[:,None]-np.array(FA)+np.pi)%(2*np.pi)-np.pi);w=np.exp(-(D/.36)**2)+1e-9;w/=w.sum(1,keepdims=True);O[:,IB]=w*(1-e)[:,None];O[:,IE]=w*e[:,None];return top4(W*(1-k)[:,None]+O*k[:,None])
    part(g,['all'],8800,wt,'cable',1.2);part(g,['chip'],420,wt,'chip',1.);part(g,['pin'],700,wt,'pin',.4)
    for k,(bb,d,l) in enumerate(TT):
        P=tpath(bb,d,l);P=np.vstack([[P[0]-V(0,.06,0)],P[[0,1,2,3,4,5,6,7,8,9,10,12]]]);rope.rope(P,np.array([.034,.027,.0235,.021,.019,.0175,.016,.0145,.013,.011,.009,.007,.0025]),along(['head',f't{k}0',f't{k}1',f't{k}2',f't{k}3',f't{k}3']),'rope',50+k,ns=6,m=3)
    S.tie();S.tube(46,10,'whip',9,lambda f,a:(1,1),den=1.1)
TC=dict(dk=V(22,23,25),md=V(62,63,65),hi=V(150,148,143),warm=V(104,86,70))
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);l=np.clip(n@V(-.42,.80,.43),-.6,1)
    if k in('rope','whip'):
        a,s=lu[:,0],lu[:,1];rr=p.get('rad',.05);w=weave(s,a,rr,1.7,3 if k=='rope' else 4);f=fbm(q,14,2);b=mixc(np.tile(TC['md'],(m,1)),TC['hi'],np.clip(w*1.5-.55+f*.4,0,1)*.70);b=mixc(b,TC['dk'],np.clip(1-w/.42,0,1)*.7);return b*(.72+.70*l)[:,None]
    q2,N,ao,cv,cw=field(G,q,n)
    if k=='pin':return np.tile(V(190,164,112),(m,1))*(.8+.4*l)[:,None]
    if k=='chip':b=mixc(np.tile(V(66,62,52),(m,1)),(112,100,74),np.clip(fbm(q,12)+.3,0,1)*.7);gl=np.clip(np.abs(np.sin(q[:,0]*160))*np.abs(np.sin(q[:,1]*160))-.72,0,1)*3;return mixc(b,(198,176,110),np.clip(gl,0,1)*.7)*(.85+.45*l)[:,None]
    w,h,e=braid(q2,N,1.7);f0,f1=fbm(q2,5,1),fbm(q2,22,2);in_=np.clip((e-1.05)/.5,0,1)
    an=np.arctan2(q2[:,0],q2[:,2]);fs=np.abs(np.sin(an*9+q2[:,1]*17+f0*5));fs=np.maximum(fs,np.abs(np.sin(an*8-q2[:,1]*21+f0*4)))
    b=mixc(np.tile(TC['md'],(m,1)),TC['hi'],np.clip(w*1.5-.60+f1*.4+(h-.5)*.4,0,1)*.70);b=mixc(b,TC['warm'],np.clip(f0*1.6-.2,0,1)*.16);b=mixc(b,TC['dk'],np.clip(1-w/.42,0,1)*.65*(1-in_));b=b*(.72+.55*h)[:,None];b=mixc(b,mixc(np.tile(TC['dk']*.55,(m,1)),TC['md']*.95,np.clip((fs-.80)/.18,0,1)*.8),in_*.95);return finish(b,N,n,ao,cv,cw,1.25,1.)
# ── 동작
Z4=lambda:np.zeros(4)
def post(G_,T_,q):
    c=V(*np.asarray(q.get('mv',(0,0,0)),float));sq=float(q.get('sq',0.))
    for i,a in enumerate(FA):   # 바닥 줄기: 미는 차례대로 앞으로 뻗고 당긴다
        u=np.asarray(q['ft'],float)[i] if 'ft' in q else 0.;lf=np.asarray(q['fl'],float)[i] if 'fl' in q else 0.;o=V(np.sin(a),0,np.cos(a))*sq
        G_[f'b{i}']=np.eye(3);T_[f'b{i}']=RP[f'b{i}']+c+o*.7+V(0,lf*.4,u*.6);G_[f'e{i}']=E_(-lf*160*np.cos(a),0,lf*160*np.sin(a));T_[f'e{i}']=RP[f'e{i}']+c+o+V(0,lf,u)
    dn=float(q.get('dn',0))
    for n,w in(('spine',.35),('chest',.75),('neck',1.),('head',1.12)):T_[n]=T_[n]+V(0,-.19*w*dn,0)
    tt=float(q.get('tt',0));A=float(q.get('ta',1.));fw=float(q.get('fw',0));lp=float(q.get('lp',0))
    for i,(b,d,l) in enumerate(TT):
        for k in range(4):
            p='head' if k==0 else f't{i}{k-1}';w=2*np.pi*(tt*(1 if i%2 else 2)+i*.29-k*.13);R=E_(A*(3+3.5*k)*np.sin(w)+fw*(16,22,16,10)[k],0,A*(3+3*k)*np.cos(w+i));h=nz(V(d[0],0,d[2])+1e-3)
            if lp:R=Ro.from_rotvec(np.cross(V(0,1,0),h)*np.radians((52,34,14,6)[k])*lp).as_matrix()@R
            G_[f't{i}{k}']=G_[p]@R;T_[f't{i}{k}']=T_[p]+G_[p]@(RP[f't{i}{k}']-RP[p]);T_[f't{i}{k}'][1]=max(T_[f't{i}{k}'][1],.06)
    S.post(G_,T_,dict(P=np.asarray(q['P'],float),hd=(0,0,0)))
def whip(P):return np.asarray(P[::-1],float).ravel()
def wsway(t,A):return [V(*p_)+V(.03*S_(t,-.09*i),.022*S_(t,.2-.07*i),.012*S_(2*t,-.08*i))*A*(i/7) for i,p_ in enumerate(IDL)]
def idle(t):
    """무더기가 숨 쉬듯 부풀었다 가라앉고, 촉수는 제각각 흔들린다"""
    p=t/3.2;return dict(hip=(0,.022*S_(p),0),hipR=(0,0,0),spine=(1.5*S_(p,-.1),2*S_(p),1.5*S_(p,.2)),chest=(1.5*S_(p,-.15),0,2*S_(p,.1)),neck=(0,0,0),head=(2*S_(2*p,-.1),0,3*S_(p)),sq=.010*S_(p,.5),tt=p,ta=1.,fw=0.,P=whip([x+V(0,.02*S_(p)*(1-i/7),0) for i,x in enumerate(wsway(p,1.))]),ft=np.zeros(NF),fl=np.zeros(NF),mv=(0,0,0),lp=0.,dn=0.)
WT=1.16
def walk(t):
    """앞쪽 줄기를 뻗어 바닥을 붙들고 몸을 끌어당긴다"""
    p=t/WT;q=idle(p*3.2);ft=[];fl=[]
    for i,a in enumerate(FA):u=(p+.14+.5*(i%2))%1;ft.append(.11*(1-2*u/.58) if u<.58 else .11*(-1+2*((u-.58)/.42)**2*(3-2*(u-.58)/.42)));fl.append(0 if u<.58 else .085*np.sin(np.pi*(u-.58)/.42))
    P=[V(*x)+V(.02*S_(p,-.08*i),.05*S_(2*p,-.06*i)*min(1,i/3),.03*S_(2*p,-.1*i)*min(1,i/3)) for i,x in enumerate(IDL)]
    q.update(hip=(.018*S_(p),.018+.026*C_(2*p),.035*S_(2*p,.05)),hipR=(3*C_(2*p,.1),4*S_(p),0),spine=(6+6*S_(2*p,.1),5*S_(p,.05),3*S_(p)),chest=(5+6*S_(2*p,.0),4*S_(p),3*S_(p,-.05)),head=(-4+5*S_(2*p,-.1),0,4*S_(p,-.1)),ta=1.5,fw=-.35+.25*S_(2*p,-.2),tt=p,ft=np.array(ft),fl=np.array(fl),P=whip(P));return q
def clips():
    OPT['post']=post;R=idle(0);w1=[(.15,.44,.18),(.27,.60,.34),(.22,.80,.46),(.02,.88,.44),(-.12,.80,.38),(-.12,.68,.40),(-.02,.64,.46),(.04,.70,.50)]
    w2=[(.14,.48,.12),(.26,.76,.12),(.24,1.05,.0),(.14,1.24,-.20),(.04,1.24,-.44),(-.02,1.08,-.60),(-.06,.92,-.66),(-.08,.80,-.64)];w2b=[V(*x)+V(0,.02,-.05*i/7) for i,x in enumerate(w2)]
    w3=[(.13,.50,.20),(.18,.80,.30),(.14,1.08,.46),(.08,1.22,.70),(.03,1.18,.92),(0,1.04,1.02),(0,.90,1.02),(0,.80,.96)];w4=[(.12,.46,.30),(.12,.58,.56),(.08,.66,.78),(.05,.70,.98),(.03,.71,1.16),(.01,.70,1.34),(0,.67,1.48),(0,.62,1.60)];w5=[(.12,.44,.31),(.11,.50,.57),(.08,.50,.79),(.05,.47,.98),(.03,.43,1.16),(.01,.39,1.33),(0,.35,1.47),(0,.31,1.58)]
    w6=[(.13,.42,.24),(.18,.44,.50),(.10,.34,.70),(-.06,.24,.80),(-.20,.24,.76),(-.20,.36,.70),(-.08,.40,.74),(-.02,.36,.80)];k=lambda P,**a:dict(a,P=whip(P));z=np.zeros(NF)
    AT=track([(0,R),(.17,k(w1,hip=(0,-.02,-.05),spine=(-6,0,0),chest=(-8,0,0),head=(-6,0,0),fw=-.5,mv=(0,0,-.04),sq=.02)),(.33,k(w2,hip=(0,-.02,-.13),spine=(-12,6,0),chest=(-14,8,0),head=(-10,0,0),fw=-1.,mv=(0,0,-.10),sq=.0)),(.40,k(w2b,hip=(0,-.02,-.14),spine=(-13,7,0),chest=(-15,9,0),head=(-12,0,0),fw=-1.15,mv=(0,0,-.11),sq=.0)),
      (.455,k(w3,hip=(0,.04,-.02),spine=(4,0,0),chest=(4,0,0),head=(0,0,0),fw=-.6,mv=(0,0,-.06))),(.50,k(w4,hip=(0,.03,.10),spine=(18,-5,0),chest=(20,-6,0),head=(14,0,0),fw=.9,mv=(0,0,.02),sq=.0)),(.55,k(w5,hip=(0,.0,.12),spine=(21,-5,0),chest=(22,-6,0),head=(18,0,0),fw=1.4,mv=(0,0,.03),sq=.02)),
      (.68,k([V(*x)*V(1,.92,.97) for x in w5],hip=(0,-.01,.10),spine=(16,-3,0),chest=(16,-3,0),head=(12,0,0),fw=1.,mv=(0,0,.03),sq=.03)),(.84,k(w6,hip=(0,.0,.03),spine=(6,0,0),chest=(6,0,0),head=(4,0,0),fw=.3,mv=(0,0,.01),sq=.01)),(1.,R)],1.)
    HT=track([(0,R),(.06,k([V(*x)+V(.02,.06,-.10) for x in IDL],hip=(.02,-.012,-.06),spine=(-14,-10,-8),chest=(-18,-10,-8),head=(-12,0,-8),fw=.9,ta=2.,mv=(0,0,-.05),sq=.03)),(.16,k([V(*x)+V(-.01,-.02,-.02) for x in IDL],hip=(0,.02,-.02),spine=(8,4,4),chest=(10,4,4),head=(8,0,4),fw=-.6,mv=(0,0,-.03),sq=-.01)),(.29,k(IDL,hip=(0,.0,.0),spine=(-2,0,0),chest=(-3,0,0),fw=.2,mv=(0,0,-.01),sq=.0)),(.44,R)],.44)
    d1=[V(*x)+V(.05,.25,-.02)*min(1,i/3) for i,x in enumerate(IDL)];d2=[(.13,.30,.24),(.20,.30,.50),(.08,.20,.68),(-.14,.14,.72),(-.30,.18,.66),(-.26,.24,.62),(-.14,.22,.70),(-.12,.18,.78)];d3=[(.13,.16,.28),(.20,.12,.56),(.14,.085,.78),(-.04,.080,.92),(-.26,.075,.94),(-.44,.07,.86),(-.56,.06,.74),(-.60,.055,.64)]
    DT=track([(0,dict(R)),(.12,k(d1,hip=(0,.05,-.03),spine=(-8,0,4),chest=(-12,0,6),head=(-10,0,6),fw=-.8,ta=2.4,sq=-.02,lp=0.)),(.40,k(d2,hip=(0,-.02,.0),spine=(6,0,8),chest=(8,0,8),head=(6,0,8),fw=.2,ta=1.4,sq=.05,lp=.45,dn=.35)),(.66,k(d3,hip=(0,-.03,.02),spine=(4,0,6),chest=(4,0,6),head=(2,0,4),fw=.1,ta=.5,sq=.10,lp=.85,dn=1.05)),(.80,dict(sq=.115,lp=.95,ta=.2,dn=1.18)),(.92,dict(hip=(0,-.022,.02),sq=.105,lp=.90,dn=1.08)),(1.06,dict(hip=(0,-.032,.02),sq=.115,lp=.95,ta=.05,dn=1.16)),(1.6,dict(sq=.118,lp=.95,ta=0.,dn=1.18))],1.6)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
SIZE=1.40
TONE=(.90,1.12)
