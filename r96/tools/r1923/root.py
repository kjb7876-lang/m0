"""환수검 모조체 — 원화 조각 인형(카드). 묶음 0 늘 보임(칼·고리·매달린 쇠사슬), 1~15 는 joints.V 의 차례(S SQ SP SA SD F FP FA FD B BP BA BX K0 K)"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b70']
from rig import *
import pcs as PCS,master as MA
from joints import V as JV,RAW,ZN,TE,CS,SHOW
t0=time.time();D=PCS.X.all();D.update(MA.allm())
def dim(n,*E):
    """재가 앉아 허옇게 뜬 자리를 천의 어둠으로 눌러 둔다: (가운데 x, y, 반지름 x, y, 남길 몫)"""
    p=D[n]=dict(D[n]);im=p['im']=p['im'].copy();h,w=im.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);x+=p['x0'];y+=p['y0'];c=im[...,:3];L=c.mean(-1,keepdims=True)
    for cx,cy,rx,ry,k in E:m=np.clip(1.35-np.hypot((x-cx)/rx,(y-cy)/ry),0,1)[...,None];m=m*m*(3-2*m);q=np.minimum(L,46+(L-46)*k)/np.maximum(L,1);c=c*(1-m)+c*q*np.array((1.04,.93,.93))*m;L=c.mean(-1,keepdims=True)
    im[...,:3]=c
dim('cloth_K',(800,1128,46,58,.18),(738,1008,56,46,.25),(306,1062,56,40,.28),(728,1158,44,44,.30));dim('cloth_K0',(805,1112,60,52,.25),(508,1118,52,74,.30))
print('조각',len(D),round(time.time()-t0,1),'초')
PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',halo='chest',pdR='chest',pdL='chest',armR='chest',foreR='armR',handR='foreR',wpn='handR',armL='chest',foreL='armL',handL='foreL',
         uaR='chest',ufR='uaR',uhR='ufR',uaL='chest',ufL='uaL',uhL='ufL',maR='chest',mfR='maR',mhR='mfR',maL='chest',mfL='maL',mhL='mfL',sk='hips',orbC='foreL',orbD='foreL')
JB=lambda j:{n:j[n] for n in PAR if n in j}
CHN=dict(c0=('sk',3),c1=('sk',3),c2=('sk',3),c3=('sk',3),cUR=('uhR',2),cMR=('mhR',2),cUL=('uhL',2),cOL=('foreL',2),cML=('mfL',2),tR=('hips',1),tC=('hips',1),tL=('hips',1),aUR=('ufR',1),aMR=('mfR',1),aUL=('ufL',1),aML=('mfL',1))
B=Boss('/tmp/b70',JV,D,PAR,JB,CHN);C=B.C;B.SLOT={v:i+1 for i,v in enumerate(SHOW)};B.VIS={v:[i] for v,i in B.SLOT.items()}
# ================= 빌려 쓰는 자(원화가 아닌 그림의 뼈 자리) =================
def alias(n,PXv,PYv,cx,gy,pt):
    w=View(PXv,cx,gy);w.PY=PYv;B.VW[n]=w;C.pt[n]={'root':(np.zeros(2),np.array([0,.2])),**pt};B.JV[n]=dict(PX=PXv,cx=cx,gy=gy)
lz=lambda n:np.array([0,ZN[n]*TE])
alias('Mw',MA.PXW,MA.PXW,MA.GRIP[0],MA.GRIP[1],dict(wpn=(lz('wpn'),lz('wpn')+[1.,0])))
alias('Mh',MA.PXH,MA.PXH,MA.HC[0],MA.HC[1],dict(halo=(lz('halo'),lz('halo')+[0,.5])))
sp=JV['SP'];alias('SPc',sp['PX']/CS,sp['PX']/CS*math.cos(EL),sp['HC'][0],sp['HC'][1]+1.345*sp['PX']/CS*math.cos(EL),{n:C.pt['SP'][n] for n in C.pt['SP']})
B.VW['Fh']=B.VW['F'];C.pt['Fh']={**C.pt['F'],**{f'cML{i}':C.pt['F'][f'cUL{i}'] for i in(0,1)}};B.JV['Fh']=B.JV['F']      # 구슬 옆 쇠사슬은 윗손의 갈고리를 빌린다
kc=np.array([(MA.TC[0]-MA.WC[0])/MA.PXC,(MA.WC[1]-MA.TC[1])/(MA.PXC*math.cos(EL))]);alias('Kc',MA.PXC,MA.PXC*math.cos(EL),*MA.WC,dict(orbC=(lz('handL'),lz('handL')+kc)))
p9=D['handL_C'];alias('Kd',MA.PXC,MA.PXC*math.cos(EL),0,0,{});C.pt['Kd']['orbD']=tuple(B.VW['Kd']((2*p9['x0']+p9['im'].shape[1]-q[0],q[1]))+lz('handL') for q in (MA.WC,MA.TC))
for f in 'SFB':      # 거울로 뒤집은 오른손 = 구슬 뒤를 받친 가운데 왼손
    p9=D[f'mhR_{f}'];w9=B.VW[f];alias(f+'m',w9.PX/.94,w9.PY/.94,0,0,{});C.pt[f+'m']['mhL']=tuple(B.VW[f+'m']((2*p9['x0']+p9['im'].shape[1]-q[0],q[1]))+[0,ZN['mfL']*TE] for q in RAW[f]['mhR'])
# ================= 그림판 =================
def scale(n):
    p,v=n.rsplit('_',1);q=300./(D[n]['PX'] if v!='M' else 300.);base=dict(wpn=.33,halo=.92,chn=.50,arc=.62).get(p) if v=='M' else None
    return base if base else q*(1.24 if p=='head' else 1.18 if p=='handL' else .80 if p=='cloth' else .92 if p in('torso','low') else 1.05)
def col(c):return c
B.pack(scale,MA.chips(),g=.88,top=1.40,fn=col)
# ================= 붙이기 =================
SRC={v:{} for v in JV};SID=['uaR','ufR','uhR','maR','mfR','mhR','uaL','ufL','uhL','maL','mfL','armL','foreL','handL']
for v in('S','SQ','SP','SA','SD'):SRC[v]={**{n:'S' for n in SID+['head','neck','torso','lum','pdL']},'low':'SP','cloth':'SPc'}
for v in('F','FP','FA','FD'):SRC[v]={**{n:'F' for n in SID+['neck','torso','lum','pdL']},'low':'SP','cloth':'SPc'}
for v in('B','BA'):SRC[v]={n:'B' for n in SID+['neck','torso','lum','pdL','low','cloth']}
for n in('armL','foreL','handL'):SRC['FD'].pop(n)
SRC['K']={n:'K0' for n in('uaR','ufR','uhR','maR','mfR','mhR','uaL','ufL','uhL')};SRC['Kb']={n:'K0b' for n in SRC['K']}
GS=dict(head=24,neck=30,torso=30,lum=26,pdR=30,pdL=34,low=26,cloth=25,handL=26,handR=26,wpn=44,halo=52)
CLO=lambda:['sk']+[b for n in('c0','c1','c2','c3') for b in C.pc[n]]
# 천 → 허리뼈 → 허리 갑옷 → 갈비 차례로 앞으로. kh 는 볼록함의 몫(너무 볼록하면 가운데가 앞 조각을 뚫고 나온다)
ZP=dict(cloth=-.040,lum=-.006,low=.014,torso=.014);KH=dict(cloth=.5,low=.5,torso=.55,lum=.5,head=.7,pdR=.8,pdL=.8)
WT=dict(lum=(['hips','spine','chest'],dict(rel=2,p=4,eps=6)),torso=({'chest':1.},{}),neck=(['chest','neck','head'],dict(rel=2,p=3,eps=8,rad=dict(chest=.35,head=.55))),low=(lambda:['hips','tR0','tC0','tL0'],dict(rel=3,p=3,eps=10,rad=dict(hips=1.5))),cloth=(CLO,dict(rel=5,p=3,eps=14)))
def P(n,v,z=None,W=None,src=None,slot=None,bone=None,**k):
    """조각 n 을 v 묶음에. 관절과 조각을 같은 깊이 몫만큼 올려 두었으므로 뼈가 크게 돌아도 원화에서 찍은 자리를 축으로 돈다"""
    sv=src or SRC.get(v,{}).get(n,v);mb=sv in('K0b','Kb');q=n+'_'+(sv[:-1] if mb else('M' if sv[0]=='M' else 'SP' if sv=='SPc' else 'F' if sv=='Fh' else sv[0] if sv in('Sm','Fm','Bm') else sv))
    if q not in D:return False
    if mb:k.update(flip=True,off=(2*JV[sv]['cx']-2*D[q]['x0']-D[q]['im'].shape[1],0))
    w,o=WT.get(n,({(bone or n):1.},{})) if W is None else (W,{});w=w() if callable(w) else w;o=dict(o);gs=k.pop('gs',GS.get(n,34));o.setdefault('kh',KH.get(n,1.));o.update(k);o.setdefault('name',f'{n}_{v}')
    C.plate(q,sv,B.SLOT[v] if slot is None else slot,ZP.get(n,ZN.get(n,0.)) if z is None else z,w,gs=gs*D[q]['PX']/390.*(1. if sv[0]!='M' else .55)+1,**o);return True
def solve(P0,z,w,v):
    """원화 v 의 자세로 적은 자리를 쉬는 자리로 되돌린다"""
    m={b:C.mat(v,b) for b in {k for x in w for k in x}};O=np.zeros((len(P0),3));O[:,2]=z
    for i,x in enumerate(w):
        A=np.zeros((2,2));t=np.zeros(2)
        for b,k in x.items():a,o=m[b];r=R2(a);A+=k*r;t+=k*(o-r@C.R.J[b][:2])
        O[i,:2]=np.linalg.solve(A,P0[i]-t)
    return O
def ribbon(v,L,z,w,slot,name,hw=MA.CHW/2*1.12,s0=0.,tint=1.):
    """늘어진 쇠사슬 띠: L 가운데 줄(m), w 줄마다 무게"""
    L=np.asarray(L,float);d=np.gradient(L,axis=0);d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6);e=np.c_[-d[:,1],d[:,0]];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]/MA.CHL+s0;n=len(L);Q=np.empty((2*n,2));Q[0::2]=L-e*hw;Q[1::2]=L+e*hw;W=[x for x in w for _ in(0,1)];O=solve(Q,z,W,v);F=quads(n,2);N=normals(np.c_[Q,np.zeros(2*n)],F)
    if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
    C.M.add(O,F,B.at.uv('chn_M',np.tile([0.,1.],n),np.repeat(np.clip(s,0,1),2)),W,N,(tint,)*3,0.,name,slot=slot)
def sag(a,b,L,n):
    """두 끝과 길이가 정해진 늘어진 줄(현수선)"""
    a,b=np.asarray(a,float),np.asarray(b,float);L=max(L,np.linalg.norm(b-a)*1.03);h=b[0]-a[0];u=b[1]-a[1]
    if abs(h)<.02:h=.02 if h>=0 else -.02
    R_=math.sqrt(max(L*L-u*u,1e-9))/abs(h);x=math.sqrt(6*(R_-1)) if R_<3 else math.log(2*R_)+math.log(math.log(2*R_))
    for _ in range(30):f=math.sinh(x)-R_*x;x=max(1e-4,x-f/(math.cosh(x)-R_))
    c=abs(h)/(2*x);s_=1 if h>0 else -1;m=(abs(h)-c*math.log((L+u)/(L-u)))/2;t=np.linspace(0,1,81)*abs(h);y=c*np.cosh((t-m)/c);y=y-y[0]+a[1];q=np.c_[a[0]+s_*t,y];l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];w=np.linspace(0,l[-1],n);return np.c_[np.interp(w,l,q[:,0]),np.interp(w,l,q[:,1])]
def drapes(v,Z=None):
    """손목 쇠고리에서 늘어져 다른 손목이나 갈비 밑으로 이어지는 쇠사슬 넷(원화의 이음 그대로)"""
    k=JV[v]['PX']/390.;V9=B.VW[v];r=RAW[v];at=lambda n,t,dy=0.:(lambda a,b:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+dy*k))(*r[n]);sd=1 if v[0]!='B' else -1
    ch=r['chest'];rib=lambda dx,dy:(ch[1][0]+dx*k*sd,ch[1][1]+dy*k)
    J=[('dUR',at('ufR',.90,13),at('mfR',.80,2),150,'aUR0','aMR0',-.112,7),('dMR',at('mfR',.88,12),rib(-88,118),285,'aMR0','chest',-.092,11),('dUL',at('ufL',.90,13),at('mfL',.55,2),138,'aUL0','aML0',-.112,7),('dOL',at('foreL',.34,24),rib(76,130),190,'cOL0','chest',-.055,8)]
    for n,a,b,L,ba,bb,z,m in J:
        q=sag(V9(a),V9(b),L*k/JV[v]['PX']*1.0,m);t=smooth(np.linspace(0,1,m));ribbon(v,q+[0,z*TE],z,[{ba:1-x,bb:x} if .01<x<.99 else {ba:1.} if x<=.01 else {bb:1.} for x in map(float,t)],B.SLOT[v],f'{n}_{v}',s0=.07*len(n))
LIVE=[v for v in SHOW if v[0]!='K']
P('wpn','S',src='Mw',slot=0,name='wpn');P('halo','S',src='Mh',slot=0,name='halo')
for n,w,f in(('orbC','Kc',False),('orbD','Kd',True)):C.plate('handL_C',w,0,ZN['handL'],{n:1.},gs=24,flip=f,name='handL_'+n)      # 쓰러질 때만 커지는(평소에는 0 으로 접어 둔) 금 간 구슬
for n in('cUR','cMR','cUL','cOL','cML'):
    for v in ([None] if n!='cML' else LIVE):C.plate(('cUL' if v else n)+'_F','Fh' if v else 'F',B.SLOT[v] if v else 0,ZN[dict(cUR='uhR',cMR='mhR',cUL='uhL',cOL='foreL',cML='mfL')[n]]-.004,C.pc[n],gs=20,rel=1,p=5,eps=5,name=n+('_'+v if v else ''))      # 가운데 왼팔은 쓰러진 원화에 없으니 그 쇠사슬도 선 원화에만
def suit(v,Z={}):
    for n in ['cloth','low','lum','torso','neck','pdL','pdR','head',*SID,'armR','foreR','handR']:
        if v=='FD' and n=='handL':P('handL',v,Z.get('orb',ZN['handL']),src='F',bone='mhL',name='handL_FD');P('handL',v,Z.get(n,.124),src='FD',name='gripL_FD');continue
        P(n,v,Z.get(n))
    if v in LIVE:P('mhR',v,-.084,src=v[0].replace('K','S')+'m',bone='mhL',flip=True,name=f'mhL_{v}');C.M.TI[-1][:,:3]*=(1.08,.86,.85);drapes(v)      # 구슬 빛을 받은 붉은 손
if __name__=='__main__':
    ZB=dict(neck=.08,head=.074)
    for v in SHOW:suit(v,ZB if v[0]=='B' else dict(foreL=.082,armL=.028) if v=='FD' else {})
    B.info()
    import boss_mo as MO
    MO.build(B)
