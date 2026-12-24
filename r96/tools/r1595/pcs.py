"""늪의 뿔악마 군주 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import seg as SG
from piece import *
from paths95 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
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
def spot(w,g=2,o=3):w=cv2.morphologyEx(w.astype(np.uint8),cv2.MORPH_OPEN,np.ones((o,o),np.uint8));return cv2.dilate(w,np.ones((3,3),np.uint8),iterations=g)>0
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def wrist(v,s,d=20):
    """손목 이음: 뒤에 깔린 아래팔을 손 속으로 d 칸 이어 둔다. 손목이 꺾여도 틈으로 바닥이 비치지 않는다"""
    A,B=lab(v,'fore'+s),lab(v,'hand'+s);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
CHIP=dict(md0=('SG',(755,617),.10),md1=('SG',(687,619),.11),md2=('SG',(531,711),.08))   # 튀는 진흙 방울
def nolines(v,m,s='R'):
    """발 조각에 묻은 바닥 붓줄 걷기: 세로로 얇은 가로줄"""
    k=JV[v]['PX']/400.;gy=JV[v]['gy'];h=int(round(8*k+1));a=pic(v);L,A,B=labc(a);g=m&(a[...,3]>170)&~((A>4)&(B<A*.9)&(L>22));o=cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_OPEN,np.ones((h,1),np.uint8));o=cv2.morphologyEx(o,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));o=cv2.dilate(o,np.ones((3,3),np.uint8))&m.astype(np.uint8);y=np.arange(m.shape[0])[:,None];o=np.where(y>gy-70*k,o,m).astype(np.uint8);n,c,st,_=cv2.connectedComponentsWithStats(o);b=1+int(np.argmax(st[1:,4]));sh=cv2.dilate(lab(v,'shin'+s).astype(np.uint8),np.ones((5,5),np.uint8))>0;return np.isin(c,[i for i in range(1,n) if i==b or st[i,4]>120*k*k and (sh&(c==i)).any()])
def table(v):
    J=dict(JV[v]);k=J['PX']/400.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    if v=='B':J.update(elR=(700,485),wrR=(770,635),tpR=(755,780),elL=(300,485),wrL=(285,640),tpL=(300,745),hpR=(590,650),knR=(600,765),anR=(560,890))   # 원화 그대로의 자리(바꿔 달기 전)
    def put(n,L,**o):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=26*k+6),**o))
    put('head',['head'],R=r(60),D=.12,caps=[(*mid(J['neck'],J['chest'],.15),r(38))],dark=.4)
    un=[quad(J['neck'],mid(J['neck'],J['chest'],1.2),r(58),r(80)),quad(J['belly'],mid(J['belly'],J['hip'],.8),r(80),r(66 if v in('SA','SG','FA','BA') else 84))]   # 몸을 기울이는 공격에서는 허리 밑이 둥글게 비어져 나오지 않게 좁힌다
    for s in 'RL':
        if not(v in('SA','SG')):un.append(quad(mid(J['sh'+s],J['chest'],.10),mid(J['sh'+s],J['belly'],.5),r(48),r(56)))
    if v in('SA','SG'):un.append(quad(mid(J['neck'],J['chest'],.35),J['belly'],r(70),r(82)))   # 앞으로 뻗은 어깨가 가리던 갈비
    put('torso',['torso'],R=r(100),D=.17,under=un,dark=.6)
    put('hips',['hips'],R=r(80),D=.13)
    if 'skF' in names:put('skF',['skF'],R=r(70),D=.06,under=[quad(mid(J['hip'],J['waist'],.45),J['c1'][0],r(56),r(54))],dark=.7)
    if 'skB' in names:put('skB',['skB'],R=r(70),D=.06,under=[quad(mid(J['hip'],J['waist'],.45),J['c1'][0],r(80),r(74))],dark=.7)
    for s,c in (('skR','c0'),('skL','c2')):put(s,[s],R=r(34),D=.05,under=[quad(mid(J[c][0],J['waist'],.25),mid(J[c][0],J[c][1],.5),r(30),r(34))],dark=.7)
    for s in 'RL':
        if 'arm'+s in names:put('arm'+s,['arm'+s],R=r(54),D=.10,caps=[(*J['el'+s],r(28))],dark=.5)
        put('fore'+s,['fore'+s],R=r(34),D=.06,under=wrist(v,s) if 'fore'+s in names else [],caps=[(*J['el'+s],r(33))],dark=.45)
        put('hand'+s,['hand'+s],R=r(24),D=.045,caps=[(*J['wr'+s],r(26))],dark=.45,seam=[[(J['wr'+s][0]+r(34)*math.cos(t),J['wr'+s][1]+r(34)*math.sin(t)) for t in np.linspace(0,2*np.pi,24,endpoint=False)]])
        put('thigh'+s,['thigh'+s],R=r(46),D=.08,under=[quad(mid(J['hp'+s],J['hip'],.12),mid(J['hp'+s],J['kn'+s],.98),r(52),r(44))],dark=.6)
        put('shin'+s,['shin'+s],R=r(42),D=.08,under=[quad(mid(J['kn'+s],J['an'+s],.92),mid(J['kn'+s],J['an'+s],1.10),r(36),r(34))],caps=[(*mid(J['kn'+s],J['an'+s],.06),r(36))],dark=.6)
        put('foot'+s,['foot'+s],R=r(34),D=.06,caps=[(*mid(J['an'+s],J['to'+s],.10),r(28))],dark=.6)
    T={n:q for n,q in T.items() if all(x in names for x in q[0])}   # 무릎 꿇은 원화에는 왼 종아리가 없다
    if v!='B':
        a,b=np.array(J['wpn'][0],float),np.array(J['wpn'][1],float);d=(b-a)/np.linalg.norm(b-a);put('wpn',['wpn'],R=r(26),D=.03,q=0,under=[quad(tuple(a-d*r(32)),tuple(a+d*r(70)),r(15),r(16))],dark=1.)
    for m in('m0','m1','m2'):
        if m in names:put(m,[m],R=r(14),D=.05,open=0,q=0)
    if 'gnd' in names:put('gnd',['gnd'],R=r(16),D=.0005,open=0,q=0)
    if v=='FA':T['gnc']=(['gnd'],dict(T['gnd'][1],drop=[[(60,650),(232,650),(232,831),(60,831)],[(598,690),(710,690),(710,775),(598,775)]]))   # 두 발 사이가 비는 자세에 까는 가운데 덩어리만
    if v=='F':
        for s in 'RL':T['shin'+s][1]['under']=T['shin'+s][1]['under']+[quad(mid(J['kn'+s],J['hp'+s],.34),mid(J['kn'+s],J['an'+s],.12),r(32),r(36))];T['shin'+s][1].update(caps=[],dark=.85)   # 무릎을 들 때 허벅지 밑으로 이어지는 종아리
    return T
EDIT={}   # {(원화, 조각): 덧붙일 설정}
exec(open(os.path.join(HERE,'edit.py')).read())
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    if n[:4]=='foot':own=nolines(v,own,n[4])
    ext=k.pop('ext',22)
    if n[:4]=='fore' and 'hand'+n[4] in SG.ALL[v]:   # 손목: 손 그림의 앞머리를 아래팔도 함께 가져 손이 돌아도 이음선이 보이지 않게
        own|=lab(v,'hand'+n[4])&(edt(~own)<=ext*JV[v]['PX']/400+2)
        own=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))>0
    a=pic(v);g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06);lk=k.pop('like',None);hl=k.pop('heal',())
    if lk:   # 그늘에 든 조각의 빛깔을 같은 원화의 또렷한 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    p=make(a,own,name=f'{n}_{v}',**k)
    for P in hl:   # 메운 자리에 따라온 흰 손가락 조각을 둘레 살결로 지운다
        im=p['im'];q=poly([(x-p['x0'],y-p['y0']) for x,y in P],im.shape[:2])>.5;c=im[...,:3];w=q&(((c.max(-1)-c.min(-1)<30)&(c.mean(-1)>58))|((c[...,0]>c[...,1]+4)&(c.max(-1)>70)));w=cv2.dilate(w.astype(np.uint8),np.ones((3,3),np.uint8),iterations=1)*q.astype(np.uint8);im[...,:3]=np.where(w[...,None]>0,cv2.inpaint(np.clip(c,0,255).astype(np.uint8),w,4,cv2.INPAINT_TELEA),c)
    return p
import hashlib,pickle
os.makedirs(OUT+'/cache',exist_ok=True);CODE=open(os.path.join(HERE,'../r1592/piece.py'),'rb').read()
def one(q):
    v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):import inspect;src=inspect.getsource(fn)
    h=hashlib.md5(CODE+repr(('mud3' if n[:4] in('fore','hand') else 'mud',v,n,L,*((4,) if n[:4]=='foot' else ()),sorted((a,b if not callable(b) else src) for a,b in k.items()),SG.ALL[v])).encode()).hexdigest();f=OUT+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or JV) for n in table(v)]
    with Pool(int(os.environ.get("NP","4"))) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
