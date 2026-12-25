"""두 발로 걷는 보스의 동작 스물한 가지. 원화 열 장(S SP SA [SR] · F FP FA · B BP BA)의 자세 사이를 잇고, 무게 옮김·되튐·늦게 따라오는 팔은 덧값으로 얹는다."""
from mo81 import *
HIT=.86;REL=.98
def walker(o={}):
    def mo(B,C,K,slots):
        M=Mo(B,C,K,slots);H=B.m.H/1.86;has=lambda v:v in B.V;TI=o.get('TI',5.2);TW=o.get('TW',1.16);VW=o.get('VW',1.16)*H;kb=o.get('sway',1.);vs=M.vis;N=lambda **k:k
        HO=o.get('HOLD',{});GG=lambda v:(-1. if v=='B' else 1.)*(-1. if o.get('LEFTY') and v[0]!='S' else 1.);hold=lambda v,c:add(c,{k:np.array([x]) for k,x in HO[v].items()}) if v in HO else c
        FL=o.get('FLOAT',0.)   # 다리가 있어도 걷지 않고 떠서 다니는 보스가 떠 있는 높이(m, 표의 hover 와 같은 값). 발을 딛지 않고 다리는 뒤로 끌리며 흔들린다
        air=(lambda c:add(c,dict(free=np.array([1.])))) if FL else (lambda c:c);play0=M.play
        if FL:M.play=lambda sg,K9,x=None:play0(sg,K9,(lambda t,v9:air(x(t,v9))) if x else (lambda t,v9:air({})))
        def rest(v,f):return lambda t,i:M.legs(v,air(hold(v,f(t))))
        yF=o.get('yF',0.)   # 앞뒤에서 선 자세의 골반을 이만큼 들어 올린다(m). 굵은 다리가 살짝만 굽어도 무릎에 주름이 접히는 보스에게 .02 쯤
        def idle(v):
            q=1. if v=='S' else .5;R0=v=='B';g=-1. if R0 else 1.
            def f(t):
                a=PI2*t/TI;b=2*a;return dict(**(dict(thR=1.6*S_(a-1.2)*q,shR=(-1.5+2.4*S_(a-1.9))*q,ftR=2.5*S_(a-2.5)*q,thL=1.9*S_(a-1.8)*q,shL=(-1.5+2.8*S_(a-2.5))*q,ftL=2.5*S_(a-3.1)*q) if FL else {}),y=(-.012+.012*S_(b-1.2))*kb+yF*(v!='S') if LEGS else .034*S_(a-.6),x=.013*S_(a)*kb,hips=.7*S_(a-.2)*q*kb,spine=1.0*S_(b-1.5)*q*kb,chest=(1.4*S_(b-1.9)+.6*S_(a-.5))*q*kb,neck=-.6*S_(b-2.1)*kb,head=(2.4*S_(a-1.3)-.9*S_(b-2.3))*kb,armR=(-1.0*S_(b-2.0)-1.4*S_(a-.8))*g*kb,foreR=(-1.0*S_(b-2.5)-1.4*S_(a-1.3))*g*kb,handR=(-1.*S_(b-3.)-1.4*S_(a-1.9))*g*kb,wpn=1.4*S_(a-2.6)*kb,armL=(1.4*S_(b-2.1)-1.4*S_(a-.9))*g*kb,foreL=(1.7*S_(b-2.6)-1.8*S_(a-1.5))*g*kb,handL=(3*S_(b-3.1)-2*S_(a-2.1))*g*kb,sk=.6*S_(a-1.)*kb)
            return TI,[(0,v,vs(v))],rest(v,f),{}
        LEGS=('R' in M.F['S'] or 'L' in M.F['S']) and not FL;hem=sorted(n for n in C.pc if n[0]=='c');nh=max(len(hem)-1,1)
        def hems(f):return {n:f(i/nh*2-1) for i,n in enumerate(hem)}   # 치맛자락마다 굽힘 열쇠: f(-1 왼끝 … 1 오른끝)
        def glide(v):
            side=v=='S';LN=o.get('lean',13.);T9=o.get('TG',2.4);fl=o.get('flow',1.)
            def f(t):
                a=PI2*t/T9;b=2*a
                q=dict(y=.05+.030*S_(b),x=(.05+.018*S_(b-.8)) if side else .045*S_(a),hips=(-LN+1.8*S_(b-.9)) if side else 4.4*S_(a-.4),spine=(-LN*.18) if side else -1.6*S_(a-.6),chest=(-LN*.30-1.6*S_(b-1.5)) if side else -3.6*S_(a-.8),neck=LN*.25 if side else 0.,head=(LN*.75+1.9*S_(b-2.)) if side else 2.6*S_(a-1.2),
                    armR=(4-3.5*C_(b-.5)) if side else 4*S_(a-.6),foreR=(3-3.*C_(b-1.1)) if side else 4*S_(a-1.1),handR=(-2.*C_(b-1.6)) if side else 3*S_(a-1.6),wpn=(o.get('wpnG',3.)-2*C_(b-2.2)) if side else 3*S_(a-2.2),armL=(-6+4*C_(b-.4)) if side else 6*S_(a-.5),foreL=(-4+5*C_(b-1.)) if side else 7*S_(a-1.),handL=(6*C_(b-1.6)) if side else 6*S_(a-1.6),sk=(-3*fl+2.*S_(b-1.2)) if side else 2.*S_(a-.8))
                if FL:q.update(dict(thR=-7+3.2*S_(b-1.3),shR=-13+4.5*S_(b-2.0),ftR=-10+4*S_(b-2.7),thL=-1+3.2*S_(b-1.8),shL=-17+4.5*S_(b-2.5),ftL=-12+4*S_(b-3.2)) if side else dict(thR=-2.4*S_(a-.9),shR=-3*S_(a-1.5),thL=-2.4*S_(a-1.1),shL=-3*S_(a-1.7)))
                return q
            bd=hems(lambda u:[[0,(-13-5*u)*fl,(-9-3*u)*fl,-5*fl,0],[T9,(-13-5*u)*fl,(-9-3*u)*fl,-5*fl,0]]) if side else hems(lambda u:[[0,7*u*fl,4*u*fl,0,0],[T9,7*u*fl,4*u*fl,0,0]])
            return T9,[(0,v,vs(v))],rest(v,f),dict(speed=round(VW,3),bend=bd)
        def walk(v):
            if not LEGS:return glide(v)
            af=o.get('armWF',1.)   # 앞뒤에서 본 걸음에서 무기 든 팔이 흔들리는 정도(두 손으로 쥐면 작게: 무기가 얼굴을 가리지 않는다)
            side=v=='S';A=(VW*.86*TW*.6/2) if side else VW*TW*.6/2*.86;lf=o.get('liftS',.13) if side else o.get('liftF',.24);bob=.028 if side else .042;hv=1. if side else 1.5;g=1. if v=='F' else -1.;c0=o.get('stride',.05)
            ce={x:(c0-M.F[v][x][0]+M.P[v][0]) if side else 0. for x in 'RL' if x in M.F[v]};LN=o.get('lean',6.)
            def f(t):
                p=t/TW;a=PI2*p;b=2*a;c={}
                for x,ph in(('R',0.),('L',.5)):
                    if x not in ce:continue
                    s_,l,r=gait(p+ph);c['foot'+x]=(ce[x]+A*s_,lf*l,(10 if r>0 else 26)*r) if side else (0.,lf*1.05*l,(12 if r>0 else 30)*r,A*s_)
                c['y']=-.03-bob*C_(b-.5)+yF*(v!='S');c['x']=(.012*S_(b-.4) if side else .034*S_(a-.35))*hv
                q=dict(hips=(-LN+1.6*S_(b-.9)) if side else 4.2*S_(a-.3),spine=-LN*.4 if side else -2.4*S_(a-.3),chest=(-LN*.8-1.8*S_(b-1.5)) if side else -5.2*S_(a-.6),neck=LN*.3 if side else 0,head=(LN*1.3+1.8*S_(b-1.9)) if side else 3.4*S_(a-1.),
                    armR=(3-10*o.get('armW',1.)*C_(a-.35)) if side else 7*af*S_(a-.4),foreR=(4-7*o.get('armW',1.)*C_(a-1.0)) if side else 6*af*S_(a-.9),handR=(-3*C_(a-1.6)) if side else 4*af*S_(a-1.5),wpn=(o.get('wpnW',4.)-3*C_(a-2.2)) if side else 4*af*S_(a-2.1),
                    armL=(3+13*C_(a-.35)) if side else 9*S_(a-.4),foreL=(7+8*C_(a-1.0)) if side else 8*S_(a-.9),handL=(7*C_(a-1.6)) if side else 7*S_(a-1.5),sk=(-3+2.5*S_(b-1.2)) if side else 2*S_(a-.8))
                return add(c,{k:x for k,x in q.items() if k in M.A['S']})
            return TW,[(0,v,vs(v))],rest(v,f),dict(speed=round(VW,3))
        # ---- 공격: 선 자세 → 준비 원화 → 닿는 원화 → (거둠 원화) → 선 자세
        def tremble(t0,t1,k=1.):return lambda t,v:{n:np.array([a*k*S_(t*w+p)*smooth((t-t0)/.12)*(1-smooth((t-t1)/.05))]) for n,a,w,p in(('x',.004,74,0),('chest',.5,66,1),('head',.9,58,0),('armR',.6,61,.6))}
        def land(v,K9,out,big=False):   # SWING {보기:(닿는 순간, 넘친 끝, 버티는 동안 무기가 가리킬 각도)}, HITX {보기:{뼈: 더 숙일 각도}} — 공격 원화의 무기가 허공을 가리킬 때 영웅 쪽으로 내려오게 한다(그 원화의 무기는 CUT 으로 떼어 둔다)
            G=(o.get('SWING2',{}) if big else {}).get(v) or o.get('SWING',{}).get(v);X=(o.get('HITX2',{}) if big else {}).get(v) or o.get('HITX',{}).get(v);R=[]   # …2 는 큰 공격만
            for t,w,e in K9:
                if (G or X) and .80<t<=out+1e-6:
                    e=dict(e);k=1. if t<out-1e-6 else .4
                    if G:g9=G[0] if t<.9 else G[1] if t<1. else G[3] if len(G)>3 and t>out-1e-6 else G[2];e['dir']={**e.get('dir',{}),**(g9 if isinstance(g9,dict) else {'wpn':g9})}   # 숫자면 무기만, 표면 팔까지 그 방향으로
                    for n,x in (X or {}).items():e[n]=np.array(e.get(n,(0.,)*len(x)),float)+np.array(x,float)*k if np.ndim(x) else e.get(n,0.)+x*k   # 발(footR·footL)은 (가로,높이,도,깊이) 네 값
                R.append((t,w,e))
            return R
        UD=lambda u:dict(u) if isinstance(u,dict) else dict(armR=u[0],foreR=u[1],wpn=u[2])   # 자세를 (팔,아래팔,무기) 셋으로도, {뼈: 각도} 표로도 적는다
        def wind(v,big):   # 준비 원화가 따로 없는 보스: 선 자세의 팔과 무기를 뼈대로 들어 올린 뒤 닿는 원화로 바꾼다. WIND={보기: ((팔,아래팔,무기) 지나가는 자세, (…) 치켜든 자세)}
            A_=(o.get('ABIG',{}).get(v) if big else None) or v+'A';S=v=='S';q=1. if S else .5;k=1.25 if big else 1.;t1=.27 if big else .23;ts=.785;out=(1.46 if big else 1.32);T=(2.05 if big else 1.82);U=(o.get('WIND2',{}) if big else {}).get(v) or o['WIND'][v];TS=o.get('TS2' if big else 'TS',{}).get(v);g=GG(v);D=lambda i,**k9:dict(dir=UD(U[i]),**k9)
            K9=[(0,{v:1},{}),(.09,{v:1},N(y=-.05*k,hips=-2*q,chest=-4*q,head=3*q)),(t1,{v:1},D(0,y=-.03*k,hips=1*q,chest=4*q*k,armL=-6*g,foreL=8*g*q)),(.45 if big else .41,{v:1},D(1,y=.035*k if big else .015,x=-.05*k*q,hips=5*q*k,spine=4*q*k,chest=10*q*k,neck=-2*q,head=-7*q,armL=9*g,foreL=14*g*q)),(.58,{v:1},D(1,y=.01*k,x=-.055*k*q,hips=6*q*k,spine=4*q*k,chest=11*q*k,neck=-2*q,head=-8*q,armL=10*g,foreL=15*g*q)),(.70,{v:1},D(1,y=-.03*k,x=-.065*k*q,hips=7*q*k,spine=5*q*k,chest=13*q*k,neck=-3*q,head=-9*q,armL=11*g,foreL=16*g*q)),(.745,{v:1},D(1,y=-.03*k,x=-.05*k*q,hips=5*q*k,spine=3*q*k,chest=9*q*k,neck=-2*q,head=-6*q,armL=9*g,foreL=14*g*q)),
                (ts,{v:.40,A_:.60},N(y=(.06 if big else .02),hips=1*q,**(dict(dir=UD(TS)) if TS else {}))),(.86,{A_:1.02,v:-.02},N(y=(-.02 if big else -.005))),(.93,{A_:1.06,v:-.06},N(y=-.028*k,x=.02*q,chest=-3*q*k,head=2*q)),(1.12,{A_:1},N(y=-.01,chest=-1*q)),(out,{A_:.58,v:.42},N(y=-.02)),(out+.22,{v:1.05,A_:-.05},N(y=-.035,chest=2*q,head=-2*q)),(T,{v:1},{})]
            s2,f=M.play([(0,v),(ts,A_),(out,v)],land(v,K9,out,big),tremble(.46,.74,1.2 if big else .8));return T,s2,f,dict(snap=.72,hit=HIT)
        def atk(v,big):
            if v in o.get('WIND',{}) and (not has(o.get('P1',{}).get(v) or v+'P') or big and v in o.get('BIGWIND',())):return wind(v,big)   # BIGWIND: 큰 공격만 준비 원화 대신 뼈대로 치켜든다(두 공격의 준비가 서로 달라 보이게)
            # P2 {보기: 원화}: 큰 공격의 준비 원화를 따로 고른다. 닿는 원화와 같으면 한 장으로 치켜들었다가 내려친다
            P_,A_=(o.get('P2' if big else 'P1',{}).get(v)) or v+'P',v+'A';one=P_==A_;P_='*P' if one else P_;S=v=='S';R_='SR' if S and has('SR') and not o.get('NOREC') and not (big and o.get('ABIG',{}).get(v)) else None;k=1.25 if big else 1.;t1=.29 if big else .25;ts=.785;q=1. if S else .45
            out=(1.46 if big else 1.32);T=(2.05 if big else 1.82);A2=((o.get('ABIG',{}).get(v) if big else None) or o.get('A2',{}).get(v) or (R_ if big and R_ else A_))   # ABIG {보기: 원화}: 큰 공격만 닿는 원화를 따로 고른다
            
            K9=[(0,{v:1},{}),(.10,{v:1.12,P_:-.12},N(y=-.045*k,chest=-2*q,head=2*q)),(t1,{v:.42,P_:.58},N(y=.0)),(.43 if big else .40,{P_:1.10,v:-.10},N(y=.045*k if big else .02,chest=3*q*k,head=-3*q)),(.56,{P_:1},N(y=.012*k,chest=1*q)),(.70,{P_:1.06,A2:-.06},N(y=-.03*k,x=-.035*k*q,hips=2*q*k,chest=3*q*k,armR=2*k)),(.745,{P_:1.02,A2:-.02},N(y=-.025*k,x=-.03*k*q,hips=1*q*k,chest=2*q*k)),
                (ts,{P_:.45,A2:.55},N(y=(.07 if big else .02),hips=1*q)),(.86,{A2:1.02,P_:-.02},N(y=(-.02 if big else -.005))),(.93,{A2:1.07,P_:-.07},N(y=-.028*k,x=.02*q,chest=-3*q*k,head=2*q))]
            if R_ and not big:sg=[(0,v),(t1,P_),(ts,A2),(.985,R_),(out,v)];K9+=[(.985,{A2:.5,R_:.5},N(y=-.02)),(1.08,{R_:1.04,A2:-.04},N(y=-.012,chest=-1.5)),(1.20,{R_:1},N()),(out,{R_:.60,v:.40},N(y=-.01))]
            elif R_ and big and has('SA') and A2!='SA':sg=[(0,v),(t1,P_),(ts,A2),(1.22,'SA'),(out,v)];K9+=[(1.12,{A2:1},N(y=-.012,chest=-1)),(1.22,{A2:.5,'SA':.5},N(y=-.01)),(1.30,{'SA':1},N()),(out,{'SA':.58,v:.42},N(y=-.02))]
            else:sg=[(0,v),(t1,P_),(ts,A2),(out,v)];K9+=[(1.12,{A2:1},N(y=-.01,chest=-1*q)),(out,{A2:.58,v:.42},N(y=-.02))]
            K9+=[(out+.22,{v:1.05,sg[-2][1]:-.05},N(y=-.035,chest=2*q,head=-2*q)),(T,{v:1},{})]
            PR=(o.get('PREP2',{}) if big else {}).get(v) or o.get('PREP',{}).get(v)   # PREP {보기: (방향 {뼈: 각도}, 덧값 {뼈: 값})}: 준비 원화를 든 동안만 무기를 더 당기고 몸을 더 젖힌다
            if PR:K9=[(t,w,{**{n:e.get(n,0.)+x0*(.6 if t<.3 else 1.) for n,x0 in PR[1].items()},**{n:x0 for n,x0 in e.items() if n not in PR[1]},**({'dir':PR[0]} if PR[0] and t>.3 else {})}) if t1-.01<=t<.75 else (t,w,e) for t,w,e in K9]
            if one:
                sg=[z for z in sg if z[1]!='*P'];sg=[(t1,z[1]) if z[1]==A2 else z for z in sg]
                def mg(w):
                    r={}
                    for n9,z9 in w.items():n9=A2 if n9=='*P' else n9;r[n9]=r.get(n9,0.)+z9
                    return r
                K9=[(t,mg(w),e) for t,w,e in K9]
            x=tremble(.46,.74,1.2 if big else .8);s2,f=M.play(sg,land(v,K9,out,big),x);return T,s2,f,dict(snap=.72,hit=HIT)
        def raise_(v):
            g=GG(v);S=v=='S';q=1. if S else o.get('castq',.5);U=o.get('RAISE',{}).get(v) or dict(S=((-25,-5,-75),(96,95,92),(-28,-12,-52)),F=((-165,-185,-190),(118,98,92),(-112,-100,-96)),B=((-15,0,-10),(66,84,88),(-68,-80,-84)))[v];D=lambda i,**k:dict(dir=UD(U[i]),**k);T=2.25;ak9=o.get('armLk',.42);aL=ak9[v] if isinstance(ak9,dict) and v in ak9 else 1. if 'armL' in B.cut(v) else .42 if isinstance(ak9,dict) else ak9;bw=o.get('BOW',1.);bw=bw.get(v,1.) if isinstance(bw,dict) else bw;hu=o.get('HEADUP',0.)*q
            K9=[(0,{v:1},{}),(.14,{v:1},N(y=-.05,hips=-3*q,chest=-4*q,head=-5*q)),(.32,{v:1},D(0,y=-.035,hips=-1*q,chest=1*q,armL=-8*aL*g,foreL=14*aL*g*q)),(.54,{v:1},D(1,y=.035,x=-.03*q,hips=3*q,spine=3*q,chest=6*q,neck=2*q,head=7*q,armL=-16*aL*g,foreL=-8*aL*g,handL=-8*aL*g)),(.80,{v:1},D(1,y=.05,x=-.045*q,hips=4*q,spine=3*q,chest=8*q,neck=2*q,head=9*q,armL=-20*aL*g,foreL=-10*aL*g,handL=-12*aL*g)),(.89,{v:1},D(1,y=.055,x=-.04*q,hips=4*q,spine=3*q,chest=7*q,neck=1*q,head=5*q,armL=-18*aL*g,foreL=-8*aL*g,handL=-8*aL*g)),
                (.98,{v:1},D(2,y=-.13,x=.06*q,hips=-9*q*bw,spine=-6*q*bw,chest=-13*q*bw,neck=-3*q*bw,head=-6*q*bw+hu,armL=14*aL*g,foreL=22*aL*g*q,handL=16*aL*g)),(1.06,{v:1},D(2,y=-.155,x=.065*q,hips=-10*q*bw,spine=-7*q*bw,chest=-15*q*bw,neck=-3*q*bw,head=-9*q*bw+hu,armL=18*aL*g,foreL=26*aL*g*q,handL=18*aL*g)),(1.42,{v:1},D(2,y=-.135,x=.06*q,hips=-9*q*bw,spine=-6*q*bw,chest=-12*q*bw,neck=-1*q*bw,head=-3*q*bw+hu,armL=14*aL*g,foreL=22*aL*g*q,handL=12*aL*g)),(1.78,{v:1},N(y=-.05,hips=-2*q,chest=-3*q,armL=3*aL*g)),(1.98,{v:1},N(y=-.02,chest=1.5*q,head=1*q)),(T,{v:1},{})]
            RQ=o.get('RQ')   # 떠올리는 시전과 거꾸로: 웅크려 모으다 젖히며 솟는다. (모으는 동안 곱, 터뜨릴 때 곱)
            if RQ:K9=[(t,p,{n:(z*(RQ[0] if t<.95 else RQ[1]) if n in('hips','spine','chest','neck','head','x') and .3<t<1.7 else z) for n,z in e.items()}) for t,p,e in K9]
            RY=o.get('RY')   # RY (모으는 동안, 터뜨릴 때): 몸이 오르내리는 폭에 곱할 값. 벌려 선 원화로 터뜨릴 때 무릎이 지나치게 꺾이지 않게
            if RY:K9=[(t,p,{n:(z*(RY[0] if t<.95 else RY[1]) if n=='y' and .3<t<1.7 else z) for n,z in e.items()}) for t,p,e in K9]
            RA=o.get('RART',{}).get(v)   # 터뜨리는 순간 바꿔 끼울 원화(두 팔을 벌린 공격 원화 따위). 무기 방향은 RAISE 세 번째 자세를 그대로 쓴다
            if RA:
                i9=[t for t,_,_ in K9].index(.98);h9={**K9[i9][2],'y':0.};K9=[(t,({RA:1.03,v:-.03} if t<1.1 else {RA:1}) if .95<t<1.5 else p,e) for t,p,e in K9];K9.insert(i9,(.925,{v:.5,RA:.5},{n:(z*.35 if n!='dir' else {b9:a9*.3+K9[i9-1][2]['dir'].get(b9,a9)*.7 for b9,a9 in z.items()}) for n,z in h9.items()}));K9.insert([t for t,_,_ in K9].index(1.42)+1,(1.60,{RA:.55,v:.45},{n:z*.6 for n,z in K9[[t for t,_,_ in K9].index(1.42)][2].items() if n!='dir'}))
            x=lambda t,v9:tremble(.56,.88,1.5)(t,v9) if t<.95 else tremble(1.0,1.36,.8)(t,v9)
            if not LEGS:up=[(x9 if x9 is not None else T,y9) for x9,y9 in o.get('UP',((0,0),(.16,-.05),(.56,.19),(.89,.23),(.98,.10),(1.08,.07),(1.42,.09),(1.80,.02),(None,0)))];K9=[(t,p,{**e,'y':e.get('y',0)*.2}) for t,p,e in K9];x0=x;x=lambda t,v9:add(x0(t,v9),dict(y=track(up,t)))
            s2,f=M.play([(0,v),(.925,RA),(1.60,v)] if RA else [(0,v)],K9,x);m9=dict(snap=.90,hit=REL)
            if not LEGS:k9=o.get('fan',26);fd=o.get('FD',(-8,-10,-5));m9['bend']=hems(lambda u:[[0,0,0,0,0],[.16,-5*u,-3*u,0,0],[.60,k9*u,k9*.6*u,k9*.3*u,0],[.90,k9*1.1*u,k9*.7*u,k9*.3*u,0],[1.02,fd[0]*u,fd[1]*u,fd[2]*u,0],[1.45,max(8,fd[0]*.4)*u,5*u,0,0],[T,0,0,0,0]])
            return T,s2,f,m9
        def slam(v,Q):   # 두 팔을 치켜들었다가 땅을 내리찍는 시전. UPARM={보기: ((오른팔, 오른 아래팔, 왼팔, 왼 아래팔) 지나가는 방향, (…) 치켜든 방향)}, PAD={보기: (어깨 덮개 오른쪽, 왼쪽이 젖혀지는 각도)}
            S=v=='S';q=1. if S else .5;U=o['UPARM'][v];pr,pl=o.get('PAD',{}).get(v,(0,0));s1=.925;out=1.62;T=2.35;D=lambda i,w,**k9:dict(dir=dict(zip(('armR','foreR','armL','foreL'),U[i])),padR=pr*w,padL=pl*w,**k9)
            K9=[(0,{v:1},{}),(.14,{v:1},N(y=-.075,hips=-5*q,chest=-7*q,head=-6*q)),(.34,{v:1},D(0,.35,y=-.04,hips=-1*q,chest=1*q)),(.56,{v:1},D(1,1.,y=.045,x=-.05*q,hips=5*q,spine=4*q,chest=9*q,neck=2*q,head=8*q)),(.82,{v:1},D(1,1.06,y=.06,x=-.065*q,hips=6*q,spine=4*q,chest=11*q,neck=2*q,head=10*q)),(.89,{v:1},D(1,.9,y=.075,x=-.02*q,hips=1*q,chest=2*q,head=2*q)),
                (s1,{v:.5,Q:.5},N(y=.03)),(REL,{Q:1.02,v:-.02},N(y=-.045,chest=-2*q)),(1.06,{Q:1.07,v:-.07},N(y=-.07,chest=-4*q,head=-4*q)),(1.36,{Q:1.},N(y=-.045,chest=-1*q)),(out,{Q:.58,v:.42},N(y=-.05,chest=-2*q)),(out+.28,{v:1.05,Q:-.05},N(y=-.05,chest=2*q,head=-1*q)),(T,{v:1},{})]
            x=lambda t,v9:tremble(.58,.86,1.4)(t,v9) if t<.95 else tremble(1.0,1.36,1.2)(t,v9)
            if FL:x0=x;up=[(0,0),(.16,-.05),(.56,.17),(.88,.23),(.98,.02),(1.08,-.03),(1.40,.0),(T,0)];x=lambda t,v9:add(x0(t,v9),dict(y=track(up,t)))
            s2,f=M.play([(0,v),(s1,Q),(out,v)],K9,x);return T,s2,f,dict(snap=.90,hit=REL)
        def cast(v):
            q9=o.get('CAST');q9=q9.get(v) if isinstance(q9,dict) else q9
            if q9=='raise':return raise_(v)
            if v in o.get('UPARM',{}):return slam(v,q9 or v+'P')
            gf=o.get('gripF',0.)*(1. if v=='S' else .4)   # 두 손으로 쥔 무기가 웅크릴 때 얼굴을 가리지 않게 아래팔을 앞으로 내미는 각도
            Q=q9 or v+'P';S=v=='S';q=1. if S else .45;s1=.925;out=1.60;T=2.25;g=GG(v)
            K9=[(0,{v:1},{}),(.18,{v:1},N(y=-.045,hips=-3*q,chest=-5*q,head=-5*q,armR=4*g,armL=-5*g)),(.46,{v:1},N(y=-.125,hips=-7*q,spine=-5*q,chest=-11*q,neck=-4*q,head=-11*q,armR=8*g,foreR=8*g+gf,armL=-12*g,foreL=26*g*q,handL=12*g*q)),(.84,{v:1},N(y=-.145,hips=-8*q,spine=-6*q,chest=-13*q,neck=-5*q,head=-14*q,armR=9*g,foreR=9*g+gf,armL=-13*g,foreL=30*g*q,handL=14*g*q)),
                (s1,{v:.52,Q:.48},N(y=-.05,chest=-3*q)),(REL,{Q:1.02,v:-.02},N(y=.03,chest=2*q,armL=8*g)),(1.08,{Q:1.10,v:-.10},N(y=.05,chest=4*q,head=4*q,armL=12*g,handL=8*g)),(1.36,{Q:1.03,v:-.03},N(y=.02,chest=2*q,head=2*q,armL=8*g,handL=5*g)),(out,{Q:.58,v:.42},N(y=-.045,chest=-3*q)),(out+.26,{v:1.05,Q:-.05},N(y=-.045,chest=2*q,head=-1*q)),(T,{v:1},{})]
            x=lambda t,v9:{**tremble(.50,.86,1.3)(t,v9)} if t<.95 else tremble(1.0,1.42,1.4)(t,v9);m9=dict(snap=.90,hit=REL);cu=o.get('castUp',0.)
            if cu:x0=x;up=[(0,0),(.20,-.02),(.84,-.03),(.90,.0),(REL,.8*cu),(1.10,cu),(1.38,.85*cu),(out,.35*cu),(out+.3,0),(T,0)];x=lambda t,v9:add(x0(t,v9),dict(y=track(up,t)));k9=o.get('fan',26);m9['bend']=hems(lambda u:[[0,0,0,0,0],[.40,-6*u,-4*u,0,0],[.86,-9*u,-6*u,0,0],[1.02,k9*u,k9*.6*u,k9*.3*u,0],[1.36,k9*.8*u,k9*.5*u,k9*.2*u,0],[1.75,-3*u,-3*u,0,0],[T,0,0,0,0]])   # 떠다니는 보스: 터뜨릴 때 확 떠오르며 자락이 퍼진다
            s2,f=M.play([(0,v),(s1,Q),(out,v)],K9,x);return T,s2,f,m9
        def hit(v):
            Z9=o.get('HART',{}).get(v)   # HART {보기: 원화}: 맞는 순간 젖혀진 원화로 바꿔 끼웠다가 선 자세로 돌아온다
            if Z9:
                hk=o.get('HITK',1.);K9=[(0,{v:1},{}),(.035,{v:.5,Z9:.5},N(x=-.05*hk,y=-.02)),(.075,{Z9:1.06,v:-.06},N(x=-.13*hk,y=-.03,hips=2*hk,chest=4*hk,head=7*hk,armR=-6*hk,armL=9*hk,foreL=6*hk)),(.17,{Z9:1.02,v:-.02},N(x=-.17*hk,y=-.06,hips=1*hk,chest=1*hk,head=-3*hk,armR=3*hk,armL=-3*hk,foreL=-5*hk)),(.30,{Z9:.55,v:.45},N(x=-.10*hk,y=-.07)),(.44,{v:1.05,Z9:-.05},N(x=-.03*hk,y=-.045,hips=-2*hk,chest=-4*hk,head=-6*hk,armR=3*hk,armL=-3*hk)),(.62,{v:1},{})]
                s2,f=M.play([(0,v),(.035,Z9),(.30,v)],K9);return .62,s2,f,{}
            S=v=='S';q=1. if S else .6;g=GG(v);d=1. if S else -.5;hk=o.get('HITK',1.45)
            K9=[(0,{v:1},{}),(.05,{v:1},N(x=-.06*d,y=-.02,hips=5*q,spine=4*q,chest=9*q,neck=3*q,head=12*q,armR=-11*g,foreR=-8*g,handR=-5*g,wpn=5*g,armL=15*g,foreL=9*g,handL=-10*g,sk=-3)),(.16,{v:1},N(x=-.09*d,y=-.075,hips=4*q,spine=3*q,chest=5*q,head=1,armR=-6*g,foreR=5*g,handR=4*g,wpn=6*g,armL=8*g,foreL=12*g,handL=8*g,sk=3)),(.36,{v:1},N(x=-.03*d,y=-.045,hips=-1.5*q,spine=-1*q,chest=-3*q,neck=-1,head=-5*q,armR=3*g,foreR=4*g,wpn=-3*g,armL=-2*g,foreL=3*g,sk=1)),(.62,{v:1},{})]
            hm=o.get('HITM',{});hm=hm.get(v,{}) if any(z in hm for z in 'SFB') else hm   # 보기마다 {S:…, F:…, B:…} 로도 적는다. HITM {뼈: 곱}: 허리를 꺾는 대신 몸 전체가 밀려나게 뼈마다 세기를 바꾼다
            K9=[(t,w,{k:x*(hk if k[:2]!='sk' else 1.)*hm.get(k,1.) for k,x in e.items()}) for t,w,e in K9];s2,f=M.play([(0,v)],K9,lambda t,v9:{k:np.array([x]) for k,x in HO.get(v9,{}).items()});return .62,s2,f,{}
        def sink(v):
            D=o.get('DEATH',{});SW=.62;T=3.0;hh=M.P['S'][1];kn=D.get('kneel',-.36*hh);ly=D.get('lie',.20)-hh;xw=D.get('aimW',180.);S=v=='S';g=GG(v);q=1. if S else .5
            a=[(0,{v:1},{}),(.08,{v:1},N(x=-.07*q,y=.05,hips=7*q,spine=5*q,chest=11*q,neck=4*q,head=15*q,armR=-14*g,foreR=-9*g,wpn=5*g,armL=20*g,foreL=12*g,handL=-8*g,sk=-3)),(.34,{v:1},N(x=-.10*q,y=.09,hips=8*q,spine=4*q,chest=6*q,neck=0,head=-2*q,armR=-10*g,foreR=8*g,wpn=6*g,armL=14*g,foreL=18*g,handL=10*g,sk=3)),(SW-.02,{v:1},N(x=-.05*q,y=-.10,hips=1*q,spine=-2*q,chest=-6*q,neck=-3*q,head=-12*q,armR=-4*g,foreR=8*g,armL=8*g,foreL=14*g,sk=0))]
            b=[(SW,{'S':1},N(x=-.03,y=-.13,hips=0,spine=-3,chest=-7,neck=-3,head=-13,armR=-2,foreR=8,armL=8,foreL=14)),(.84,{'S':1},N(x=.01,y=kn,hips=-7,spine=-7,chest=-13,neck=-5,head=-18,armR=8,foreR=10,armL=4,foreL=10)),(.98,{'S':1},N(x=.01,y=kn*.95,hips=-4,spine=-4,chest=-8,neck=-2,head=-10,armR=3,foreR=6,armL=8,foreL=14)),(1.38,{'S':1},N(x=.02,y=kn*.99,hips=-9,spine=-7,chest=-12,neck=-5,head=-18,armR=6,foreR=7,armL=5,foreL=10)),
               (1.58,{'S':1},N(x=.10,y=kn*1.12,hips=-34,spine=-9,chest=-14,neck=-5,head=-12,armR=16,foreR=8,armL=16,foreL=12,aimW=(.5,xw))),(1.82,{'S':1},N(x=.26,y=ly,hips=-80,spine=-6,chest=-8,neck=0,head=5,armR=D.get('armR',12),foreR=4,armL=D.get('armL',26),foreL=20,aimW=(1,xw))),(1.92,{'S':1},N(x=.27,y=ly+.03,hips=-77,spine=-4,chest=-4,neck=3,head=9,armR=D.get('armR',12)-2,foreR=5,armL=D.get('armL',26)-4,foreL=18,aimW=(1,xw+3))),(2.06,{'S':1},N(x=.27,y=ly,hips=-80.5,spine=-6,chest=-8,neck=-1,head=3,armR=D.get('armR',12),foreR=4,armL=D.get('armL',26),foreL=20,aimW=(1,xw)))]
            DR=D.get('dirR')
            if DR or D.get('end'):   # dirR (팔, 아래팔): 넘어진 뒤 무기 쥔 팔이 땅 위에서 가리킬 방향. end {뼈: 값}: 넘어진 자세에 더할 것
                for i,(t9,w9,e9) in enumerate(b):
                    if t9<1.5:continue
                    e9=dict(e9);u9=.55 if t9<1.7 else 1.
                    if DR:z9=sum(e9.get(n,0.) for n in('hips','spine','chest'));e9['armR']=0.;e9['foreR']=0.;e9['dir']=dict(armR=DR[0]-z9,foreR=DR[1]-z9)
                    for n,x9 in D.get('end',{}).items():e9[n]=e9.get(n,0.)+x9*u9
                    b[i]=(t9,w9,e9)
            b.append((T,b[-1][1],b[-1][2]));sp=D.get('splay',44);hm=D.get('hem',-34);z=[0,0,0,0];bd=hems(lambda u:[[0,*z],[.34,-4*u,-3*u,0,0],[SW,-6*u,-4*u,0,0],[.86,sp*u,sp*.5*u,sp*.2*u,0],[1.40,sp*u,sp*.5*u,sp*.2*u,0],[1.82,hm+16*u,hm*.35,0,0],[T,hm+16*u,hm*.35,0,0]])
            for i9,n9 in enumerate(hem):   # hemA [(첫 마디, 둘째, 셋째) …]: 누운 자세에서 자락마다 더 돌릴 각도(땅에 가지런히 눕게)
                if D.get('hemA'):q9=(list(D['hemA'][i9])+[0,0,0,0])[:4];bd[n9]=bd[n9][:-2]+[[1.82,*q9],[T,*q9]]
            if S:s2,f=M.play([(0,'S')],a[:-1]+b);return T,s2,f,dict(bend=bd)
            _,f1=M.play([(0,v)],a);_,f2=M.play([(0,'S')],[(0,b[0][1],b[0][2])]+b);return T,[(0,v,vs(v)),(SW,'S',vs('S'))],(lambda t,i:f1(t,0) if i==0 else f2(t,0)),dict(bend=bd)
        # ---- 쓰러짐: 비틀거리다 무릎이 꺾이고, 잠깐 버티다 앞으로 넘어간다. 앞뒤에서 봐도 비스듬한 원화로 돌며 무너진다
        def death(v):
            D=o.get('DEATH',{});SW=.60;T=3.0
            if not LEGS and not FL:return sink(v)
            gf=o.get('gripF',0.)
            x9=(lambda t,v9:(lambda r:dict(y=np.array([-r]),footR=np.array([0.,-r,0.,0.]),footL=np.array([0.,-r,0.,0.])))(FL*smooth((t-.10)/.44))) if FL else None   # 떠 있던 몸이 땅으로 떨어진 뒤 무릎이 꺾인다
            S=v=='S';fr=M.F['S'];hp=M.P['S'];hh=hp[1];back='R' if fr['R'][0]<fr['L'][0] else 'L';ft='L' if back=='R' else 'R';kn=D.get('kneel',-.50*hh);ly=D.get('lie',.17)-hh;xw=D.get('aimW',180.);lg=M.legb['S'][back];h9=hh+kn;dn=max(.02,h9-.09);kx=math.sqrt(max(0.,lg[3]**2-dn**2));ax=hp[0]+.02+kx-lg[5]*.985   # 뒷무릎이 땅에 닿고 정강이가 땅에 눕는 발 자리
            kf={'foot'+back:(ax-fr[back][0],.12-fr[back][1],-52,0),'foot'+ft:(D.get('front',.0),0,0,0)};z3=N(**{'foot'+back:(0,0,0,0),'foot'+ft:(0,0,0,0)})
            a=[(0,{v:1},{}),(.08,{v:1},N(x=-.07,y=-.01,hips=6,spine=5,chest=11,neck=4,head=15,armR=-16,foreR=-9,wpn=5,armL=22,foreL=12,handL=-8,sk=-3)),(.32,{v:1},N(x=-.11,y=-.06,hips=8,spine=5,chest=8,neck=1,head=4,armR=-10,foreR=8,wpn=6,armL=16,foreL=20,handL=10,sk=3,**{'foot'+back:(-.10,0,0,0)}))]
            b=[(SW,{'S':1},N(x=-.02,y=kn*.62,hips=-4,spine=-4,chest=-8,head=-6,armR=4,foreR=6+gf,armL=8,foreL=14,free=0,**{'foot'+back:(-.10,.05,-24,0),'foot'+ft:(-.05,0,0,0)})),(.76,{'S':1},N(x=.02,y=kn,hips=-9,spine=-7,chest=-13,neck=-4,head=-15,armR=8,foreR=10+gf,armL=4,foreL=10,free=0,**kf)),(.94,{'S':1},N(x=.01,y=kn*.965,hips=-4,spine=-4,chest=-7,neck=0,head=-6,armR=2,foreR=5+gf,armL=8,foreL=14,free=0,**kf)),
               (1.36,{'S':1},N(x=.02,y=kn*.985,hips=-8,spine=-6,chest=-11,neck=-4,head=-16,armR=5,foreR=6+gf,armL=5,foreL=10,free=0,**kf)),(1.56,{'S':1},N(x=.10,y=kn*1.0,hips=-30,spine=-8,chest=-13,neck=-5,head=-14,armR=16 if 'armR' not in D else D['armR']*.45,foreR=8 if 'foreR' not in D else D['foreR']*.45,armL=16 if 'armL' not in D else D['armL']*.55,foreL=12,free=.35,aimW=(.5,xw),**kf)),(1.80,{'S':1},N(x=.24,y=ly,hips=-83,spine=-4,chest=-6,neck=0,head=4,armR=D.get('armR',10),foreR=D.get('foreR',4),armL=D.get('armL',26),foreL=D.get('foreL',22),free=1.,aimW=(1,xw),thR=D.get('thR',18),shR=D.get('shR',-34),thL=D.get('thL',-10),shL=D.get('shL',6),**z3)),
               (1.90,{'S':1},N(x=.25,y=ly+.03,hips=-80,spine=-2,chest=-3,neck=3,head=9,armR=D.get('armR',10)-2,foreR=D.get('foreR',4)+1,armL=D.get('armL',26)-4,foreL=D.get('foreL',22)-2,free=1.,aimW=(1,xw+3),thR=D.get('thR',18),shR=D.get('shR',-34),thL=D.get('thL',-10),shL=D.get('shL',6),**z3)),(2.04,{'S':1},N(x=.25,y=ly,hips=-83.5,spine=-4,chest=-6,neck=-1,head=2,armR=D.get('armR',10),foreR=D.get('foreR',4),armL=D.get('armL',26),foreL=D.get('foreL',22),free=1.,aimW=(1,xw),thR=D.get('thR',18),shR=D.get('shR',-34),thL=D.get('thL',-10),shL=D.get('shL',6),**z3))]
            for i,(t9,w9,e9) in enumerate(b):   # lieX {뼈: 값}: 넘어지는 동안(절반)과 누운 자세에서 뼈마다 더 돌릴 각도(발·손까지 땅에 가지런히)
                if D.get('lieX') and t9>1.5:u9=.5 if t9<1.7 else 1.;b[i]=(t9,w9,{**e9,**{n:e9.get(n,0.)+x9*u9 for n,x9 in D['lieX'].items()}})
            b.append((T,b[-1][1],b[-1][2]))
            hem=[n for n in C.pc if n[0]=='c'];nh=max(len(hem)-1,1);z9=[0,0,0,0];bd={n:[[0,*z9],[SW,*z9],[.80,-16+30*i/nh,-6+14*i/nh,0,0],[1.40,-16+30*i/nh,-6+14*i/nh,0,0],[1.80,D.get('hem',-52),4,2,0],[T,D.get('hem',-52),4,2,0]] for i,n in enumerate(sorted(hem))}
            if S:sg=[(0,'S')];K9=a+b;s2,f=play0(sg,K9,x9);return T,s2,f,dict(bend=bd)
            g=GG(v);a=[(0,{v:1},{}),(.08,{v:1},N(x=.03,y=-.02,hips=2,chest=5,head=8,armR=-14*g,foreR=-8*g,armL=16*g,foreL=9*g,sk=-2)),(.32,{v:1},N(x=.045,y=-.09,hips=3,chest=3,head=2,armR=-8*g,foreR=6*g,armL=10*g,foreL=12*g,sk=2)),(SW,{v:1},N(x=.02,y=-.26,hips=-3,chest=-6,head=-10,armR=-4*g,armL=6*g,sk=0))]
            _,f1=play0([(0,v)],a,x9);_,f2=play0([(0,'S')],[(0,b[0][1],b[0][2])]+b,x9)
            return T,[(0,v,vs(v)),(SW,'S',vs('S'))],(lambda t,i:f1(t,0) if i==0 else f2(t,0)),dict(bend=bd)
        G=dict(idle=idle,walk=walk,atk1=lambda v:atk(v,False),atk2=lambda v:atk(v,True),cast=cast,hit=hit,death=(lambda v:o['DEATHF'](M,v,vs)) if 'DEATHF' in o else death);OWN=o.get('OWN',{})   # OWN {동작: {그림 이름: {뼈: [(시각, 쉬는 자세에서 돌릴 각도) …]}}}: 바꿔 끼운 그림마다 제 각도를 따로 준다(두 그림의 쉬는 방향이 크게 달라 이어 돌리면 꼬이는 꼬리·깃털). 표에 없는 뼈는 그대로
        def own9(n,g):
            def h(v):
                T,s9,f,m9=g(v);q9=OWN.get(n,{})
                if not any(z[1] in q9 for z in s9):return T,s9,f,m9
                return T,s9,(lambda t,i:(lambda c:{**c,**{b:np.array([float(np.ravel(track(k9,t))[0])]) for b,k9 in q9.get(s9[i][1],{}).items()}})(f(t,i))),m9
            return h
        if OWN:G={n:own9(n,g) for n,g in G.items()}
        XK=o.get('XK',{})   # XK {동작: {보기 또는 '*': (t,길이)→{뼈: 더 돌릴 각도}}}: 표에 없는 뼈(깃털, 꼬리)를 늘 흔들리게 하거나 동작마다 따로 움직인다
        def more(n,g):
            def h(v):
                T,s9,f,m9=g(v);k9=XK.get(n,{});k9=k9.get(v) or k9.get('*');return (T,s9,(lambda t,i:(lambda c:{**c,**add({b:c[b] for b in k9(t,T) if b in c},{b:np.array([x]) for b,x in k9(t,T).items()})})(f(t,i))),m9) if k9 else (T,s9,f,m9)
            return h
        return run(M,K,{n:more(n,g) for n,g in G.items()} if XK else G)   # DEATHF: 쓰러지는 원화가 따로 있는 보스의 제 쓰러짐
    return mo
