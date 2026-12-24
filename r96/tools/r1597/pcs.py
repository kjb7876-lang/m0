"""핏빛 수호로 추격자 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import seg as SG
from piece import *
from paths97 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
cv2.setNumThreads(1)
from joints import V as JV
import os,math
PIC={};LAB={}
def pic(v):
    if v not in PIC:PIC[v]=SG.art(v)
    return PIC[v]
def lab(v,n):
    if v not in LAB:z=np.load(OUT+f'/{v}_lab.npz');LAB[v]=([str(x) for x in z['n']],z['l'])
    a,l=LAB[v];return l==a.index(n)
def labc(a):q=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);return q[...,0],q[...,1]-128,q[...,2]-128
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다. 손목이 꺾여도 틈으로 바닥이 비치지 않는다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
CHIP=dict(sh0=('K',(448,734,576,786),.11),sh1=('K',(282,752,352,780),.075),sh2=('K',(306,330,346,374),.085))   # 떨어져 나온 갑옷 조각(원화, 칸 네모, 크기 m)
DROP={f'wpn_{v}' for v in ('S','F','H','SP','SA','K','BR','BA')}|{f'{p}_{v}' for v,s in (('F','R'),('B','L')) for p in ('thigh'+s,'shin'+s,'foot'+s)}   # 자락에 가린 칼은 가장 또렷한 한 자루로, 걷는 앞·뒤의 다리는 또렷한 한 짝으로
NOL=('B',)      # 이 원화들은 왼팔이 망토 뒤에 있다
def table(v):
    J=dict(JV[v]);k=J['PX']/400.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    def put(n,L,**o):
        if all(x in names for x in L):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=26*k+6,inner=1),**o))
    ring=lambda p,q:[[(p[0]+r(q)*math.cos(t),p[1]+r(q)*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]]
    put('head',['head'],R=r(52),D=.12)
    un=[quad(mid(J['neck'],J['top'],.22),mid(J['neck'],J['chest'],.6),r(26),r(48))]   # 투구 밑 목
    for s in 'RL':
        if 'arm'+s in names and not(s=='L' and v in ('S','H','SP','SA','K')):un.append(quad(mid(J['sh'+s],J['chest'],.0),mid(J['sh'+s],J['belly'],.55),r(30),r(40)))
    put('torso',['torso'],R=r(80),D=.15,under=un,dark=.55)
    put('gut',['gut'],R=r(46),D=.09,open=0,under=[quad(mid(J['belly'],J['chest'],.30),mid(J['waist'],J['hip'],.55),r(40),r(46))],dark=.8)
    put('hips',['hips'],R=r(40),D=.08)
    put('skF',['skF'],R=r(60),D=.05,open=0,under=[quad(mid(J['hip'],J['waist'],.35),J['c1'][1],r(40),r(44)),quad(J['c1'][1],J['c1'][2],r(44),r(40)),quad(J['c1'][2],mid(J['c1'][2],J['c1'][3],.45),r(38),r(26))],dark=.7)
    put('skB',['skB'],R=r(60),D=.05,open=0,under=[quad(mid(J['hip'],J['waist'],.2),J['c3'][0],r(44),r(56)),quad(J['c3'][0],J['c3'][1],r(56),r(40))],dark=.66)
    put('skT',['skT'],R=r(40),D=.04,open=0,under=[quad(mid(J['c2'][0],J['hip'],.35),mid(mid(J['c2'][2],J['c2'][1],-.8),J['hip'],.12),r(22),r(14))],dark=.6)
    put('cape',['cape'],R=r(60),D=.05,open=0,under=[quad(mid(J['cp'][0],J['chest'],.5),J['cp'][0],r(50),r(60)),quad(J['cp'][0],J['cp'][1],r(60),r(44))],dark=.62)
    for s,c in (('skR','c0'),('skL','c2')):put(s,[s],R=r(44),D=.06,under=[quad(mid(J[c][0],J['waist'],.10),mid(J[c][0],J[c][1],.5),r(15),r(26))],dark=.7)
    for s in 'RL':
        put('arm'+s,['arm'+s],R=r(44),D=.09,under=[quad(mid(J['sh'+s],J['el'+s],.2 if v[0]=='B' and s=='L' else .62),mid(J['sh'+s],J['el'+s],1.02),r(19),r(18))],dark=.5)
        put('fore'+s,['fore'+s],R=r(28),D=.06,under=wrist(v,s,14) if 'fore'+s in names and 'hand'+s in names else [],dark=.6)
        put('hand'+s,['hand'+s],R=r(20),D=.04,dark=.6,seam=ring(J['wr'+s],24))
        put('thigh'+s,['thigh'+s],R=r(40),D=.08,under=[quad(mid(J['hp'+s],J['kn'+s],-.12),mid(J['hp'+s],J['kn'+s],.97),r(36 if v[0] in 'FB' else 25),r(30 if v[0] in 'FB' else 23))],dark=.55)
        put('shin'+s,['shin'+s],R=r(34),D=.08,under=[quad(mid(J['kn'+s],J['an'+s],.02),mid(J['kn'+s],J['an'+s],.92),r(20),r(13))],dark=.7)
        put('foot'+s,['foot'+s],R=r(28),D=.06,open=5,caps=[(*mid(J['an'+s],J['to'+s],.06),r(22)),(*mid(J['an'+s],J['kn'+s],.10),r(20))],dark=.6)
    a,b=np.array(J['wpn'][0],float),np.array(J['wpn'][1],float);d=(b-a)/np.linalg.norm(b-a);put('wpn',['wpn'],R=r(22),D=.028,q=0,under=[quad(tuple(a-d*r(34)),tuple(a+d*r(40)),r(8),r(8))],dark=.42)
    return T
EDIT={}   # {(원화, 조각): 덧붙일 설정}
exec(open(os.path.join(HERE,'edit.py')).read())
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    ext=k.pop('ext',18)
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v] and ext:   # 손목: 손 그림의 앞머리를 아래팔도 함께 가져 손이 돌아도 이음선이 보이지 않게
        own|=lab(v,'hand'+n[4])&(edt(~own)<=ext*JV[v]['PX']/400+2);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    if f'wpn_{v}' in DROP and n[:4] in ('skF','skR','skL','skB','skT','thig','shin','foot'):   # 칼이 가로지르던 자리: 칼날 둘레를 걷어내고, 끊긴 두 쪽 사이를 같은 결로 잇는다
        q=JV[v]['PX']/400;w=edt(~lab(v,'wpn'))<=4*q+1;own&=~w;e=int(34*q);k['hole']=(cv2.morphologyEx(np.pad(own,e*2).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1)))[2*e:-2*e,2*e:-2*e]>0)&w
    if n[:4]=='foot':e=int(3*JV[v]['PX']/400+.5);own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1)))>0   # 발 옆에 붙은 땅 그림자 선을 뗀다
    a=pic(v);g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06);lk=k.pop('like',None);hl=k.pop('heal',())
    if lk:   # 그늘에 든 조각의 빛깔을 같은 결의 또렷한 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    p=make(a,own,name=f'{n}_{v}',**k)
    for P in hl:   # 메운 자리에 따라온 밝은 부스러기를 둘레 결로 지운다
        im=p['im'];q=poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5;c=im[...,:3];im[...,:3]=np.where((q&(im[...,3]>8))[...,None],cv2.inpaint(np.clip(c,0,255).astype(np.uint8),(q&(im[...,3]>8)).astype(np.uint8),4,cv2.INPAINT_TELEA),c)
    return p
import hashlib,pickle
os.makedirs(OUT+'/cache',exist_ok=True);CODE=open(os.path.join(HERE,'../r1592/piece.py'),'rb').read()
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):import inspect;src=inspect.getsource(fn)
    h=hashlib.md5(CODE+repr(('pr3' if n[:4]=='foot' else 'pr2' if f'wpn_{v}' in DROP and n[:4] in ('skF','skR','skL','skB','skT','thig','shin','foot') else 'pr1',v,n,L,sorted((a,b if not callable(b) else src) for a,b in k.items()),SG.ALL[v])).encode()).hexdigest();f=OUT+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def need(q):return f'{q[1]}_{q[0]}' not in DROP
def whole(n,p):
    """망토·뒷자락에서 떨어져 나온 작은 천 조각(큰 덩어리의 15% 아래)을 뗀다. 서 있을 때는 다른 조각에 가려 있다가 걸을 때 허공에 뜬다"""
    if n in ('cape','skB'):
        a=p['im'][...,3];_,L,z,_=cv2.connectedComponentsWithStats((a>.02).astype(np.uint8),connectivity=8);z=z[:,cv2.CC_STAT_AREA];m=z[1:].max()
        for i in range(1,len(z)):
            if z[i]<.15*m:a[L==i]=0
    return p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[q for q in ((v,n) for v in (vs or JV) for n in table(v)) if need(q)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':whole(n,D[f'{n}_{v}']) for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
