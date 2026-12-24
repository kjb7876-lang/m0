"""동작을 '온몸 하나의 자세'로 짠다: 어느 원화의 그려진 자세를 기준으로 적든 같은 자(쉬는 원화 S 의 뼈)로 바꿔 한 줄로 잇는다.
그래서 원화가 바뀌는 칸에서도 몸·팔·머리·발의 각도와 자리가 끊기지 않는다(그림만 갈아입는다).
이름: x y 엉덩이 옮김(m), hips spine chest armX foreX handX q1~q5 더할 각도(도, + 반시계), hw 머리의 세상 각도(몸이 숙여도 눈은 제자리),
fR fL 발=(앞뒤, 들기, 발가락, 발목뼈), FR FL 은 앞뒤를 바닥 자리(m)로, plR plL 낫 끝을 땅에 박기=(무게, x, y, 낫의 세상 각도)"""
import sys;sys.path[:0]=['/tmp/pup','/tmp/b71']
from hum import *
from card71 import Kin71
SIDE=('S','SP','SA','SX');FAM=dict(S='S',SP='S',SA='S',SX='S',F='F',FP='F',FA='F',FX='F',B='B',BP='B',BA='B',BX='B')
BODY=('hips','spine','chest');ARM=[a+s for a in('arm','fore','hand') for s in 'RL'];QS=('q1','q2','q3','q4','q5')
class Uni:
    def __init__(s,C,turn={}):
        s.C=C;s.K=K=Kin71(C,C.ZK);s.H=Hum(K,{});s.H.sag.update({v:(1 if FAM[v]=='F' else -1) for v in FAM if v not in SIDE});s.a={};s.p={};s.f={}
        for v in FAM:
            b=FAM[v];s.a[v]={}
            for n in(*BODY,'head',*ARM,*QS):
                x=deg(K.base[v][n][0])
                if v!='S':r=s.a[b if v!=b else 'S'][n];x=r+(x-r+180)%360-180
                s.a[v][n]=x+turn.get((v,n),0)
            s.p[v]=K.base[v]['hips'][1];W0,P0=s.H.base(v);s.f[v]={}
            for x in 'RL':
                e=('to' if v in SIDE else 'ft')+x;s.f[v][x]=(float(P0[e][0]),float(P0[e][1]),deg(zang(W0[e])),deg(zang(W0['ft'+x])))
            s.a[v]['hw']=sum(s.a[v][n] for n in(*BODY,'head'))
    def k(s,v,**c):
        """보기 v 의 그려진 자세 + c → 온몸 하나의 자"""
        o={}
        for n,q in c.items():
            if n in 'xy':o[n]=s.p[v]['xy'.index(n)]+q
            elif n[0] in 'fF' and n[1:] in('R','L'):q=np.r_[q,np.zeros(4)][:4];x0,_,_,m0=s.f[v][n[1]];o['f'+n[1]]=np.array([q[0]+(x0 if n[0]=='f' else 0.),q[1],q[2],q[3]+(m0 if v in SIDE else 0.)])
            elif n[:2]=='pl':o[n]=np.array(q,float)
            else:q=np.atleast_1d(np.asarray(q,float)).copy();q[0]+=s.a[v][n];o[n]=q
        return o
    def zero(s,v,**c):return s.k(v,**{**{n:0. for n in('x','y',*BODY,'hw',*ARM,*QS)},'fR':(0,0,0,0),'fL':(0,0,0,0),'plR':(0,0,0,0),'plL':(0,0,0,0),**c})
    def to(s,v,U):
        """한 자세 → 보기 v 의 조종값(다리와 박은 낫까지 풀어서)"""
        K=s.K;a=s.a[v];c={}
        for n in(*BODY,*ARM,*QS):q=np.atleast_1d(np.asarray(U[n],float)).copy();q[0]-=a[n];c[n]=q
        c['head']=float(np.ravel(U['hw'])[0]-sum(np.ravel(U[n])[0] for n in BODY)-a['head']);c['x']=float(np.ravel(U['x'])[0]-s.p[v][0]);c['y']=float(np.ravel(U['y'])[0]-s.p[v][1]);_,_,W,P=K.solve(v,c)
        if v in SIDE:
            for x in 'RL':s.leg(v,c,x,U['f'+x],W,P)
        else:
            c['M']={}
            for x in 'RL':s.legF(v,c,x,U['f'+x],W,P)
        for x in 'RL':
            q=U.get('pl'+x)
            if q is not None and q[0]>.001:s.plant(v,c,x,q)
        return c
    def leg(s,v,c,x,f,W,P):
        """옆 다리 네 마디: 발목 자리와 발목뼈 각도를 정하고 무릎을 푼다. 닿지 않으면 뒤꿈치를 들어(발목뼈를 돌려) 발가락은 땅에 남긴다"""
        K=s.K;B=K.base[v];a,b,e,l1,f1,l2,f2=s.H.b[v][x];t='to'+x;q=B[t][1];hip=P[a][:2];W0,P0=s.H.base(v);k1=P0[b][:2]-P0[a][:2];k2=P0[e][:2]-P0[b][:2];sg=-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1
        an=np.array([f[0],s.f[v][x][1]+f[1]]);m=float(f[3]);lim=(l1+l2)*.992;hk=lambda m:an-R2(rad(m))@q
        if np.hypot(*(hk(m)-hip))>lim:
            g=[d for d in np.arange(1,71,1.) for d in(d,-d) if np.hypot(*(hk(m+d)-hip))<=lim]
            if g:
                d=g[0];lo,hi=(abs(d)-1)*np.sign(d),d
                for _ in range(12):
                    z=(lo+hi)/2
                    if np.hypot(*(hk(m+z)-hip))<=lim:hi=z
                    else:lo=z
                m+=hi
        d1,d2=two(hip,hk(m),l1,l2,sg);t1=d1-f1;t2=d2-f2;tp=zang(W['hips']);c[a]=deg(wrap(t1-tp-B[a][0]));c[b]=deg(wrap(t2-t1-B[b][0]));c[e]=deg(wrap(rad(m)-t2-B[e][0]));c[t]=deg(wrap(rad(s.f[v][x][2]+f[2])-rad(m)-B[t][0]))
    def legF(s,v,c,x,f,W,P):
        """앞뒤 다리 세 마디: 발목이 (x, 그려진 높이+들기, 앞으로 z) 에 오도록 허벅지·정강이를 화면의 가로축으로 접고(짧아져 보인다), 남는 좌우는 살짝 기울여 맞춘다. 무릎은 늘 화면 안쪽으로 접어 치마 앞으로 뚫고 나오지 않고 정강이도 눌려 보이지 않는다. 발은 늘 보는 쪽을 마주한다"""
        K=s.K;a,b,e,*_=s.H.b[v][x];W0,P0=s.H.base(v);g=s.H.sag[v];hip=P[a][:2];k1=P0[b][:2]-P0[a][:2];k2=P0[e][:2]-P0[b][:2];A=np.array([f[0],P0[e][1]+f[1]]);be=0.
        D0=k1+k2;l1,l2=float(np.hypot(*k1)),float(np.hypot(*k2));r0=float(np.hypot(*D0));r=float(np.hypot(*(A-hip)))
        if r>r0 and l1+l2>r0*1.015:   # 웅크린 원화의 굽은 무릎은 화면 안에서 펴진다(몸이 솟아도 발이 땅에 남는다)
            d1,d2=two(hip,A,l1,l2,-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1);q1,q2=wrap(d1-math.atan2(k1[1],k1[0])),wrap(d2-math.atan2(k2[1],k2[0]));Z=lambda q:np.block([[R2(q),np.zeros((2,1))],[np.zeros((1,2)),np.ones((1,1))]]);M=c['M'];M[a]=Z(q1)@W0[a];M[b]=Z(q2)@W0[b];M[e]=Z(q2*.35)@Rx(-g*float(f[2])*.5)@W0[e];return
        for _ in range(4):
            h=float(hip[1]-A[1])/max(math.cos(be),.5);d1,d2=two(np.zeros(2),np.array([g*f[3],-h]),abs(k1[1]),abs(k2[1]),-1.);u1,u2=d1+math.pi/2,d2+math.pi/2;y=abs(k1[1])*math.cos(u1)+abs(k2[1])*math.cos(u2);xl=k1[0]+k2[0];r=math.hypot(xl,y);be=math.asin(max(-.95,min(.95,(A[0]-hip[0])/max(r,.05))))-math.atan2(xl,y)
        Z=np.eye(3);Z[:2,:2]=R2(be);Zf=np.eye(3);Zf[:2,:2]=R2(be*.35);M=c['M'];M[a]=Z@Rx(-deg(u1))@W0[a];M[b]=Z@Rx(-deg(u2))@W0[b];M[e]=Zf@Rx(-g*float(f[2])*.5)@W0[e]
    def tipv(s,v,x):
        """그 원화의 낫: 손목에서 낫 끝까지(뼈 기준)"""
        J,T=s.C.pt[v]['hand'+x];return R2(-s.C.mat(v,'hand'+x)[0])@(np.asarray(T)-np.asarray(J))
    def plant(s,v,c,x,q):
        w,tx,ty,hw=[float(z) for z in np.r_[q,np.zeros(4)][:4]];K=s.K;B=K.base[v];_,_,W,P=K.solve(v,c);a,b,e,l1,f1,l2,f2=s.H.b[v]['a'+x];sh=P[a][:2];wr=np.array([tx,ty])-R2(rad(hw))@s.tipv(v,x);W0,P0=s.H.base(v);k1=P0[b][:2]-P0[a][:2];k2=P0[e][:2]-P0[b][:2];sg=-1 if v=='F' or k1[0]*k2[1]-k1[1]*k2[0]>0 else 1   # 앞 원화의 팔은 거의 곧다: 팔꿈치가 옆 원화와 같은 쪽(몸 안쪽)으로 꺾인다
        d1,d2=two(sh,wr,l1,l2,sg);t1=d1-f1;t2=d2-f2;tp=zang(W['chest'])
        for n,z in((a,t1-tp-B[a][0]),(b,t2-t1-B[b][0]),(e,rad(hw)-t2-B[e][0])):o=np.atleast_1d(np.asarray(c[n],float)).copy();d=(deg(z)-o[0]+180)%360-180;o[0]+=d*w;c[n]=o
    def tip(s,v,c,x):
        """확인용: 낫 끝 자리"""
        _,_,W,P=s.K.solve(v,c);h='hand'+x;return P[h][:2]+W[h][:2,:2]@s.tipv(v,x)
