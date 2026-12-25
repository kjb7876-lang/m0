"""코어 운반 집행자 — 원화 조각 인형(카드). 묶음: 1 S 몸, 2 S 먼 팔, (3 빔), 4 SP, 5 SA, 6 F 몸, 7 F 팔, 8 F 코어, 9 FP, 10 FA 몸·코어, 11 FA 팔, 12 B 몸, 13 B 손잡이, 14 BP, 15 BA
보기 FU·BU·FS 는 제 그림이 없고 묶음 6~8·10·12 를 새 자세로 쓴다(머리 위로 치켜든 앞·뒤, 땅에 내리찍은 앞)"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b69']
import rig as RG
from rig import *
import kin9
from joints import V as JV
import pcs as PCS,card,textwrap
RG.Kin=kin9.Kin9
# 무게를 함수로도 줄 수 있게 plate 한 줄만 넓힌다(공방 도구는 그대로 두고 여기서만)
_s=open('/tmp/pup/card.py').read();_s=textwrap.dedent(_s[_s.index('    def plate('):]);_a='        if isinstance(W,dict):w=[W]*len(P)\n'.replace('        ','    ',1);assert _s.count(_a)==1;exec(_s.replace(_a,'    if callable(W):w=W(P,v)\n    elif isinstance(W,dict):w=[W]*len(P)\n'),card.__dict__);card.Card.plate=card.__dict__['plate']
# 온몸을 보는 쪽(+z)으로 DZ 만큼 앞에 세운다: 화면 자리는 그대로인데 발이 몸보다 뒤층에 있어도 발바닥이 바닥 아래로 내려가지 않는다(바닥 밑 꼭짓점은 재질이 눌러 펴서 발굽이 납작해진다)
DZ=.22;_glb=RG.glb
def glb9(path,rig,M,png,clips=None,extra=None):
    q=np.array([0.,DZ*math.tan(EL),DZ])
    for n in rig.order:rig.J[n]=np.asarray(rig.J[n],float)+q;rig.T[n]=np.asarray(rig.T[n],float)+q
    M.P=[p+q for p in M.P]
    for c,(t,tr) in (clips or {}).items():
        if 'root' in tr and tr['root'][0] is not None:tr['root']=(np.asarray(tr['root'][0],float)+q,tr['root'][1])
    return _glb(path,rig,M,png,clips,extra)
RG.glb=glb9
t0=time.time();D=PCS.fix(PCS.X.all());print('조각',len(D),round(time.time()-t0,1),'초')
PAR=dict(hips='root',spine='hips',chest='spine',head='chest',clR='chest',armR='clR',foreR='armR',handR='foreR',clL='chest',armL='clL',foreL='armL',handL='foreL',core='chest',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL',k0='hips',k1='hips',k2='hips')
def JB(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),head=(j['neck'],j['top']),core=j['core']);n,c=np.array(j['neck'],float),np.array(j['chest'],float)
    for s in 'RL':
        h=np.array(j['sh'+s],float);b=c*.55+n*.45;b=b+(h-b)*.22;o['cl'+s]=(tuple(b),j['sh'+s]);o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    for i in range(3):x,y=j['sk%d'%i][0];o['k%d'%i]=((x,y),(x,y+60))      # 치마 폭을 미는 거들 뼈: 어느 원화에서나 곧게 아래를 본다
    return o
CHN=dict(cp=('clR',2),cq=('clL',2),rg=('chest',2),rh=('chest',2),sk0=('k0',3),sk1=('k1',3),sk2=('k2',3),cn=('core',2))
VW=['S','SP','SA','F','FP','FA','B','BP','BA','FU','BU','FS']
B=Boss('/tmp/b69',{v:JV[v] for v in VW},D,PAR,JB,CHN,alias=dict(S2='S',F2='F',FP2='FP',FA2='FA'))
B.SLOT=dict(S=1,SP=4,SA=5,F=6,FP=9,FA=10,B=12,BP=14,BA=15,S2=1,F2=6,FP2=9,FA2=10)
B.VIS=dict(S=[1,2],SP=[4],SA=[5],F=[6,7,8],FP=[9],FA=[10,11],B=[12,13],BP=[14],BA=[15],FU=[6,7,8],BU=[12,7,8],FS=[10,7])
B.VIS['BU']=[12,8]
# 먼 팔: 가까운 팔 그림을 먼 팔 뼈에 단다(보기 N 에서는 먼 팔 뼈가 가까운 팔 자리에 있다)
C=B.C;C.V['N']=C.V['S'];C.pt['N']=dict(C.pt['S'],**{n+'L':C.pt['S'][n+'R'] for n in('arm','fore','hand')});B.VW['N']=C.V['N'];B.JV['N']=JV['S']
SC=dict(S=1.,S2=1.,SP=.90,SA=.94,F=.80,F2=.80,FP=.80,FP2=.80,FA=.84,FA2=.80,B=.74,BP=.76,BA=.76)
def scale(n):
    p,v=n.rsplit('_',1);return .84*SC[v]*(1.14 if p in('head','cage') else 1.05 if p in('cpR','cpL','handR','handL') else .66 if p in('torso','thighR','thighL') and v!='F' and v[0]!='B' else .82 if p in('s0','s1','s2') else 1.)
FE=dict(fe0=chip(D,'cpR_S',(500,470,640,560),z=.5,h=.135),fe1=chip(D,'cpR_SA',(450,470,600,560),z=.5,h=.125),fe2=chip(D,'rag_S',z=.42,h=.15))
B.pack(scale,FE,g=.87,top=1.42)
# ---- 무게
cl=lambda n,par,**k:(lambda C:par+C.pc[n],dict(rel=5,p=3,eps=9,fz=.04,gs=12.4,**k))
rig1=lambda b,**k:({b:1.},dict(k))
def panel(i,**k):
    """치마 한 폭: 허리춤은 엉덩이에 붙고, 내려오며 거들 뼈 → 사슬 마디로 부드럽게 넘어간다"""
    def g(C):
        def f(P,v):
            b=C.pc['sk%d'%i];J=[C.mat(v,x)[1] for x in b];a,o=C.mat(v,b[-1]);J.append(o+R2(a)@(C.R.T[b[-1]][:2]-C.R.J[b[-1]][:2]));J=np.array(J);sl=np.linalg.norm(np.diff(J,axis=0),axis=1);cs=np.r_[0,np.cumsum(sl)];best=np.full(len(P),1e9);u=np.zeros(len(P))
            for q in range(len(J)-1):
                d=J[q+1]-J[q];t=((P-J[q])@d)/(d@d);t=np.clip(t,-9 if q==0 else 0,9 if q==len(J)-2 else 1);e=np.linalg.norm(P-J[q]-np.clip(t,0,1)[:,None]*d,axis=1);m=e<best-1e-9;best[m]=e[m];u[m]=(cs[q]+t[m]*sl[q])/cs[-1]
            K=[(-.02,'hips'),(.13,'k%d'%i),(.24,b[0]),(.50,b[1]),(.84,b[2])];W=[]
            for x in u:
                w={}
                if x<=K[0][0]:w={K[0][1]:1.}
                elif x>=K[-1][0]:w={K[-1][1]:1.}
                else:
                    for (p,m),(q,n) in zip(K,K[1:]):
                        if p<=x<=q:t=(x-p)/(q-p);t=t*t*(3-2*t);w={m:1-t,n:t};break
                W.append({n:float(z) for n,z in w.items() if z>.01})
            for w in W:
                z=sum(w.values())
                for n in w:w[n]/=z
            return W
        return f
    return (g,dict(fz=.04,gs=12.2,**k))
def chain9(C):
    """사슬: 양 끝은 우리 고리에 박혀 있고 가운데로 갈수록 처지는 마디를 따른다. 자리는 활꼴의 둘레를 따라 잰다(가로로 재면 가파른 양 끝 고리가 실처럼 가늘어진다)"""
    b=C.pc['cn']
    def f(P,v):
        x,y=P[:,0],P[:,1];s=np.linalg.lstsq(np.c_[x,y,np.ones(len(P))],x*x+y*y,rcond=None)[0]/2;q=np.arctan2(x-s[0],s[1]-y);t=(q-q.min())/max(np.ptp(q),1e-6);u=1-np.abs(2*t-1)**1.4;return [{'core':float(1-q),b[0]:float(q*(1-.6*q)),b[-1]:float(.6*q*q)} for q in u]
    return f
W=dict(head=rig1('head',gs=17),torso=(['hips','spine','chest'],dict(rel=6,p=3,fz=.05,gs=14.5)),cpR=cl('cp',['chest','clR']),cpL=cl('cq',['chest','clL']),rag=cl('rg',['chest','clR']),rgL=cl('rh',['chest']),
    s0=panel(0),s1=panel(1),s2=panel(2),cage=rig1('core',gs=24),chn=(chain9,dict(fz=.02,gs=14)),hdR=rig1('core',gs=26),hdL=rig1('core',gs=26),
    **{a+s:rig1(a+s,gs=24,fz=.03) for a in('arm','fore','hand') for s in 'RL'},**{a+s:rig1(b+s,gs=26,fz=.03) for a,b in(('thigh','th'),('shin','sh'),('foot','ft')) for s in 'RL'})
# ---- 깊이(보는 쪽 +)
ZS=dict(footL=-.10,shinL=-.08,thighL=-.06,footR=-.03,shinR=-.01,thighR=.01,foreL=.02,armL=.04,s2=.06,s0=.08,s1=.10,torso=.12,rag=.15,chn=.24,cage=.17,head=.23,handR=.27,foreR=.285,armR=.30,cpR=.325)
ZF=dict(footL=-.08,shinL=-.06,thighL=-.04,footR=-.06,shinR=-.04,thighR=-.02,s1=.03,s2=.05,s0=.065,torso=.085,rag=.12,rgL=.12,handR=.15,handL=.15,foreR=.165,foreL=.165,armR=.18,armL=.18,cpR=.205,cpL=.205,head=.235,cage=.25,chn=.31)
ZB=dict(footL=-.10,shinL=-.08,thighL=-.06,footR=-.10,shinR=-.08,thighR=-.06,handR=-.02,handL=-.02,foreR=-.005,foreL=-.005,armR=.01,armL=.01,hdR=.02,hdL=.02,s2=.05,s0=.065,s1=.08,torso=.105,head=.13,cpR=.16)
MID=dict(ZS=.13,ZF=.09,ZB=.05);ZS={k:z-MID['ZS'] for k,z in ZS.items()};ZF={k:z-MID['ZF'] for k,z in ZF.items()}   # 몸통을 깊이 0 에 둔다: 게임이 카드를 조금 돌려도 조각이 옆으로 밀리지 않는다
ZBB={**ZB,'shinL':-.05,'shinR':-.05,'thighL':-.065,'thighR':-.065,'footL':-.075,'footR':-.075};ZB={k:z-MID['ZB'] for k,z in ZB.items()};ZBB={k:z-MID['ZB'] for k,z in ZBB.items()}
FAR=dict(shinL=.84,footL=.84,thighL=.90,thighR=.95,foreL=.86,armL=.86);SK=('s0','s1','s2')
WS={**W,'rag':cl('cp',['chest','clR'])}      # 옆모습 겨드랑이 자락은 도롱이와 한 몸으로(등을 숙여도 따로 솟지 않게)
part=lambda Z,ns:{n:z for n,z in Z.items() if n in ns};less=lambda Z,ns:{n:z for n,z in Z.items() if n not in ns}
ARM=('armR','foreR','handR','armL','foreL','handL')
MARK=os.environ.get('MARK','').split(',')      # 살필 때만: 적은 조각을 밝게 칠해 어느 조각이 튀어나왔는지 찾는다
_P=B.P
def P9(n,v,z,W,src=None,**k):
    if n in MARK or f'{n}_{v}' in MARK:k['tint']=(0. if n!='torso' else 0.)
    return _P(n,v,z,W,src=src,**k)
B.P=P9
B.suit('S',less(ZS,SK+('foreL','armL')),WS,tint=FAR);B.suit('S2',part(ZS,SK),W)
def at(slot,v,Z,W=W,**k):
    keep=B.SLOT[v];B.SLOT[v]=slot;B.suit(v,Z,W,**k);B.SLOT[v]=keep
for n,z in(('armL',-.13),('foreL',-.142),('handL',-.154)):C.plate(n[:-1]+'R_S','N',2,z,{n:1.},gs=24*385/300+2,name=n+'_N',tint=.80,fz=.03)
B.suit('SP',ZS,WS,tint=FAR);B.suit('SA',ZS,WS,tint=FAR)
B.suit('F',less(ZF,SK+ARM+('cage','chn')),W);B.suit('F2',part(ZF,SK),W);at(7,'F',part(ZF,ARM));at(8,'F',part(ZF,('cage','chn')))
ZH={**ZF,'handR':.19-MID['ZF'],'handL':.19-MID['ZF']}      # 웅크림·내밀기 앞모습: 주먹이 팔뚝보다 보는 쪽에 있다
B.suit('FP',less(ZH,SK+('torso',)),W);B.suit('FP2',part(ZF,SK+('torso',)),W)
B.suit('FA',less(ZF,SK+('torso','rgL')+ARM),W);B.suit('FA2',part(ZF,SK+('torso',)),W);at(11,'FA',part(ZH,ARM+('rgL',)))
B.suit('B',less(ZB,('hdR','hdL')),W);at(13,'B',part(ZB,('hdR','hdL')));B.suit('BP',ZBB,W);B.suit('BA',ZBB,W)
_BN=dict(clR='cpR',clL='cpL',head='head',core='cage',**{b+q:p+q for b,p in(('arm','arm'),('fore','fore'),('hand','hand'),('th','thigh'),('sh','shin'),('ft','foot')) for q in 'RL'})
_dep=lambda Z,**k:{b:{**Z,**k}[p] for b,p in _BN.items() if p in {**Z,**k}}
kin9.DEP.update({v:_dep(ZS) for v in('SP','SA')},S=_dep(ZS,armL=-.13,foreL=-.142,handL=-.154),**{v:_dep(ZF) for v in('F','FU','FS')},**{v:_dep(ZH) for v in('FP','FA')},B=_dep(ZB),BU=_dep(ZB,cage=ZF['cage']),BP=_dep(ZBB),BA=_dep(ZBB))
def glow(C):
    """코어 구슬만 빛난다: 구슬 한가운데에서 멀어질수록 꺼지고 쇠창살 바깥은 0"""
    P=np.vstack(C.M.P);G=np.zeros(len(P));T=[t for t in C.M.tag];RB=dict(S=.245,SP=.21,SA=.265,F=.30,FP=.27,FA=.385);GV=dict(S=1.,SP=.9,SA=.95,F=.95,FP=.75,FA=.62)
    for n,a,b in T:
        if n.startswith('cage_'):v=n.split('_')[1];d=np.hypot(P[a:b,0]-C.R.J['core'][0],P[a:b,1]-C.R.J['core'][1]-P[a:b,2]*math.tan(EL));G[a:b]=np.clip((RB[v]-d)/(.35*RB[v]),0,1)*GV[v]
    return G
kin9.GLOW=glow
if __name__=='__main__':
    import boss_mo as MO
    m=lambda v,p:JV_m(v,p)
    MO.GP={v:{s:B.VW[v](np.array(JV[v]['g'+s],float)) for s in 'RL'} for v in VW};MO.CO.update({v:B.VW[v](np.array(JV[v]['core'][0],float)) for v in VW});MO.VIS.update({v:list(q) for v,q in B.VIS.items()});MO.VIS['SU']=[1,2]
    cloth=dict(w=8.6,c=4.6,g=0,wind=.62,gm=.25,max=15,up=.55,taper=.92,fl=.015)
    CH=[('cp',{**cloth,'w':10.,'c':5.6,'max':10,'up':.3}),('cq',{**cloth,'w':10.,'c':5.6,'max':10,'up':.3}),('rg',{**cloth,'max':8}),('rh',{**cloth,'max':8}),('sk0',{**cloth,'up':0.,'max':13,'ph':9.6,'fl':.10}),('sk1',{**cloth,'up':0.,'max':13,'ph':10.0,'fl':.10}),('sk2',{**cloth,'w':9.6,'c':5.2,'up':0.,'max':11,'ph':10.4,'fl':.10}),('cn',dict(w=7.,c=2.6,g=.3,wind=.1,gm=.2,max=14,up=.9,taper=.95,fl=.01))]
    A=[0,1,2];X=dict(foot=dict(p=[.07,-.22,.04],y=.31,l=.16,w=.14),names=dict(footL='ftL',footR='ftR'),suns=dict(uv=[0,0,0,0],clips={}),shed=dict(atk1=[[.87,3,['chest','clR'],1,.8,A]],atk2=[[.87,5,['chest','clR'],1,.8,A]],cast=[[.99,5,['chest','clR'],0,.9,A]],hit=[[.03,3,['chest','clR'],-1,.7,A]],death=[[.05,3,['chest','clR'],-1,.7,A],[.90,5,['chest','clR'],0,.8,A]]))
    B.save(MO,CH,X,reach=('core','handR'),kick=(('spine',.10,15,.34),('chest',.14,15,.32),('head',-.22,16,.28)))
    print('손이 모자랐던 길이',{k:(round(v[0],3),v[1]) for k,v in kin9.REACH.items() if v[0]>.015})
