"""대수문장 06 동작. 몸·봉·발의 자리를 '원화와 상관없는 절대값'으로 적고, 원화마다 그려진 각도를 빼서 푼다: 원화를 바꿔 끼워도 몸과 봉이 저절로 이어진다.
봉은 늘 한 자루의 곧은 축이고 두 손은 그 축의 칸(gR·gL, 가운데에서 잰 m)을 쥔다. 팔은 어깨에서 손목까지 두 마디로 풀고, 손을 놓을 때만 따로 돌린다."""
from paths35 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
from cmo import *
S_,C_=np.sin,np.cos;PI2=2*math.pi;HIT=.86;REL=.98;DG=180/math.pi
VIS=dict(S=[1,2],W=[1,3],SR=[1,4],SA=[5],F=[6,7],FA=[6,8],B=[9,2],BA=[9,10])
a2=lambda v:math.atan2(v[1],v[0])
class K6Kin:
    wings=[]
    def __init__(s,C,JV,FAM,ZT):
        s.C=C;s.zt=ZT;s.fam=FAM;R=s.R=C.R;ch={b for c in C.pc.values() for b in c};s.bn=[n for n in R.order if n not in ch];s.q={};s.over={};s.raw={};d=R.T['wpn'][:2]-R.J['wpn'][:2];s.d0=d/np.linalg.norm(d);s.th0=a2(s.d0);s.HL=float(np.linalg.norm(d))
        for v in FAM:
            w={n:C.mat(v,n) for n in s.bn};l={}
            for n in s.bn:
                pa=R.P[n]
                if pa is None:l[n]=w[n]
                else:ap,op=w[pa];l[n]=(wrap(w[n][0]-ap),R2(-ap)@(w[n][1]-op))
            s.q[v]=dict(w=w,l=l);V=C.V[v];j=JV[v] if 'soR' in JV[v] else JV[FAM[v]]
            for h in 'RL':
                an=V(j['an'+h]);so=[V(p)-an for p in j['so'+h]];d9=so[1]-so[0];s.q[v]['f'+h]=dict(an=an,so=so,pit=a2(d9),kn=V(j['kn'+h])-an,gr=min((an+p)[1] for p in so))
        for v in FAM:   # 손: 봉 축에서 쥔 칸과 봉에 대한 각도. 팔 길이는 큰 보기의 것(SA 의 오른팔만 제 것)
            for h in 'RL':
                u=v if v in('S','F','B') or (v,h) in(('SA','R'),('FA','R'),('FA','L')) else FAM[v];w=s.q[u]['w'];sa,sp=w['wpn'];a,p=w['hand'+h];g=C.pt[u]['hand'+h][1];G=R2(-sa)@(g-sp);s0=float(G@s.d0);e=v if v in('S','F','B') or (v,h)==('SA','R') else FAM[v];S,E_,W9=(C.pt[e]['arm'+h][0],C.pt[e]['arm'+h][1],C.pt[e]['fore'+h][1]);we=s.q[e]['w']
                s.q[v]['h'+h]=dict(ar=wrap(a-sa),s0=s0,wr=R2(-a)@(p-(sp+R2(sa)@(s.d0*s0))),l1=float(np.linalg.norm(E_-S)),l2=float(np.linalg.norm(W9-E_)),e1=a2(E_-S)-we['arm'+h][0],e2=a2(W9-E_)-we['fore'+h][0],sg=float(np.sign((E_-S)[0]*(W9-S)[1]-(E_-S)[1]*(W9-S)[0])) or 1.,ha=wrap(we['hand'+h][0]-we['fore'+h][0]))
        s.st={v:s.stand(v) for v in FAM}
    def stand(s,v):
        """원화 v 에 그려진 자세를 조종값으로"""
        f=s.q[s.fam[v]]['w'];w=s.q[v]['w'];D=lambda n:DG*wrap(w[n][0]-f[n][0]);h=D('hips');c=D('chest')-h;x,y=w['hips'][1]-f['hips'][1];o=dict(x=x,y=y,hips=h,chest=c,head=D('head')-h-c,wx=w['wpn'][1][0],wy=w['wpn'][1][1],wa=DG*wrap(w['wpn'][0]+s.th0),gR=s.q[v]['hR']['s0'],gL=s.q[v]['hL']['s0'])
        for h in 'RL':q=s.q[v]['f'+h];o['f'+h]=(q['an'][0],0.,DG*q['pit'],q['gr'])
        return o
    def solve(s,v,c):
        q=s.q[v];F=s.fam[v];m=s.q[F]['w'];R=s.R;l=q['l'];g=lambda n,k=0,d=0.:float(np.ravel(c[n])[k]) if n in c and np.size(c[n])>k else d;W={'root':np.eye(3)};P={'root':np.zeros(3)};v3=lambda p:np.r_[p,0.];st=s.st[F]
        base=m['hips'][1]+np.array([g('x'),g('y')]);A=m['hips'][0]*DG+g('hips');W['hips']=Rz(A);P['hips']=v3(base)
        A=m['chest'][0]*DG+g('hips')+g('chest');W['chest']=Rz(A);P['chest']=P['hips']+W['hips']@v3(l['chest'][1])
        A=m['head'][0]*DG+g('hips')+g('chest')+g('head');W['head']=Rz(A);P['head']=P['chest']+W['chest']@v3(l['head'][1])+np.array([g('hd')+g('ohead'),g('hd',1)+g('ohead',1),0.])
        W['moon']=W['head']@Rz(l['moon'][0]*DG+g('mn'));P['moon']=P['head']+W['head']@v3(l['moon'][1]+np.array([g('mn',1),g('mn',2)]))
        for h in 'RL':n='horn'+h;W[n]=W['chest']@Rz(l[n][0]*DG+g(n));P[n]=P['chest']+W['chest']@v3(l[n][1])
        W['sk']=Rz(m['sk'][0]*DG+g('sk'));P['sk']=P['hips']+Rz((m['hips'][0])*DG+g('hips')*.35)@v3(l['sk'][1])+np.array([g('sx'),g('sy'),0.])
        # 봉: 가운데 자리와 각도(절대값)
        wa=g('wa',0,st['wa'])/DG;aw=wa-s.th0;Ws=Rz(aw*DG);pc=np.array([g('wx',0,st['wx']),g('wy',0,st['wy'])]);W['wpn']=Ws;P['wpn']=v3(pc)
        for h in 'RL':
            u=q['h'+h];S=P['chest']+W['chest']@v3(l['arm'+h][1])+np.array([g('sh'+h)+g('oarm'+h),g('sh'+h,1)+g('oarm'+h,1),0.]);wf=g('fk'+h);da,df,dh=g('ar'+h),g('ar'+h,1),g('ar'+h,2);nA,nF,nH='arm'+h,'fore'+h,'hand'+h
            e1,e2=u['e1'],u['e2'];mc=m['chest'][0];Aa=s.q[F]['w'][nA][0]+wrap(a2(W['chest'][:2,0])-mc)+da/DG;Pf=S[:2]+u['l1']*np.array([C_(Aa+e1),S_(Aa+e1)]);Af=s.q[F]['w'][nF][0]+wrap(a2(W['chest'][:2,0])-mc)+(da+df)/DG;Ph=Pf+u['l2']*np.array([C_(Af+e2),S_(Af+e2)]);Ah=Af+u['ha']+dh/DG
            if wf<.999:
                gs=g('g'+h,0,st['g'+h]);rv=g('rv')>.5;gs=-gs if rv else gs;G=pc+R2(aw)@(s.d0*gs);ah=aw+u['ar']+(math.pi if rv else 0.)+g('w'+h)/DG;S2=S[:2]
                hm=g('hm'+h)      # 봉이 손안에서 도는 동안에는 손이 아래팔을 따라간다
                if hm>0:dr=G-S2;ah=ah+wrap(a2(dr)-e2+u['ha']-ah)*hm
                T=G+R2(ah)@u['wr']
                if wf>0:e=wf*wf*(3-2*wf);T=T*(1-e)+Ph*e;ah=ah+wrap(Ah-ah)*e
                d=np.linalg.norm(T-S2);L=(u['l1']+u['l2'])*.985;ov=max(0.,d-L);gv=min(ov,.20);S2=S2+(T-S2)/max(d,1e-6)*gv;s.over[v,h]=max(s.over.get((v,h),0.),ov-gv);d=np.linalg.norm(T-S2);dc=np.clip(d,abs(u['l1']-u['l2'])*1.02+1e-3,(u['l1']+u['l2'])*.999);co=(u['l1']**2+dc*dc-u['l2']**2)/(2*u['l1']*dc);th=a2(T-S2)-u['sg']*g('e'+h,0,1.)*math.acos(np.clip(co,-1,1));E9=S2+u['l1']*np.array([C_(th),S_(th)]);Aa=th-e1;Af=a2(T-E9)-e2;Pf=T-u['l2']*nz(T-E9);Ph=T;Ah=ah;S=v3(S2)
            W[nA],W[nF],W[nH]=Rz(Aa*DG),Rz(Af*DG),Rz(Ah*DG);P[nA],P[nF],P[nH]=S,v3(Pf),v3(Ph)
        for h in 'RL':   # 발: (발목 x, 들기, 발끝 들림, 땅 높이). 발바닥에서 가장 낮은 점이 땅에 닿게 발목 높이를 정한다
            u=q['f'+h];f=np.ravel(c.get('f'+h,st['f'+h]));dl=f[2]/DG-u['pit'];so=[R2(dl)@p for p in u['so']];y=f[3]+f[1]-min(p[1] for p in so);an=np.array([f[0],y]);W['ft'+h]=Rz((q['w']['ft'+h][0]+dl)*DG);P['ft'+h]=v3(an)
            hj=base+R2((m['hips'][0]+g('hips')/DG)*0.)@np.array([-.05 if h=='R' else .06,-.02]);kn=u['kn'];l2=float(np.linalg.norm(kn));l1=.60;d=an-hj;D=float(np.linalg.norm(d));b=a2(d)
            if F=='S' or v=='BA':co=(l1*l1+min(D,(l1+l2)*.999)**2-l2*l2)/(2*l1*min(D,(l1+l2)*.999));t1=b+math.acos(np.clip(co,-1,1))*g('kn'+h,0,1.);K_=hj+l1*np.array([C_(t1),S_(t1)]);dr=a2(K_-an)
            else:dr=a2(hj-an)*.6+math.pi/2*.4+g('kn'+h,0,0.)/DG
            ks=np.ravel(c.get('ks'+h,(0.,0.)))
            if ks[0]>0:dr=dr+wrap(ks[1]/DG-dr)*ks[0]
            dl=wrap(dr-a2(kn));W['sh'+h]=Rz((q['w']['sh'+h][0]+dl)*DG);P['sh'+h]=v3(an+R2(dl)@kn)
        s.raw={n:P[n][:2].copy() for n in P};s.raw['tip']=pc+R2(aw)@(s.d0*s.HL);s.raw['tail']=pc-R2(aw)@(s.d0*s.HL)
        P={n:p.copy() for n,p in P.items()}      # 앞으로 나온 조각을 올려 둔 몫(깊이 x tan18)이 뼈와 함께 돌아 어긋나는 만큼 되돌린다
        for n,zz in s.zt[v].items():e=np.array([0.,zz*math.tan(math.radians(18))]);P[n][:2]-=R2(a2(W[n][:2,0])-q['w'][n][0])@e-e
        fa=g('fall')
        if fa:   # 석상처럼 통째로 기운다: 땅의 한 점을 축으로
            Rf=Rz(fa);pv=np.array([g('fall',1),g('fall',2),0.]);k=g('wf',0,1.)
            for n in P:
                if n=='root':continue
                if n=='wpn' and k<1:continue
                if n[:2] in('sh','ft') and n[2:] in('R','L') and g('lf')>.5:continue
                W[n]=Rf@W[n];P[n]=pv+Rf@(P[n]-pv)
        Lq={};Lp={}
        for n in s.bn:
            pa=R.P[n]
            if pa is None:Lq[n]=np.eye(3);Lp[n]=np.zeros(3);continue
            Lq[n]=W[pa].T@W[n];Lp[n]=W[pa].T@(P[n]-P[pa])
        return Lq,Lp,W,P

