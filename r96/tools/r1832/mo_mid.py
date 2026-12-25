def reach(H,v,c,s,tgt,W,P):
    """손목을 화면의 tgt 로 옮긴다(팔꿈치가 꺾인 쪽은 그대로)"""
    a,f,h='arm'+s,'fore'+s,'hand'+s;S,E,T=(P[n][:2] for n in(a,f,h));l1=np.hypot(*(E-S));l2=np.hypot(*(T-E));u,w=E-S,T-E;sg=1 if u[0]*w[1]-u[1]*w[0]<0 else -1;d1,d2=two(S,tgt,l1,l2,sg);da=wrap(d1-math.atan2(u[1],u[0]));db=wrap(d2-math.atan2(w[1],w[0]))
    for n,x in((a,da),(f,db-da),(h,-db)):q=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy();q[0]+=deg(x);c[n]=q
def play(H,segs,parts,extra=None,win=None):
    Q=[keyed(p) for p in parts];V=[g[1] for g in segs];win=win or {}
    def raw(t,i):
        c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in Q[i](t).items()}
        if extra:c=add(c,extra(t,i))
        return c
    def st(i,c):_,_,W,P=H.K.solve(V[i],c);return W,H.K.flat(V[i],W,P)
    J=[]
    for k in range(len(segs)-1):
        tc=segs[k+1][0];(WA,PA),(WB_,PB)=st(k,H.legs(V[k],raw(tc,k))),st(k+1,H.legs(V[k+1],raw(tc,k+1)));d=lambda n:sc(PA[n])-sc(PB[n]);ln=lambda P:math.atan2(*(sc(P['head'])-sc(P['hips']))[::-1])
        J.append(dict(t=tc,hip=d('hips'),lean=deg(wrap(ln(PA)-ln(PB))),ft={s:np.r_[d('ft'+s),deg(wrap(ang(WA,'ft'+s)-ang(WB_,'ft'+s)))] for s in 'RL'},wr={s:d('hand'+s) for s in 'RL'},a={n:deg(wrap(ang(WA,n)-ang(WB_,n))) for n in ANG},wa=ang(WA,'wpn'),wb=ang(WB_,'wpn'),win=win.get(k,(.055,.085,.5))))
    f.J=J if False else None
    return _wrap(H,segs,V,raw,st,J)
def f():pass
def _wrap(H,segs,V,raw,st,J):
    sag=H.sag
    def fn(t,i):
        c=raw(t,i);M=[]
        if i<len(J):
            q=J[i];a,b,s=q['win'];w=smooth((t-(q['t']-a))/a)
            if w>0:M.append((q,-s*w,V[i] in sag,V[i+1] in sag))
        if i>0:
            q=J[i-1];a,b,s=q['win'];w=1-smooth((t-q['t'])/b)
            if w>0:M.append((q,(1-s)*w,V[i] in sag,V[i-1] in sag))
        if not M:return hold(H,V[i],H.legs(V[i],c))
        W0,P0=st(i,H.legs(V[i],raw(t,i)));T={s:P0['hand'+s][:2].copy() for s in 'RL'};A={n:deg(ang(W0,n)) for n in ANG}
        def plus(n,x,j=0):
            q=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy()
            if len(q)<=j:q=np.r_[q,np.zeros(j+1-len(q))]
            q[j]+=x;c[n]=q
        for q,w,me,ot in M:
            plus('x',q['hip'][0]*w);plus('y',q['hip'][1]*w);plus('spine',q['lean']*w*.5);plus('chest',q['lean']*w*.5)
            for s in 'RL':
                T[s]=T[s]+q['wr'][s]*w;fw=w if me==ot else 0. if me else math.copysign(min(1.,abs(w)/max(1e-6,(q['win'][2] if w<0 else 1-q['win'][2]))),w)      # 발은 앞뒤로 걷는 원화(F·B)에서는 건드리지 않고 상대 쪽이 모두 맡는다
                for j_ in range(3):plus('foot'+s,q['ft'][s][j_]*fw,j_)
            for n in A:A[n]+=q['a'][n]*w*(.6 if n[:2]=='pd' else 1.)
        c=H.legs(V[i],c)
        for s in 'RL':W,P=st(i,c);reach(H,V[i],c,s,T[s],W,P)
        W,P=st(i,c)
        for n in('head','handR','handL','pdR','pdL'):plus(n,deg(wrap(rad(A[n])-ang(W,n))))
        W,P=st(i,c);plus('wpn',deg(wrap(rad(A['wpn'])-ang(W,'wpn'))));return hold(H,V[i],c)
    return fn
