"""때리는 순간 아가리 끝이 앞으로 얼마나 나가는가, 쓰러진 뒤 골반(hips) 높이, 테의 가장 낮은 곳"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1592','../r1590')]
import json,struct,pickle,math
import numpy as np
from horngeo import *
from paths955 import OUT
R=pickle.load(open(OUT+'/rig.pkl','rb'));b=open(OUT+'/out/root.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=20+n+8;X=j['scenes'][0]['extras']
def acc(i):
    A=j['accessors'][i];v=j['bufferViews'][A['bufferView']];c={'SCALAR':1,'VEC3':3,'VEC4':4}[A['type']];return np.frombuffer(b,'<f4',A['count']*c,o+v['byteOffset']).reshape(-1,c)
AN={a['name']:{(j['nodes'][c['target']['node']]['name'],c['target']['path']):(acc(a['samplers'][c['sampler']]['input'])[:,0],acc(a['samplers'][c['sampler']]['output'])) for c in a['channels']} for a in j['animations']}
def q2m(q):x,y,z,w=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def mats(clip,t):
    M={}
    for n in R.order:
        p=R.P[n];T=R.J[n]-(R.J[p] if p else 0);r=np.eye(3);tr=AN[clip].get((n,'translation'));ro=AN[clip].get((n,'rotation'))
        if tr:T=np.array([np.interp(t,tr[0],tr[1][:,i]) for i in range(3)])
        if ro:r=q2m(np.array([np.interp(t,ro[0],ro[1][:,i]) for i in range(4)]))
        g=X['clips'][clip].get('grow',{}).get(n);s=np.interp(t,[a[0] for a in g],[a[1] for a in g]) if g else 1.
        A=np.eye(4);A[:3,:3]=r*s;A[:3,3]=T;M[n]=(M[p]@A) if p else A
    return M
def rim(v):px,w=circ(v,rings(v,np.array([1.])),np.linspace(-math.pi,math.pi,49));return to3(v,px,w)[0]
def pos(clip,t,bone,P):M=mats(clip,t)[bone];return (np.asarray(P)-R.J[bone])@M[:3,:3].T+M[:3,3]
if __name__=='__main__':
    F=dict(S=np.array([1,0,0.]),F=np.array([0,0,1.]),B=np.array([0,0,-1.]))
    for c,t in (('atk1',.72),('atk1',.86),('atk2',.72),('atk2',.86),('cast',.98)):
        print(c,t,' | '.join(f"{v}: 끝 {(P@F[v]).max():.2f} 가운데 {P.mean(0)@F[v]:.2f} 바닥 {P[:,1].min():+.2f} 위 {P[:,1].max():.2f}" for v in 'SFB' for P in [pos(c+v,t,'lip'+v,rim(v))]))
    for v in 'SFB':
        h=[mats(c+v,t)['hips'][1,3] for c,t in (('idle',0.),('death',2.1),('death',2.9))];P=pos('death'+v,2.1,'lip'+v,rim(v));print(v,'hips 쉬는',round(h[0],3),'2.1초',round(h[1],3),'차이',round(h[0]-h[1],3),'끝',round(h[2],3),'테 바닥',round(P[:,1].min(),3))
        for c in ('idle','walk'):
            lo=min(pos(c+v,t,'lip'+v,rim(v))[:,1].min() for t in np.linspace(0,X['clips'][c+v].get('dur',5.6 if c=='idle' else 1.6),24));print('  ',c,'테 가장 낮은 곳',round(lo,3))
