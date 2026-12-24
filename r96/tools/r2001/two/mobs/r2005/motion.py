"""R2005 긴 뱀의 그림자 동작: 몸을 따라 물결이 흐르고(대기·걷기), 목을 뒤로 말아 올렸다가 바닥을 훑듯 뻗으며 입을 벌려 문다."""
import numpy as np,math,moves
from moves import *;import model as m
W=m.Wm;R=m.R;N=m.N;f=W.f;env=np.clip((1-f[:-1])/.30,0,1)*np.clip(f[:-1]/.05,.4,1);fm=f[:-1];LOG,LIFT={},{}
rest=W.rest
COIL=W.pose([(44,240,-.10),(70,226,-.11),(98,221,-.12),(130,214,-.12),(160,216,-.10),(180,229,-.06),(184,248,0),(169,268,.07),(136,292,.17),(106,318,.24),(86,348,.25),(86,378,.18),(108,408,.04),(150,421,-.12),(196,422,-.22),(222,404,-.24),(236,374,-.16),(222,342,.02),(190,318,.17),(160,290,.24),(158,254,.21),(184,226,.12),(222,218,.04),(262,226,.0)])
BITE=W.pose([(36,250,-0.10),(60,240,-0.11),(88,240,-0.12),(118,238,-0.12),(144,240,-0.10),(164,252,-0.05),(168,274,0.02),(146,298,0.10),(104,320,0.20),(70,346,0.27),(58,378,0.25),(74,408,0.14),(110,421,-0.02),(150,414,-0.17),(182,396,-0.26),(206,384,-0.27),(226,368,-0.18),(246,352,-0.04),(268,345,0.07),(291,340,0.10),(315,336,0.07),(337,334,0.03),(358,334,0.01),(380,335,0.00)])
REAR=W.pose([(44,244,-.10),(70,228,-.11),(98,222,-.12),(130,214,-.12),(160,216,-.10),(180,229,-.06),(184,248,0),(169,268,.07),(136,292,.17),(106,318,.24),(86,348,.25),(86,378,.18),(108,408,.04),(150,421,-.12),(200,422,-.22),(240,408,-.24),(262,380,-.20),(260,346,-.08),(238,316,.06),(214,286,.12),(212,252,.12),(238,228,.10),(276,222,.10),(316,236,.12)])
def snake(L,a=.50,z0=-1.22,turns=1.75):   # 바닥에 길게 풀린 S 자: 굽이 사이가 벌어져 뱀으로 읽힌다. 길이가 L 이 될 때까지 폭을 맞춘다
    def pts(a):
        o=[]
        for q in np.linspace(0,1,29):o.append((250+190*(z0+2.44*q),447-200*(.02+.10*min(1.,q*2.2)),a*math.sin(TAU*turns*q)*(.55+.45*min(1.,q*3))*(1. if q<.86 else 1-(q-.86)/.14*.85)/m.XW))
        return o
    ln=lambda a:float(W.pose(pts(a))['ds'].sum())
    lo,hi=.05,1.2
    for _ in range(26):mid=(lo+hi)/2;lo,hi=(mid,hi) if ln(mid)<L else (lo,mid)
    return pts((lo+hi)/2)
FLAT=W.pose(snake(float(rest['ds'].sum())))
def wave(o,A,ph,Av=0.,lam=1.55,k0=0.):
    q=dict(o);w=2*math.pi*(ph+fm*lam);q['k']=o['k']+A*env*np.sin(w)+k0*env;q['phi']=o['phi']+Av*env*np.sin(w+1.1);return q
def tr(K,t):
    """[(때, 자세, 턱, 머리 숙임, 부드러움)]"""
    if t<=K[0][0]:return K[0][1:]
    for a,b in zip(K,K[1:]):
        if t<=b[0]:
            w=(t-a[0])/(b[0]-a[0]);e=b[4] if len(b)>4 else 'io';w={'io':w*w*(3-2*w),'in':w*w,'out':1-(1-w)**2.4,'lin':w}[e];return (W.mix(a[1],b[1],w),a[2]+(b[2]-a[2])*w,a[3]+(b[3]-a[3])*w)
    return K[-1][1:]
