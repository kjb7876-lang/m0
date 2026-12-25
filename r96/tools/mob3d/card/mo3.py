"""부조 인형의 동작: 격자점이 시각마다 어디에 있는지를 식으로 정한다. 몸 구조(원형)마다 걸음·숨·쓰러짐이 다르고, 공격은 원화의 공격 자세로 이어진다(.44 에 그림을 바꿔 끼움, .50 이 닿는 순간)."""
from card3 import *
FPS=24
def K(t,ks,e=None):
    """시각마다의 값. (시각, 값[, 'i' 점점 빠르게|'o' 점점 느리게|'l' 고르게])…"""
    if t<=ks[0][0]:return ks[0][1]
    for a,b in zip(ks,ks[1:]):
        if t<=b[0]:
            q=(t-a[0])/(b[0]-a[0]);m=b[2] if len(b)>2 else 's';q={'s':q*q*(3-2*q),'i':q**2.6,'o':1-(1-q)**2.6,'l':q}[m];return a[1]+(b[1]-a[1])*q
    return ks[-1][1]
def rot(P,c,a):
    """c 를 중심으로 a(도, 시계 반대)만큼. a 는 점마다 달라도 된다"""
    a=np.radians(a);x,y=P[:,0]-c[0],P[:,1]-c[1];return np.stack([c[0]+x*np.cos(a)-y*np.sin(a),c[1]+x*np.sin(a)+y*np.cos(a)],1)
def NOW(l,t):
    k='0'
    for a,b in l or []:
        if t>=a:k=b
    return k