def knit(U,segs,fn,tau):
    """원화가 바뀌는 칸을 꿰맨다: 두 원화는 어깨·목·손목이 그려진 자리가 조금씩 달라 같은 각도여도 자리가 뛴다.
    바뀌는 순간 두 자세의 머리·어깨·손목·발목 자리를 재서 한가운데를 목표로 잡고, 옛 원화는 바뀌기 tau0 초 전부터 그리로 다가가고 새 원화는 거기서 tau1 초에 걸쳐 제자리로 돌아간다(각도는 그대로 이어진다)"""
    K=U.K;SOFT=('x','y','hips','spine','chest');D={}
    def P_(v,u):_,_,W,P=K.solve(v,U.to(v,u));return P
    def add(u,d,w=1.):
        o=dict(u)
        for n,q in d.items():z=np.atleast_1d(np.asarray(o[n],float)).copy();q=np.atleast_1d(q);z[:len(q)]=z[:len(q)]+q*w;o[n]=z
        return o
    def fit(v,u,names,res,it=9):
        """names 의 첫 값을 조금씩 바꿔 res 를 0 으로"""
        d={n:0. for n in names};h={n:(1e-3 if n in 'xy' else .2) for n in names}
        for _ in range(it):
            r=res(add(u,d),d);J=np.stack([(res(add(u,{**d,n:d[n]+h[n]}),{**d,n:d[n]+h[n]})-r)/h[n] for n in names],1);z=np.linalg.lstsq(J.T@J+1e-9*np.eye(len(names)),-J.T@r,rcond=None)[0];m=np.array([.08 if n in 'xy' else 12. for n in names]);z=np.clip(z,-m,m)
            for n,q in zip(names,z):d[n]+=float(q)
            if np.abs(z).max()<1e-4:break
        return d
    an=lambda v,x:('to' if v in SIDE else 'ft')+x
    for i in range(1,len(segs)):
        t=tau[i-1]
        if not t:continue
        a=segs[i][0];vs=(segs[i-1][1],segs[i][1]);us=[fn(a-1e-6,i-1),fn(a,i)];Ps=[P_(v,u) for v,u in zip(vs,us)];mid=lambda f:sum(np.array(f(v,P)[:2]) for v,P in zip(vs,Ps))/2
        T=dict(head=mid(lambda v,P:P['head']),shR=mid(lambda v,P:P['armR']),shL=mid(lambda v,P:P['armL']),hips=mid(lambda v,P:P['hips']))
        Q=[]
        for k,(v,u) in enumerate(zip(vs,us)):
            def res(u,d):P=P_(v,u);return np.r_[(P['head'][:2]-T['head']),(P['armR'][:2]-T['shR'])*.35,(P['armL'][:2]-T['shL'])*.35,(P['hips'][:2]-T['hips'])*.45,[d[n]*.0016 for n in('hips','spine','chest')]]
            d=fit(v,u,SOFT,res);u2=add(u,d)
            Q.append([v,u,d,u2,P_(v,u2)])
        for x in 'RL':   # 손목: 두 원화가 함께 닿을 수 있는 한 자리를 번갈아 찾아 두 마디 팔을 푼다
            A=[('arm'+x,'fore'+x,'hand'+x)]*2;pp=[[q[4][n] for n in A[0]] for q in Q];flat=all(abs(p[2][2]-p[0][2])<.05 for p in pp);L=[]
            for p in pp:s_,e_,w_=(z[:2] for z in p);L.append((s_,float(np.hypot(*(e_-s_))),float(np.hypot(*(w_-e_))),math.atan2(*(e_-s_)[::-1]),math.atan2(*(w_-e_)[::-1])))
            def fk(k,a1,a2):s_,l1,l2,t1,t2=L[k];e=s_+l1*np.array([math.cos(t1+rad(a1)),math.sin(t1+rad(a1))]);return e,e+l2*np.array([math.cos(t2+rad(a2)),math.sin(t2+rad(a2))])
            def rs(z):(e0,w0),(e1,w1)=fk(0,z[0],z[1]),fk(1,z[2],z[3]);return np.r_[w0-w1,(e0-e1)*.6,z*.0016]
            z=np.zeros(4)
            if flat:
                for _ in range(60):r=rs(z);J=np.stack([(rs(z+.1*np.eye(4)[n])-r)/.1 for n in range(4)],1);y=np.linalg.solve(J.T@J+1e-6*np.eye(4),-J.T@r);z=z+np.clip(y,-6,6)
            for k,q in enumerate(Q):d=q[2];b=sum(d[n] for n in BODY);d1,d2=z[2*k:2*k+2];d['arm'+x]=float(d1);d['fore'+x]=float(d2-d1);d['hand'+x]=float(-(b+d2))
        for x in 'RL':   # 발목: 다리는 접을 수는 있어도 그려진 것보다 길어지지는 않으니 더 높은 쪽에 맞춘다
            p=[q[4][an(q[0],x)][:2] for q in Q];T9=np.array([(p[0][0]+p[1][0])/2,max(p[0][1],p[1][1])])
            for q,z in zip(Q,p):q[2]['f'+x]=T9-z
        for k,(v,u,d,_,_) in enumerate(Q):D[(i-1+k,k)]=(a,t[k],d)
    def go(t,i):
        u=fn(t,i)
        for k in(0,1):   # k 0 = 이 원화가 끝나는 칸 쪽, 1 = 시작하는 칸 쪽
            if (i,k) not in D:continue
            a,T,d=D[(i,k)];w=smooth((t-a+T)/T) if k==0 else 1-smooth((t-a)/T)
            if w>0:u=add(u,d,w)
        return u
    go.D=D;return go