def idle(t):
    p=t/2.8;o=wave(rest,.16,p,.07);o['phi']=o['phi']+np.clip((f[:-1]-.62)/.2,0,1)*.045*math.sin(TAU*p);return o,2+2*max(0,math.sin(TAU*(p*2+.2))),-3*math.sin(TAU*(p-.15))
def walk(t):
    p=t/1.1;o=wave(rest,.62,p,.16,1.7);o['phi']=o['phi']+np.clip((f[:-1]-.55)/.2,0,1)*(.07*math.sin(2*TAU*p)-.10);return o,2,4*math.sin(2*TAU*p-.6)+4
def atk(t):o,j,h=tr([(0,rest,2,0),(.34,COIL,16,-6),(.42,COIL,30,-12),(.50,BITE,74,-22,'in'),(.62,BITE,70,-22),(.72,W.mix(BITE,W.mix(COIL,rest,.55),.45),12,2),(1.,rest,2,0)],t);return wave(o,.10*math.sin(math.pi*t),t*1.2,.0),j,h
def hit(t):o,j,h=tr([(0,rest,2,0),(.08,REAR,34,-26,'out'),(.20,W.mix(REAR,rest,.45),14,8),(.42,rest,2,0)],t);return o,j,h
RO=np.linspace(0,1,N)
def death(t):
    o,j,h=tr([(0,rest,2,0),(.16,REAR,46,-34,'out'),(.38,W.mix(REAR,rest,.6),30,-4),(.74,W.mix(rest,FLAT,.92),24,10,'in'),(.84,W.mix(rest,FLAT,.86),18,0),(1.0,FLAT,20,4),(1.5,FLAT,22,5)],t);o=wave(o,.55*max(0,1-abs(t-.4)/.42),t*2.2);w=np.clip((t-.45)/.35,0,1);o['roll']=RO*0+w*w*(3-2*w)*.55*np.clip((RO-.45)/.4,0,1);return o,j,h
CLIP=[('Idle',idle,2.8,True),('Walk',walk,1.1,True),('Attack',atk,1.,False),('Hit',hit,.42,False),('Death',death,1.5,False)]
def author(R_,v=True):
    out={}
    for n,fn,d,lp in CLIP:
        fps=60 if n=='Attack' else 30;K=int(round(d*fps))+1;ts=np.linspace(0,d,K);o={b:([],[],[] if b in R.scaled else None) for b in R.order};Ps=[];Ws=[]
        for t in ts:
            q,j,h=fn(t);C,Q=W.build(q,floor=.002);D={}
            for i,b in enumerate(m.NM):
                r=Q[i]@W.R0[i].T
                if b=='head':r=r@E(h,0,0)
                D[b]=(C[i],r)
            for b in R.order:
                if b=='root':T,r=np.zeros(3),np.eye(3)
                elif b=='jaw':T,r=R.J['jaw']-R.J['head'],E(j,0,0)
                elif b in R.scaled:T,r=R.J[b]-R.J[R.P[b]],np.eye(3);o[b][2].append(np.ones(3)*float(np.clip((j-5)/22,.12,1.)))
                else:T,r=D[b]
                u=m2q(r);L=o[b][1]
                if L and L[-1]@u<0:u=-u
                o[b][0].append(T);L.append(u)
        out[n]=(ts,{b:(np.array(a),np.array(q),np.array(z) if z is not None else None) for b,(a,q,z) in o.items()})
        for i in range(K):
            w=world(R,out[n],i);Ps.append({b:(w[b]@np.r_[R.J[b],1])[:3] for b in R.order});Ws.append({b:w[b][:3,:3] for b in R.order})
        LOG[n]=(Ps,Ws)
    return out