# ================= 짜는 도구 =================
def per(k,T):k=sorted(k,key=lambda q:q[0]);return [(t-T,*r) for t,*r in k]+list(k)+[(t+T,*r) for t,*r in k]
def clip(T,ch,loop=False,lag=None,add=None):
    """조종값마다 제 열쇠를 따로 갖는다. lag: {이름:(빠르기, 감쇠)} 만큼 늦게 따라온다"""
    n=int(round(T*120))+1;t=np.arange(n)/120;o={}
    for k,q in ch.items():
        if callable(q):o[k]=np.array([np.atleast_1d(q(x)) for x in t],float);continue
        q=per(q,T) if loop and not any(abs(z[0]-T)<1e-9 for z in q) else q;o[k]=np.array([track(q,x) for x in t])
        if o[k].ndim==1:o[k]=o[k][:,None]
    for k,p in (lag or {}).items():
        if k in o:
            if loop:y=spring(o[k][:-1],1/120,*p,loop=True);o[k]=np.vstack([y,y[:1]])
            else:o[k]=spring(o[k],1/120,*p)
    if add:
        for i,x in enumerate(t):
            for k,q in add(x).items():
                if k not in o:o[k]=np.zeros((n,np.size(q)))
                w=min(o[k].shape[1],np.size(q));o[k][i,:w]+=np.ravel(q)[:w]
    return lambda x,i:{k:q[min(n-1,int(round(x*120)))] for k,q in o.items()}
def wave(T,h,A,ph,m,js=.95,grow=.6):return lambda t:np.array([A*(1-grow+grow*(j+1)/m)*S_(PI2*h*t/T-ph-j*js) for j in range(m)])
def pulse(t,a,b,c,d):return smooth((t-a)/max(b-a,1e-6))*(1-smooth((t-c)/max(d-c,1e-6)))
NJ=dict(sA=4,sB=4,cR=4,cL=4,cM=3,k0=3,k1=3,k2=3,k3=3,k4=3,pA=2,pB=2)
def bendtab(T,fns,segs,RS,NCH,dt=.1,ta=.26,tb=.14,w=.62,loop=False):
    """옷자락이 돌아가려는 모양을 때마다 굽힌다: 물결·퍼짐 + 원화가 바뀌는 순간 앞 원화의 자락 모양에서 뒤 원화의 모양으로 이어지는 굽힘"""
    cut=[(segs[i][0],segs[i-1][1],segs[i][1]) for i in range(1,len(segs)) if segs[i-1][1]!=segs[i][1]];ts=set(np.round(np.arange(0,T+1e-6,T/round(T/dt)),3).tolist())
    for c,_,_ in cut:ts={t for t in ts if abs(t-c)>.03}|{round(c-.0005,4),round(c,4),round(c-ta,3),round(c+tb,3),round(c-ta/2,3),round(c+tb/2,3)}
    ts=sorted(t for t in ts if 0<=t<=T);out={}
    for i,n in enumerate(NCH):
        m=NJ[n];V=[]
        for t in ts:
            x=np.zeros(m)
            if n in fns:x=x+np.resize(np.atleast_1d(np.asarray(fns[n](t),float)),m)
            for c,a,b in cut:
                if n[0]=='p':continue
                ra,rb_=RS[a].get(i),RS[b].get(i)
                if ra is None or rb_ is None:continue
                d=np.array([DG*wrap(q-p) for p,q in zip(ra['a'],rb_['a'])]);x=x+(w*d*smooth((t-c+ta)/ta) if t<c-1e-5 and t>=c-ta else -(1-w)*d*(1-smooth((t-c)/tb)) if c-1e-5<=t<c+tb else 0.)
            V.append(x)
        if np.abs(V).max()>.3:out[i]=[[round(float(t),4),*[round(float(q),1) for q in x]] for t,x in zip(ts,V)]
    return out
WV=dict(k0=(2.4,0.),k1=(2.0,.7),k2=(1.6,1.4),k3=(2.0,2.1),k4=(2.4,2.8),cR=(3.,.4),cL=(3.,1.6),cM=(1.8,1.),sA=(2.4,.3),sB=(2.4,1.5))
def waves(T,h,A,only=None):return {n:wave(T,h,a*A,p,NJ[n]) for n,(a,p) in WV.items() if only is None or n[0] in only}
def plus(*F):
    o={}
    for f in F:
        for n,g in f.items():
            if n in o:o[n]=(lambda a,b,m:lambda t:np.resize(np.atleast_1d(np.asarray(a(t),float)),m)+np.resize(np.atleast_1d(np.asarray(b(t),float)),m))(o[n],g,NJ[n])
            else:o[n]=g
    return o
def flare(env,**k):
    """자락 퍼짐: env(t) × {사슬: 첫 마디 각도}, 끝 마디로 갈수록 덜"""
    return {n:(lambda a,m:lambda t:env(t)*a*np.array([1-.55*j/m for j in range(m)]))(a,NJ[n]) for n,a in k.items()}
def seams(K,segs,fn,ta=.10,tb=.08):
    """원화가 바뀌는 순간 머리와 두 어깨가 튀는 만큼을 재서, 앞 칸들과 뒤 칸들에 반씩 나눠 녹인다"""
    cut=[(segs[i][0],segs[i-1][1],segs[i][1]) for i in range(1,len(segs))];J=[]
    for c,a,b in cut:
        q=fn(c,0);K.solve(a,q);A=dict(K.raw);K.solve(b,q);J.append((c,{n:K.raw[n]-A[n] for n in('head','armR','armL')}));K.jump=getattr(K,'jump',[])+[(a+'→'+b,round(c,3),{n:(np.round((K.raw[n]-A[n])*100,0)).astype(int).tolist() for n in('head','armR','handR','handL','wpn','hips','ftR','ftL')})]
    if not J:return fn
    def f(t,i):
        q=dict(fn(t,i))
        for k,(c,D) in enumerate(J):
            if i==k and t>c-ta:w=.5*smooth((t-c+ta)/ta)
            elif i==k+1 and t<c+tb:w=-.5*(1-smooth((t-c)/tb))
            else:continue
            for n,d in D.items():q['o'+n]=np.ravel(q.get('o'+n,np.zeros(2)))+d*w
        return q
    return f
def moon(vis,keys):
    """초승달: [(때, 1 밝음 · 0 원래 · -1 꺼짐)]"""
    st=lambda t:([s for a,s in keys if a<=t+1e-6] or [0])[-1];ts=sorted({round(v[0],3) for v in vis}|{round(a,3) for a,_ in keys});o=[]
    for t in ts:g=[v for v in vis if v[0]<=t+1e-6][-1];s=st(t);b=g[2][0]=='B';o.append([t,g[1]+([12 if b else 11] if s>0 else [14 if b else 13] if s<0 else []),g[2]])
    return o
