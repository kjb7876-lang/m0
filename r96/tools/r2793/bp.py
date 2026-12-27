"""깎은 몸(hull)에 두 다리로 걷는 몹의 뼈와 다섯 동작을 단다. 쓰기: python bp.py <원화 폴더> <출력 앞말> [값=…]
서 있는 앞·뒤 그림(두 발이 갈라진 칸)과 두 다리가 겹친 옆그림 칸을 cells 로 고른다. 그러면 다리 둘이 앞그림에서 저절로 갈린다.
hy 엉덩이 높이(키의 비율), leg 두 발 사이 반폭(m, 0 이면 잰다), ab 팔과 몸통의 경계(그 높이 반폭의 비율, 어깨·허리), hand 손 높이, robe 치마·두루마기(다리를 따라 덜 움직임), style swipe 휘두르기 / slam 두 손 내리찍기 / shoot 겨눠 쏘기 / lunge 들이받기, rc 닿는 순간 팔을 드는 각도(thrust·push, 112 면 어깨 높이로 곧게), ln 그때 윗몸 숙임 배율, arm 치는 팔(R·L), stoop 구부정함(도), step_ 보폭(m)"""
import sys,os,time;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),'/tmp/w/v2050/t','/tmp/w/kit']
from hull import *
from mot import Engine,step,S_,C_
import mot,hull
sm=lambda a,b,x:np.clip((x-a)/(b-a+1e-9),0,1)**2*(3-2*np.clip((x-a)/(b-a+1e-9),0,1))
def bounds(h,ab,hand,sh):
    """높이마다 팔과 몸통이 갈리는 가로 자리(m). 앞그림에 틈이 있으면 그 가운데, 없으면 반폭의 ab 배"""
    m=h.F[0];y0,y1=h.y[0][0],h.y[0][-1];fs=np.linspace(hand-.14,sh+.06,40);o={}
    for s in (1,-1):
        v=[]
        for f in fs:
            r=int(round(y1-f*(y1-y0)));q=[((a-h.cf)*s,(b-h.cf)*s) for a,b in segs(m[r])];q=sorted((min(t),max(t)) for t in q);w=max([t[1] for t in q]+[8.]);g=np.interp(f,[hand,sh],[ab[1],ab[0]])*w
            gap=[(a[1]+b[0])/2 for a,b in zip(q,q[1:]) if a[1]>.25*w and b[0]<.95*w];v.append(min(gap,key=lambda x:abs(x-g)) if gap and min(abs(x-g) for x in gap)<.30*w else g)
        v=np.array(v);v=np.array([np.median(v[max(0,i-3):i+4]) for i in range(len(v))]);k=np.hanning(7);o[s]=np.convolve(np.pad(v,3,'edge'),k/k.sum(),'valid')/KG
    lo,H=(488-y1)/KG,(y1-y0)/KG;return lambda s,y:np.interp((y-lo)/H,fs,o[s]),lambda y:(y-lo)/H
NOARM=()   # 앞그림에서 이미 지운 팔
ONE=0   # 한 손에만 긴 무기를 든 몹: 그쪽 팔만 아래까지 가른다
def cuts(h,ab,hand,sh,ov=.012,cut=0,hy=.47,leg=0):
    """몸통·왼팔·오른팔. 어깨에서는 겹치게 두어 팔을 들어도 틈이 없다"""
    B,fr=bounds(h,ab,hand,sh);cut=cut or hand-.13;top=lambda y:(sh+.05-fr(y))*1.2;bot=lambda y,s=-1:(fr(y)-(cut if s==ONE else max(cut,hand-.13)))*1.2 if ONE else (fr(y)-cut)*1.2;H=(h.y[0][-1]-h.y[0][0])/KG;om=lambda y:ov+.055*sm(sh-.14,sh-.02,fr(y))
    arm=lambda s:(lambda x,y:np.minimum(np.minimum(x*s-B(s,y)+om(y),top(y)*H/1.2),bot(y,s)*H/1.2))
    def tr(x,y):
        q=np.minimum(B(1,y)-x if 'aL' not in NOARM else 9.,B(-1,y)+x if 'aR' not in NOARM else 9.)+om(y)*.4;out=(fr(y)>sh-.01)|(fr(y)<cut);q=np.where(out,9.,q);return np.minimum(q,(fr(y)-(hy-.13))*H) if leg else q
    o=[('tr',tr)]+[(n,arm(s)) for n,s in (('aL',1),('aR',-1)) if n not in NOARM]
    if leg:   # 다리도 가른다: 두 다리가 붙은 바지는 가운데에서, 엉덩이 쪽은 몸통 속으로 겹쳐 넣는다
        m=h.F[0];y0,y1=h.y[0][0],h.y[0][-1];r=m[int(y1-.12*(y1-y0)):int(y1-.03*(y1-y0))];x=np.where(r.any(0))[0];g=[(b,c) for (a,b),(c,d) in zip(segs(r.any(0)),segs(r.any(0))[1:])];md=(np.mean(min(g,key=lambda t:abs(np.mean(t)-h.cf)))-h.cf)/KG if g else (x[0]+x[-1])/2/KG-h.cf/KG;h.mid=md
        lg=lambda s:(lambda x,y:np.minimum(np.minimum((x-md)*s+.004,(hy-.04-fr(y))*H),np.where(fr(y)>(cut if not ONE or s==ONE else hand-.13),B(s,y)-x*s+.004,9.)))
        o+=[('lL',lg(1)),('lR',lg(-1))]
    return o
