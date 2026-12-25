# 사몽 광장·길 조형물 셋째 묶음(심사 앞 다듬기): S-02 등굣길(G)의 가로수
from xc1 import *
from kit import _mesh
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
FAN=[(0,-.42),(.05,-.40),(.10,-.12),(.50,.12),(.42,.36),(.20,.48),(.04,.40),(0,.18),(-.04,.40),(-.20,.48),(-.42,.36),(-.50,.12),(-.10,-.12),(-.05,-.40)]
def fans(P,N,S,m,seed):
    """은행잎 무리: 가운데가 갈라진 부채꼴 잎을 한 그물로"""
    r=np.random.RandomState(seed);v=[];f=[]
    for p,n,s in zip(P,N,S):
        n=n/np.linalg.norm(n);a=np.cross(n,r.normal(size=3));a/=np.linalg.norm(a);b=np.cross(n,a);i=len(v);v+=[tuple(p+(a*x+b*y)*s-n*.14*s*abs(x)) for x,y in FAN];f.append(tuple(range(i,i+len(FAN))))
    return _mesh('fan',v,f,m,False)
def ginkgotree(k=0):
    """은행나무 가로수: 곧은 줄기에서 위로 뻗은 가지, 물이 빠진 노란 잎이 반쯤 남았다. 밑동은 쇠 보호판이 두르고 떨어진 잎이 그 위에 앉았다"""
    r=np.random.RandomState(k+21);b=mat('gb',color=(.115,.100,.088),rough=.95,noise=.6,nscale=9,grime=.6,edge=.5);M=[mat('gl%d'%q,color=c,rough=.85,noise=.25,nscale=5,edge=.2) for q,c in enumerate(((.340,.225,.052),(.215,.135,.036),(.460,.335,.105),(.120,.078,.028)))]
    H=(2.65,2.45)[k];lean=(.05,-.08)[k];root([(0,0,-.02),(.01,0,.6),(lean*.5,.01,1.3),(lean,.0,2.0),(lean*1.2,.01,H)],.105,.030,b,12,9,k)
    # 쇠 보호판: 두 쪽 창살
    g=IRN('gg',(.095,.098,.105));[box(1.12,.045,.035,(0,q*.54,0),g,.006) for q in(-1,1)];[box(.045,1.12,.035,(q*.54,0,0),g,.006) for q in(-1,1)];[box(.028,.98,.026,(x,0,0),g,.003) for x in np.arange(-.45,.46,.09) if abs(x)>.13];[box(.028,.34,.026,(x,q*.33,0),g,.003) for x in(-.09,0,.09) for q in(-1,1)]
    B=[]
    n=(9,8)[k]
    for i in range(n):
        a=i*2.4+k;z0=.95+(H-1.25)*i/n;L=(.78-.36*i/n)*(1+.18*r.uniform(-1,1));e=(lean*z0/2+L*math.cos(a),L*math.sin(a),z0+.42+.30*L);root([(lean*z0/2,0,z0),(lean*z0/2+.45*L*math.cos(a),.45*L*math.sin(a),z0+.17),e],.034,.010,b,8,7,i);B+=[(*e,.34-.012*i),((e[0]+lean*z0/2)*.62,(e[1])*.62,z0+.34,.27)]
    B+=[(lean*1.2,.0,H+.10,.27)]
    for i,(x,y,z,R) in enumerate(B):
        n=int((330,190)[k]*R/.3);u=r.normal(size=(n,3));u/=np.linalg.norm(u,axis=1)[:,None];rad=R*(r.rand(n)**.38);P=np.c_[x+u[:,0]*rad,y+u[:,1]*rad,z+u[:,2]*rad*.82];N=u*np.array([.6,.6,.7])+np.array([-.10,.2,.65]);lit=u[:,2]*.75-u[:,0]*.35+r.normal(size=n)*.32;q=np.where(lit>.62,2,np.where(lit>-.02,0,np.where(lit>-.5,1,3)))
        for m in range(4):
            s=q==m
            if s.any(): fans(P[s],N[s],r.uniform(.075,.115,s.sum()),M[m],i*7+m)
    n=46;a=r.uniform(0,6.28,n);d=.16+.40*r.rand(n)**.7;fans(np.c_[d*np.cos(a),d*np.sin(a),np.full(n,.045)],np.c_[r.normal(size=(n,2))*.18,np.ones(n)],r.uniform(.07,.10,n),M[0],5)
[both('xc_ginkgotree%d'%k,lambda k=k:ginkgotree(k),1.18) for k in range(2)]
if __name__=='__main__':
    import jobs;jobs.run('xc3',sys.argv[1:])