Q=lambda *k:list(k)
def off(p,k):return [(t,p+x) for t,x in k]
GN=dict(R=-.035,L=.03)
# ================= 서 있기: 의장병. 숨만 얕게 쉬고, 이따금 봉을 반 바퀴 돌려 고쳐 쥔다 =================
TI=7.2
def idle(v,K):
    p=K.st[v];g=-1 if v=='B' else 1;a=p['wa'];h1,h2=2.55,4.35
    def turn(h):return [(h,0),(h+.10,5),(h+.62,-186),(h+.76,-180)]
    wa=[(0,a)]+off(a,turn(h1))+off(a-180,turn(h2))+[(TI,a-360)]
    hold=lambda x0,x1,l=.0:[(0,x0),(h1-.22+l,x0),(h1+.02+l,x1),(h1+.60+l,x1),(h1+.84+l,x0),(h2-.22+l,x0),(h2+.02+l,x1),(h2+.60+l,x1),(h2+.84+l,x0),(TI,x0)]
    ch=dict(x=lambda t:.005*S_(PI2*t/TI-.4)*g,y=lambda t:.0075*S_(PI2*3*t/TI-.3)-.002,hips=lambda t:.25*S_(PI2*t/TI)*g,chest=lambda t:(.75*S_(PI2*3*t/TI-.7)+.9*(pulse(t,h1-.1,h1+.2,h1+.45,h1+.9)+pulse(t,h2-.1,h2+.2,h2+.45,h2+.9)))*g,
        head=[(0,0),(1.2,.8*g),(h1-.2,0),(h1+.25,-2.6*g),(h1+.95,1.2*g),(h2-.1,.6*g),(h2+.25,-2.6*g),(h2+.95,1.*g),(6.4,-.6*g),(TI,0)],
        wa=wa,wx=[(0,p['wx']),(h1,p['wx']),(h1+.3,p['wx']+.03*g),(h1+.8,p['wx']),(h2,p['wx']),(h2+.3,p['wx']+.03*g),(h2+.8,p['wx']),(TI,p['wx'])],wy=lambda t:p['wy']+.006*S_(PI2*3*t/TI-.9)+.055*(pulse(t,h1-.05,h1+.25,h1+.45,h1+.8)+pulse(t,h2-.05,h2+.25,h2+.45,h2+.8)),
        rv=lambda t:1. if h1+.33<t<h2+.33 else 0.,gR=hold(p['gR'],-.02),gL=[(0,p['gL']),(TI,p['gL'])],hmR=hold(0,1.),fkL=hold(0,1.),arL=lambda t:tuple(np.array([15.,11.,-8.])*(pulse(t,h1-.10,h1+.18,h1+.45,h1+.86)+pulse(t,h2-.10,h2+.18,h2+.45,h2+.86))*g),
        shR=lambda t:(0,.006*S_(PI2*3*t/TI-.8)),shL=lambda t:(0,.006*S_(PI2*3*t/TI-1.)),hornR=lambda t:.5*S_(PI2*3*t/TI-1.6),hornL=lambda t:-.5*S_(PI2*3*t/TI-1.8),mn=lambda t:(1.4*S_(PI2*t/TI+.8),0,.004*S_(PI2*2*t/TI)))
    if v=='B':ch.update(gR=[(0,GB[0])],gL=[(0,GB[1])],hmR=[(0,0)],fkL=[(0,0)],arL=[(0,(0,0,0))],wa=[(0,a)],rv=[(0,0)],wy=lambda t:p['wy']+.006*S_(PI2*3*t/TI-.9))
    return clip(TI,ch,True),plus(waves(TI,2,.8,'kc'),waves(TI,3,.9,'s'))
GB=(-.47,.45)      # 뒤에서 볼 때: 망토 밖으로 두 손이 보이게 넓게 쥔다
# ================= 걷기: 상체는 흔들리지 않고 발만 길게. 자락과 수정 줄은 한 박자 늦게 =================
TW=1.24;AW=.41;ST=.60;VW=2*AW/(ST*TW)
def gait(a):
    """a 0 뒤꿈치 닿음 → ST 발끝 떨어짐 → 1. (앞뒤, 들기, 발끝 들림)"""
    a=a%1.
    if a<ST:u=a/ST;return 1-2*u,0.,22*(1-min(1,u/.20))**1.5-38*max(0,(u-.70)/.30)**1.6
    u=(a-ST)/(1-ST);e=u*u*(3-2*u);return -1+2*e,S_(math.pi*u**.85)**1.15,-38*(1-u)**1.6+22*max(0,(u-.45)/.55)
def walk(v,K):
    p=K.st[v];b=v=='B';g=-1 if b else 1;ph=lambda t:t/TW;w2=lambda t,q=0.:C_(2*PI2*t/TW-q)
    if v=='S':
        def foot(h,o):return lambda t:(lambda s,l,r:(-.015+AW*s,.115*l,r,GN[h]*.6))(*gait(ph(t)+o))
        ch=dict(x=lambda t:.010*S_(2*PI2*t/TW-.4),y=lambda t:-.052-.013*w2(t,.5),hips=lambda t:-1.6,chest=lambda t:-.4+.35*w2(t,1.1),head=lambda t:.9-.4*w2(t,1.5),fL=foot('L',0.),fR=foot('R',.5),sk=lambda t:-1.5+1.2*S_(PI2*t/TW),
            wx=lambda t:p['wx']+.012*S_(2*PI2*t/TW-.8),wy=lambda t:p['wy']-.044-.013*w2(t,.9),wa=lambda t:p['wa']+.55*S_(PI2*t/TW-.6),shR=lambda t:(0,.006*w2(t,1.4)),shL=lambda t:(0,.006*w2(t,1.6)),hornR=lambda t:-1.0*w2(t,1.9),hornL=lambda t:-.9*w2(t,2.1),mn=lambda t:(1.2*S_(2*PI2*t/TW-1.8),0,0))
        # 앞으로 나가는 다리 쪽 자락은 밀려 나오고, 뒤 자락은 끌린다
        f=lambda q,A,c=0.:(lambda t:np.array([.55,.85,1.])*(c+A*S_(PI2*t/TW-q)));bd=dict(k0=f(2.2,5.,-2.),k1=f(1.7,5.,-2.),k2=f(1.1,5.5),k3=f(.7,6.),k4=f(.35,6.5,1.),cR=lambda t:np.array([-3.5,-4.5,-5,-4.])+np.array([1.4,2.2,3.,3.8])*S_(2*PI2*t/TW-1.9),cL=lambda t:np.array([-3,-4,-5,-4.])+np.array([1.2,2.,2.8,3.6])*S_(2*PI2*t/TW-2.5))
        sw=lambda q,s:(lambda t:np.array([5.,3.6,3.,2.6])*S_(2*PI2*t/TW-q-np.arange(4)*.5)*s-np.array([5.,2.,1.,1.]));bd.update(sA=sw(2.1,1.),sB=sw(2.5,1.))
    else:
        s0=-1. if b else 1.
        def foot(h,o):
            f0=p['f'+h]
            def q(t):s,l,r=gait(ph(t)+o);return (f0[0]*(.80 if not b else .9)+(.0 if not b else .03*s),.085*l,f0[2]+(r*.12 if not b else -r*.35*(1 if h=='L' else .4)),f0[3]-.052*s*s0)
            return q
        ch=dict(x=lambda t:.016*S_(PI2*t/TW-.35)*g,y=lambda t:-.022-.013*w2(t,.5),hips=lambda t:.8*S_(PI2*t/TW-.3)*g,chest=lambda t:-.7*S_(PI2*t/TW-.6)*g,head=lambda t:-.4*S_(PI2*t/TW-.9)*g,fR=foot('R',.5),fL=foot('L',0.),sk=lambda t:1.4*S_(PI2*t/TW-1.)*g,
            wx=lambda t:p['wx']+.012*S_(PI2*t/TW-.9)*g,wy=lambda t:p['wy']-.018-.013*w2(t,.9),wa=lambda t:p['wa']+.8*S_(PI2*t/TW-.8)*g,shR=lambda t:(0,.007*w2(t,1.4)),shL=lambda t:(0,.007*w2(t,1.6)),hornR=lambda t:-.9*w2(t,1.9),hornL=lambda t:.9*w2(t,2.1),mn=lambda t:(1.2*S_(PI2*t/TW-1.8),0,0))
        if b:ch.update(gR=[(0,GB[0])],gL=[(0,GB[1])])
        f=lambda q,A:(lambda t:np.array([.55,.9,1.1])*A*S_(PI2*t/TW-q));bd=dict(k0=f(1.2,3.6),k1=f(1.0,3.8),k2=f(1.5,3.4),k3=f(.6,3.8),k4=f(.8,3.6),cR=lambda t:np.array([1.4,2.,2.6,3.2])*S_(PI2*t/TW-1.7),cL=lambda t:np.array([1.4,2.,2.6,3.2])*S_(PI2*t/TW-1.7),cM=lambda t:np.array([1.4,2.2,3.])*S_(PI2*t/TW-1.6))
        sw=lambda q,s:(lambda t:np.array([4.,3.,2.6,2.2])*S_(PI2*t/TW-q-np.arange(4)*.5)*s);bd.update(sA=sw(1.9,1.),sB=sw(2.2,1.))
    return clip(TW,ch,True),bd
# ================= ① 긴 찌르기: 봉을 뒤로 당겨 낮게 앉았다가, 앞손을 놓으며 팔과 봉이 한 줄이 되게 끝까지 =================
def tremble(a,b,c,d,A=1.):return lambda t:(lambda q:dict(wa=.8*A*q*S_(t*64),wx=.0035*A*q*S_(t*76),chest=.25*A*q*S_(t*58)))(pulse(t,a,b,c,d))
def bk(ch,D,names):
    """D [(때, 물러날 거리 m)] 만큼 이름난 조종값의 가로 자리를 함께 뒤로 옮긴다(무기 끝이 영웅을 지나치지 않고 영웅에게 닿게)"""
    f=lambda t:float(np.interp(t,[d[0] for d in D],[d[1] for d in D]))
    for n in names:
        q=list(ch[n]);ts=[z[0] for z in q];q+=[(d[0],track(ch[n],d[0])) for d in D if min(abs(d[0]-t) for t in ts)>.035];o=[]
        for t,c in sorted(q,key=lambda z:z[0]):
            c=np.atleast_1d(np.asarray(c,float)).copy();c[0]-=f(t);o.append((t,tuple(c) if len(c)>1 else float(c[0])))
        ch[n]=o
    return ch
