"""두 손 잡기: python grip.py parade → 왼손이 자루의 한 점을 따라가게 하는 돌림(uaL·faL)을 때마다 구한다"""
import sys;n=sys.argv[1];sys.argv=['tune.py',n];import os;os.environ['NOGRIP']='1'
s=open('/tmp/h/tune.py').read();exec(s[:s.index('# 쓰러짐')])
import json;from scipy.optimize import minimize
import tuned_apply;os.environ.pop('NOTUNE',None);K1=tuned_apply.apply(n,K0);e,F=build(K1,K1['X']);X1=K1['X']['Attack']
# 자루: 오른손 자리에서 자루 방향으로 앞쪽 .16
h=V(-.265,Y(336),.20)-V(0,0,0);h[1]-=g;d=nzv(V(0,-.62,.78));LH=R.J['haL']+V(0,-.07,.02)
def at(t,q,k=-.24):
    c=F['Attack'](t)
    for b,v in val(X1,t).items():c[b]=c[b]+v
    c['uaL']=c['uaL']+V(*q[:3]);c['faL']=c['faL']+V(*q[3:6]);p,w=e.solve(c);A=lambda b,x:(x-R.J[b])@w[b].T+p[b];return A('haL',LH),A('haR',h+d*k)
T=[.0,.12,.22,.32,.40,.45,.50,.58,.68,.78,.9,1.];q=np.zeros(6);out_={'uaL':[],'faL':[]}
for t in T:
    if t<=.05 or t>=.98:q_=np.zeros(6);er=0
    else:
        wt=1. if .2<=t<=.8 else .0
        best=None
        for s0 in (q,np.array([-60,20,0,-40,0,0.]),np.array([-90,-40,0,-60,0,0.]),np.array([-130,30,30,-50,0,0.])):
            c=lambda x:(lambda a,b:float(np.sum((a-b)**2)))(*at(t,x))*400+np.sum((x/100)**2)*.2+max(0,x[3]+5)**2*.01+max(0,abs(x[4])-25)**2*.004+max(0,abs(x[5])-25)**2*.004+np.sum(((x-q)/100)**2)*.25
            r=minimize(c,s0,method='Powell',options=dict(maxiter=6,xtol=.5,ftol=1e-3))
            if best is None or r.fun<best.fun:best=r
        q_=best.x*wt;a_,b_=at(t,best.x);er=np.linalg.norm(a_-b_);q=best.x
    out_['uaL'].append([t,list(map(float,q_[:3]))]);out_['faL'].append([t,list(map(float,q_[3:]))]);print(t,np.round(q_),'어긋남 %.2f'%er)
json.dump(out_,open('tuned/%s-grip.json'%n,'w'))
