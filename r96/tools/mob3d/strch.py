"""늘어남 진단(짓기 폴더에서 python strch.py): 동작·부위별로 변이 얼마나 늘어나는지. stretch-check 와 같은 잣대(slab 2배+1%, p99.9)"""
import numpy as np,model as t,motion as m
from lib import *
def main():
    P,N,F=t.M.mesh();parts=t.M.parts;names=t.R.order;WM=np.zeros((len(P),len(names)));o=0
    for p in parts:
        for r in p['W']:
            for w in r:
                for k,v in w.items():WM[o,names.index(k)]+=v
                o+=1
    # GLB 처럼 큰 무게 넷만
    idx=np.argsort(-WM,1)[:,4:];np.put_along_axis(WM,idx,0,1);WM/=WM.sum(1,keepdims=True)
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.unique(np.sort(e,1),axis=0);off=np.cumsum([0]+[p['P'][...,0].size for p in parts]);pid=np.searchsorted(off,e[:,0],'right')-1;H=np.ptp(P,0).max();l0=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)
    for n,(Ps,Ws) in m.LOG.items():
        T=len(Ps)-1;T=T*.5 if n=='Death' else T;D=[];SL=np.zeros(len(e),bool);Dm=np.zeros(len(e));sl=0;at=np.zeros(len(e),int)
        for q in range(8):
            i=int(round(T*q/7));Q=np.zeros_like(P)
            for j,b in enumerate(names):
                k=WM[:,j]>0
                if k.any():Q[k]+=WM[k,j,None]*((P[k]-t.R.J[b])@Ws[i][b].T+Ps[i][b])
            l=np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1);d=(l-l0)/H;s=(d>.01)&(l>2*l0);sl+=s.sum();SL|=s;at=np.where(d>Dm,i,at);Dm=np.maximum(Dm,d);D.append(d)
        D=np.concatenate(D);p9=np.sort(D)[int(len(D)*.999)];row=[]
        for i,p in enumerate(parts):
            k=pid==i
            if (SL&k).sum() or (Dm[k]>.04).sum()>1:row.append((int((SL&k).sum()),i,p['tag'],round(float(Dm[k].max()),3),int(at[k][Dm[k].argmax()]),[round(float(x),2) for x in P[e[k][Dm[k].argmax(),0]]]))
        print(n.ljust(7),'slab',round(sl/len(D)*100,3),'p99.9',round(float(p9),4),'|',' '.join('%s#%d:%d(최대 %.3f @%d칸 %s)'%(r[2],r[1],r[0],r[3],r[4],r[5]) for r in sorted(row,reverse=True)[:7]))
if __name__=='__main__':
    import motion as mo_;mo_.author(t.R,False);main()