def atk1(v,K):
    T=1.76;p=K.st[v];m=dict(snap=.70,hit=HIT);a0=p['wa']
    if v=='S':
        A=K.st['SA'];L=K.st['SR'];c0,c1,c2,c3=.27,.79,1.30,1.53;k=lambda n,d=0.:A[n]+d;sg=[(0,'S',VIS['S']),(c0,'SR',VIS['SR']),(c1,'SA',VIS['SA']),(c2,'SR',VIS['SR']),(c3,'S',VIS['S'])];fr,fl=p['fR'],p['fL'];wd=1.13
        ch=dict(x=[(0,0),(.12,.03),(.30,-.08),(.56,-.215),(.70,-.215),(c1,-.10),(HIT,k('x',-.25)),(.98,k('x',-.22)),(1.20,k('x',-.24)),(c2,-.02),(c3,.0),(T,0)],y=[(0,0),(.12,.014),(.30,-.20),(.56,-.315),(.70,-.325),(c1,-.30),(HIT,k('y',-.03)),(.98,k('y',-.06)),(1.20,k('y',-.03)),(c2,-.27),(c3,-.05),(1.66,.006),(T,0)],
            hips=[(0,0),(.12,-2),(.34,3),(.60,5),(.70,4),(c1,-19),(HIT,k('hips',0)),(.98,k('hips',-3)),(1.20,k('hips',0)),(c2,-10),(c3,-1),(T,0)],chest=[(0,0),(.12,-2),(.34,4),(.60,9),(.71,8.5),(c1,-2),(HIT,k('chest',-4)),(.98,k('chest',-7)),(1.20,k('chest',-5)),(c2,0),(c3,1),(T,0)],head=[(0,0),(.14,2),(.36,-5),(.60,-9),(.72,-8),(c1,10),(HIT,k('head',0)),(1.0,k('head',-4)),(1.22,k('head',1)),(c2,6),(c3,-2),(T,0)],
            wx=[(0,p['wx']),(.12,p['wx']+.05),(.34,-.20),(.56,-.46),(.70,-.49),(c1,.56),(HIT,wd-.40),(.98,wd-.36),(1.20,wd-.39),(c2,.42),(c3,.12),(T,p['wx'])],wy=[(0,p['wy']),(.12,p['wy']+.03),(.34,1.16),(.56,1.17),(.70,1.165),(c1,1.01),(HIT,.83),(.98,.79),(1.20,.81),(c2,.95),(c3,1.05),(T,p['wy'])],
            wa=[(0,a0),(.12,a0+3),(.34,-14),(.56,-13),(.70,-11),(c1,-28),(HIT,-35.),(.98,-39),(1.20,-37),(c2,-24),(c3,-6),(T,a0)],
            gR=[(0,p['gR']),(.34,-.30),(.70,-.33),(c1,-.24),(HIT,-.225),(1.20,-.225),(c2,-.26),(c3,p['gR']),(T,p['gR'])],gL=[(0,p['gL']),(.34,.30),(.68,.34),(c1,.10),(HIT,.0),(c2,.10),(c3,p['gL']),(T,p['gL'])],fkL=[(0,0),(.735,0),(.79,1),(1.24,1),(1.44,0),(T,0)],arL=[(0,(0,0,0)),(.7,(0,0,0)),(c1,(-30,-22,0)),(1.1,(-38,-26,0)),(1.3,(-20,-12,0)),(1.5,(0,0,0)),(T,(0,0,0))],
            fR=[(0,fr),(.16,(fr[0],.0,-10,GN['R'])),(.27,(-.36,.045,-8,GN['R'])),(.36,(-.44,0,0,GN['R'])),(.70,(-.47,0,0,GN['R'])),(HIT,(-.90,0,-14,GN['R'])),(1.20,(-.90,0,-14,GN['R'])),(1.36,(-.52,.05,-20,GN['R'])),(1.54,(-.27,.03,-6,GN['R'])),(1.64,fr),(T,fr)],
            fL=[(0,fl),(.20,(fl[0],0,0,GN['L'])),(.36,(.23,0,0,GN['L'])),(.68,(.23,0,0,GN['L'])),(.74,(.38,.045,5,GN['L'])),(c1,(.53,.028,3,GN['L'])),(HIT,(.56,0,0,GN['L'])),(1.20,(.56,0,0,GN['L'])),(1.33,(.50,.08,10,GN['L'])),(1.50,(.26,.03,4,GN['L'])),(1.60,fl),(T,fl)],
            ksL=[(0,(0,90)),(.22,(0,90)),(.40,(1,107)),(.69,(1,110)),(.745,(1,115)),(c1-.002,(1,112)),(c1,(0,90)),(c2-.002,(0,90)),(c2,(1,112)),(1.44,(.6,100)),(1.52,(0,90)),(T,(0,90))],
            hornR=[(0,0),(.4,-1.5),(.70,-1),(c1,5),(HIT,7),(.95,-5),(1.08,3),(1.22,0),(T,0)],hornL=[(0,0),(.4,-1.5),(.70,-1),(c1,5),(HIT,7),(.96,-5),(1.10,3),(1.24,0),(T,0)],sk=[(0,0),(.4,3),(.7,3),(c1,-6),(HIT,0),(1.2,0),(c2,-2),(T,0)])
        bk(ch,[(0,0),(.16,0),(.36,.16),(.56,.34),(c1,.40),(1.22,.40),(1.36,.26),(1.52,.09),(1.66,0),(T,0)],('x','wx','fR','fL'))
        bd=plus(waves(T,1,.4,'kc'),dict(sA=lambda t:np.array([1,.6,.5,.5])*(14*pulse(t,.2,.4,.62,.74)-10*pulse(t,1.24,1.34,1.42,1.62)),sB=lambda t:np.array([1,.6,.5,.5])*(12*pulse(t,.2,.4,.62,.74)-10*pulse(t,1.24,1.34,1.42,1.62)),cR=lambda t:np.array([5,5,4,4.])*pulse(t,.22,.5,.66,.76)*1.,cL=lambda t:np.array([5,5,4,4.])*pulse(t,.22,.5,.66,.76)))
        return T,sg,clip(T,ch,lag=dict(head=(8.,.75)),add=tremble(.44,.56,.68,.74)),m,bd,{}
    if v=='F':      # 앞: 봉을 어깨 위로 비껴 당겼다가, 보는 사람 쪽으로 큰 날을 내지른다
        A=K.st['FA'];c1,c2=.785,1.34;k=lambda n,d=0.:A[n]+d;fr,fl=p['fR'],p['fL'];Fr,Fl=A['fR'],A['fL'];sg=[(0,'F',VIS['F']),(c1,'FA',VIS['FA']),(c2,'F',VIS['F'])]
        ch=dict(x=[(0,0),(.12,.02),(.40,-.07),(.62,-.09),(.71,-.085),(c1,0),(HIT,k('x',.01)),(1.2,k('x',0)),(c2,0),(T,0)],y=[(0,0),(.12,.012),(.40,-.10),(.62,-.13),(.71,-.13),(c1,-.05),(HIT,k('y',-.05)),(.98,k('y',-.085)),(1.18,k('y',-.05)),(c2,-.10),(1.52,.01),(T,0)],
            hips=[(0,0),(.40,3),(.62,4),(.71,3.5),(c1,0),(HIT,-1.5),(1.2,-1),(c2,0),(T,0)],chest=[(0,0),(.40,3),(.62,5),(.71,4.5),(c1,-2),(HIT,-3),(1.,-4),(1.2,-2.5),(c2,0),(T,0)],head=[(0,0),(.40,-5),(.62,-8),(.71,-7),(c1,2),(HIT,3),(1.02,4),(1.24,1),(c2,0),(T,0)],hd=[(0,(0,0)),(.4,(0,-.01)),(.7,(.0,-.025)),(c1,(0,-.05)),(HIT,(0,-.07)),(1.,(0,-.085)),(1.2,(0,-.06)),(c2,(0,-.02)),(T,(0,0))],
            wx=[(0,p['wx']),(.12,p['wx']+.03),(.40,-.13),(.62,-.20),(.71,-.19),(c1,-.02),(HIT,k('wx',-.12)),(.98,k('wx',-.13)),(1.2,k('wx',-.12)),(c2,.0),(1.54,p['wx']),(T,p['wx'])],wy=[(0,p['wy']),(.12,p['wy']-.03),(.40,1.42),(.62,1.50),(.71,1.49),(c1,1.42),(HIT,k('wy',-.16)),(.98,k('wy',-.21)),(1.2,k('wy',-.16)),(c2,1.16),(1.54,p['wy']),(T,p['wy'])],
            wa=[(0,a0),(.12,a0+3),(.40,-24),(.62,-31),(.71,-32),(c1,-46),(HIT,-63),(.98,-68),(1.2,-62),(c2,-34),(1.54,a0+1),(T,a0)],
            gR=[(0,p['gR']),(c1-.001,p['gR']),(c1,k('gR')),(c2-.001,k('gR')),(c2,p['gR']),(T,p['gR'])],gL=[(0,p['gL']),(c1-.001,p['gL']),(c1,k('gL')),(c2-.001,k('gL')),(c2,p['gL']),(T,p['gL'])],
            fR=[(0,fr),(.7,fr),(c1,(fr[0],.0,fr[2],.02)),(HIT,Fr),(1.2,Fr),(c2,(-.20,.03,fr[2],.04)),(1.5,fr),(T,fr)],fL=[(0,fl),(.2,fl),(.36,(fl[0],.0,fl[2],.04)),(.70,(fl[0],.05,fl[2],.04)),(c1,(.09,.10,Fl[2],.0)),(HIT,Fl),(1.2,Fl),(1.30,(.09,.05,Fl[2],.0)),(c2,(.09,.05,fl[2],.0)),(1.5,fl),(T,fl)],
            hornR=[(0,0),(.70,1.5),(c1,-3),(HIT,-5),(.96,4),(1.1,-2),(1.25,0),(T,0)],hornL=[(0,0),(.70,-1.5),(c1,3),(HIT,5),(.96,-4),(1.1,2),(1.25,0),(T,0)])
        bd=plus(waves(T,1,.4,'kc'),flare(lambda t:pulse(t,.77,.86,1.0,1.34)-.4*pulse(t,.2,.45,.66,.76),cR=-13,cL=13,k0=-5,k4=5),flare(lambda t:pulse(t,.78,.87,.93,1.16)-.45*pulse(t,.94,1.06,1.1,1.34),sA=-34,sB=34))
        return T,sg,clip(T,ch,lag=dict(head=(8.,.75)),add=tremble(.46,.58,.69,.75)),m,bd,dict(wpn=[[0,1],[c1-.001,1],[c1,.80],[HIT,1.06],[.98,1.12],[1.2,1.04],[c2-.001,.90],[c2,1],[T,1]],hips=[[0,1],[.5,.985],[.72,.98],[c1,1.02],[HIT,1.06],[.98,1.07],[1.2,1.045],[c2,1.01],[1.54,1]])
    # 뒤: 봉을 몸 앞쪽(보는 사람 쪽 왼편)으로 당겼다가, 저쪽 위로 길게 내지른다. 봉 끝이 어깨 너머로 솟는다
    A=K.st['BA'];c1,c2=.785,1.34;k=lambda n,d=0.:A[n]+d;fr,fl=p['fR'],p['fL'];Fr,Fl=A['fR'],A['fL'];sg=[(0,'B',VIS['B']),(c1,'BA',VIS['BA']),(c2,'B',VIS['B'])]
    ch=dict(x=[(0,0),(.12,.03),(.40,-.10),(.62,-.15),(.71,-.14),(c1,.02),(HIT,.10),(.98,.125),(1.2,.10),(c2,.03),(T,0)],y=[(0,0),(.12,.012),(.40,-.11),(.62,-.15),(.71,-.15),(c1,-.09),(HIT,k('y',.015)),(.98,k('y',-.015)),(1.2,k('y',.015)),(c2,-.09),(1.54,.008),(T,0)],
        hips=[(0,0),(.4,4),(.62,6),(.71,5),(c1,-6),(HIT,-10),(.98,-12),(1.2,-9),(c2,-3),(T,0)],chest=[(0,0),(.4,4),(.62,7),(.71,6),(c1,-4),(HIT,-7),(.98,-9),(1.2,-6),(c2,-2),(T,0)],head=[(0,0),(.4,-5),(.62,-8),(.71,-7),(c1,4),(HIT,6),(1.0,4),(1.2,5),(c2,2),(T,0)],
        wx=[(0,p['wx']),(.12,p['wx']+.03),(.40,-.30),(.62,-.52),(.71,-.52),(c1,.20),(HIT,.60),(.98,.64),(1.2,.58),(c2,.20),(1.56,p['wx']),(T,p['wx'])],wy=[(0,p['wy']),(.12,p['wy']),(.40,1.16),(.62,1.14),(.71,1.15),(c1,1.50),(HIT,1.72),(.98,1.74),(1.2,1.69),(c2,1.28),(1.56,p['wy']),(T,p['wy'])],
        wa=[(0,a0),(.12,a0-3),(.40,16),(.62,24),(.71,25),(c1,29),(HIT,32),(.98,33),(1.2,31),(c2,14),(1.56,a0-1),(T,a0)],gR=[(0,GB[0]),(.4,-.30),(.7,-.10),(c1,-.24),(HIT,-.40),(1.2,-.40),(1.5,GB[0]),(T,GB[0])],gL=[(0,GB[1]),(.4,.36),(.7,.42),(c1,.12),(HIT,.02),(1.2,.02),(1.5,GB[1]),(T,GB[1])],
        fR=[(0,fr),(.2,fr),(.34,(-.32,.03,fr[2],fr[3])),(.5,(-.34,0,fr[2],fr[3])),(.72,(-.34,0,fr[2],fr[3])),(c1,(-.44,0,-8,.02)),(HIT,Fr),(1.2,Fr),(c2,(-.38,.04,-8,.0)),(1.54,fr),(T,fr)],fL=[(0,fl),(.68,fl),(.74,(.22,.06,6,.02)),(c1,(.28,.08,6,.0)),(HIT,Fl),(1.2,Fl),(c2,(.26,.06,4,.02)),(1.52,fl),(T,fl)],
        hornR=[(0,0),(.70,-1.5),(c1,4),(HIT,6),(.96,-4),(1.1,2),(1.25,0),(T,0)],hornL=[(0,0),(.70,-1.5),(c1,4),(HIT,6),(.96,-4),(1.1,2),(1.25,0),(T,0)])
    bd=plus(waves(T,1,.4,'kc'),dict(cM=lambda t:np.array([-9,-8,-7.])*pulse(t,.78,.90,1.05,1.4)+np.array([5,5,4.])*pulse(t,.2,.5,.66,.76),cR=lambda t:np.array([-12,-9,-7,-6.])*pulse(t,.78,.90,1.05,1.4)+np.array([5,5,4,4.])*pulse(t,.2,.5,.66,.76),cL=lambda t:np.array([-12,-9,-7,-6.])*pulse(t,.78,.90,1.05,1.4)+np.array([5,5,4,4.])*pulse(t,.2,.5,.66,.76),sA=lambda t:np.array([1,.6,.5,.5])*(-26*pulse(t,.77,.86,.94,1.2)+12*pulse(t,.2,.45,.66,.76)),sB=lambda t:np.array([1,.6,.5,.5])*(-26*pulse(t,.77,.86,.94,1.2)+12*pulse(t,.2,.45,.66,.76))))
    return T,sg,clip(T,ch,lag=dict(head=(8.,.75)),add=tremble(.46,.58,.69,.75)),m,bd,{}
