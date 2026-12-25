"""legs.py : 동작마다 허벅지·정강이가 화면에서 얼마나 짧아지는지(원화 길이 대비) 잰다. .6 아래로 0.1초 넘게 가면 적는다"""
import io,contextlib,sys
with contextlib.redirect_stdout(io.StringIO()):
    import root as R
    import boss_mo as M
    M.VIS.update(R.B.VIS);M.U=M.Uni(R.C,turn={('SX','armR'):-360})
import numpy as np,warnings;warnings.filterwarnings('ignore')
U=M.U
def ln(v,W,P,s):
    b=['th','sh']+(['me'] if 'me'+s in P else []);e=b[1:]+['ft'];o=[]
    for a,c in zip(b,e):
        if a+s in P and c+s in P:
            J=np.asarray(U.C.pt[v][a+s][0]);T=np.asarray(U.C.pt[v][a+s][1]);o.append((a+s,float(np.hypot(*(np.asarray(P[c+s])[:2]-np.asarray(P[a+s])[:2])))/max(float(np.hypot(*(T-J)[:2])),1e-6)))
    return o
C=dict(idleS=lambda:M.idle('S'),walkS=M.walkS,atk1S=M.atk1S,atk2S=M.atk2S,castS=M.castS,hitS=M.hitS,deathS=M.deathS,walkF=lambda:M.walkF('F'),atk1F=M.atk1F,atk2F=M.atk2F,castF=M.castF,hitF=M.hitF,deathF=M.deathF,walkB=lambda:M.walkF('B'),atk1B=M.atk1B,atk2B=M.atk2B,castB=lambda:M.castF('B'),hitB=lambda:M.hitF('B'),deathB=lambda:M.deathF('B'))
for n in (sys.argv[1:] or C):
    try:r=C[n]()
    except Exception as x:print(n,'?',x);continue
    dur,segs,fn=r[:3];Q={}
    for k in range(int(dur*30)+1):
        t=k/30;i=max(i for i,g in enumerate(segs) if t>=g[0]-1e-6);v=segs[i][1];c=U.to(v,fn(t,i));_,_,W,P=U.K.solve(v,c)
        for b,q in [z for s in 'RL' for z in ln(v,W,P,s)]:
            Q.setdefault((v,b),[]).append((round(t,2),round(q,2)))
    o=[]
    for (v,b),L in Q.items():
        w=[z for z in L if z[1]<.62]
        if len(w)>=3:o.append(f'{v}.{b} {w[0][0]}~{w[-1][0]} 가장 짧을 때 {min(z[1] for z in w)}')
    print(n,' | '.join(o) or '괜찮음')
