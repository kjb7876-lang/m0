"""그림 칸(box·mid·tight)이 몸을 다 담는가: 엔진의 boxOf 와 같은 셈으로 칸을 구하고, 뼈대로 휜 몸의 끝과 견준다"""
from reach import *
FULL,MID,TIGHT=6.,1.3,3.9
g=j['meshes'][0]['primitives'][0]['attributes'];A=j['accessors']
def raw(i,dt,c):v=j['bufferViews'][A[i]['bufferView']];return np.frombuffer(b,dt,A[i]['count']*c,o+v['byteOffset']).reshape(-1,c)
P=raw(g['POSITION'],'<f4',3);J=raw(g['JOINTS_0'],'u1',4);W=raw(g['WEIGHTS_0'],'<f4',4);S=np.rint(raw(g['TEXCOORD_1'],'<f4',2)[:,0]*32).astype(int);JN=np.array([R.J[n] for n in R.order])
worst=[]
for c,m in X['clips'].items():
    T=m.get('dur') or max(q[0][-1] for q in AN[c].values())
    for t in np.linspace(0,T,25):
        M=mats(c,t);vs=[q for q in m['vis'] if q[0]<=t+1e-6][-1][1];k=np.isin(S,vs);p=P[k];q=np.zeros_like(p)
        MM=np.stack([M[n] for n in R.order])
        for i in range(4):b_=J[k][:,i];q+=W[k][:,i:i+1]*(np.einsum('nij,nj->ni',MM[b_][:,:3,:3],p-JN[b_])+MM[b_][:,:3,3])
        ex=max(np.abs(q[:,0]).max(),np.abs((q[:,1]-MID)*.951-q[:,2]*.309).max());mm=0
        for n,e in list(X['tails'].items())+list(X['reach'].items()):
            z=M[n][:3,:3]@np.array(e)+M[n][:3,3];mm=max(mm,abs(z[0]),abs((z[1]-MID)*.951-z[2]*.309))
        half=max(TIGHT,min(FULL,2*(mm+.34)))/2;worst.append((round(half-ex,2),c,round(float(t),2),round(ex,2),round(half,2)))
worst.sort();print('남는 여유가 적은 순(음수면 잘림):',worst[:10])