# ================= ② 풍차 내려 베기: 머리 위에서 한 바퀴 돌린 봉을 반대쪽 날로 비스듬히 =================
def atk2(v,K):
    T=2.04;p=K.st[v];a0=p['wa'];m=dict(snap=.72,hit=HIT);fr,fl=p['fR'],p['fL'];b=v=='B';g=1.;c1=.79;c2,c3=1.42,1.70
    # 봉: 올라가며 반 바퀴 → 머리 위에서 한 바퀴 → 내려 베며 멎고, 거두며 반 바퀴를 마저 돌아 제자리(두 바퀴)
    e={'S':-38.,'F':-65.,'B':-32.}[v];up={'S':(.02,2.46),'F':(.02,2.34),'B':(.04,2.50)}[v];hx={'S':(.62,.91),'F':(-.07,.92),'B':(.44,1.36)}[v]
    wa=[(0,a0),(.12,a0+7),(.36,-168),(.50,-300),(.70,-512),(.745,-492),(HIT,-540+e),(.96,-540+e-7),(1.22,-540+e-4),(1.36,-540+e),(1.62,-702),(1.74,-723),(1.86,-720),(T,-720+a0)]
    lift=1 if v=='S' else .8
    wx=[(0,p['wx']),(.12,p['wx']-.02),(.34,up[0]+.10),(.48,up[0]),(.72,up[0]-.04),(c1,(up[0]*.45+hx[0]*.55)+.10),(HIT,hx[0]),(.96,hx[0]+.03),(1.22,hx[0]),(c2,hx[0]*.55),(c3,p['wx']+.02),(T,p['wx'])];wy=[(0,p['wy']),(.12,p['wy']-.05),(.34,up[1]-.35),(.48,up[1]),(.72,up[1]+.03),(c1,up[1]-.42),(HIT,hx[1]),(.96,hx[1]-.06),(1.22,hx[1]-.02),(c2,1.14),(c3,p['wy']+.03),(T,p['wy'])]
    gr,gl=(GB if b else (p['gR'],p['gL']))
    ch=dict(wa=wa,wx=wx,wy=wy,rv=lambda t:1. if .30<t<1.60 else 0.,gR=[(0,gr),(.10,gr),(.26,0),(.72,0),(c1,-.20),(HIT,-.30),(1.30,-.30),(1.50,0),(1.68,0),(1.88,gr),(T,gr)],gL=[(0,gl),(.70,.0),(HIT,.10),(1.30,.12),(1.80,gl),(T,gl)],hmR=[(0,0),(.12,0),(.26,1),(.73,1),(c1,.35),(HIT,0),(1.36,0),(1.50,1),(1.68,1),(1.86,0),(T,0)],hmL=[(0,0),(.70,1),(c1,.35),(HIT,0),(T,0)],
        fkL=[(0,0),(.08,0),(.24,1),(.64,1),(.76,0),(1.34,0),(1.48,1),(1.68,1),(1.88,0),(T,0)],arL=[(0,(0,0,0)),(.26,(46,30,0)),(.50,(74,44,0)),(.70,(96,50,0)),(1.30,(20,10,0)),(1.55,(26,16,0)),(1.85,(0,0,0)),(T,(0,0,0))])
    if v=='S':
        L=K.st['SR'];sg=[(0,'S',VIS['S']),(c1,'SR',VIS['SR']),(c3-.14,'S',VIS['S'])];c3_=c3-.14
        ch.update(x=[(0,0),(.12,-.02),(.40,-.05),(.70,-.09),(c1,.02),(HIT,.13),(.96,.17),(1.24,.13),(c2,.10),(c3,.02),(T,0)],y=[(0,0),(.12,-.05),(.40,.045),(.70,.055),(c1,-.10),(HIT,-.30),(.96,-.345),(1.24,-.30),(c2,-.25),(c3_,-.09),(1.78,.008),(T,0)],hips=[(0,0),(.12,-2),(.40,3),(.70,7),(c1,-6),(HIT,-14),(.96,-17),(1.24,-13),(c2,-8),(c3,0),(T,0)],chest=[(0,0),(.12,-3),(.40,3),(.70,8),(c1,-4),(HIT,-11),(.96,-14),(1.24,-10),(c2,-5),(c3,1),(T,0)],head=[(0,0),(.12,3),(.40,2),(.70,-4),(c1,8),(HIT,12),(1.0,17),(1.26,11),(c2,6),(c3,-2),(T,0)],
            fR=[(0,fr),(.70,fr),(c1,(-.22,0,-6,GN['R'])),(HIT,(-.24,0,-16,GN['R'])),(1.24,(-.24,0,-16,GN['R'])),(1.44,(-.25,.02,-12,GN['R'])),(1.62,(-.24,0,-4,GN['R'])),(1.72,fr),(T,fr)],fL=[(0,fl),(.62,(fl[0],0,0,GN['L'])),(.72,(.24,.09,8,GN['L'])),(c1,(.30,.10,12,GN['L'])),(HIT,(.42,0,0,GN['L'])),(1.24,(.42,0,0,GN['L'])),(1.40,(.40,.06,8,GN['L'])),(1.60,(fl[0]+.03,.01,2,GN['L'])),(1.70,fl),(T,fl)],
            ksL=[(0,(0,90)),(.70,(0,90)),(c1,(1,112)),(HIT,(1,116)),(1.24,(1,116)),(1.42,(1,106)),(1.56,(0,90)),(T,(0,90))],
            shR=[(0,(0,0)),(.36,(.02,.05)),(.70,(.03,.07)),(c1,(.04,.02)),(HIT,(0,0)),(T,(0,0))],shL=[(0,(0,0)),(.70,(0,.05)),(c1,(0,.02)),(HIT,(0,0)),(T,(0,0))],hornR=[(0,0),(.4,-2),(.7,-3),(c1,5),(HIT,8),(.95,-6),(1.08,3),(1.24,0),(T,0)],hornL=[(0,0),(.4,-2),(.7,-3),(c1,5),(HIT,8),(.96,-6),(1.1,3),(1.26,0),(T,0)],sk=[(0,0),(.7,3),(c1,-5),(1.0,2),(1.4,0),(T,0)])
        bk(ch,[(0,0),(.40,0),(.62,.0),(.74,.14),(HIT,.28),(1.24,.28),(1.42,.17),(1.60,.05),(1.74,0),(T,0)],('x','wx','fR','fL'))
        bd=plus(waves(T,1,.4,'kc'),dict(sA=lambda t:np.array([1,.6,.5,.5])*(18*pulse(t,.76,.83,.88,1.0)-22*pulse(t,.88,.98,1.04,1.34)),sB=lambda t:np.array([1,.6,.5,.5])*(18*pulse(t,.76,.83,.88,1.0)-22*pulse(t,.88,.98,1.04,1.34)),cR=lambda t:np.array([-9,-8,-7,-6.])*pulse(t,.76,.88,1.02,1.4)+np.array([-4,-3,-3,-3.])*pulse(t,.2,.5,.68,.76),cL=lambda t:np.array([-9,-8,-7,-6.])*pulse(t,.76,.88,1.02,1.4)))
        gw={}
    elif v=='F':
        A=K.st['FA'];Fr,Fl=A['fR'],A['fL'];sg=[(0,'F',VIS['F']),(c1,'FA',VIS['FA']),(c2,'F',VIS['F'])];ch['wa']=[(0,a0),(.12,a0+7),(.36,-168),(.50,-300),(.70,-512+180),(.745,-492+180),(HIT,-360+e),(.96,-360+e-6),(1.22,-360+e-3),(c2,-360-24),(1.66,-358),(1.80,-360),(T,-360+a0)]
        ch['wa']=[(0,a0),(.12,a0+7),(.36,-120),(.54,-236),(.70,-330),(.745,-322),(HIT,-360+e),(.96,-360+e-6),(1.22,-360+e-3),(c2,-360-34),(1.66,-358),(1.80,-360),(T,-360+a0)]
        ch.update(rv=[(0,0)],gR=[(0,gr),(.10,gr),(.26,0),(.72,0),(c1-.001,-.12),(c1,A['gR']),(c2-.001,A['gR']),(c2,gr),(T,gr)],gL=[(0,gl),(.70,.12),(c1-.001,.12),(c1,A['gL']),(c2-.001,A['gL']),(c2,gl),(T,gl)],hmR=[(0,0),(.12,0),(.26,1),(.73,1),(c1-.001,.4),(c1,0),(T,0)],hmL=[(0,0),(.70,1),(c1-.001,.4),(c1,0),(T,0)],fkL=[(0,0),(.08,0),(.24,1),(.64,1),(.76,0),(T,0)],arL=[(0,(0,0,0)),(.26,(46,40,0)),(.50,(80,60,0)),(.70,(110,60,0)),(1.,(0,0,0)),(T,(0,0,0))],arR=[(0,(0,0,0))],
            x=[(0,0),(.4,-.02),(.7,-.03),(c1,0),(HIT,A['x']+.01),(1.24,A['x']),(c2,0),(T,0)],y=[(0,0),(.12,-.05),(.40,.05),(.70,.06),(c1,-.03),(HIT,A['y']-.07),(.96,A['y']-.11),(1.24,A['y']-.07),(c2,-.10),(c3,.01),(T,0)],hips=[(0,0),(.7,1),(HIT,-1),(c2,0),(T,0)],chest=[(0,0),(.4,1),(.7,2),(c1,-2),(HIT,-4),(.98,-5),(1.24,-3),(c2,0),(T,0)],head=[(0,0),(.4,0),(.7,3),(c1,0),(HIT,2),(1.0,4),(1.24,2),(c2,0),(T,0)],hd=[(0,(0,0)),(.4,(0,.0)),(.7,(0,-.02)),(c1,(0,-.05)),(HIT,(0,-.08)),(1.,(0,-.095)),(1.24,(0,-.07)),(c2,(0,-.02)),(T,(0,0))],
            fR=[(0,fr),(.7,fr),(c1,(fr[0],.0,fr[2],.02)),(HIT,Fr),(1.24,Fr),(c2,(-.20,.03,fr[2],.04)),(1.6,fr),(T,fr)],fL=[(0,fl),(.62,fl),(.70,(fl[0],.06,fl[2],.03)),(c1,(.09,.10,Fl[2],.0)),(HIT,Fl),(1.24,Fl),(1.36,(.09,.05,Fl[2],.0)),(c2,(.09,.05,fl[2],.0)),(1.6,fl),(T,fl)],hornR=[(0,0),(.70,2),(c1,-3),(HIT,-6),(.96,5),(1.1,-2),(1.25,0),(T,0)],hornL=[(0,0),(.70,-2),(c1,3),(HIT,6),(.96,-5),(1.1,2),(1.25,0),(T,0)])
        bd=plus(waves(T,1,.4,'kc'),flare(lambda t:pulse(t,.77,.86,1.0,1.4),cR=-13,cL=13,k0=-5,k4=5),flare(lambda t:pulse(t,.80,.90,.96,1.2)-.45*pulse(t,.98,1.1,1.14,1.4)-.35*pulse(t,.3,.5,.66,.78),sA=-32,sB=32));gw=dict(wpn=[[0,1],[c1-.001,1],[c1,.84],[HIT,1.04],[.98,1.10],[1.2,1.04],[c2-.001,.90],[c2,1],[T,1]],hips=[[0,1],[.5,.985],[.72,.98],[c1,1.02],[HIT,1.06],[.98,1.07],[1.2,1.045],[c2,1.01],[1.6,1]])
    else:
        A=K.st['BA'];Fr,Fl=A['fR'],A['fL'];sg=[(0,'B',VIS['B']),(c1,'BA',VIS['BA']),(c2,'B',VIS['B'])]
        ch.update(x=[(0,0),(.4,-.03),(.70,-.06),(c1,.04),(HIT,.10),(.96,.12),(1.24,.10),(c2,.04),(T,0)],y=[(0,0),(.12,-.05),(.40,.045),(.70,.055),(c1,-.05),(HIT,A['y']-.03),(.96,A['y']-.07),(1.24,A['y']-.02),(c2,-.10),(c3,.008),(T,0)],hips=[(0,0),(.4,2),(.70,4),(c1,-5),(HIT,-9),(.96,-11),(1.24,-8),(c2,-3),(T,0)],chest=[(0,0),(.4,3),(.70,6),(c1,-4),(HIT,-9),(.96,-11),(1.24,-8),(c2,-3),(T,0)],head=[(0,0),(.4,1),(.70,-3),(c1,3),(HIT,6),(1.,8),(1.24,5),(c2,2),(T,0)],
            fR=[(0,fr),(.72,fr),(c1,(-.40,0,-8,.02)),(HIT,Fr),(1.24,Fr),(c2,(-.36,.04,-8,.0)),(1.62,fr),(T,fr)],fL=[(0,fl),(.66,fl),(.73,(.22,.07,6,.02)),(c1,(.28,.09,6,.0)),(HIT,Fl),(1.24,Fl),(c2,(.26,.06,4,.02)),(1.60,fl),(T,fl)],hornR=[(0,0),(.70,-2),(c1,4),(HIT,7),(.96,-5),(1.1,2),(1.25,0),(T,0)],hornL=[(0,0),(.70,-2),(c1,4),(HIT,7),(.96,-5),(1.1,2),(1.25,0),(T,0)])
        bd=plus(waves(T,1,.4,'kc'),dict(cM=lambda t:np.array([-8,-7,-6.])*pulse(t,.78,.90,1.05,1.4),cR=lambda t:np.array([-10,-8,-7,-6.])*pulse(t,.78,.90,1.05,1.4),cL=lambda t:np.array([-10,-8,-7,-6.])*pulse(t,.78,.90,1.05,1.4),sA=lambda t:np.array([1,.6,.5,.5])*(18*pulse(t,.76,.83,.88,1.0)-20*pulse(t,.88,.98,1.04,1.34)),sB=lambda t:np.array([1,.6,.5,.5])*(18*pulse(t,.76,.83,.88,1.0)-20*pulse(t,.88,.98,1.04,1.34))));gw={}
    return T,sg,clip(T,ch,lag=dict(head=(8.,.75))),m,bd,gw