# 겨눔 모양: (키 늘임, 폭 늘임, 온몸 물러남, 윗몸(흔들이는 아래) 물러남, 윗몸 돌기)
PREP={'coil':(-.10,.05,.13,.18,5.),'twist':(.02,-.15,.12,.20,3.),'rise':(.10,-.04,.13,.17,6.),'pounce':(-.04,.04,.23,.04,-3.),'billow':(.05,.20,.14,.19,3.),'gather':(-.05,-.16,.15,.19,4.),'squash':(-.15,.12,.26,.09,2.),'swing':(.0,.0,.32,.13,0.)}
# 다리로 선 몸의 겨눔: 발은 땅에, 무릎이 굽고 허리가 꺾인다 (무릎 굽힘, 무릎 내밂, 엉덩이 물러남, 허리 꺾기(+ 뒤로), 발 물러남, 윗몸 늘임)
FOLD={'coil':(.27,.10,.20,8.,.10,-.02),'twist':(.17,.07,.14,18.,.09,.0),'rise':(.06,.0,.09,25.,.09,.04)}
class Mob:
    """o: 몹마다의 값. kind='heap|wing|snake|robe|rock|hang|armor', dur, reach(옆 공격에서 앞으로 나가는 거리 m), fall(쓰러지는 쪽, +1 = 앞)"""
    def __init__(s,c,**o):
        s.c=c;s.o=dict(kind='robe',idle=2.2,walk=1.,death=1.3,reach=.34,fall=-1,bob=.03,swap=(.44,.76));s.o.update(o);s.sw={}
        for V in 'SFB':
            b=c.box[V+'0'];s.sw[V]=dict(cx=(b[0]+b[1])/2,y0=b[2],h=b[3]-b[2],w=(b[1]-b[0])/2)
            D=c.D01[V];g=np.stack([c.GX,c.GY],1);q=g+D;m=c.M[V+'0'];p=m['p'][m['solid']];W0=m['W'][m['solid']];q1=p+W0@D;W1=lattice_w(q1,c.X,c.Y);L=lap(len(c.X),len(c.Y));s.sw[V]['D10']=np.linalg.lstsq(np.vstack([W1,L*.05*math.sqrt(len(p))]),np.vstack([-(W0@D),np.zeros((len(L),2))]),rcond=None)[0]
            v=(p[:,1]-b[2])/(b[3]-b[2]);low=v<(.3 if s.o['kind'] in ('snake','heap','rock','legs','quad') else 2.);d=(W0@D);s.sw[V]['anc']=np.array([-d[low,0].mean(),-(np.percentile((c.M[V+'1']['p'][c.M[V+'1']['solid']] if s.o.get('ground',1) else q1)[:,1],1)-np.percentile(p[:,1],1))])# ground: 이어 붙인 짝이 어긋나도 공격 그림의 발끝(자락 끝) 높이를 선 그림에 맞춘다
        # 닿는 순간의 앞끝을 영웅 몸 한가운데 조금 너머(TIP m)에 둔다: 몸은 뒤에 남고 손·머리·날만 닿는다
        tip=lambda:(lambda M,P:float(np.percentile((M['p']+M['W']@P)[M['solid']][:,0],99.6)))(c.M['S1'],s.frame('Attack','S',.5,1)-np.stack([c.GX,c.GY],1));t0=tip();M0=c.M['S0'];r0=float(np.percentile((M0['p']+M0['W']@(s.frame('Attack','S',0,0)-np.stack([c.GX,c.GY],1)))[M0['solid']][:,0],99.6));goal=s.o.get('tip',float(np.clip(r0+.40,1.02,1.16)));s.o['reach']=float(np.clip(s.o['reach']+goal-t0,-.30,.8));print('앞끝 %.2f → %.2f (reach %.2f)'%(t0,tip(),s.o['reach']))
        # 쓰러진 몸의 두께: 눌린 종이처럼 보이지 않게 선 키의 .36배는 남긴다
        s.thick={}
        for V in 'SFB':M=c.M[V+getattr(c,'alt',{}).get(V,'0')];y=(M['p']+M['W']@(s.frame('Death',V,s.o['death'],0)-np.stack([c.GX,c.GY],1)))[M['solid']][:,1];g=(y.max()-y.min())/s.sw[V]['h'];s.thick[V]=float(np.clip(s.o.get('thick',.44 if s.o.get('headup') else .36)/g,1.,2.4)) if g<.49 else .49/g# 너무 높게 누우면(머리를 든 몹) .49 배까지 눌러 쓰러진 것이 읽히게
    # ── 몸 구조마다 늘 하는 움직임: ph = 되풀이(0~1), a = 세기, wk = 걷는 중(0|1)
    def life(s,P,V,u,v,ph,a=1.,wk=0.):
        k=s.o['kind'];x,y=P[:,0].copy(),P[:,1].copy();q=s.sw[V];h=q['h'];side=1. if V=='S' else 0.;lo=sm((.42-v)/.42);hi=sm((v-.35)/.6)
        if k=='snake':# 똬리는 앞뒤로 밀려 나가고, 목은 뒤늦게 물결친다
            A=(.026+.045*wk)*a*h;x+=A*S_(ph,v*.55)*hi*1.1;y+=A*.42*S_(2*ph,v*.4)*hi;br=.014*a+.052*wk*a;x+=(x-q['cx'])*br*S_(ph,.1)*lo;y+=(y-q['y0'])*(-br*.9)*S_(ph,.1)*sm((.6-v)/.6)-(h*br*.35)*S_(ph,.1)*hi;x+=wk*a*h*.03*S_(ph,.3+u*.35)*lo
        elif k=='heap':# 숨 쉬듯 부풀고, 잎은 안쪽부터 바깥으로 차례로 흔들린다. 걸으면 앞으로 쏠리며 출렁인다
            br=(.020+.036*wk)*a;x+=(x-q['cx'])*br*S_(ph);y+=(y-q['y0'])*(-br*1.15)*S_(ph);x+=a*h*(.014+.028*wk)*S_(ph,v*.6+.1)*v;r=np.hypot(u,v-.45);y+=a*h*.010*(1+wk)*S_(2*ph,r*.9)*sm(r/.6);x+=wk*a*h*.05*v*v*side
        elif k=='wing':# 날개를 위아래로 치고, 몸은 반 박자 늦게 오르내린다. 자락 끝이 물결친다
            f=(1 if not wk else 2);A=(9.+11.*wk)*a;w=sm((np.abs(u)-s.o.get('uw',.14))/.10)*sm((v-.42)/.12);sg=np.sign(u);c=(q['cx']+sg*s.o.get('uw',.14)*h,q['y0']+.70*h);R=rot(np.stack([x,y],1),(c[0],c[1]),sg*A*S_(f*ph)*w);x=R[:,0];y=R[:,1];x-=(x-c[0])*w*(.10+.12*wk)*a*(.5-.5*S_(f*ph,.25));y+=a*h*(.018+.016*wk)*S_(f*ph,.30);tail=sm((.40-v)/.40)*(1-w);x+=a*h*(.030+.030*wk)*S_(ph,-v*.9)*tail*tail;x-=wk*a*h*.09*tail*side
        elif k in('legs','quad'):# 발은 땅에 붙이고 윗몸만 숨 쉰다. 걷기의 다리는 걷는 그림이 맡는다
            y+=a*h*.021*S_(ph)*hi;x+=a*h*(.014+.012*wk)*S_(ph,.15)*hi;x+=(x-q['cx'])*a*.010*S_(ph,.05)*sm((v-.4)/.3)
            st0=s.o.get('stride',0);st0=st0.get(V,0) if isinstance(st0,dict) else st0
            if wk and st0:# 원화의 걷는 그림이 거의 같은 자세인 몹: 벌린 두 발을 모았다 벌리며 절뚝이고, 모을 때 몸이 솟는다
                g2=.5-.5*np.cos(2*pi*ph*2);x-=(x-q['cx'])*st0*g2*sm((.62-v)/.5);y+=h*.030*g2*hi;x+=h*.05*(S_(ph*2,.12))*hi
        elif k=='rock':
            y+=a*h*(.019+.026*wk)*S_(ph);x+=a*h*(.008+.040*wk)*S_(ph,.2)*(v-.2)*1.3
        elif k=='hang':# 매달린 추처럼 위는 덜, 아래는 크게
            y+=a*h*(.020+.012*wk)*S_(ph);x+=a*h*(.022+.040*wk)*S_(ph,(1-v)*.22)*np.clip(1-v,0,1)**1.2;x-=wk*a*h*.05*(1-v)*side
        else:# robe · armor: 가슴은 숨 쉬고 자락은 아래로 갈수록 크게 물결친다
            st=.70 if k=='armor' else 1.;y+=a*h*(.016+(.034 if k=='armor' else .022)*wk)*S_(ph)*(.4+.6*v);x+=a*h*.010*S_(ph,.12)*hi;tail=lo**1.3;x+=a*h*(.026+.036*wk)*st*S_(ph,-v*.8+u*.2)*tail;y+=a*h*.012*st*S_(2*ph,u*.7)*tail;x+=wk*a*h*(.045*hi-.055*tail)*side;x+=wk*a*h*.028*S_(ph,.05)*hi
        if wk and k not in('legs','quad','snake','heap'):# 떠서 가는 몸: 게임 크기(약 100px)에서도 걸음마다 자세가 달라 보이게 온몸이 솟았다 가라앉고 앞뒤로 기운다
            y+=wk*a*h*.044*S_(2*ph,.12);x+=wk*a*h*.115*S_(ph,.02)*(v-.35)
        elif wk and k in('snake','heap'):y+=wk*a*h*.046*S_(2*ph,.12)*sm(v/.35);x+=wk*a*h*.085*S_(ph,.02)*v
        return np.stack([x,y],1)
    def frame(s,clip,V,t,own):
        """그 시각의 격자점 자리. own = 0 선 그림, 1 공격 그림"""
        c=s.c;q=s.sw[V];o=s.o;g=np.stack([c.GX,c.GY],1);D01,D10=c.D01[V],q['D10'];base=g+D10 if own else g;u=(base[:,0]-q['cx'])/q['h'];v=np.clip((base[:,1]-q['y0'])/q['h'],-.05,1.05);h=q['h'];P=g.copy();side=V=='S';soft=o['kind'] in('snake','heap');cx,y0=q['cx'],q['y0']
        if clip=='Idle':return s.life(P,V,u,v,t/o['idle'],1.)
        if clip=='Walk':
            if V in c.steps:# 걷는 그림을 차례로: 칸과 칸 사이는 앞 그림을 다음 모양으로, 반쯤에서 바꿔 끼워 나머지를 푼다
                l=c.steps[V];n=len(l);f=t/o['walk']*n;i=int(round(f));w=f-i;me=V+l[i%n];to=V+l[(i+(1 if w>0 else -1))%n];P=g+c.step[me,to]*abs(w)
            return s.life(P,V,u,v,t/o['walk'],1.,1.)
        if clip=='Attack':
            a0,a1=o['swap'];w=K(t,[(0,0),(.36,-.10),(a0,.5,'i'),(.50,1.,'o'),(.52,o.get('over',1.04)),(.62,1.),(a1,.5),(.90,0)]);d=q['anc']
            P=g+(D10*(1-w)+d*w if own else (D01+d)*w)
            P=s.life(P,V,u,v,t*2/2.2,K(t,[(0,1),(.2,.5),(.5,.35),(.8,.6),(1,1)]) if False else K(t,[(0,1),(.15,.3),(.85,.3),(1,1)]))
            back=K(t,[(0,0),(.28,1.),(.37,1.12),(.47,0.,'i')]);go=K(t,[(0,0),(.37,0),(.50,1.,'i'),(.60,.96),(.92,0)] if o['reach']>=0 else [(0,0),(.34,0),(.44,1.),(.75,1.),(.95,0)]);shk=K(t,[(.5,0),(.53,1.),(.60,-.5),(.68,.25),(.76,0)])
            # 겨눌 때: 뒤로 물러 웅크린다. 닿을 때: 앞으로 튀어 나간다
            pr=o.get('prep');ky,kx=PREP.get(pr,(-.07,.08) if soft else (.075,.03))[:2];y0a=P[:,1].min();P[:,1]=y0a+(P[:,1]-y0a)*(1+ky*back);P[:,0]=cx+(P[:,0]-cx)*(1+kx*back*(np.sin(np.pi*np.clip(v*.9,0,1)) if pr=='billow' else 1.))
            if side and o.get('trail'):P[:,0]-=o['trail']*h*go*sm((.62-v)/.55)# 뻗을 때 처진 자락은 뒤에 남긴다(영웅을 덮지 않게)
            if side and pr in FOLD:
                kb,kn,hp,wa,ft,up=o.get('fold') or FOLD[pr];y1=P[:,1].min();P[:,1]=y1+(P[:,1]-y1)/(1+ky*back)# 앞의 공용 늘임은 되돌리고
                lg=.46;P[:,1]=P[:,1]-h*back*(kb*np.minimum(v,lg))+h*back*up*sm((v-lg)/.3);P[:,0]+=h*back*(kn*np.sin(np.pi*np.clip(v/lg,0,1))-hp*sm(v/lg)-ft-o.get('pull',0.))+o['reach']*go+.018*h*shk*v
                P=rot(P,(cx-hp*h*back,y0+lg*h),wa*back*sm((v-.40)/.30))
                if o.get('fold') and t<.28:P[:,1]+=.045*h*np.sin(np.pi*t/.28)# 물러 딛는 발이 바닥을 끌지 않게 살짝 뜸
            elif side and pr:# 몸 구조마다 다른 겨눔: 온몸이 판자처럼 뒤로 기울지 않게
                sl,le,ro=PREP[pr][2:];P[:,0]+=-(sl+o.get('pull',0.)+le*(sm((v-.32)/.55) if pr!='swing' else sm((.85-v)/.8)))*h*back+o['reach']*go+.018*h*shk*v
                if pr=='pounce':P[:,1]-=.13*h*back*sm((cx-base[:,0])/(.6*q['w'])+.2)*sm(v/.5)# 뒷몸을 낮춰 웅크림
                P=rot(P,(cx,y0+.42*h),ro*back*sm((v-.32)/.5))
            elif side:P[:,0]+=-(.34*np.clip(v,0,1.1)**1.5 if soft else .24*sm(v*1.1))*h*back-(.05+o.get('pull',0.))*h*back+o['reach']*go+.018*h*shk*v;P=rot(P,(cx,y0+.2*h),(11. if not soft else 4.)*back*v)
            elif V=='F':P=np.stack([cx+(P[:,0]-cx)*(1+.05*go-.03*back),y0a+(P[:,1]-y0a)*(1+.05*go)],1);P[:,1]+=.11*h*back*v-o.get('down',.20)*go;P[:,0]+=.02*h*shk*v
            else:P[:,1]+=-.03*h*back+o.get('up',.20)*go;P[:,0]+=.02*h*shk*v
            return P
        if clip=='Hit':
            k=K(t,[(0,0),(.07,1.,'o'),(.16,.55),(.34,0)]);P=s.life(P,V,u,v,0.,1.-k);r=K(t,[(0,0),(.07,1.,'o'),(.15,-.35),(.24,.15),(.34,0)])
            P[:,0]+=(-.13*h*k*sm(.25+v) if side else .07*h*r*sm(.2+v));P[:,1]=y0+(P[:,1]-y0)*(1-.09*k);return rot(P,(cx,y0),(6. if side else 5.)*r*v)
        # 쓰러짐: 움찔 → 무너짐 → 바닥에 닿아 한 번 눌렸다가 멎음
        T=o['death'];f=t/T;f0=o['fall'] if side else -1.;j=K(f,[(0,0),(.10,1.,'o'),(.24,.7),(.40,0)]);dn=K(f,[(.12,0),(.62,1.,'i'),(1,1.)]);sq=K(f,[(.60,0),(.68,1.,'o'),(.82,-.25),(.95,0)]);P=s.life(P,V,u,v,0.,max(0.,1-3*f))
        P[:,0]+=-.05*h*j*v*(1 if side else 0);P[:,1]+=.05*h*j*v
        if (soft or o['kind']=='rock') and not o.get('topple'):# 덩어리: 위쪽이 앞으로 늘어지며 납작하게 퍼진다
            ky=(1-dn*o.get('flat',.70));bend=dn*o.get('bend',62.)*f0*-1.;P=rot(P,(cx,y0+.18*h),bend*sm((v-.15)/.75)*-1.*-1.);yy=P[:,1].min();P[:,1]=yy+(P[:,1]-yy)*ky*(1-.10*sq);P[:,0]=cx+(P[:,0]-cx)*(1+.20*dn+.05*sq)
        elif o['kind']=='quad' or o.get('sink'):# 네발 몸: 다리가 벌어지며 배를 깔고 주저앉고, 머리 쪽이 먼저 떨어진다
            lg=o.get('leg',.42);yy=y0+h*(np.minimum(v,lg)*(1-dn*.62)+np.maximum(v-lg,0)*(1-dn*o.get('flat',.60)*.42));P[:,1]+=dn*(yy-P[:,1])*1.-.05*h*sq*v;P[:,0]=cx+(P[:,0]-cx)*(1+dn*.20*sm((lg-v)/lg));P=rot(P,(cx,y0+.1*h),-dn*(9. if side else 0.)*sm((v-.1)/.4))
        else:# 선 몸: 옆으로 넘어가 눕는다. 위쪽이 조금 늦게 따라온다
            a=K(f,[(.10,0),(.62,1.,'i'),(.72,.96),(.84,1.)]);la=K(f,[(.10,0),(.70,1.,'i'),(.84,1.)]);ang=84.*(-f0)*(a*(1-v*.35)+la*v*.35);P=rot(P,(cx,y0+.10*h),ang);yy=P[:,1].min();P[:,1]=yy+(P[:,1]-yy)*(1-dn*o.get('flat',.50))*(1-.12*sq);P[:,0]+=-.35*h*dn*(-f0)*-1.
        hu=0. if o['kind']=='quad' or o.get('sink') else o.get('headup',0.)# 누운 뒤에도 머리(위 끝)는 눌리지 않고 조금 들려 위를 본다: 얇은 띠로 보이지 않게
        if hu:
            hw=sm((v-.58)/.24)*dn;top=v>.72;cy=float(P[top,1].mean()) if top.any() else float(P[:,1].mean());P[:,1]+=hw*((P[:,1]-cy)*.75*hu+.13*h*hu)
        if getattr(s,'thick',None):yy=P[:,1].min();P[:,1]=yy+(P[:,1]-yy)*(1+(s.thick.get(V,1.)-1)*dn)
        m=c.M[V+getattr(c,'alt',{}).get(V,'0')];W=m['W'][m['solid']];lo=float((W@P)[:,1].min());l0=float((W@g)[:,1].min());P[:,1]+=(l0+(o.get('floor',.02)-l0)*K(f,[(.12,0),(.60,1.,'i')]))-lo if f>.0 else 0.
        return P
    def clips(s):
        CL={};sw={}
        for V in 'SFB':
            if V in s.c.steps:l=s.c.steps[V];n=len(l);T=s.o['walk'];sw['Walk'+V]=[[0,'0']]+[[(i+.5)*T/n,l[(i+1)%n]] for i in range(n)]
            if V in getattr(s.c,'alt',{}):sw.update({n+V:[[0,s.c.alt[V]]] for n in ('Idle','Hit','Death')})
            for n,T in (('Idle',s.o['idle']),('Walk',s.o['walk']),('Attack',1.),('Hit',.34),('Death',s.o['death'])):
                N=round(T*dict(Idle=9,Walk=16,Attack=24,Hit=24,Death=20)[n]);ts=[(i*T/N,0) for i in range(N+1)]
                if n=='Attack':
                    a,b=s.o['swap'];ts=[(t,1 if a<=t<b else 0) for t,_ in ts if abs(t-a)>.004 and abs(t-b)>.004]+[(.5,1),(a-1e-4,0),(a,1),(b-1e-4,1),(b,0)];ts=sorted(set(ts))
                if n=='Walk' and V in s.c.steps:m=len(s.c.steps[V]);ts=sorted({(i*T/m/4,0) for i in range(4*m+1)}|{((i+.5)*T/m-1e-4,0) for i in range(m)})
                D=np.array([s.frame(n,V,t,k)-np.stack([s.c.GX,s.c.GY],1) for t,k in ts])
                if n=='Attack':# 그림을 바꿔 끼우는 두 순간에 몸 한가운데가 튀지 않게 맞추고, 닿는 순간까지 그 차이를 푼다
                    a,b=s.o['swap'];M0,M1=[s.c.M[V+k] for k in '01'];md=lambda M,d:(M['p']+M['W']@d)[M['solid']].mean(0);ix={t:i for i,(t,_) in enumerate(ts)};da=md(M0,D[ix[a-1e-4]])-md(M1,D[ix[a]]);db=md(M0,D[ix[b]])-md(M1,D[ix[b-1e-4]])
                    for i,(t,k) in enumerate(ts):
                        home=s.o.get('home')# 거두는 그림이 바뀔 때의 어긋남을 어느 쪽에서 풀지: 보통은 뻗은 그림이 다가가고, home 이면 돌아온 선 그림이 뒤에서 시작해 제자리로 온다
                        if k:D[i]+=da*K(t,[(a,1.),(.50,0)])+(0 if home else db*K(t,[(.62,0),(b,1.)]))
                        elif home and t>=b:D[i]-=db*K(t,[(b,1.),(.92,0)])
                if n=='Walk' and V in s.c.steps:# 걷는 그림이 바뀌는 순간마다 앞뒤 두 그림의 몸 한가운데를 서로 반씩 당겨 맞춘다
                    l=s.c.steps[V];m=len(l);md=lambda k,d:(s.c.M[k]['p']+s.c.M[k]['W']@d)[s.c.M[k]['solid']].mean(0);ix={round(t,6):i for i,(t,_) in enumerate(ts)};J=[]
                    for i in range(m):a=ix[round((i+.5)*T/m-1e-4,6)];J.append((md(V+l[(i+1)%m],D[a+1])-md(V+l[i],D[a]))/2)
                    for i,(t,_) in enumerate(ts):
                        f=t/T*m;j=int(np.floor(f+.5+1e-9));w=f-j
                        if i+1<len(ts) and ts[i+1][0]-t<2e-4:j=int(np.floor(f+.5-1e-3)) if f+.5-np.floor(f+.5)>.5 else j;w=f-j
                        D[i]+=J[j%m]*2*w if w>0 else J[(j-1)%m]*2*w
                if n!='Attack':# 어느 순간에도 바닥을 뚫지 않게 살짝 들어 준다(공격은 앞 보기에서 일부러 화면 아래로 뻗는다). 그림이 바뀌는 순간의 앞뒤는 같은 만큼 든다
                    L=[]
                    for i,(t,k) in enumerate(ts):m=s.c.M[V+NOW(sw.get(n+V),t)];L.append(max(0.,s.o.get('lift',-.04)-float((m['p']+m['W']@D[i])[:,1].min())))
                    for i in range(len(ts)):D[i][:,1]+=max(L[q] for q in range(len(ts)) if abs(ts[q][0]-ts[i][0])<2e-4)
                CL[n+V]=([t for t,_ in ts],D)
        return CL,{**sw,**{'Attack'+V:[[0,'0'],[s.o['swap'][0],'1'],[s.o['swap'][1],'0']] for V in 'SFB'}}
    def report(s,CL):
        """발·바닥·이음 셈: 세 보기마다 동작의 가장 낮은 곳·높은 곳·가로 범위"""
        for V in 'SFB':
            r=[]
            for n in ('Idle','Walk','Attack','Hit','Death'):
                t,D=CL[n+V];a,b=s.o['swap'];L=[];H=[]
                for ti,d in zip(t,D):k=V+('1' if n=='Attack' and a<=ti<b else '0');L.append(s.c.low(k,d));H.append(s.c.hi(k,d))
                r.append('%s 낮 %.2f~%.2f 끝높 %.2f'%(n,min(L),max(L),H[-1]))
            t,D=CL['Attack'+V];i=[k for k,x in enumerate(t) if x==s.o['swap'][0]][0];P0=s.c.M[V+'0'];P1=s.c.M[V+'1'];q0=(P0['p']+P0['W']@D[i-1])[P0['solid']];q1=(P1['p']+P1['W']@D[i])[P1['solid']];print(V,' | '.join(r),'| 바꿔 끼울 때 어긋남 %.3f %.3f'%tuple(np.abs(np.percentile(q0,[3,50,97],0)-np.percentile(q1,[3,50,97],0)).max(0)))
def looks(n):
    """몹마다 게임 화면에서 잰 색·명암(looks/<번호>.json). 아직 재지 않은 몹은 잰 몹들의 가운데 값"""
    for f in (n,'avg'):
        p=os.path.join(os.environ.get('LOOKS','/tmp/w/looks'),f'{f}.json')
        if os.path.exists(p):return json.load(open(p))