def rig(h,P,hy,leg,ab,hand,robe,sh):
    legs_=h.otag is not None and 'lL' in set(h.otag)
    lo,hi=0. if NOF else P[:,1].min(),P[:,1].max();H=hi-lo;Y=lambda f:lo+f*H;y=(P[:,1]-lo)/H
    band=lambda a,b:P[(y>a)&(y<b)]
    foot=band(0,.10);lx={}
    for s in (1,-1):
        q=foot[foot[:,0]*s>.01];lx[s]=(np.median(q[:,0]) if len(q)>20 else s*.12) if not leg else s*leg
    zc=lambda a,b,c=lambda p:np.ones(len(p),bool):(lambda q:(q[:,2].min()+q[:,2].max())/2 if len(q) else 0.)(band(a,b)[c(band(a,b))])
    core=lambda p:np.abs(p[:,0])<.10
    zh,zs,zt=zc(hy-.05,hy+.05,core),zc(.62,.72,core),zc(.88,1.,core);zf=float(np.median(foot[:,2])) if len(foot) else zh+.02;zk=(zh+zf)/2
    R=Rig();R.add('root',V(0,0,0),V(0,.1,0));R.add('hips',V(0,Y(hy),zh),V(0,Y(hy+.10),zh),'root');R.add('body',V(0,Y(hy+.08),zh*.7+zs*.3),V(0,Y(.66),zs),'hips');R.add('chest',V(0,Y(.66),zs),V(0,Y(sh+.03),zs),'body');R.add('neck',V(0,Y(sh+.03),zs*.5+zt*.5),V(0,Y(sh+.07),zt),'chest');R.add('head',V(0,Y(sh+.07),zt),V(0,Y(1),zt),'neck')
    W={n:np.zeros(len(P)) for n in ('hips','body','chest','neck','head')}
    # 등뼈
    c=[hy+.09,.665,sh+.035,sh+.075];bw=[.05,.05,.022,.025];k=np.ones(len(P))
    for n,a,b in zip(('hips','body','chest','neck'),c,bw):t=sm(a-b,a+b,y);W[n]=k*(1-t);k=k*t
    W['head']=k
    # 다리: 앞그림에서 갈린 두 다리를 좌우로, 무릎과 발목은 높이로
    mid=(lx[1]+lx[-1])/2;cw=.02+.10*robe
    for s,n in ((1,'L'),(-1,'R')):
        x=lx[s];R.add('th'+n,V(x*.82,Y(hy-.01),zh),V(x*.95,Y(hy*.53),zk),'hips');R.add('si'+n,V(x*.95,Y(hy*.53),zk+.012),V(x,Y(.055),zf-.03),'th'+n);R.add('ft'+n,V(x,Y(.055),zf-.03),V(x,lo+.01,zf+.09),'si'+n)
        side=sm(-cw,cw,(P[:,0]-mid)*s)
        if h.otag is not None:side=np.where(h.otag=='l'+n,1.,np.where(np.char.startswith(h.otag.astype(str),'l'),0.,side))
        up=sm(hy+.02,hy-.10-.06*robe,y)*(1-.35*robe);up=up if h.otag is None or not legs_ else np.where(h.otag=='tr',up*.4,up);q=side*up*LW;kn=sm(hy*.53+.035,hy*.53-.035,y);an=sm(.085,.035,y)
        W['th'+n]=q*(1-kn);W['si'+n]=q*kn*(1-an);W['ft'+n]=q*kn*an
    L=W['thL']+W['siL']+W['ftL']+W['thR']+W['siR']+W['ftR']
    for n in ('hips','body','chest'):W[n]=W[n]*(1-L)
    # 팔: 높이마다 몸 반폭의 ab 배보다 바깥
    ys=np.linspace(hand-.10,sh+.02,14);hw={}
    for s in (1,-1):hw[s]=np.array([(lambda q:np.percentile(q[q[:,0]*s>0][:,0]*s,97) if (q[:,0]*s>0).sum()>6 else .1)(band(f-.03,f+.03)) for f in ys])
    for s,n in ((1,'L'),(-1,'R')):
        b=np.interp(y,ys,hw[s]*np.interp(ys,[hand,sh],[ab[1],ab[0]]));a=sm(-.022,.022,P[:,0]*s-b)*sm(hand-.13,hand-.09,y)*sm(sh+.035,sh+.0,y)
        if h.otag is not None:a=(h.otag=='a'+n)*1.
        hx=np.interp(hand,ys,hw[s]);sx=np.interp(sh-.03,ys,hw[s])*(ab[0]+.10);q=P[(a>.8)&(np.abs(y-hand)<.05)];hz=float(np.median(q[:,2])) if len(q)>5 else zs;hxm=float(np.median(q[:,0])) if len(q)>5 else s*hx*.85
        E_=V(s*np.interp((sh+hand)/2,ys,hw[s])*.86,Y((sh+hand)/2),(zs+hz)/2-.01);A_=V(s*sx,Y(sh-.03),zs);H_=V(hxm,Y(hand),hz)
        R.add('arm'+n,A_,E_,'chest');R.add('fore'+n,E_,H_,'arm'+n);el=sm((sh+hand)/2+.03,(sh+hand)/2-.03,y);lg=a
        for m in list(W):  # 팔 몫만큼 다른 뼈에서 덜어 낸다
            if m[:3]!='arm' and m[:4]!='fore':W[m]=W[m]*(1-lg)
        W['arm'+n]=a*(1-el);W['fore'+n]=a*el
    names=[n for n in R.order if n in W];M_=np.stack([W[n] for n in names],1);M_/=M_.sum(1,keepdims=True)+1e-9;ws=[]
    for r in M_:
        ix=[i for i in np.argsort(-r)[:4] if r[i]>.01] or [int(np.argmax(r))];t=sum(r[i] for i in ix);ws.append({names[i]:float(r[i]/t) for i in ix} if t>0 else {'hips':1.})
    return R,ws,H