# ================= ③ 시전: 봉을 가슴 앞에 세워 멈추면 수정 줄이 떠올라 원을 그리고 초승달이 밝아진다 =================
def cast(v,K):
    T=2.30;p=K.st[v];a0=p['wa'];m=dict(snap=.90,hit=REL);b=v=='B';hx,hy={'S':(.19,1.50),'F':(.17,1.58),'B':(.05,1.94)}[v];gr,gl=(GB if b else (p['gR'],p['gL']));q=.55 if v!='S' else 1.
    ch=dict(x=[(0,0),(.14,.015*q),(.44,-.03*q),(.90,-.035*q),(REL,-.01*q),(1.1,-.04*q),(1.5,-.02*q),(2.0,0),(T,0)],y=[(0,0),(.14,-.03),(.44,.012),(.84,.004),(.92,-.035),(REL,.045),(1.14,.03),(1.5,.012),(1.8,-.018),(2.08,.004),(T,0)],hips=[(0,0),(.44,1.5*q),(.92,1*q),(REL,2.*q),(1.5,1*q),(2.,0),(T,0)],chest=[(0,0),(.14,-3*q),(.44,3*q),(.84,2.*q),(.92,-1.5*q),(REL,6*q),(1.16,5*q),(1.5,3*q),(1.85,-2*q),(2.1,.5*q),(T,0)],head=[(0,0),(.16,2*q),(.46,-3*q),(.84,-4*q),(.92,-6*q),(REL,5*q),(1.2,4*q),(1.55,1*q),(1.9,-2*q),(T,0)],
        wx=[(0,p['wx']),(.14,p['wx']-.02),(.44,hx),(.92,hx),(REL,hx+.02*q),(1.4,hx),(1.86,p['wx']+.02),(T,p['wx'])],wy=[(0,p['wy']),(.14,p['wy']-.05),(.44,hy+.02),(.54,hy),(.84,hy),(.92,hy-.07),(REL,hy+.15),(1.14,hy+.11),(1.44,hy+.05),(1.86,p['wy']-.02),(2.1,p['wy']+.01),(T,p['wy'])],
        wa=[(0,a0),(.14,a0-6),(.42,94),(.52,89),(.60,90),(1.46,90),(1.84,a0-3),(2.02,a0+1),(T,a0)],gR=[(0,gr),(.14,gr),(.44,-.24),(1.46,-.24),(1.84,gr),(T,gr)],gL=[(0,gl),(.14,gl),(.44,.12),(1.46,.12),(1.84,gl),(T,gl)],hornR=[(0,0),(.5,0),(.92,-2),(REL,5),(1.1,-3),(1.24,1.5),(1.4,0),(T,0)],hornL=[(0,0),(.5,0),(.92,2),(REL,-5),(1.1,3),(1.24,-1.5),(1.4,0),(T,0)],mn=[(0,(0,0,0)),(.5,(0,0,0)),(.9,(-8,0,.015)),(REL,(4,0,.03)),(1.4,(0,0,.015)),(1.9,(0,0,0)),(T,(0,0,0))],
        shR=[(0,(0,0)),(.44,(.02,0)),(REL,(.02,.03)),(1.5,(.01,0)),(1.9,(0,0)),(T,(0,0))],shL=[(0,(0,0)),(.44,(-.02,0)),(REL,(-.02,.03)),(1.5,(-.01,0)),(1.9,(0,0)),(T,(0,0))])
    if b:ch.update(gR=[(0,gr),(.14,gr),(.44,-.62),(1.46,-.62),(1.84,gr),(T,gr)],gL=[(0,gl),(.14,gl),(.44,-.30),(1.46,-.30),(1.84,gl),(T,gl)])
    ri=lambda t:smooth((t-.30)/.42)*(1-smooth((t-1.36)/.46))      # 떠오름
    def ring(s):      # 줄마다 바깥으로 떠올라 끝이 머리 위로 말리며 둥글게 돈다
        def f(t):u=ri(t);w=PI2*(t-.35)/.92;x=pulse(t,.93,.99,1.06,1.3);return s*(u*np.array([-92+17*S_(w),-27+13*S_(w-.9),-27+13*S_(w-1.7),-20+12*S_(w-2.4)])+x*np.array([16,12,10,8.]))
        return f
    bd=plus(waves(T,1,.5,'kc'),dict(sA=ring(1.),sB=ring(-1.)),flare(lambda t:pulse(t,.95,1.02,1.14,1.5)-.35*pulse(t,.78,.90,.93,.97),cR=-13 if v!='S' else -10,cL=13 if v!='S' else 6,cM=0,k0=-6,k1=-3,k3=3,k4=6))
    return T,[(0,v,VIS[v])],clip(T,ch,lag=dict(head=(8.,.75)),add=lambda t:(lambda q:dict(wx=.0022*q*S_(t*70),head=.25*q*S_(t*58)))(pulse(t,.55,.75,.90,.96))),m,bd,dict(moon=[[0,1],[.5,1],[.90,1.05],[REL,1.17],[1.1,1.12],[1.5,1.04],[1.9,1],[T,1]])
