"""뿌리의 문지기 조각: 나눈 번호 그림 + 뼈 자리 → 관절 조각. 관절마다 뒤에 깔린 쪽 조각의 속을 같은 원화 결로 저절로 메운다(사람꼴 공통)."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1592','../r1590')]
import seg as SG
import cv2;cv2.setNumThreads(1)   # 갈래치기 전에 여러 줄로 돌면 멈춘다
from piece import *
from paths93 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
from joints import V as JV
PIC={};LAB={}
def pic(v):
    if v not in PIC:PIC[v]=SG.art(v)
    return PIC[v]
def lab(v,n):
    if v not in LAB:z=np.load(OUT+f'/{v}_lab.npz');LAB[v]=([str(x) for x in z['n']],z['l'])
    a,l=LAB[v];return l==a.index(n)
def labc(a):q=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);return q[...,0],q[...,1]-128,q[...,2]-128
def spot(w,g=2,o=3):w=cv2.morphologyEx(w.astype(np.uint8),cv2.MORPH_OPEN,np.ones((o,o),np.uint8));return cv2.dilate(w,np.ones((3,3),np.uint8),iterations=g)>0
def wood(a):
    """나무 갑옷 조각에 묻은 흰 깃·붉은 천·금빛 후광"""
    L,A,B=labc(a);c=np.hypot(A,B);return spot((L>105)&(c<13),3)|spot((A>19)&(A>B*.82)&(L>38),2)|spot((B>33)&(L>95)&(B>A*2.6),2)
def helm(a):
    L,A,B=labc(a);return spot((A>19)&(A>B*.82)&(L>38),2)|spot((B>30)&(L>90)&(B>A*2.6),2)
def feather(a):
    """날개 조각에 묻은 갈색 갑옷"""
    L,A,B=labc(a);return spot((np.hypot(A,B)>12.5)&(L<150),2)
def cloth(a):
    """붉은 천 조각에 묻은 갈색 갑옷"""
    L,A,B=labc(a);return spot((B>A*1.15)&(np.hypot(A,B)>11)&(L>48),1)
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    """p→q 를 잇는 띠(양끝 너비)"""
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def table(v):
    """그 원화의 조각들: 이름 → (이름표들, 설정)"""
    J=JV[v];k=J['PX']/400.;names=list(SG.ALL[v]);T={};r=lambda x:x*k
    def put(n,L,**o):T[n]=(L,dict(dict(PX=J['PX'],open=1,q=1,dark=.62,fade=26*k+6),**o))
    put('head',['head'],clean=helm,R=r(58),D=.12,caps=[(*mid(J['neck'],J['chest'],.1),r(34))],dark=.3)
    un=[quad(J['neck'],mid(J['neck'],J['chest'],1.2),r(52),r(60))]
    for s in 'RL':
        if 'arm'+s in names or ('arm'+('L' if s=='R' else 'R') in names and v[0]=='B'):
            if 'sh'+s in J and not(v in('BA','BR') and s=='R'):un.append(quad(mid(J['sh'+s],J['chest'],.12),mid(J['sh'+s],J['belly'],.55),r(46),r(52)))
    un.append(quad(J['belly'],mid(J['belly'],J['hip'],.8),r(64),r(66)));un.append(quad(J['neck'],mid(J['chest'],J['belly'],1.05),r(50),r(70)));put('torso',['torso'],clean=wood,R=r(92),D=.15,under=un,dark=.55)
    put('hips',['hips'],clean=wood,R=r(70),D=.12)
    put('skF',['skF'],clean=cloth,R=r(70),D=.07,under=[quad(mid(J['hip'],J['waist'],.45),J['c1'][0],r(46),r(48))],dark=.7)
    for s,c in (('skR','c0'),('skL','c2')):
        if s in names:put(s,[s],clean=cloth,R=r(60),D=.06,under=[quad(mid(J['hip'],J[c][0],.7),mid(J[c][0],J[c][1],.35),r(30),r(34))],dark=.7)
    side=dict(R='R',L='L')
    for s in 'RL':
        a=('L' if s=='R' else 'R') if v[0]=='B' else s    # 뒤 원화는 이름표가 거꾸로: 화면 오른팔이 armR
        if 'arm'+a in names:put('arm'+s,['arm'+a],R=r(52),D=.10,clean=wood,caps=[(*J['el'+s],r(24))],dark=.45)
        if 'fore'+a in names:put('fore'+s,['fore'+a],R=r(30),D=.055,caps=[] if v[0]=='B' and s=='R' else [(*J['el'+s],r(24 if v in('BR','FR') else 30))],dark=.4,clean=wood,**(dict(under=[quad(mid(J['wr'+s],J['el'+s],.6),J['sh'+s],r(24),r(32))]) if v[0]=='B' and s=='R' else {}))
        if 'hand'+a in names:put('hand'+s,['hand'+a],clean=wood,R=r(20),D=.04,caps=[(*J['wr'+s],r(20))],dark=.4)
        th,sh,ft=(('thigh'+s,'shin'+s,'foot'+s))
        if th in names:put(th,[th],clean=wood,R=r(42),D=.07,under=[quad(J['hp'+s],mid(J['hp'+s],J['kn'+s],.95),r(52),r(40))],dark=.6)
        if sh in names:put(sh,[sh],clean=wood,R=r(40),D=.075,under=[quad(mid(J['kn'+s],J['an'+s],.9),mid(J['kn'+s],J['an'+s],1.08),r(28),r(26))],dark=.6)
        if ft in names:put(ft,[ft],clean=wood,R=r(30),D=.055,caps=[(*mid(J['an'+s],J['to'+s],.12),r(24))],dark=.6)
        if 'rt'+s in names:put('rt'+s,['rt'+s],R=r(10),D=.0005,open=0,q=0)
    for s in 'RL':
        o=('L' if s=='R' else 'R') if v[0]=='B' else s;bk='hand' if v=='BR' and s=='L' else 'fore'
        if bk+s in T and 'hand'+o in names and 'fore'+o in names:T[bk+s][1]['wr9']=wrist(v,o,bk)
    if 'skB' in names:put('skB',['skB'],R=r(60),D=.05,open=0,dark=.8,under=[[mid(J['hip'],J['c0'][0]),mid(J['hip'],J['c2'][0]),mid(J['c2'][0],J['c2'][-1],.70),mid(J['c1'][0],J['c1'][-1],.80),mid(J['c0'][0],J['c0'][-1],.66)]])
    if v in 'SB':put('wing',['wing','far'] if v=='S' else ['wing'],clean=feather,R=r(60),D=.035,dark=.85,maxl=220.,rimw=.3)
    if v=='S':put('halo',['halo'],R=r(14),D=.03,open=0,q=0)
    if 'gnd' in names:put('gnd',['gnd'],R=r(16),D=.0005,open=0,q=0)
    return T
def wrist(v,s,back,d=20):
    """손목 이음: 뒤에 깔린 쪽(아래팔, 때로 손)을 앞 조각 속으로 d 칸 이어 둔다. 손목이 꺾여도 틈으로 바닥이 비치지 않는다"""
    f,h=('fore'+s,'hand'+s) if back=='fore' else ('hand'+s,'fore'+s);A,B=lab(v,f),lab(v,h);z=B&(edt(~A)<=d*JV[v]['PX']/400+4)&(edt(B)>2.5);z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    return [[tuple(map(float,q[0])) for q in k[::6]] for k in c if len(k)>40]
EDIT={}   # {(원화, 조각): 덧붙일 설정}
exec(open(os.path.join(HERE,'edit.py')).read()) if __import__('os').path.exists(os.path.join(HERE,'edit.py')) else None
def get(v,n):
    L,k=table(v)[n];k=dict(k);k.update(EDIT.get((v,n),{}));k['under']=list(k.get('under',()))+k.pop('wr9',[]);own=np.zeros(pic(v).shape[:2],bool)
    for q in L:own|=lab(v,q)
    a=pic(v);g=k.pop('gain',None);k.setdefault('sat0',1.);k.setdefault('desat',.06)
    lk=k.pop('like',None)
    if lk:   # 그늘에 든 조각의 빛깔을 같은 원화의 또렷한 조각에 맞춘다(밝기 결은 살리고 평균과 폭만 옮긴다)
        q=lambda x,m:cv2.cvtColor(np.clip(x[m][:,:3],0,255).astype(np.uint8)[None],cv2.COLOR_RGB2LAB)[0].astype(np.float32);A,Bq=q(a,own),q(pic(lk[0]),lab(*lk));ink=lambda z:z[z[:,0]>34];m0,s0,m1,s1=ink(A).mean(0),ink(A).std(0),ink(Bq).mean(0),ink(Bq).std(0);w=np.clip((A[:,:1]-14)/26,0,1);N=(A-m0)*np.clip(s1/np.maximum(s0,1),.7,1.7)+m1;N=A*(1-w)+N*w;a=a.copy();a[own,:3]=cv2.cvtColor(np.clip(N,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2RGB)[0]
    if g:a=a.copy();a[...,:3]=np.clip(a[...,:3]*np.array(g),0,255)
    p=make(a,own,name=f'{n}_{v}',**k);return p
import hashlib,pickle,os
os.makedirs(OUT+'/cache',exist_ok=True);CODE=open(os.path.join(HERE,'../r1592/piece.py'),'rb').read()
def one(q):
    cv2.setNumThreads(1);v,n=q;L,k=table(v)[n];k={**k,**EDIT.get((v,n),{})};fn=k.get('clean');src=''
    if callable(fn):import inspect;src=inspect.getsource(fn)+inspect.getsource(labc)+inspect.getsource(spot)
    h=hashlib.md5(CODE+repr((v,n,L,sorted((a,b if not callable(b) else src) for a,b in k.items()),SG.ALL[v])).encode()).hexdigest();f=OUT+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
# ---- 날개: 앞·뒤 원화의 날개는 같은 그림이다. 팔에 가려 조각조각 메워야 했던 앞쪽 날개 대신, 안쪽 깃까지 다 보이는 뒤쪽 날개를 옮겨 쓴다 ----
WTIP=[[(310,499),(316,496),(321,488)],[(321,488),(325,496),(330,502),(335,499),(338.5,495)],[(338.5,495),(342,504),(348,511),(354,505),(359,494)],[(359,494),(363,502),(369,509),(376,502),(382,491)],[(382,491),(388,500),(396,508),(404,501),(411.5,485)],[(411.5,485),(417,492),(424,499),(431,491),(437.5,474)],[(437.5,474),(441,476),(445,479),(450,473),(456,455)],[(456,455),(459,459),(462,457),(467,448),(471,434),(473.5,421)],[(473.5,421),(476,425),(479,427),(484,418),(488,406)],[(488,406),(494,400),(499,389),(503,376),(505,363),(503,346),(498,331),(490,318),(481,311.5),(470,309.5),(458,311),(445,308.5),(432,302.5),(420,295),(410,287),(400,279)]]
def tips(p):
    """안쪽 깃 끝: 너덜한 가장자리를 깃 모양 곡선으로 다시 오리고 먹선을 두른다"""
    im=p['im'].copy();H,W=im.shape[:2];o=np.array([p['x0'],p['y0']],float);line=np.concatenate([np.array(curve([tuple(np.array(q,float)-o) for q in s],1.)) for s in WTIP]);sh=lambda L:[tuple(np.array(q,float)-o) for q in L]
    Q=poly([tuple(q) for q in line]+sh([(388,300),(370,360),(306,470)]),(H,W));Z=poly(sh([(401,281),(401,120),(700,120),(700,800),(330,800),(312,540),(309.5,499),(318,470),(380,360),(396,300)]),(H,W))>.5
    l=np.ones((H*4,W*4),np.uint8);cv2.polylines(l,[np.round((line+.5)*4).astype(np.int32)],False,0,1);d=cv2.resize(edt(l).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA)/4;own=(im[...,3]>200)&(cv2.cvtColor(np.clip(im[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY)>70);i=edt(~own,return_distances=False,return_indices=True)
    new=Z&(Q>.02)&(im[...,3]<230);im[new,:3]=np.where((d<6)[...,None],INK,im[i[0],i[1],:3])[new];im[...,3]=np.where(Z,Q*255,im[...,3]);k=(np.clip(1-(d-1.7)/1.5,0,1)*(Z|(d<3))*.93)[...,None];im[...,:3]=im[...,:3]*(1-k)+INK*k;return {**p,'im':im}
def twinwing(s,b):
    """뒤 날개 b 를 앞 날개 s 의 자리로 옮긴다(무늬 짝짓기로 구한 변환)"""
    M=np.float64([[1.15190553,-.00589024,1.77084087],[-.00650509,1.10925345,-.37489588]]);H,W=s['im'].shape[:2];W+=34;f=lambda a:cv2.warpAffine(a.astype(np.float32),M,(W,H),flags=cv2.INTER_CUBIC);a=b['im'].astype(np.float32).copy();al=a[...,3:]/255;a[...,:3]*=al;a=f(a);w=np.clip(a[...,3:]/255,1e-3,1);a[...,:3]=np.where(a[...,3:]>2,a[...,:3]/w,INK);a[...,3]=np.clip(a[...,3],0,255);return {**s,'im':np.clip(a,0,255),'h':np.clip(f(b['h']),0,None),'u':np.clip(f(b['u']),0,1)}
def degreen(p):
    """원화 배경에서 묻어 온 풀빛 테를 먹빛·나뭇빛으로 되돌린다(이 보스에는 초록이 없다)"""
    im=p['im'].copy();r,g,b=im[...,0],im[...,1],im[...,2];m=(g>r)&(g>b);im[...,1]=np.where(m,r*.94,g);im[...,2]=np.where(m,np.minimum(b,r*.86),b)
    if p['n'][:4] not in('halo','rtR_','rtL_','gnd_'):   # 후광 끝이 갑옷 조각에 묻어 온 금빛 부스러기는 먹선으로
        r,g,b=im[...,0],im[...,1],im[...,2];k=cv2.dilate(((r>45)&(g>r*.84)&(b<r*.56)).astype(np.uint8),np.ones((3,3),np.uint8))>0;k&=(g>r*.80)&(b<r*.70);im[k,:3]=INK+(im[k,:3].mean(-1,keepdims=True)-INK)*.18
    return {**p,'im':im}
def allp(vs=None):
    from multiprocessing import Pool
    Q=[(v,n) for v in (vs or JV) for n in table(v)]
    with Pool(4) as p:D=dict(p.imap_unordered(one,Q,chunksize=1))
    D={k:p if k[:4]=='wing' else degreen(p) for k,p in D.items()}
    if 'wing_B' in D:
        D['wing_B']=tips(D['wing_B'])
        if 'wing_S' in D:D['wing_S']=twinwing(D['wing_S'],D['wing_B'])
    return {f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q}
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
