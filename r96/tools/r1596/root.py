"""보라검천사 — 원화 조각 인형(카드). 묶음: 1 S, 2 SR 칼 뒤로 빼기, 3 SA 찌르기, 4 F, 5 FR 치켜들기, 6 FA 내려찌르기, 7 B, 8 BR, 9 BA. 10~12 등 뒤의 날개와 거미 다리(옆·앞·뒤에서 볼 때), 0 후광"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import pcs as PCS,pickle,os,io,time   # card 보다 먼저: card 가 r1592 를 찾는 길 맨 앞에 두므로 뒤에 두면 r1592 의 pcs 를 불러온다
from card import *
from paths96 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
from joints import V as JV,WING,LEGS
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
class Mir(View):
    """S 원화를 가슴을 축으로 좌우로 뒤집은 자: 앞모습의 날개와 다리"""
    def __init__(s,o,c):super().__init__(o.PX,o.cx,o.gy);s.c=c
    def __call__(s,p):q=super().__call__(p).copy();q[...,0]=2*s.c-q[...,0];return q
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};J=JV['S'];mid=PCS.mid
CS=VW['S'](mid(J['chest'],J['neck']));VW['M']=Mir(VW['S'],CS[0])
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R
SLOT=dict(S=1,SR=2,SA=3,F=4,FR=5,FA=6,B=7,BR=8,BA=9)
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
def body(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'],halo=(j['halo'],j['ht']))
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',halo='neck',armR='chest',foreR='armR',handR='foreR',wpn='handR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
B('wgRa',*WING['a'],'chest');B('wgRb',*WING['b'],'wgRa');C.chain('wt',WING['t'],'wgRb',seg=2);C.chain('w2',WING['w2'],'chest',seg=2)
for n,L in LEGS.items():
    for i,x in enumerate('abc'):B(n+x,L[i],L[i+1],n+'ab'[i-1] if i else 'chest')
C.chain('hr',J['hr'],'chest',seg=2);B('sk',(640,500),(640,550),'hips')
CH3=[f'c{i}' for i in range(4)]
for n in CH3:C.chain(n,J[n],'sk',seg=3)
GR=['wgRa','wgRb',*C.pc['wt'],*C.pc['w2'],*[n+x for n in LEGS for x in 'abc']]     # 등 뒤 한 벌
def pose(v):
    j=JV[v];o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50*j['PX']/400));o['hr']=j['hr']
    for n in CH3:o[n]=j[n]
    C.paint(v,**o)
for v in JV:
    if v!='S':C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));pose(v)
C.pt['M']=dict(C.pt['F'])
m=lambda q:np.array([2*CS[0]-q[0],q[1]])
for n in GR:C.pt['M'][n]=tuple(m(q) for q in C.pt['S'][n])
def place(v,src='S',rot=0.,off=(0,0),**k):
    """등 뒤 한 벌을 원화 v 의 등에 옮겨 단다. rot 전체 돌리기(도), k: 묶음마다 더 돌리기"""
    j=JV[v];c=VW[v](mid(j['chest'],j['neck']))+np.array(off)
    def spin(names,a,o):
        r=R2(math.radians(a))
        for n in names:C.pt[v][n]=tuple(o+r@(q-o) for q in C.pt[v][n])
    for n in GR:C.pt[v][n]=tuple(c+q-CS for q in C.pt[src][n])
    spin(GR,rot,c)
    for w,a in k.items():
        L=['wgRa','wgRb',*C.pc['wt']] if w=='wg' else [n for n in GR if n[:len(w)]==w];spin(L,a,C.pt[v][L[0]][0])
place('SR',rot=8,wg=6);place('SA',rot=-14,wg=-16);place('F','M');place('FR','M');place('FA','M',rot=0);place('B');place('BR');place('BA')
for v in ('F','FR','FA'):   # 앞에서 보면 날개 뿌리가 어깨 밖으로 떠 보여 등 쪽으로 당긴다
    for n in ['wgRa','wgRb',*C.pc['wt']]:C.pt[v][n]=tuple(q+np.array([-.075,-.01]) for q in C.pt[v][n])
# ================= 그림 =================
def scale(n):
    p,v=n.rsplit('_',1)
    if v=='S':return .62 if p=='wing' else .55 if p in('skB','thighR','thighL') else .72 if p=='head' else .66
    return .42 if p in('skB','thighR','thighL') else .66 if p=='head' else .60
def lift(im,g=.90,top=1.4):
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);o=im.copy();o[...,:3]=np.clip(c*k[...,None]*255+.5,0,255).astype(im.dtype);return o
def feather(n,a,b,w,L=150):
    """원화 a(깃뿌리)→b(깃끝) 를 세로로 편 깃 한 장"""
    p=D[n];a=np.array(a,float)-[p['x0'],p['y0']];b=np.array(b,float)-[p['x0'],p['y0']];d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=int(round(w*2*L/l));y,x=np.mgrid[0:L,0:W_].astype(np.float32);P_=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(p['im'].astype(np.float32),P_[...,0].astype(np.float32),P_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);v=(y+.5)/L;u=np.abs((x+.5)/W_*2-1);r=np.interp(v,[0,.06,.22,.55,.82,1.],[.12,.34,.80,.94,.62,.02]);m=np.clip((r-u)*W_*.5+.5,0,1)*np.clip(c[...,3]/255*1.6-.3,0,1);k=1-.62*np.clip(1-(r-u)*W_*.5/2.6,0,1)[...,None];return np.clip(c[...,:3]*k,0,255),m
FE=dict(fe0=(*feather('wing_S',(232,258),(128,306),13),.42),fe1=(*feather('wing_S',(184,338),(102,394),14),.36),fe2=(*feather('wing_S',(158,478),(174,528),9),.30))
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im)
def vivid(n,k):
    """조각 하나의 채도만 올린다: 이 지역 등불빛에서 수정 칼의 보라가 갈색으로 가라앉지 않게"""
    a,b=at.uv(n,0.,0.),at.uv(n,1.,1.);x0,x1=sorted((int(a[0]*at.W),int(math.ceil(b[0]*at.W))));y0,y1=sorted((int(a[1]*at.H),int(math.ceil(b[1]*at.H))));q=at.im[y0:y1,x0:x1,:3].astype(np.float32);g=(q@np.array([.30,.59,.11],np.float32))[...,None];r=(q.max(2,keepdims=True)-q.min(2,keepdims=True))/np.maximum(q.max(2,keepdims=True),1);v=(q[...,2:3]>q[...,1:2]*1.12);at.im[y0:y1,x0:x1,:3]=np.clip(g+(q-g)*(1+(k-1)*v*np.clip(r*3,0,1)),0,255).astype(at.im.dtype)
for n in D:
    if n[:4]=='wpn_':vivid(n,1.40 if n[4]=='S' else 1.15)
print('atlas',at.W,at.H)
def P(n,v,z,W,slot=None,src=None,**k):
    q=f'{n}_{src or v}'
    if q in D:C.plate(q,src or v,SLOT[slot or v],z,W,**{**dict(gs=21*JV[src or v]['PX']/400+2),**k})
SK=lambda *c:['sk']+[n for i in c for n in C.pc[f'c{i}']]
Z0=dict(skB=-.10,thighL=-.07,skR=-.05,shinL=-.03,footL=-.02,ta=-.055,tb=-.06,td=-.03,thighR=-.01,tc=.055,shinR=.02,footR=.03,torso=.035,hair=.0,skL=.05,skF=.06,hips=.09,armL=-.02,foreL=.0,handL=.02,head=.10,foreR=.14,wpn=.165,handR=.18,armR=.17)
F9=dict(skB=-.02,thighL=.06,thighR=.06,shinL=.10,shinR=.10,footL=.11,footR=.11,ta=.25,tb=.25,tc=.24,td=.24,skR=.28,skL=.28,hair=.22,torso=.31,skF=.34,hips=.37,head=.38,armR=.45,foreR=.42,wpn=.435,handR=.44,armL=.45,foreL=.42,handL=.44)
B9={**F9,'skB':.34,'skF':.30,'skR':.33,'skL':.33,'ta':.31,'tb':.31,'tc':.30,'torso':.31,'hair':.44,'head':.45,'armR':.41,'foreR':.38,'wpn':.375,'handR':.39,'armL':.41,'foreL':.38,'handL':.39}
def suit(v,Z,skip=(),src={}):
    """한 원화의 몸 한 벌"""
    lf='c1' ;S=v[0]=='S';Bk=v[0]=='B'
    def Q(n,W,**k):
        if n not in skip:P(n,v,Z[n],W,slot=v,src=src.get(n),**k)
    Q('skB',SK(1,2,3),rel=4,p=3,eps=12);Q('skF',SK(2) if not v=='SR' else SK(2,3),rel=3,p=3,eps=10,fz=.04)
    Q('skR',SK(3) if v=='S' or Bk else SK(1,2),rel=3,p=3,eps=10,fz=.04);Q('skL',SK(1) if Bk else SK(3),rel=3,p=3,eps=10,fz=.04)
    Q('ta',SK(0),rel=3,p=3,eps=10);Q('tb',SK(0),rel=3,p=3,eps=10);Q('tc',SK(1),rel=3,p=3,eps=10);Q('td',SK(3 if v=='FA' else 1),rel=3,p=3,eps=10)
    Q('hair',['chest',*C.pc['hr']],rel=4,p=3,eps=12)
    Q('torso',['hips','spine','chest'],rel=5,p=3,fz=.10);Q('hips',{'hips':1.});Q('head',{'head':1.},fz=.05);Q('wpn',{'wpn':1.})
    for s in 'RL':Q('arm'+s,{'arm'+s:1.});Q('fore'+s,{'fore'+s:1.},fz=.05);Q('hand'+s,{'hand'+s:1.},fz=.03);Q('thigh'+s,{'th'+s:1.});Q('shin'+s,{'sh'+s:1.},fz=.03);Q('foot'+s,{'ft'+s:1.})
def ahead(n):
    """거미 다리의 첫 마디 다음부터 몸 앞으로 나오게 하는 깊이(앞을 보고 꽂을 때)"""
    c=C.mat('M',n+'b')[1]
    def f(X):q=C.V['M'](X);r=C.mat('M',n+'a')[1];L=np.linalg.norm(c-r);d=np.linalg.norm(q-r,axis=1);u=np.clip((d-L*.80)/(L*.45),0,1);return .60*u*u*(3-2*u)
    return f
def back(slot,v,z,s=1.,front=()):
    """등 뒤 한 벌: 날개, 거미 다리 다섯(뿌리·마디·마디), 작은 날개"""
    W=lambda n,q,dz,b,gs,**k:C.plate(n+'_S',v,slot,z+dz*s,b,gs=gs,name=f'{n}_{slot}',**k)
    W('wing',0,-.08,['wgRa','wgRb',*C.pc['wt']],26,rel=4,p=4,eps=14)
    for n,dz in dict(k1R=-.04,k4L=-.035,k2R=-.02,k5L=-.025,k3R=-.03).items():W(n,0,dz,[n+x for x in 'abc'],17,rel=2,p=5,eps=7,**(dict(zs=ahead(n),lift=False) if n in front else {}))
    W('wing2',0,.01,['chest',*C.pc['w2']],22,rel=3,p=3,eps=10)
C.plate('halo_S','S',0,-.12,{'halo':1.},gs=14)
back(10,'S',-.20);back(11,'M',-.12);back(12,'S',.375,.3);back(13,'M',-.12,front=('k2R','k4L'))
for v in 'S SR SA F FR FA B BR BA'.split():suit(v,{**Z0,'thighR':-.118,'shinR':-.112,'footR':-.106} if v=='SA' else Z0 if v[0]=='S' else F9 if v[0]=='F' else B9)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import angel_mo as MO,json
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT+'/tags.json','w'));K=Kin(C,MO.WINGS,painted=True);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    sk=dict(w=9.,c=4.6,g=0,wind=.7,gm=.25,max=20,up=.7,taper=.93,fl=.015);wt=dict(w=12.,c=5.,g=0,wind=.35,gm=.2,max=9,up=.4);w2=dict(w=11.,c=4.5,g=0,wind=.4,gm=.2,max=10,up=.5);hr=dict(w=8.,c=3.4,g=0,wind=.8,gm=.2,max=22,up=.8)
    CH=[dict(b=C.pc[n],**q) for n,q in [('c0',{**sk,'w':8.2}),('c1',sk),('c2',{**sk,'w':9.6}),('c3',sk),('wt',wt),('w2',w2),('hr',hr)]]
    RS={v:C.rests(v,CH) for v in MO.VIS}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2,3],k=.4,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.12,16,.30),('head',-.30,17,.28),('halo',.30,12,.22),('armR',.20,11,.26),('armL',.28,10,.26),('foreR',.14,10,.24),('foreL',.20,9,.24),('wpn',.12,10,.24))},
        card=dict(rest=RS,keep='^(wg|k\\d|halo|hips|th|sh|ft)',aim=.42,wind=dict(idle=.55,walk=1.1,death=.1,burst=1.8)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    FA=[0,1,2];X['shed']=dict(atk1=[[.86,4,['wgRa','wgRb'],-1,.8,FA]],atk1F=[[.87,4,['wgRa','wgRb'],0,.8,FA]],atk1B=[[.87,4,['wgRa','wgRb'],0,.8,FA]],atk2=[[.88,5,['wgRa','wgRb'],0,1.,FA]],cast=[[.99,9,['wgRa','wgRb'],0,1.4,FA]],hit=[[.03,3,['wgRa','chest'],-1,.8,FA]],death=[[.04,3,['wgRa','chest'],-1,.8,FA],[.80,6,['wgRa','wgRb'],0,.8,FA]])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wpn','handR','handL','k1Rc','k2Rc','k3Rc']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