# ================= 맞음: 봉을 비스듬히 들어 막으며 뒤로 한 걸음, 수정 줄이 튄다 =================
def hit(v,K):
    T=.64;p=K.st[v];b=v=='B';g=-1 if b else 1;k=1. if v=='S' else .6;a0=p['wa'];fr,fl=p['fR'],p['fL'];gr,gl=(GB if b else (p['gR'],p['gL']))
    ch=dict(x=[(0,0),(.05,-.07*k*g),(.15,-.15*k*g),(.32,-.13*k*g),(.50,-.02*k*g),(T,0)],y=[(0,0),(.05,-.02),(.16,-.055),(.32,-.03),(.50,.006),(T,0)],hips=[(0,0),(.05,4*k*g),(.16,3*k*g),(.36,-1*k*g),(T,0)],chest=[(0,0),(.05,8*k*g),(.15,6*k*g),(.34,-3*k*g),(.5,1*k*g),(T,0)],head=[(0,0),(.045,15*k*g),(.14,2*k*g),(.32,-6*k*g),(.5,1.5*k*g),(T,0)],
        wx=[(0,p['wx']),(.05,p['wx']+.03*k*g),(.15,p['wx']-.02*k*g),(.34,p['wx']-.03*k*g),(T,p['wx'])],wy=[(0,p['wy']),(.05,p['wy']+.12),(.14,p['wy']+.20),(.34,p['wy']+.06),(.5,p['wy']-.01),(T,p['wy'])],wa=[(0,a0),(.05,a0+15*g),(.14,a0+24*g),(.34,a0+6*g),(.5,a0-2*g),(T,a0)],gR=[(0,gr)],gL=[(0,gl)],hornR=[(0,0),(.05,9),(.13,-8),(.22,5),(.32,-2),(T,0)],hornL=[(0,0),(.05,9),(.14,-8),(.24,5),(.34,-2),(T,0)],mn=[(0,(0,0,0)),(.06,(-5*g,0,0)),(.18,(3*g,0,0)),(.36,(0,0,0)),(T,(0,0,0))],sk=[(0,0),(.06,-4*g),(.2,4*g),(.4,-1*g),(T,0)])
    if v=='S':ch.update(fR=[(0,fr),(.05,(fr[0]-.05,.04,fr[2],fr[3])),(.14,(fr[0]-.16,0,fr[2],fr[3])),(.34,(fr[0]-.16,0,fr[2],fr[3])),(.44,(fr[0]-.08,.035,fr[2],fr[3])),(.54,fr),(T,fr)])
    sg=1 if v!='F' else 1
    j=lambda s,q:(lambda t:s*(np.array([30,20,16,14.])*pulse(t,.0,.06,.09,.18)-np.array([22,16,14,12.])*pulse(t,.10,.19,.24,.40)+np.array([10,8,7,6.])*pulse(t,.28,.38,.42,.60)))
    bd=plus(dict(sA=j(-1.*g,0),sB=j(-1.*g,0)) if v!='F' else dict(sA=j(-1.,0),sB=j(1.,0)),flare(lambda t:pulse(t,.0,.07,.15,.45),**(dict(k0=8,k1=7,k2=6,k3=6,k4=7,cR=5,cL=4,cM=6) if v!='F' else dict(k0=-7,k1=-4,k3=4,k4=7,cR=-5,cL=5))))
    return T,[(0,v,VIS[v])],clip(T,ch),{},bd,{}
