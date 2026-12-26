# the butt stays on one spot of the floor; the shaft leans with the hand that holds it. finds b and slR for every planted key
import sys,re;sys.path[:0]=['/tmp/w/h','/tmp/w/rig'];sys.argv=['x']
import numpy as np,lauren_moves as M
src=open('/tmp/w/h/lauren_moves.py').read();q=src[src.index('def Q():'):src.index('def W_():')]
pat=r"rh=\((-\.33[05]),([-.\d]+),([.\d]+)\),b=\([-.\d,]+\),slR=(\.4[02])";ms=list(re.finditer(pat,q));idx=[0,1,2,6,7,8]
T=[.215,.330,.42,.62,.82,1.02,1.14,1.25,1.34]
o=[];last=0
for n,m in enumerate(ms):
    k='2+i' if n==2 else str(idx[n]);o.append(q[last:m.start()]+'rh=RH[%s],b=BB[%s],slR=SL[%s],eR=ER'%(k,k,k));last=m.end()
o.append(q[last:]);CODE=compile(''.join(o),'q','exec')
def make(RH,BB,SL,eR):
    g=dict(M.__dict__);g.update(RH=[tuple(x) for x in RH],BB=[tuple(x) for x in BB],SL=[float(x) for x in SL],ER=eR);exec(CODE,g);return M.built(g['Q']())
import json
eR,h,goal=json.loads(sys.stdin.read())
if 1:
    h=np.array(h,float);RH=h if h.ndim>1 else np.array([h]*9,float);BB=np.array([(0,1.,0)]*9);SL=np.array([.4]*9)
    for it in range(4):
        m=make(RH,BB,SL,eR)
        for k,t in enumerate(T):
            f=m.solve(t)[2];y=f['W'][:,1];hand=f['Wp']+y*SL[k];d=hand-np.array(goal);n=np.linalg.norm(d);BB[k]=d/n;SL[k]=n-.61
    m=make(RH,BB,SL,eR)
    for t in(.12,.15,.18,.215,.25,.33,.42,.495,.62,.695,.82,.895,1.02,1.095,1.14,1.2,1.25,1.34,1.42,1.5):
        f=m.solve(t)[2];print(t,'wrist %.0f twist %.0f miss %.3f elbow %.0f'%(f['wristR'],f['twistR'],f['missR'],f['elbowR']),'butt',(f['Wp']-f['W'][:,1]*.61).round(2))
    print('RH',[tuple(round(float(v),3) for v in r) for r in RH]);print('BB',[tuple(round(float(v),3) for v in r) for r in BB]);print('SL',[round(float(v),3) for v in SL])