def tracks(keys):
    """[(시각, {이름:값})] 여러 묶음을 이름마다 한 줄로. 같은 시각에 같은 이름이 또 나오면 뒤에 적은 것이 이긴다"""
    T={}
    for t,d in keys:
        for n,q in d.items():T.setdefault(n,{})[round(float(t),4)]=np.atleast_1d(np.asarray(q,float))
    for n,d in T.items():
        m=max(len(q) for q in d.values());T[n]=[(t,np.r_[q,np.zeros(m-len(q))]) for t,q in sorted(d.items())]
    return lambda t:{n:track(k,t).copy() for n,k in T.items()}
def bake9(U,dur,segs,fn,fps=30):
    """segs [(시작, 원화, [묶음])], fn(t,i) → 온몸 자세. 깊이 되밀기(comp)까지 넣어 뼈 자리와 회전을 굽는다"""
    K=U.K;N=int(round(dur*fps))+1;T=np.arange(N)/fps;ix=[max(i for i,g in enumerate(segs) if t>=g[0]-1e-6) for t in T];out={n:([],[]) for n in K.bn if K.R.P[n] is not None};cut=[i for i in range(N-1) if ix[i]!=ix[i+1]]
    for t,i in zip(T,ix):
        v=segs[i][1];c=U.to(v,fn(t,i));K.comp=True;Lq,Lp,W,P=K.solve(v,c);K.comp=False
        for n in out:out[n][0].append(Lp[n]);q=m2q(Lq[n]);o=out[n][1];o.append(-q if o and q@o[-1]<0 else q)
    tr={}
    for n,(p,q) in out.items():
        p=np.array(p);q=np.array(q);r=K.R.J[n]-K.R.J[K.R.P[n]];tp=np.abs(p-r).max()>1e-4;tq=np.abs(q-np.array([0,0,0,1])).max()>1e-4
        if tp or tq:tr[n]=(p if tp else None,q)
    return (T,tr),dict(cut=cut,vis=[[round(g[0],3),g[2],g[1]] for g in segs])
