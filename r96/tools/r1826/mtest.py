"""동작만 빨리 시험: 닿는 순간 칼끝 자리, 칸마다 튀는 뼈"""
from paths26 import OUT9,ART9,HERE9
import sys,time;sys.path[:0]=[HERE9];t0=time.time()
from rig import *
from cmo import Kin
import boss_mo as MO
MO.CI={n:i for i,n in enumerate(CHN)};MO.NS={n:len(C.pc[n]) for n in CHN};K=Kin(C,[]);clips,meta=MO.all_clips(K,C);print('동작',len(clips),round(time.time()-t0,1),'초')
from mo import q2m
def world(n,k):
    T,tr=clips[n];W={};P={}
    for b in K.bn:
        pa=R.P[b]
        if pa is None:W[b]=np.eye(3);P[b]=np.zeros(3);continue
        p,q=tr.get(b,(None,None));l=q2m(q[k]) if q is not None else np.eye(3);o=p[k] if p is not None else R.J[b]-R.J[pa];W[b]=W[pa]@l;P[b]=P[pa]+W[pa]@o
    return W,P
tip=lambda W,P:P['wpn']+W['wpn']@(R.T['wpn']-R.J['wpn'])
if __name__=='__main__':
    for n in ('atk1S','atk2S','atk1F','atk2F','atk1B','atk2B','castS'):
        T=clips[n][0];o=[]
        for k in range(len(T)):
            if .69<T[k]<1.02:W,P=world(n,k);t=tip(W,P);o.append(f"{T[k]:.2f}:({t[0]:.2f},{t[1]:.2f},{t[2]:.2f}|손 {P['handR'][0]:.2f},{P['handR'][1]:.2f})")
        print(n,*o)
