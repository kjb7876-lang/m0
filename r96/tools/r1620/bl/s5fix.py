# 심사에서 짚은 S-05 물건: 뜯긴 벽지 세 모양 · 그을음이 짙은 불탄 전차
import s5z2 as T2
from s5z3 import *
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def tear(k=0):
    """벽지가 타서 뜯긴 자리: 들쭉날쭉한 욋가지와 말려 내려온 벽지 한 자락. 0 넓은 것 1 세로로 긴 것 2 작은 귀퉁이"""
    d=CHR('td5',(.016,.013,.012));l=W1('tl5',(.150,.095,.064));p=PAP('tp5',(.26,.225,.175));k_=CHR('tk5',(.030,.022,.019));W,H=((1.35,1.10),(.72,1.70),(.86,.70))[k];r=np.random.RandomState(20+k);n=int(H/.115)
    for j in range(n):
        t=(j+.5)/n;w=W*(math.sin(math.pi*min(.97,max(.05,t)))**.55)*r.uniform(.80,1.04);x=r.uniform(-.07,.07)*W+(t-.5)*(.24,-.10,.30)[k]
        box(w*(.95 if k==2 else 1),.012,.118,(x,-.006,j*.115),d,.0)
        if k==2 or r.rand()<.86: box(w*(r.uniform(1.0,1.10) if k==2 else r.uniform(.78,.98)),.030,.062,(x+r.uniform(-.05,.05),.012,j*.115+.028),l if r.rand()<.72 else k_,.006)
    # 말려 내려온 벽지 자락
    for x0,z0,w,L,c in(((-.40,.98,.42,.62,.20),(.30,.52,.30,.34,.13)),((-.06,1.52,.36,.80,.20),),((.10,.62,.34,.40,.15),))[k]:
        grid(lambda u,v:(x0+(u-.5)*w*(1-.35*v)+.05*math.sin(v*5),.030+c*math.sin(min(1,v*1.15)*2.6)*(.6+.4*v)+.012*math.sin(u*9),z0-L*v*(1-.10*math.sin(u*7))),12,14,p,.008,'flap');q=[(x0+(u-.5)*w*.65+.05*math.sin(5),.030+c*math.sin(2.6)+.012*math.sin(u*9),z0-L*(1-.10*math.sin(u*7))) for u in np.linspace(0,1,12)];tube(q,.014,k_,6)
[both('s5_tear%d'%k,lambda k=k:tear(k)) for k in range(3)]
def soot():
    """불탄 전차: 살빛으로 바래 보이던 몸통을 그을음과 짙은 녹으로"""
    o=T2.RST,T2.CHR;T2.RST=lambda n='rsx',c=(.068,.046,.038):mat('rsx',color=(.068,.046,.038),rough=.95,noise=.75,nscale=6,grime=.9,edge=.22);T2.CHR=lambda n='chx',c=(.030,.026,.026):mat(n+'x',color=(.034,.030,.030),rough=.92,noise=.6,nscale=9,grime=.5,edge=.25)
    try: T2.tram(1)
    finally: T2.RST,T2.CHR=o
J['s5_burntram']=(lambda:move(grp(soot),(0,0,0),0,1.004),{'slice':T2.TS})
if __name__=='__main__':
    import jobs;jobs.run('s5fix',sys.argv[1:])