def fin(rows):
    """마지막 칸에서 움직인 뼈를 모두 제자리로(안 적은 뼈는 마지막 값에 머문다)"""
    t,d=rows[-1];return rows[:-1]+[(t,{**{k:(0,)*len(v) for _,q in rows[:-1] for k,v in q.items()},**d})]
NOF=0   # 깎은 몸에 발이 없는 몹(다리를 모두 따로 지음): 아랫단을 바닥까지 늘이지 않고 키는 바닥부터 잰다
LW=1.   # 몸통 아랫단이 넓적다리를 따라가는 정도(다리를 따로 단 몹은 줄인다)
LA=1.   # 쓰러질 때 왼팔(물건을 안은 팔)이 벌어지는 정도
HANG=0.
RP={}
def clips(R,parts,H,style,arm,stoop,st,wt,armw,heavy,fall='fwd',sag=.4,fp=1.,floor=0.,fy=0.,lk=1.,hs=.93,pit=1.,tw_=1.,pb=1.,rc=54.,ln=1.,stp=1.,fb=1.,wb=0.):
    e=Engine(R,parts,ik={n:dict(b=('th'+n[1],'si'+n[1],'ft'+n[1]),sp='world',body=.45) for n in ('lR','lL')},lift='hips',clamp=('Idle','Walk','Attack','Hit','Death'),floor=floor,base={'hips.t':(0,-.012,0)})
    if RP:   # 서 있는 자세 자체를 바꾼다(굽은 등·꺾인 무릎·벌린 팔): 모든 동작에 더해진다
        rp={};[rp.__setitem__(n,q) for k,v in RP.items() for n,q in e.exp(k,v)];x0=e.exp;e.base={n:v+rp.get(n,0.) for n,v in e.base.items()};e.exp=lambda k,v:[(n,q+rp.get(n,0.)) for n,q in x0(k,v)]
    IT=2.8;a=armw;g=stoop
    # 몸이 바닥에 눕는 동작은 발을 풀어 준다
    def idle(t):
        p=t/IT;return e.mkd({'hips.t':(.010*S_(p,.1),-.016+.008*S_(p),0),'hips':(0,2*S_(p,.1),1.*S_(p,.1)),'body':(1.6*S_(p,.1),2.2*S_(p,.05),1.*S_(p,.3)),'chest':(2.4*S_(p,.18),1.5*S_(p,.12),0),'neck':(-1.5*S_(p,.25),3*S_(p,.2),0),'head':(-1.5*S_(p,.3),5*S_(p,.26),2*S_(p,.4)),'arm*':(2.5*S_(p,.3),0,2.5*S_(p,.2)*a),'fore*':(-3-2.5*S_(p,.36),0,0),**({'arm'+arm:(HANG+2*S_(p,.3),0,0)} if HANG else {})})
    def walk(t):
        p=t/WT;q=heavy;return e.mkd({'lR':step(p,st,.10*q,.60,28*pit,14*pit,0,4),'lL':step(p+.5,st,.10*q,.60,28*pit,14*pit,0,4),'hips.t':(.030*S_(p,.05)*q,-.045*q+.022*q*C_(2*p,.14),0),'hips':(3,8*S_(p,.02),4*S_(p,.05)*q),'body':(5+2*S_(2*p,.1),-8*S_(p,.04),-3.5*S_(p,.02)*q),'chest':(2,-6*S_(p,.06),0),'neck':(-3,4*S_(p,.05),0),'head':(-3+2.5*S_(2*p,.3),3*S_(p,.1),0),
            'armL':(24*S_(p,.0)*a,0,3),'armR':(-24*S_(p,.0)*a,0,-3),'foreL':(-14+9*S_(p,.08)*a,0,0),'foreR':(-14-9*S_(p,.08)*a,0,0),**({'arm'+arm:(HANG+8*S_(p,.5),0,0)} if HANG else {})})
    WT=wt;s=1 if arm=='R' else -1;o='L' if arm=='R' else 'R';A_,F_='arm'+arm,'fore'+arm;B_,G_='arm'+o,'fore'+o;fw,bk=('lL','lR') if arm=='R' else ('lR','lL')   # 치는 팔 반대쪽 발이 나간다
    Z=lambda y,r:(y*s,r*s)
    if style=='slam':
        up={'arm*':(-150*a,0,10),'fore*':(-50*a,0,0)};dn={'arm*':(-62*a,0,-4),'fore*':(-8*a,0,0)};lo={'arm*':(-46*a,0,-4),'fore*':(-6*a,0,0)}
        K=[(.13,{'body':(8,0,0),'arm*':(10,0,4)}),(.34,{'hips.t':(0,.0,-.07),'hips':(-5,0,0),'body':(-13,0,0),'chest':(-9,0,0),'neck':(6,0,0),'head':(8,0,0),**up}),(.42,{'hips.t':(0,.005,-.09),'hips':(-6,0,0),'body':(-15,0,0),'chest':(-11,0,0),'neck':(7,0,0),'head':(9,0,0),'arm*':(-160*a,0,12),'fore*':(-58*a,0,0),fw:(0,.05,.10,-8,0)}),
           (.50,{'hips.t':(0,-.10,.13),'hips':(10,0,0),'body':(24,0,0),'chest':(14,0,0),'neck':(-12,0,0),'head':(-14,0,0),**dn,fw:(0,0,.24,0,0),bk:(0,0,-.06,26,0)}),(.58,{'hips.t':(0,-.115,.14),'hips':(11,0,0),'body':(27,0,0),'chest':(16,0,0),'neck':(-12,0,0),'head':(-14,0,0),**lo,fw:(0,0,.24,0,0),bk:(0,0,-.06,28,0)}),(.76,{'hips.t':(0,-.05,.06),'body':(10,0,0),'chest':(5,0,0),'arm*':(-18*a,0,0),'fore*':(-10,0,0),fw:(0,.03,.12,0,0)})]
    elif style=='shoot':
        ai={A_:(-6,0,0),F_:(-4,0,0)}
        K=[(.13,{'body':(3,Z(4,0)[0],0)}),(.34,{'hips.t':(0,-.03,-.05),'hips':(0,Z(-6,0)[0],0),'body':(-3,Z(-8,0)[0],0),'chest':(-2,Z(-5,0)[0],0),'head':(3,Z(12,0)[0],0),**ai,bk:(0,0,-.10,6,0)}),(.44,{'hips.t':(0,-.035,-.09),'hips':(0,Z(-7,0)[0],0),'body':(-3,Z(-9,0)[0],0),'chest':(-2,Z(-6,0)[0],0),'head':(3,Z(14,0)[0],0),**ai,bk:(0,0,-.10,6,0)}),
           (.50,{'hips.t':(0,-.05,.15),'hips':(5,Z(5,0)[0],0),'body':(11,Z(7,0)[0],0),'chest':(7,Z(5,0)[0],0),'head':(-10,Z(-8,0)[0],0),A_:(-10,0,0),fw:(0,0,.16,0,0),bk:(0,0,-.08,16,0)}),(.56,{'hips.t':(0,-.04,-.03),'hips':(-3,Z(2,0)[0],0),'body':(-9,Z(2,0)[0],0),'chest':(-8,0,0),'head':(4,0,0),A_:(-22,0,0),fw:(0,0,.16,0,0)}),(.74,{'hips.t':(0,-.02,0),'body':(-2,0,0),'chest':(-2,0,0),fw:(0,0,.04,0,0)})]
    elif style=='lunge':
        K=[(.13,{'body':(8,0,0),'head':(5,0,0)}),(.34,{'hips.t':(0,-.05,-.12),'hips':(-6,0,0),'body':(-14,Z(-8,0)[0],0),'chest':(-10,Z(-6,0)[0],0),'neck':(6,0,0),'head':(-6,Z(8,0)[0],0),'arm*':(26*a,0,20*a),'fore*':(-34*a,0,0)}),(.42,{'hips.t':(0,-.06,-.14),'hips':(-7,0,0),'body':(-16,Z(-9,0)[0],0),'chest':(-12,Z(-7,0)[0],0),'neck':(7,0,0),'head':(-8,Z(9,0)[0],0),'arm*':(32*a,0,24*a),'fore*':(-40*a,0,0),fw:(0,.05,.08,-8,0)}),
           (.50,{'hips.t':(0,-.11,.20),'hips':(12,0,0),'body':(26,Z(5,0)[0],0),'chest':(14,Z(4,0)[0],0),'neck':(-12,0,0),'head':(-16,0,0),'arm*':(-58*a,0,-6),'fore*':(-14*a,0,0),fw:(0,0,.30,0,0),bk:(0,0,-.08,30,0)}),(.58,{'hips.t':(0,-.12,.21),'hips':(13,0,0),'body':(28,Z(6,0)[0],0),'chest':(15,Z(4,0)[0],0),'neck':(-12,0,0),'head':(-16,0,0),'arm*':(-48*a,0,-10),'fore*':(-20*a,0,0),fw:(0,0,.30,0,0),bk:(0,0,-.08,32,0)}),(.76,{'hips.t':(0,-.05,.08),'body':(10,0,0),'chest':(5,0,0),'arm*':(-14*a,0,0),fw:(0,.03,.14,0,0)})]
    elif style in('thrust','push'):   # 팔을 쳐들지 않고 뒤로 당겼다가 몸을 실어 앞으로 뻗는다(push = 두 팔). 겨드랑이와 옷이 찢기지 않는다
        two=style=='push';tw=(.35 if two else .8)*tw_;ar=lambda u,f,r=0:({'arm*':(u*a,0,r*a),'fore*':(f*a,0,0)} if two else {A_:(u*a,0,r*a*s),F_:(f*a,0,0)});ot=lambda u,f:({} if two else {B_:(u*a,0,0),G_:(f*a,0,0)})
        K=[(.13,{'body':(4,Z(6*tw,0)[0],0),**ar(6,-10)}),(.34,{'hips.t':(0,-.01 if wb else -.03,-.13*pb),'hips':(-3,Z(-10*tw,0)[0],0),'body':(-8,Z(-17*tw,0)[0],0),'chest':(-6,Z(-13*tw,0)[0],0),'neck':(3,Z(11*tw,0)[0],0),'head':(4,Z(15*tw,0)[0],0),**ar(34,-46*fb,6),**(ot(14,-5) if wb else ot(4,-14))}),
           (.42,{'hips.t':(0,-.012 if wb else -.04,-.16*pb),'hips':(-4,Z(-12*tw,0)[0],0),'body':(-10,Z(-20*tw,0)[0],0),'chest':(-7,Z(-15*tw,0)[0],0),'neck':(4,Z(13*tw,0)[0],0),'head':(5,Z(18*tw,0)[0],0),**ar(40,-54*fb,7),**(ot(18,-5) if wb else ot(6,-16)),fw:(0,.02 if wb else .06,.10-1.8*wb,0 if wb else -10,0),**({bk:(0,.02,-wb,12,0)} if wb else {})}),
           (.50,{'hips.t':(0,-.085*stp,.19),'hips':(7*ln,Z(12*tw,0)[0],0),'body':(15*ln,Z(19*tw,0)[0],0),'chest':(8*ln,Z(15*tw,0)[0],0),'neck':(-8,Z(-12*tw,0)[0],0),'head':(-10,Z(-16*tw,0)[0],0),**ar(-rc,-6,-3),**ot(22,-20),fw:(0,0,.27*stp,0,0),bk:(0,0,-.08*stp**3,28+10*(stp-1),0)}),
           (.58,{'hips.t':(0,-.09*stp,.195),'hips':(7*ln,Z(13*tw,0)[0],0),'body':(16*ln,Z(20*tw,0)[0],0),'chest':(9*ln,Z(16*tw,0)[0],0),'neck':(-8,Z(-13*tw,0)[0],0),'head':(-10,Z(-17*tw,0)[0],0),**ar(2-rc,-5,-3),**ot(24,-20),fw:(0,0,.27*stp,0,0),bk:(0,0,-.08*stp**3,29+10*(stp-1),0)}),
           (.76,{'hips.t':(0,-.035,.07),'body':(6,Z(7*tw,0)[0],0),'chest':(3,Z(5*tw,0)[0],0),**ar(-16,-10),fw:(0,.03,.12,0,0)})]
    else:
        K=[(.13,{'body':(4,Z(6,0)[0],0),A_:(10*a,0,4*s)}),(.34,{'hips.t':(0,-.02,-.07),'hips':(-3,Z(-12,0)[0],0),'body':(-7,Z(-20,0)[0],0),'chest':(-6,Z(-16,0)[0],0),'neck':(3,Z(14,0)[0],0),'head':(3,Z(18,0)[0],0),A_:(-118*a,0,-34*a*s),F_:(-62*a,0,0),B_:(-24*a,0,0),G_:(-20,0,0)}),(.42,{'hips.t':(0,-.025,-.085),'hips':(-4,Z(-14,0)[0],0),'body':(-8,Z(-23,0)[0],0),'chest':(-7,Z(-19,0)[0],0),'neck':(3,Z(16,0)[0],0),'head':(3,Z(21,0)[0],0),A_:(-126*a,0,-38*a*s),F_:(-70*a,0,0),B_:(-28*a,0,0),G_:(-24,0,0),fw:(0,.05,.10,-8,0)}),
           (.50,{'hips.t':(0,-.075,.13),'hips':(8,Z(13,0)[0],0),'body':(17,Z(20,0)[0],0),'chest':(10,Z(17,0)[0],0),'neck':(-9,Z(-14,0)[0],0),'head':(-10,Z(-18,0)[0],0),A_:(-66*a,0,14*a*s),F_:(-8*a,0,0),B_:(28*a,0,0),G_:(-24,0,0),fw:(0,0,.25,0,0),bk:(0,0,-.07,26,0)}),(.58,{'hips.t':(0,-.085,.14),'hips':(9,Z(15,0)[0],0),'body':(19,Z(24,0)[0],0),'chest':(11,Z(20,0)[0],0),'neck':(-9,Z(-15,0)[0],0),'head':(-10,Z(-20,0)[0],0),A_:(-40*a,0,30*a*s),F_:(-14*a,0,0),B_:(32*a,0,0),G_:(-28,0,0),fw:(0,0,.25,0,0),bk:(0,0,-.07,28,0)}),
           (.76,{'hips.t':(0,-.035,.05),'body':(7,Z(8,0)[0],0),'chest':(4,Z(6,0)[0],0),A_:(-12*a,0,8*a*s),F_:(-10,0,0),fw:(0,.03,.12,0,0)})]
    if fy:   # 발바닥이 두꺼운 몹: 뒤꿈치를 들 때 앞코가 바닥에 묻히지 않게 뒷발을 올린다
        for _,k in K:
            if bk in k:v=k[bk];k[bk]=(v[0],v[1]+fy,*v[2:])
    H0={A_:(HANG,0,0)} if HANG else {};atk=e.keyed(fin([(0,H0)]+K+[(1.,H0)]))   # HANG = 서 있을 때 무기 든 팔을 뒤로 당겨 두는 각
    hit=e.keyed([(0,{}),(.06,{'hips.t':(.02,-.02,-.07),'hips':(-5,6,3),'body':(-13,8,4),'chest':(-10,5,3),'neck':(8,-4,0),'head':(-14,-8,5),'arm*':(-14*a,0,12*a),'fore*':(-24*a,0,0),'lR':(0,0,-.05,0,0)}),(.17,{'hips.t':(.01,-.025,-.05),'body':(-6,4,2),'chest':(-4,2,1),'head':(-5,-3,2),'arm*':(-6*a,0,6*a),'fore*':(-14*a,0,0)}),(.30,{'body':(3,0,0),'head':(3,0,0)}),(.44,{})])
    hp=R.J['hips'][1];kn=hp-R.J['siL'][1]
    death=e.keyed([(0,{}),(.12,{'hips.t':(.01,-.02,-.05),'hips':(-4,5,3),'body':(-12,6,3),'chest':(-9,4,2),'head':(-16,-6,4),'arm*':(-12*a,0,14*a),'fore*':(-22*a,0,0)}),
       (.40,{'hips.t':(0,-kn*.80,.05),'hips':(6,4,0),'body':(10,3,-3),'chest':(12,0,-2),'neck':(8,0,0),'head':(20,4,-4),'arm*':(4,0,4),'fore*':(-8,0,0),'lR':(-.03,.02,-kn*.55,58,0),'lL':(.03,.02,-kn*.40,54,0)}),(.52,{'hips.t':(0,-kn*.84,.05),'hips':(8,4,0),'body':(12,3,-3),'chest':(13,0,-2),'neck':(9,0,0),'head':(22,4,-5),'arm*':(6,0,4),'fore*':(-8,0,0),'lR':(-.03,.02,-kn*.58,62,0),'lL':(.03,.02,-kn*.42,58,0)}),
       (.80,{'hips.t':(.02,-hp*.72,.20),'hips':(66,8,5),'body':(12,3,-3),'chest':(7,0,0),'neck':(-4,0,0),'head':(-6,14,-6),'arm*':(-26*a,0,24*a),'fore*':(-14*a,0,0),'lR':(-.04,.05,-kn*.95,78,0),'lL':(.04,.05,-kn*.80,76,0)}),(.92,{'hips.t':(.02,-hp*.86,.22),'hips':(82,8,6),'body':(9,3,-3),'chest':(4,0,0),'neck':(-4,0,0),'head':(-4,18,-7),'arm*':(-12,0,16*a),'fore*':(-8*a,0,0),'lR':(-.04,.05,-kn*1.02,82,0),'lL':(.04,.05,-kn*.86,80,0)}),
       (1.05,{'hips.t':(.02,-hp*.85,.22),'hips':(72,8,6),'body':(9,3,-3),'head':(-4,18,-7)}),(1.18,{'hips.t':(.02,-hp*.88,.22),'hips':(84,8,6),'body':(8,3,-3),'chest':(3,0,0),'head':(-2,20,-8),'arm*':(-15,0,17*a),'fore*':(-6*a,0,0)}),(1.6,{'hips.t':(.02,-hp*.88,.22),'hips':(84,8,6),'body':(8,3,-3),'chest':(3,0,0),'neck':(-4,0,0),'head':(-2,20,-8),'arm*':(-15,0,17*a),'fore*':(-6*a,0,0),'lR':(-.04,.05,-kn*1.02,82,0),'lL':(.04,.05,-kn*.86,80,0)})])
    if fall=='slump':   # 몸통이 두꺼운 몹: 무릎이 꺾이고 윗몸이 제 무게로 주저앉는다
        J=R.J;l1,l2=np.linalg.norm(J['chest']-J['body']),np.linalg.norm(J['neck']-J['chest']);z0,z1=.55*kn*lk,.42*kn*lk
        def sl(u,p,r,ar,f):return {'hips.t':(.02*u,-hp*hs*min(1,u*1.05),.04),'hips':(5*p,5*u,3*u),'body':(15*p,3*u,-3*u),'chest':(15*p,2*u,-3*u),'neck':(8*p,0,0),'head':(16*p,7*u,-6*u),'body.t':(0,-l1*sag*u,0),'chest.t':(0,-l1*sag*u,0),'neck.t':(0,-l2*sag*u,0),'armR':(ar-10*u,0,r),'armL':((ar-10*u)*LA,0,r*LA),'foreR':(f*1.6*a,0,0),'foreL':(f*1.6*a*LA,0,0),'lR':(-.07*u,.13*lk*u,-z0,78*u*fp,0),'lL':(.07*u,.13*lk*u,-z1,74*u*fp,0)}
        death=e.keyed([(0,{}),(.12,{'hips.t':(.01,-.02,-.05),'hips':(-4,5,3),'body':(-12,6,3),'chest':(-9,4,2),'head':(-16,-6,4),'arm*':(-12*a,0,14*a),'fore*':(-22*a,0,0)}),(.42,sl(.55,.5,20,2,-10)),(.52,sl(.58,.6,22,2,-10)),(.78,sl(1.,1.,60,-16,-22)),(.90,sl(.95,.9,55,-14,-18)),(1.08,sl(1.02,1.06,63,-17,-24)),(1.6,sl(1.03,1.1,64,-18,-25))])
    return e,[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',death,1.6,False)]
def hammer(a,raw,h):
    A=raw['walk_side6'];z=lambda px:(512-px-h.cs)/KG;H0=(-.35,334,z(208));H1=(-.47,418,z(140));T=dict(hard=1)
    d=nz((asm_pt(H1)-asm_pt(H0))[None])[0]
    a.rod(A,[(206,346),(190,364)],[7,7],[(H0[0]+.02,322,H0[2]-.06),H0,(-.385,356,z(191))],[8,8,9],'foreR',n=9,m=12,w=90,h=40,**T)
    for s in (1,-1):a.rod(A,[(196,372),(172,390),(152,412)],[5,5,5],[(-.385+.01*s,354,z(192)),(-.41+.075*s,378,z(172)),(-.445+.075*s,404,z(150)),(-.46+.05*s,424,z(134))],[7,7,7,8],'foreR',n=16,m=10,w=180,h=34,**T)
    c=asm_pt((-.485,444,z(116)));u=nz(np.cross(d,V(1,0,0))[None])[0];p=[c-u*.30,c-u*.20,c-u*.17,c+u*.17,c+u*.20,c+u*.30];a.rod(A,[(98,410),(118,441),(138,472)],[17,17,17],[((q[0]),488-q[1]*KG,q[2]) for q in p],[33,33,25,25,33,33],'foreR',n=26,m=16,w=300,h=110,dent=.02,box=1,**T)
def asm_pt(q):return V(q[0],(488-q[1])/KG,q[2])
TA=224   # 따로 지은 팔 결의 높이(화소)
HAM={'17-mechanized-stage8-mercy-corrector':dict(flip=1,leg=(296,322,46,338),erase={'walk_down4':[(0,342,197,512)],'idle_side4':[(0,352,200,512),(0,340,190,512)],'walk_side6':[(0,346,212,512),(0,400,222,460)],'walk_up4':[(313,372,512,448)]},build=hammer)}
def make(folder,out,jo=.01,cells=(1,1,1),hy=.47,leg=0,ab=(.66,.60),hand=.42,sh=.80,robe=0.,style='swipe',arm='R',stoop=0,step_=.24,WT=1.,armw=1.,heavy=1.,SAT=1.3,CON=1.35,GAIN=1.1,CR=1.,tri=13000,split=1,cut=0,legs=1,fall='fwd',sag=.4,fp=1.,floor=0.,fy=0.,lk=1.,hs=.93,pit=1.,tw=1.,pb=1.,rc=54.,ln=1.,stp=1.,fb=1.,wb=0.,ta=0,hang=0.,tint=None,ham=0,er=2.2,one_=0,la=1.,hug='',lw=1.,cln=0,nof=0,dk=0.,edge=.95,rp='',**hk):
    global ONE,NOARM
    global LA,LW,NOF,HANG;HANG=hang;NOF=nof;LA=la;LW=lw;ONE=one_;NOARM=()
    if ta:import arms;NOARM=tuple('a'+q.get('s','R') for q in arms.ARMS[folder.split('/')[-1]] if 'at' in q)
    if hug:NOARM=tuple(NOARM)+('a'+hug,)   # 물건을 끌어안은 팔: 몸통에 붙여 둔다
    global RP;RP={k:tuple(map(float,v.split('/'))) for k,v in (z.split(':') for z in rp.split(';') if z)}
    T0=time.time();hull.ER=er;hull.DK=dk;hull.JO=jo;hk.setdefault('bm',1 if hk.get('dz') else 0);hk.setdefault('one',.30);hk.setdefault('bridge',1);X=HAM.get(folder.split('/')[-1]) if ham else None;old=hull.art
    if ta:
        import arms
        if folder.split('/')[-1] in arms.FLIP:raw_=hull.art;old=hull.art=lambda fo,sh,i=0:(lambda q:(q[0][:,::-1],q[1][:,::-1]) if 'side' in sh else q)(raw_(fo,sh,i))
    if X:   # 옆그림이 왼쪽을 보는 몹은 뒤집고, 큰 무기는 그림에서 지운 뒤 따로 지어 손에 쥐인다
        def pick(fo,sh,i=0):
            m,c=old(fo,sh,i);m=m.copy()
            for a,b,x,y in X['erase'].get(sh,()):m[b:y,a:x]=False
            if 'side' in sh and X.get('leg'):   # 앞뒤로 크게 벌린 다리: 먼 다리를 지우고 가까운 다리를 엉덩이 밑으로 끌어온다
                x1,y0,d,xf=X['leg'];m[y0+36:,xf:]=False;M2,C2=m.copy(),c.copy();M2[y0:,:x1]=False
                for y in range(y0,512):
                    k=int(round(d*min(1,(y-y0)/70)));w=m[y,:x1];q=np.where(w)[0];M2[y,q+k]=True;C2[y,q+k]=c[y,q]
                m,c=M2,C2
            return (m[:,::-1],c[:,::-1]) if 'side' in sh and X.get('flip') else (m,c)
        hull.art=pick
    if ta:
        import arms;FE,FI=(q.get(folder.split('/')[-1],()) for q in (arms.FRONT,arms.FILL));SI=arms.SIDE.get(folder.split('/')[-1],())
        def pick2(fo,sh,i=0):
            m,c=old(fo,sh,i)
            if SI and 'side' in sh:
                m=m.copy()
                for a,b,x,y in SI:m[b:y,a:x]=False
            if FE and 'side' not in sh:   # 뒷그림은 좌우를 뒤집은 자리
                m=m.copy()
                for a,b,x,y in FE:m[b:y,slice(a,x) if 'down' in sh else slice(512-x,512-a)]=False
            if 'side' not in sh and FI:
                c=c.astype(np.uint8);w=np.zeros(m.shape,np.uint8)
                for a,b,x,y in FI:w[b:y,slice(a,x) if 'down' in sh else slice(512-x,512-a)]=255
                c=cv2.inpaint(c,w,5,cv2.INPAINT_TELEA).astype(np.float32)
            return m,c
        hull.art=pick2
    try:h=Hull(folder,cells=cells,**hk)
    finally:hull.art=old
    h.edge=edge
    if split:h.split(cuts(h,ab,hand,sh,cut=cut,hy=hy,leg=legs and robe<.3))
    P,N,F,im,uv=h.build(tri=tri,**(dict(size=(2048,900)) if X else dict(size=(2048,1024-TA)) if ta else {}));g0=P[:,1].min();g0=(488-np.where(old(folder,'walk_down4',cells[0])[0].any(1))[0][-1])/KG if ta and arms.FRONT.get(folder.split('/')[-1]) and robe>=.3 else g0;P=P-V(0,g0,0)   # 발까지 지운 몹은 원화의 발끝이 바닥
    if cln:   # 옆그림의 겹친 팔 때문에 몸에 묻은 넓은 검은 얼룩을 지운다. 가는 금(판 이음매)은 남긴다
        g_=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_RGB2GRAY);k_=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n));w=cv2.dilate(cv2.morphologyEx((g_<cln).astype(np.uint8),cv2.MORPH_OPEN,k_(7)),k_(15));im=cv2.inpaint(im.astype(np.uint8),w,5,cv2.INPAINT_TELEA)
    # 그림마다 두 발의 높이가 조금 다르다 → 둘 다 바닥에 닿게 다리를 내린다
    HH=P[:,1].max();t=P[:,1]<hy*HH;md=getattr(h,'mid',0.);g=h.otag if h.otag is not None else np.full(len(P),'tr')
    for s in () if nof else (1,-1):
        m=(g==('lL' if s>0 else 'lR')) if 'lL' in set(g) else t&((P[:,0]-md)*s>0)
        if m.any():lo=P[m,1].min();P[m,1]-=lo*np.clip(1-P[m,1]/(hy*HH),0,1)/(1-lo/(hy*HH))
    if h.otag is not None:m=h.otag!='tr';P[m]+=N[m]*.0016   # 겹친 면이 서로 비치지 않게 팔다리를 아주 조금 바깥으로
    R,ws,H=rig(h,P,hy,leg,ab,hand,robe,sh)
    if ta:   # 팔 따로 짓기: 깎은 팔은 빼고 공격 그림의 뻗은 팔을 단다
        import asm,arms;a=asm.Asm();a.cf,a.g0,a.cell=h.cf,g0,cells[0];off=arms.build(a,folder.split('/')[-1],folder,old,R,H)+arms.legs(a,folder.split('/')[-1],folder,old,R,H);ok=~np.isin(h.otag,off);ix=np.cumsum(ok)-1;F=ix[F[ok[F].all(1)]];P,N,uv=P[ok],N[ok],uv[ok];ws=[w for w,k in zip(ws,ok) if k];hi,hu=a.pack(2048,TA);uv=np.vstack([uv*np.array([1,1-TA/1024]),hu*np.array([1,TA/1024])+np.array([0,1-TA/1024])]);im=np.vstack([im,hi]);F=np.vstack([F,np.vstack(a.F)+len(P)]);P=np.vstack([P,np.vstack(a.P)]);N=np.vstack([N,nz(np.vstack(a.N))]);ws=ws+a.W
    if X:
        import asm;a=asm.Asm();raw={k:old(folder,k,cells[1]) for k in ('idle_side4','walk_side6')};X['build'](a,raw,h);hi,hu=a.pack(2048,124);q=np.vstack(a.P)-V(0,g0,0);uv=np.vstack([uv*np.array([1,900/1024]),hu*np.array([1,124/1024])+np.array([0,900/1024])]);im=np.vstack([im,hi]);F=np.vstack([F,np.vstack(a.F)+len(P)]);P=np.vstack([P,q]);N=np.vstack([N,nz(np.vstack(a.N))]);ws=list(ws)+a.W
    class M:parts=[{'P':P[:,None],'UV':uv,'W':[[w] for w in ws],'tag':'body'}]
    e,CL=clips(R,M.parts,H,style,arm,stoop,step_,WT,armw,heavy,fall,sag,fp,floor,fy,lk,hs,pit,tw,pb,rc,ln,stp,fb,wb);res=e.author(CL,verbose=os.environ.get('VB')=='1')
    Image.fromarray(im).save(out+'.png');print(os.path.basename(out),write_glb(out+'.glb',R,M,P,N,F,tone(im,SAT,CON,GAIN,CR) if tint is None else np.clip(tone(im,SAT,CON,GAIN,CR)*np.array(tint,np.float32),0,255).astype(np.uint8),res),'높이',round(H,2),round(time.time()-T0,1),'초')
if __name__=='__main__':
    k={};[k.__setitem__(a.split('=')[0],eval(a.split('=')[1],{}) if a.split('=')[1][0] in '(-.0123456789' else a.split('=')[1]) for a in sys.argv[3:]];make(sys.argv[1],sys.argv[2],**k)
