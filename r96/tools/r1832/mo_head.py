"""대수문장 04 동작. 탑이 걷는다: 한 발마다 온몸이 내려앉고, 어깨 시계추가 반 박자 늦게 부딪친다. 서 있을 때 가슴 빛은 심장처럼 두 번씩 뛰고 철퇴 시계의 바늘은 째깍 한 칸씩 간다.
자세는 pz() 로 적는다: 팔과 철퇴는 화면에서 가리키는 방향(도, 오른쪽 0 · 위 90)을 그대로 적으면 몸이 기운 만큼은 저절로 뺀다. b 는 몸의 기울기(+ 뒤로, - 앞으로).
원화를 바꾸는 순간의 골반·머리·손목·발·철퇴 자리는 play() 가 앞뒤에서 서로 끌어당겨 한 점에 맞춘다. 다리는 원화가 바뀌어도 같은 그림이라 튀지 않는다."""
from paths32 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
from hum import *
from joints import V as JV,C18,LZ,WLEN
HIT=.86;REL=.98
VIS=dict(S=[1,10],SR=[2,10],SA=[3,10],F=[4,11],FR=[5,11],FA=[6,11],B=[7,12],BR=[8,12],BA=[9,12])
SAG=dict(F=1,FR=1,FA=1,B=-1,BR=-1,BA=-1)
ANG=('head','handR','handL','pdR','pdL','wpn')
def dr(v,a,b):
    p,q=JV[v][a] if isinstance(a,str) else a,JV[v][b] if isinstance(b,str) else b;return deg(math.atan2(-(q[1]-p[1])/C18,q[0]-p[0]))
PD={v:{**{'up'+s:dr(v,'sh'+s,'el'+s) for s in 'RL'},**{'fo'+s:dr(v,'el'+s,'wr'+s) for s in 'RL'},'w':dr(v,*JV[v]['wpn'])} for v in JV}      # 원화에 그려진 팔·철퇴의 방향
NEU={v:{} for v in JV};NEU['S']=dict(w=-127.);NEU['F']=dict(w=-119.,fR=(-.02,0,0,.05),fL=(.03,0,0,-.22));NEU['B']=dict(w=-57.,fR=(.02,0,0,-.03),fL=(-.03,0,0,.10));NEU['FR']=NEU['FA']=dict(fR=(-.02,0,0,.05),fL=(.03,0,0,-.22));NEU['BR']=NEU['BA']=dict(fR=(.02,0,0,-.03),fL=(-.03,0,0,.10))      # 가만히 선 자세
def pz(v,x=0.,y=0.,b=None,nk=0.,hd=None,R=None,L=None,w=None,sk=0.,fR=None,fL=None,hR=0.,hL=0.,g=.55,tl=None,tz=None,ty=0.,cy=0.,pd=None,tk=0.,**k):
    """b=(골반, 허리, 가슴) 더 기울기, hd 고개의 화면 기울기, R·L=(위팔, 아래팔) 방향, w 철퇴 방향, fR·fL 발 옮김, pd 어깨 덮개를 더 돌림. 적지 않은 팔은 몸이 기운 만큼의 g 배를 덜 따라가 늘어진다"""
    n=NEU[v];b=n.get('b',(0,0,0)) if b is None else b;t=float(sum(b));hd=n.get('hd',0.) if hd is None else hd;fR=n.get('fR',(0,0,0,0)) if fR is None else fR;fL=n.get('fL',(0,0,0,0)) if fL is None else fL;o=dict(x=x,y=y,hips=b[0],spine=b[1],chest=b[2],neck=nk,head=hd-t-nk,sk=sk,footR=tuple(np.r_[fR,np.zeros(4)][:4]),footL=tuple(np.r_[fL,np.zeros(4)][:4]))
    for s,q in(('R',R if R is not None else n.get('R')),('L',L if L is not None else n.get('L'))):
        if q is None:u=-t*g;f=0.
        else:u=q[0]-PD[v]['up'+s]-t;f=q[1]-PD[v]['fo'+s]-t-u
        o['arm'+s]=u;o['fore'+s]=f;o['hand'+s]=dict(R=hR,L=hL)[s];e=(u+t*0.)*.26;o['pd'+s]=max(-30.,min(30.,e))+(0. if pd is None else pd[0 if s=='R' else 1])      # 덮개는 팔이 들린 만큼의 일부만 따라 돈다
    w=n.get('w') if w is None else w;o['wpn']=0. if w is None else w-PD[v]['w']-t-o['armR']-o['foreR']-o['handR'];o['tick']=tk
    if tl:      # 보는 쪽으로 기울이기(앞숙임): 뼈 이름 → 도. 윗몸이 숙은 만큼 두 팔은 되돌려 땅을 향해 늘어진다
        m=sum(tl.get(a,0.) for a in('hips','spine','chest'))
        for a in('armR','armL'):
            if a not in tl and m:tl={**tl,a:-m*.92}
        for a,d in tl.items():o[a]=(o[a],0.,d)
    for a in('hips','spine','chest','head','armR','foreR','wpn','armL','foreL','pdR','pdL'):
        if not isinstance(o[a],tuple):o[a]=(o[a],0.,0.)
    if ty:o['hips']=(o['hips'][0],ty,o['hips'][2])
    if cy:o['chest']=(o['chest'][0],cy,o['chest'][2])
    for a in('foreR','wpn','armR','armL','foreL'):o['tz_'+a]=(tz or {}).get(a,0.)
    o['drop']=(0,0,0,0,0);o['gR']=(0,0);o['gL']=(0,0);o.update(k);return o
