"""그림 없이 동작만 시험: 튀는 뼈, 닿는 순간의 지팡이 끝"""
from paths31 import OUT9,ART9,HERE9
import sys,time;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]];t0=time.time()
from card import *
from joints import V as JV,CV
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};VW['C']=View(CV['PX'],CV['cx'],CV['gy']);ZH=.235;D={}
exec(open(HERE9+'/rig.py').read())
import boss_mo as MO
K=MO.KinK(C);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
from mo import q2m
def world(n,k):
    T,tr=clips[n];W={};P={}
    for b in K.bn:
        pa=R.P[b]
        if pa is None:W[b]=np.eye(3);P[b]=np.zeros(3);continue
        p,q=tr.get(b,(None,None));l=q2m(q[k]) if q is not None else np.eye(3);o=p[k] if p is not None else R.J[b]-R.J[pa];W[b]=W[pa]@l;P[b]=P[pa]+W[pa]@o
    return W,P
if __name__=='__main__':
    l9=R2(-C.mat('C','wpn')[0])@np.array([0,.285*math.tan(EL)]);L9=np.array([l9[0],l9[1],.285]);tip=np.array(MO.TIP)+L9;yv=lambda q:q[1]-q[2]*math.tan(EL);hz=lambda W,P:P['handR']+W['handR']@K.lift0(MO_V[0],'handR');MO_V=['S'];print('갈고리 끝',tip,'자루 아래',MO.LEN)
    for n in clips:
        T=clips[n][0];o=[]
        if n[:3]=='atk' or n=='castS':
            for k in range(len(T)):
                if .78<T[k]<1.02:W,P=world(n,k);t=P['wpn']+W['wpn']@tip;o.append(f"{T[k]:.2f}:({t[0]:.2f},{yv(t):.2f})")
            print(n,*o)
