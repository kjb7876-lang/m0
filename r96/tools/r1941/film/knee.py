# 걸음의 무릎 각·엉덩이 높이: knee.py 98|91
import sys,os;n=sys.argv[1];sys.path[:0]=[f'/tmp/s{n}'];sys.argv=['x']
pk=__import__(f'pack{n}');m=__import__(f'motion{n}');import numpy as np,math
nz=lambda v:v/np.linalg.norm(v)
if n=='98':m.drape=m.hair=m.cords=lambda *a:{}
else:
    for q in('drape','cape'):setattr(m,q,lambda *a,**k:{})
c,X,(CL,LG)=m.build(pk.R,False,['walk']);P,W=LG['walk'];N=len(P);J=pk.R.J
print('다리 길이',np.linalg.norm(J['siR']-J['thR'])+np.linalg.norm(J['ftR']-J['siR']),'골반',J['hips'],'고관절',J['thR'],'발목',J['ftR'],getattr(m,'H',None) and m.H.warn)
for i in range(0,N,max(1,N//14)):
    r=[]
    for k in 'RL':h,q,a=P[i]['th'+k],P[i]['si'+k],P[i]['ft'+k];r+=[round(math.degrees(math.acos(np.clip(nz(q-h)@nz(a-q),-1,1)))),round(float(a[2]),2)]
    print(round(i/(N-1),2),round(float(P[i]['hips'][1]),3),r)
