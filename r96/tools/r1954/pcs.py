"""스토리텔러 조각: 나눈 번호 그림에서 책을 한 권씩 떼어 낸다. 이웃 책에 덮였던 쪽은 같은 책의 결로 이어 메워, 팔이 굽거나 책이 흩어져도 속이 비지 않게 한다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import seg as SG
from piece import *
from paths54 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
cv2.setNumThreads(1)
import os,math,hashlib,pickle,inspect
from joints import CX,WR,WD,ARM,rot_x
Z=np.load(OUT+'/S_fix.npz');NM=[str(x) for x in Z['n']];LO=Z['l'].astype(np.int16)
COV=['cA','cB','cC','cD','cE','cF','cG','cH','cK','cT']
_P={}
def warp(a,l,d=WD):
    """몸통을 세로 원기둥으로 보고 d 도 돌린다: 앞섶의 책들이 보는 쪽(오른쪽)으로 옮겨 가고 왼쪽 옆구리가 넓어진다"""
    H,W=l.shape;x=np.arange(W,dtype=np.float32);xs=rot_x(x,-d);mx=np.repeat(xs[None].astype(np.float32),H,0);my=np.repeat(np.arange(H,dtype=np.float32)[:,None],W,1)
    b=a.astype(np.float32).copy();b[...,:3]*=b[...,3:]/255;o=cv2.remap(b,mx,my,cv2.INTER_CUBIC,borderValue=0);A=np.clip(o[...,3:],0,255);o[...,:3]=np.where(A>3,o[...,:3]/np.maximum(A/255,.02),0);o[...,3:]=A
    m=cv2.remap(l.astype(np.float32),mx,my,cv2.INTER_NEAREST,borderValue=-1).astype(np.int16);out=(x<CX-WR*math.cos(math.radians(d)))|(x>CX+WR);o[:,out,3]=0;m[:,out]=-1;return np.clip(o,0,255),m
def torso():
    """몸통에 딸린 것만 남긴 그림(머리 종이에 가렸던 목 둘레는 어두운 책 속으로 메운다)"""
    if 'to' not in _P:
        a=SG.art('S').copy();l=LO.copy();ix=[NM.index(n) for n in ['tor']+COV];on=np.isin(l,ix);i=edt(~on,return_distances=False,return_indices=True)
        neck=(poly(dense([(588,232),(640,216),(738,232),(766,262),(748,330),(690,384),(606,346)]),l.shape)>.5)&~on;g=np.roll(SG.art('S')[...,:3],(-330,48),(0,1));q=np.clip(edt(neck)/16.,0,1)[...,None];a[neck,:3]=(g*(.80-.34*q))[neck];a[...,3]=np.where(on,a[...,3],np.where(neck,255,0));l[~on]=-1;l[neck]=NM.index('tor');_P['to']=(bleed(a),l)
    return _P['to']
SEED=dict(t0=[([(470,255),(560,235),(600,300),(570,380)],12),([(700,300),(660,350)],20),([(780,270),(810,350),(860,370)],10),([(470,320),(490,360)],7)],
 t1L=[([(470,460),(520,470),(530,540)],10),([(610,430),(600,520)],15),([(480,520),(500,585)],7)],t1R=[([(800,410),(820,480)],10),([(700,440),(690,540)],20),([(780,520),(800,575)],8)],
 t2L=[([(470,645),(530,655),(520,730)],10),([(600,625),(600,760)],15)],t2R=[([(760,645),(800,655),(770,730)],8),([(670,625),(670,760)],15)])
CK=list(SEED)
def chunks(v):
    """몸통을 책 무더기 다섯으로: 어깨, 가운데 좌우, 아래 좌우. 금은 책과 책 사이의 어두운 틈을 따라간다"""
    if 'ck' not in _P:
        a,l=torso();f=OUT+'/ck.npz'
        if os.path.exists(f):_P['ck']=np.load(f)['m'].astype(np.int16)
        else:b=a.copy();b[...,3]=np.where(l>=0,255,0);n,m=split(b,SEED);m=tidy(m,len(n));np.savez_compressed(f,m=m.astype(np.int8));_P['ck']=m.astype(np.int16)
    if v=='F':return _P['ck']
    return warp(torso()[0],_P['ck'])[1]
def chunk(n,v):
    a,l=canvas(v);m=chunks(v);on=m>=0;own=m==CK.index(n);e=edt(~own);ex=own|(on&(e<44));c=np.isin(l,[NM.index(x) for x in COV]);a=a.copy();a[...,:3]*=(1-.5*np.clip(edt(c)/7.,0,1))[...,None];a[...,:3]*=(1-.55*np.clip(e/10.,0,1))[...,None];a[...,3]=np.where(ex,np.maximum(a[...,3],np.where(e>0,255,0)),a[...,3])
    d=edt(np.pad(on,1))[1:-1,1:-1];H9=gaussian_filter(np.sqrt(np.clip(1-(1-np.clip(d/150.,0,1))**2,0,1))*.09,6.);ys,xs=np.where(ex);M=8;y0,y1,x0,x1=ys.min()-M,ys.max()+M,xs.min()-M,xs.max()+M;s=(slice(y0,y1),slice(x0,x1));o=make(a[s],ex[s],name=f'{n}_{v}',PX=540.,open=0,ink=.5);u=(~own[s]).astype(np.float32);h,w=o['im'].shape[:2];q=(slice(o['y0'],o['y0']+h),slice(o['x0'],o['x0']+w));o['u']=u[q];o['h']=H9[s][q].astype(np.float32);o['x0']+=x0;o['y0']+=y0;return o
def canvas(v):
    if v not in _P:
        if v=='O':_P[v]=(SG.art('S'),LO)
        elif v=='F':_P[v]=torso()
        elif v=='T':a,l=torso();a,l=warp(a,l);_P[v]=(bleed(a),l)
        else:import comp as CP;_P[v]=CP.canvas(v)
    return _P[v]
def lab(v,n):a,l=canvas(v);return l==NM.index(n)
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def ext(p,q,a,b):
    p,q=np.array(p,float),np.array(q,float);u=(q-p)/np.linalg.norm(q-p);return tuple(p-u*a),tuple(q+u*b)
def table():
    """조각 이름 → (원화, 번호들, 만들기 값)"""
    T={}
    def put(n,v,L,**o):T[n]=(v,L,dict(dict(PX=540.,open=0,q=1,dark=.55,fade=26,inner=1,R=60,D=.07,sat0=1.,desat=.06),**o))
    for s in 'RL':
        J=ARM[s];m=len(J)-2
        put(f'a0{s}_O','O',['a0'+s],R=40,D=.05,under=[quad(*((( 432,262),(372,300)) if s=='R' else ((896,352),(950,400))),34,46)],dark=.6)
        for i in range(1,m+1):      # 팔의 책: 위아래 이웃 밑으로 이어지는 몫까지
            a,b=J[i-1],J[i];W=(86,84,96,96,96,104)[i-1] if s=='R' else (72,72,80,86,92)[i-1];p,q=ext(a,b,(8 if i==1 else 30),26);put(f'a{i}{s}_O','O',[f'a{i}{s}'],R=54,D=.075,under=[quad(p,q,W*(.72 if i>1 else .5),W*.72)])
        p,q=ext(J[-2],J[-1],22,-110);put(f'hn{s}_O','O',['hn'+s],R=70,D=.10,under=[quad(p,q,74,86)],dark=.6)
    for i in (4,5):put(f'h{i}L_O','O',[f'a{i}L'],R=54,D=.075)
    put('page_O','O',['page'],R=30,D=.03,q=0,dark=.8)
    for v in 'TF':
        for n in CK:T[f'{n}_{v}']=(v,['chunk',n],{})
        for n in COV:put(f'{n}_{v}',v,[n],R=34,D=.035,under=[TOP[n]] if n in TOP and v=='F' else [[(float(rot_x(x,WD)),y) for x,y in TOP[n]]] if n in TOP else [],dark=.6)
    put('th_O','O',['thN'],drop=[[(590,770),(676,770),(684,800),(676,836),(590,836)]],R=60,D=.08,under=[[(712,806),(770,680),(818,690),(846,760),(842,800)],quad((770,860),(800,942),66,60)],dark=.5)
    put('kn_O','O',['knN'],R=50,D=.07,under=[quad((792,872),(800,930),58,56),quad((800,990),(812,1050),44,40)],dark=.5)
    put('sh_O','O',['shN'],R=40,D=.05,under=[quad((806,1000),(812,1040),42,42),quad((812,1060),(822,1110),44,46)],dark=.5)
    put('ft_O','O',['ftN'],R=50,D=.07,under=[quad((812,1040),(820,1100),44,56)],dark=.55)
    import comp as CP;CP.table(put);return T
# 표지 위쪽이 다른 책이나 종이 밑에 들어가 있던 몫
TOP=dict(cB=[(592,520),(712,560),(704,620),(586,600)],cC=[(572,650),(702,670),(700,720),(570,720)],cA=[(588,424),(640,396),(764,432),(764,470),(590,470)],cD=[(504,296),(590,300),(624,340),(620,400),(506,400)],cE=[(500,250),(588,232),(610,250),(604,318),(530,326)],cF=[(722,262),(760,244),(792,262),(820,360),(746,364)],cG=[(776,376),(836,360),(852,440),(782,440)],cH=[(490,376),(530,384),(528,470),(480,470)])
CODE=open(HERE+'/../r1592/piece.py','rb').read()+''.join(inspect.getsource(f) for f in (torso,warp,quad,ext,chunk,chunks)).encode()+repr(SEED).encode()
def get(n,t):
    v,L,k=t
    if L[0]=='chunk':return chunk(L[1],v)
    k=dict(k);a,l=canvas(v);own=np.isin(l,[NM.index(x) for x in L]);U=k.pop('under',[]);ys,xs=np.where(own);P=[p for q in U for p in q];M=96;x0=int(max(0,min([xs.min()]+[p[0] for p in P])-M));y0=int(max(0,min([ys.min()]+[p[1] for p in P])-M));x1=int(min(l.shape[1],max([xs.max()]+[p[0] for p in P])+M));y1=int(min(l.shape[0],max([ys.max()]+[p[1] for p in P])+M));s=lambda Q:[[(x-x0,y-y0) for x,y in q] for q in Q];a=a[y0:y1,x0:x1].copy();own=own[y0:y1,x0:x1]
    g=k.pop('mul',None)
    if n[:3]=='tor':      # 매달린 표지 밑은 어둡게: 표지가 들썩일 때 그 밑의 책으로 읽힌다
        c=np.isin(l[y0:y1,x0:x1],[NM.index(x) for x in COV]);w=np.clip(edt(c)/7.,0,1)[...,None];a[...,:3]*=1-.5*w
    if g is not None:a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    o=make(a,own,name=n,under=s(U),**{x:(s(y) if x in('drop','add','seam','keep','fillp','qsrc') else y) for x,y in k.items()});o['x0']+=x0;o['y0']+=y0;return o
def key(n,t):return f"{OUT}/cache/{n}_{hashlib.md5(CODE+inspect.getsource(get).encode()+repr((n,t[0],t[1],sorted((a,repr(b)) for a,b in t[2].items()),COV)).encode()+canvas_id(t[0])).hexdigest()[:12]}.pkl"
def canvas_id(v):
    if v in('O','F','T'):return str(os.path.getmtime(OUT+'/S_fix.npz')).encode()+repr((CX,WR,WD)).encode()
    import comp as CP;return CP.ident(v)
def one(q):
    n,t=q;f=key(n,t)
    if os.path.exists(f):return n,pickle.load(open(f,'rb'))
    p=get(n,t);pickle.dump(p,open(f,'wb'));return n,p
def allp(only=None):
    from multiprocessing import Pool
    T={n:t for n,t in table().items() if only is None or n in only};N9=[(n,t) for n,t in T.items() if not os.path.exists(key(n,t))];D={n:pickle.load(open(key(n,t),'rb')) for n,t in T.items() if os.path.exists(key(n,t))}
    if N9:
        for v in {t[0] for _,t in N9}:canvas(v)
        if any(t[1][0]=='chunk' for _,t in N9):chunks('F')
        with Pool(int(os.environ.get('NP','3'))) as p:D.update(p.imap_unordered(one,N9,chunksize=1))
    return {n:D[n] for n in T}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .5);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