class KinG(Kin):
    """철퇴를 세상 자리에 두기 drop=(무게, 쥔 곳 x, y, 방향, 앞뒤 z), 뼈를 제 방향 그대로 보는 쪽(+)·먼 쪽(-)으로 찌르기 tz_뼈=도"""
    def solve(s,v,c):
        B=s.base[v];R=s.R;W={};P={};Lq={};Lp={}
        for n in s.bn:
            pa=R.P[n];a,p=B[n]
            if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
            d=np.atleast_1d(np.asarray(c.get(n,0.),float));l=Rz(deg(a)+d[0]);o=np.r_[p,R.J[n][2]-R.J[pa][2]]
            if len(d)>1:l=Ry(d[1])@Rx(d[2] if len(d)>2 else 0)@l
            if n=='hips':o=o+np.array([float(np.ravel(c.get('x',0.))[0]),float(np.ravel(c.get('y',0.))[0]),0.])
            z=float(np.ravel(c.get('tz_'+n,0.))[0])
            if abs(z)>.01:
                u=(W[pa]@l)@(R.T[n]-R.J[n]);u=u/max(np.linalg.norm(u),1e-9);k=np.cross(u,[0,0,1.]);q=np.linalg.norm(k)
                if q>1e-3:k/=q;t=rad(z);X=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);l=W[pa].T@(np.eye(3)+math.sin(t)*X+(1-math.cos(t))*(X@X))@W[pa]@l
            Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
        q=np.r_[np.ravel(c.get('drop',(0,0,0,0,0))),np.zeros(5)][:5]
        if q[0]>1e-3:
            h='handR';A=Rz(q[3]-PD['S']['w']);a0=zang(W['wpn']);th=a0+wrap(zang(A)-a0)*q[0];R9=Rz(deg(th))
            if q[0]<.999:      # 손에서 놓이는 동안: 보는 쪽 기울기도 함께 풀린다
                M9=Rz(-deg(a0))@W['wpn'];u9,s9,v9=np.linalg.svd(M9*(1-q[0])+np.eye(3)*q[0]);R9=R9@(u9@v9)
            p=P['wpn']*(1-q[0])+np.array([q[1],q[2]+q[4]*T18,P['wpn'][2]*0+q[4]])*q[0];Lp['wpn']=W[h].T@(p-P[h]);Lq['wpn']=W[h].T@R9;W['wpn']=R9;P['wpn']=p;t='tick';a,p9=B[t];l=Rz(deg(a)+float(np.ravel(c.get(t,0.))[0]));Lq[t]=l;W[t]=W['wpn']@l;P[t]=P['wpn']+W['wpn']@np.r_[p9,0.]
        return Lq,Lp,W,P
    def flat(s,v,W,P):
        """앞·뒤 그림: 뼈가 보는 쪽으로 꺾일 때, 뼈에서 z 만큼 떨어져 있는 판이 제 관절에서 벌어지지 않게 판의 평면에서 관절을 잇는다"""
        z=LZ.get(v)
        if not z:return P
        O=P;P=dict(P);Q={};R=s.R;e=lambda d:np.array([0.,0.,d])
        for n in s.bn:
            if n not in z:continue
            pa=R.P[n]
            if pa in Q:o=W[pa].T@(O[n]-O[pa]);Q[n]=Q[pa]+W[pa]@o+(W['hips'] if n[:2] in('sh','ft') else W[pa])@e(z[n]-z[pa])
            else:Q[n]=O[n]+W[pa]@e(z[n])
            P[n]=Q[n]-W[n]@e(z[n])
        P['tick']=P['wpn']+W['wpn']@(W['wpn'].T@(O['tick']-O['wpn']));return P
    def local(s,W,P):return {n:P[n].copy() if s.R.P[n] is None else W[s.R.P[n]].T@(P[n]-P[s.R.P[n]]) for n in s.bn}
T18=math.tan(rad(18));RIG=[None]
def sc(p):return np.array([p[0],p[1]-p[2]*T18])      # 화면에서 보이는 자리(18도 내려다봄): 앞으로 나온 만큼 아래로
def ang(W,n):
    """뼈가 화면에서 가리키는 방향(라디안). 보는 쪽으로 기운 뼈도 그림에 보이는 대로"""
    R=RIG[0];v=sc(W[n]@(R.T[n]-R.J[n]));return math.atan2(v[1],v[0])
def hold(H,v,c):
    """gR·gL=(무게, 자루 위 자리 m): 손바닥을 철퇴 자루에 붙인다. 자루 자리는 쥔 곳이 0, 시계 쪽이 +"""
    if max(float(np.ravel(c.get('g'+s,(0,0)))[0]) for s in 'RL')<=.002:return c
    R=RIG[0]
    for _ in range(3):
        for s in 'RL':
            q=np.ravel(c.get('g'+s,(0,0)))
            if q[0]<=.002:continue
            _,_,W,P=H.K.solve(v,c);d=W['wpn']@(R.T['wpn']-R.J['wpn']);d=d/np.linalg.norm(d);t=sc(P['wpn']+d*q[1]);m=sc(W['hand'+s]@(R.T['hand'+s]-R.J['hand'+s]))*.55;h=sc(P['hand'+s]);reach(H,v,c,s,h+(t-m-h)*min(1.,float(q[0])),W,{**P,**{n+s:np.r_[sc(P[n+s]),0.] for n in('arm','fore','hand')}})
    return c