# ================= 쓰러짐: 초승달이 꺼지고 → 한 손이 봉에서 떨어지고 → 세운 봉에 기대 무릎을 꿇고 → 석상처럼 옆으로 쓰러진다 =================
def death(v,K):
    T=3.0;p=K.st[v];b=v=='B';g=-1 if b else 1;k=1. if v=='S' else .7;a0=p['wa'];gr,gl=(GB if b else (p['gR'],p['gL']));fr,fl=p['fR'],p['fL'];low={'S':-.55,'F':-.50,'B':-.52}[v];sx={'S':.40,'F':.34,'B':.36}[v];H=.77
    L={'S':'SR','F':'F','B':'B'}[v];c1=.60;sg=[(0,v,VIS[v])]+([(c1,'SR',VIS['SR'])] if v=='S' else [])
    a9=90. if not b else 90.
    ch=dict(x=[(0,0),(.07,-.06*k*g),(.22,-.04*k*g),(.55,.0),(.84,.03),(1.02,.05),(T,.05)],y=[(0,0),(.08,-.02),(.30,-.05),(.52,-.16),(.72,low+.02),(.80,low-.03),(.92,low),(T,low)],hips=[(0,0),(.07,5*k*g),(.24,0),(.55,-4),(.80,-7),(1.0,-7),(T,-6)],chest=[(0,0),(.07,9*k*g),(.24,1*k),(.50,-7),(.78,-15),(.92,-12),(1.05,-14),(1.4,-9),(T,-8)],head=[(0,0),(.06,14*k*g),(.22,-4*k*g),(.50,-10),(.80,-17),(.92,-14),(1.1,-15),(1.36,-4),(1.5,-9),(T,-8)],
        wx=[(0,p['wx']),(.07,p['wx']),(.30,p['wx']+.06),(.52,sx),(1.10,sx),(1.33,sx-.29),(T,sx-.30)],wy=[(0,p['wy']),(.07,p['wy']+.05),(.30,p['wy']+.04),(.46,1.02),(.56,H+.0),(T,H)],wa=[(0,a0),(.07,a0+8*g),(.22,a0-4),(.36,30),(.50,80),(.58,a9+1),(.66,a9-1),(.76,a9),(1.02,a9+2),(T,a9+2)],
        gR=[(0,gr),(.30,gr*.6),(.55,.36),(.80,.12),(T,.12)],gL=[(0,gl)],fkL=[(0,0),(.26,0),(.42,1),(T,1)],arL=[(0,(0,0,0)),(.30,(0,0,0)),(.46,(-16,-12,0)),(.62,(12,10,0)),(.80,(4,6,0)),(1.2,(8,10,0)),(1.4,(26,16,0)),(T,(24,16,0))],
        hornR=[(0,0),(.06,6),(.16,-5),(.28,2),(.8,3),(.9,-2),(1.0,0),(1.33,9),(1.42,-6),(1.54,3),(1.7,0),(T,0)],hornL=[(0,0),(.06,6),(.16,-5),(.28,2),(.8,3),(.9,-2),(1.0,0),(1.33,9),(1.42,-6),(1.54,3),(1.7,0),(T,0)],sk=[(0,0),(.07,-3*g),(.25,2),(.8,0),(T,0)])
    # 넘어짐: 각도, 축 자리, 축이 미끄러지는 몫
    ch['fall']=[(0,(0,sx,0.)),(1.0,(0,sx,0.)),(1.12,(-9,sx-.02,0.)),(1.24,(-42,sx-.20,.03)),(1.33,(-86,sx-.42,.13)),(1.42,(-81,sx-.45,.155)),(1.52,(-85,sx-.47,.13)),(T,(-84.5,sx-.48,.13))]
    if 0:ch.update(fR=[(0,fr),(.45,fr),(c1,(-.34,0,-10,GN['R'])),(.80,(-.62,0,-52,GN['R'])),(T,(-.62,0,-60,GN['R']))],fL=[(0,fl),(.45,(fl[0],0,0,GN['L'])),(c1,(.24,0,0,GN['L'])),(.80,(.24,0,0,GN['L'])),(T,(.24,0,0,GN['L']))],ksR=[(0,(0,0)),(c1,(.2,40)),(.80,(1,14)),(T,(1,12))])
    ld=lambda t:smooth((t-1.13)/.36);ch['lf']=[(0,1.)]
    # 누운 뒤 다리는 엉덩이 뒤로 뻗는다: 넘어진 다음의 엉덩이 자리를 먼저 풀어 보고 거기서 잰다
    z9=clip(T,ch);x9=float(K.solve(L,z9(T,int(T*120)))[3]['hips'][0])
    if v=='S':ch.update(fR=[(0,fr),(.45,fr),(c1,(-.34,0,-10,GN['R'])),(.80,(-.62,0,-52,GN['R'])),(1.12,(-.62,0,-56,GN['R'])),(1.24,(x9-1.0,.02,-84,.0)),(1.35,(x9-.86,0,-118,-.06)),(T,(x9-.88,0,-120,-.07))],fL=[(0,fl),(.45,(fl[0],0,0,GN['L'])),(c1,(.24,0,0,GN['L'])),(1.10,(.24,0,0,GN['L'])),(1.23,(x9-.62,.05,-50,.03)),(1.37,(x9-.70,.0,-112,-.10)),(T,(x9-.72,.0,-114,-.11))],ksR=[(0,(0,0)),(c1,(.2,40)),(.80,(1,14)),(1.12,(1,14)),(1.33,(1,4)),(T,(1,4))],ksL=[(0,(0,90)),(1.06,(0,90)),(1.22,(1,44)),(1.36,(1,5)),(T,(1,5))])
    else:ch.update(fR=[(0,fr),(1.08,fr),(1.33,(x9-.66,.0,fr[2]-86,-.14)),(T,(x9-.68,.0,fr[2]-88,-.15))],fL=[(0,fl),(1.08,fl),(1.33,(x9-.60,.0,fl[2]-86,-.23)),(T,(x9-.62,.0,fl[2]-88,-.24))],ksR=[(0,(0,90)),(1.06,(0,90)),(1.33,(1,2)),(T,(1,2))],ksL=[(0,(0,90)),(1.06,(0,90)),(1.33,(1,4)),(T,(1,4))])
    bd=plus(waves(T,1,.35,'kc'),dict(sA=lambda t:np.array([1,.6,.5,.5])*-28*g*pulse(t,.0,.07,.12,.36)+ld(t)*np.array([24,-22,26,-20.]),sB=lambda t:np.array([1,.6,.5,.5])*-28*g*pulse(t,.0,.07,.12,.36)+ld(t)*np.array([-20,26,-22,24.])))
    # 기울기 시작해 바닥에 닿기까지(1.04~1.44)를 1.5배로 늘여 중간 자세가 보이게 한다
    w9=lambda t:t if t<=1.04 else 1.04+(t-1.04)*1.5 if t<=1.44 else 1.64+(t-1.44)*(T-1.64)/(T-1.44)
    ch={n:([(w9(q[0]),*q[1:]) for q in k] if isinstance(k,list) else k) for n,k in ch.items()}
    return T,sg,clip(T,ch,lag=dict(head=(7.,.7))),{},bd,{}
MOON=dict(cast=[(0,0),(.50,1),(.55,0),(.66,1),(1.52,0),(1.58,1),(1.66,0)],death=[(0,0),(.12,-1),(.17,0),(.24,-1),(.27,0),(.33,-1)],atk2=[(0,0)],hit=[(0,0),(.03,-1),(.08,0)])
def all_clips(K,RS,NCH):
    out={};meta={}
    for v in 'SFB':
        for n,(T,g,m) in dict(idle=(TI,idle,{}),walk=(TW,walk,dict(speed=round(VW,3)))).items():
            fn,wv=g(v,K);w='W' if (n,v)==('walk','S') else v;sg=[(0,w,VIS[w])];K.over={};c,x=bake(K,T,sg,fn,loop=True,fps=20 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],bend=bendtab(T,wv,sg,RS,NCH,dt=T/(24 if n=='idle' else 12)),**m);bad={k:round(float(q),3) for k,q in K.over.items() if q>.02}
            if bad:print(n+v,'팔이 닿지 않은 거리',bad)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            K.over={};T,sg,fn,m,bd,gw=g(v,K);fn=seams(K,sg,fn);K.over={};c,x=bake(K,T,sg,fn,lag=False);out[n+v]=c;x['vis']=moon(x['vis'],MOON[n]) if n in MOON else x['vis'];meta[n+v]=dict(**m,**x,bend=bendtab(T,bd,sg,RS,NCH))
            if gw:meta[n+v]['grow']=gw
            bad={k:round(float(q),3) for k,q in K.over.items() if q>.02}
            if bad:print(n+v,'팔이 닿지 않은 거리',bad)
    for v in 'SFB':
        for n,g in dict(atk1=atk1,atk2=atk2).items():
            T,sg,fn,*_=g(v,K);i=[k for k,q in enumerate(sg) if q[0]<=HIT][-1];K.solve(sg[i][1],fn(HIT,i));t,l=K.raw['tip'],K.raw['tail'];print('닿는 순간',n+v,'날 끝',np.round(t,2).tolist(),'반대 끝',np.round(l,2).tolist())
    for q in getattr(K,'jump',[]):print('이음',*q)
    return out,meta
