"""백색 사수 — 원화 조각 인형(카드). 묶음: 1 S 옆(내린 총), 2 A 옆(겨눔), 3 F 앞, 4 B 뒤, 5~7 총구 불빛(A·F·B), 8 옆 총, 9 머리 뒤로 치켜든 총, 10 FA 앞으로 겨눔, 11 BA 뒤로 겨눔"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import pcs as PCS,comp as CP,gunner_mo as MO,pickle,io,time,json      # card 보다 먼저: card 가 ../r1592 를 앞에 끼워 그쪽 pcs 를 집게 된다
from joints import V as JV,CV,CX,gun_
from card import *
from paths953 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
# 보는 사람 쪽(앞)·먼 쪽(뒤)으로 겨눈 총: 옆 총을 줄여 그린다. 가까운 끝이 크다
GU={}
for g_,b_,kw in (('gF','F',dict(f=.60,k0=.98,k1=1.62,pw=1.15,face=1)),('gB','B',dict(f=.58,k0=1.30,k1=.86,pw=.9,face=0))):
    D['wpn_'+g_],at_=CP.wgun(D['wpn_A'],**kw);x0_,x1_=at_(425)[0],at_(716)[0];GU[g_]=dict(PX=495.,cx=0,gy=0,wpn=((x0_,4.5),(x1_,0.)));j_=JV['S']['wpn'];l_=math.hypot((j_[1][0]-j_[0][0])/330.,(j_[1][1]-j_[0][1])/330./math.cos(EL));CV[dict(gF='FA',gB='BA')[g_]]=gun_(CV[b_],(x1_-x0_)/495./l_);print(g_,'총구까지',round((x1_-x0_)/495.,3),'m')
ALLV={**JV,**CV};VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in ALLV.items()}
for v in('hB','cB','tB','lB'):VW[v]=View(330.,0,0)      # 지은 조각의 자
VW['fx']=View(330.,26,55)
for g_ in GU:VW[g_]=View(495.,0,0)
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
SLOT=dict(S=1,A=2,F=3,B=4,xA=5,xFA=6,xBA=7,gS=8,gH=9,FA=10,BA=11)
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
def body(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'])
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['pa'+s]=(j['sh'+s],(j['sh'+s][0],j['sh'+s][1]-60));o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',paR='chest',paL='chest',armR='chest',foreR='armR',handR='foreR',wpn='handR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
for n in('sk','skf'):B(n,J['hip'],(J['hip'][0],J['hip'][1]+50),'hips')      # 자락 뿌리: 오른 자락 sk, 왼 자락 skf
CHN=dict(c0=3,c1=3)
for n,k in CHN.items():C.chain(n,J[n],dict(c0='sk',c1='skf')[n],seg=k)
T_=C.pt['S']['wpn'];u=(T_[1]-T_[0])/np.linalg.norm(T_[1]-T_[0]);B('muz',tuple(T_[0]+u*.885),tuple(T_[0]+u*1.0),'wpn',m=1)      # 총구
def pose(v):
    j=ALLV[v];o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=o['skf']=(tuple(h),tuple(h+d*50))
    for n in CHN:o[n]=j[n]
    if 'muz' in j:o['muz']=j['muz']
    C.paint(v,**o)
for v in ALLV:
    if v!='S':C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));pose(v)
for g_,q in GU.items():C.paint(g_,wpn=q['wpn'])
C.paint('hB',head=((50,98),(50,18)));C.paint('cB',neck=((55,91),(55,36)),chest=((55,161),(55,91)))
C.paint('tB',hips=((110,198),(110,172)),spine=((110,172),(110,145)),chest=((110,145),(110,75)),neck=((110,75),(110,27)))
C.paint('lB',**{p+s:q for s in 'RL' for p,q in(('th',((30,-118),(30,-10))),('sh',((30,-10),(30,154))),('ft',((30,154),(30,184))))})
# ================= 그림 =================
def crop(n,m,y0,y1):
    """세로로 잘라 낸 조각(장화와 정강이)"""
    p=dict(D[n]);a,b=max(0,y0-p['y0']),min(p['im'].shape[0],y1-p['y0']);p.update(im=p['im'][a:b].copy(),h=p['h'][a:b],u=p['u'][a:b],y0=p['y0']+a,n=m);D[m]=p
crop('leg_lB','shin_lB',-99,170);crop('leg_lB','foot_lB',134,999)
crop('skF_S','skG_S',-99,486)      # 앞·뒤 모습의 안감: 무릎 꿇어도 바닥에 잠기지 않는 길이
SC=dict(L=.9)
def scale(n):
    return .8 if n[:5]=='flash' else 1.
def lift(im,g=.90,top=1.4):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선은 그대로). 흰 외투의 주름이 날아가지 않게 밝은 곳은 아주 조금만 누른다(게임에서 2D 외투와 같은 밝기)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.04)/.08,0,1);c=c*k[...,None];L=c@np.array([.30,.59,.11],np.float32);u=np.clip((L-.42)/.26,0,1);c=c*(1-.03*u*u*(3-2*u))[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
FE=CP.chips()
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
USE={'leg_lB','torso_S','torso_A','torso_L','handL_L','armL_S','armL_A','head_A'}      # 달지 않는 조각은 그림판에 넣지 않는다
D={k:p for k,p in D.items() if k not in USE}
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
GS=dict(nk=8,head=9,paul=10,wpn=12,torso=11,flash=22,str=9,skN=12,skL=12,skF=16,skG=20)
def bor(n,sv,slot,z,W,off=(0,0),into=None,key=None,name=None,**k):
    """원화 조각 n_sv 를 slot 묶음에 단다. key: 뒤집거나 이름을 바꾼 자세(Sm Sw Lx Lm Rm)"""
    q=D[f'{n}_{sv}'];key=key or sv;w=VW[key];o=list(off);fl=key[-1] in 'mw' and key!=sv
    if fl:o[0]+=2*w.cx-2*q['x0']-q['im'].shape[1]
    if isinstance(W,dict) and len(W)==1 and next(iter(W))!='hips':C.zl.setdefault(slot,{})[next(iter(W))]=z      # 뼈마다 겹의 깊이: 동작이 뼈를 돌려도 화면 제자리에 오게 바로잡는 데 쓴다
    if isinstance(W,dict) and len(W)==1:b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(key,b)[0]-C.mat(slot,b)[0])@L-L;o[0]+=d[0]*w.PX;o[1]-=d[1]*w.PY
    C.plate(f'{n}_{sv}',key,SLOT[into or slot],z,W,flip=fl,off=tuple(o),name=name or f'{n}_{into or slot}{key if fl or key!=sv else ""}',**{**dict(gs=GS.get(n,13),fz=.02),**k})
cl=dict(rel=9,p=3,eps=12);pc=C.pc;C.zl={}
TOR=['chest','spine','hips']
def side(v):
    A=v=='A';b=lambda n,sv,z,W,**k:bor(n,sv,v,z,W,**k)
    b('skF','S',-.17,['skf']+pc['c1'],tint=.88,**cl);b('str','X',-.165,{'c12':1.},key='S',tint=.85)
    for p,q,z in(('thigh','th',-.12),('shin','sh',-.11),('foot','ft',-.10)):b(p+'L','S',z,{q+'L':1.},tint=.88)
    for p,q,z in(('thigh','th',-.06),('shin','sh',-.05),('foot','ft',-.04)):b(p+'R','R',z,{q+'R':1.})
    b('pel','A',-.075,{'hips':1.});b('armL','L',-.03,{'armL':1.},key='Lm',tint=.86);b('foreL','A',-.02,{'foreL':1.},tint=.90)
    b('torso','fS',.04,TOR,rel=14,p=3,eps=14);b('skN',v,.012,['sk']+pc['c0'],**cl);b('str','S',.035,{'c02':1.})
    b('head','S',.08,{'head':1.})
    for g,z in((('gS',.13),('gH',.055)) if not A else ((None,.13),)):b('wpn','A',z,{'wpn':1.},into=g)
    b('handL',v,.15,{'handL':1.})
    b('armR',v,.155,{'armR':1.});b('foreR',v,.175,{'foreR':1.});b('handR',v,.165,{'handR':1.});b('paul',v,.20 if not A else .19,{'paR':1.})
side('S');side('A')
# ---- 앞
def front(v='F'):
    b=lambda n,sv,z,W,**k:bor(n,sv,v,z,W,**k)
    b('skG','S',-.12,{'hips':1.},off=(40,0),tint=.50)
    for s,key in(('L','S'),('R','Sw')):
        for p,q,z in(('thigh','th',.0),('shin','sh',.02),('foot','ft',.03)):b(p+'L','S',z,{q+s:1.},key=key)
    b('pel','A',.06,{'hips':1.},off=(-6,0));b('torso','fF',.12,TOR,key='fF',rel=14,p=3,eps=14);b('head','S',.45,{'head':1.});b('nk','F',.065,['chest','neck','head'],key='S',rel=10,p=3,eps=6)
    b('skN','S',.09,['sk']+pc['c0'],**cl);b('str','S',.095,{'c02':1.});b('skL','L',.095,['skf']+pc['c1'],**cl);b('str','L',.10,{'c12':1.})
    b('armL','L',.155,{'armL':1.});b('foreL','L',.175,{'foreL':1.});b('cap','L',.20,{'paL':1.})
    b('wpn',*(('A',) if v=='F' else ('gF',)),.24,{'wpn':1.},**({} if v=='F' else dict(key='gF',gs=22)));b('handL','S',.40,{'handL':1.})
    b('armR','S',.18,{'armR':1.});b('foreR','S',.27,{'foreR':1.});b('handR','S',.26,{'handR':1.},off=(0,0) if v=='F' else (-7,2));b('paul','S',.30,{'paR':1.})
front();front('FA')
# ---- 뒤
def back(v='B'):
    b=lambda n,sv,z,W,**k:bor(n,sv,v,z,W,**k)
    b('wpn',*(('A',) if v=='B' else ('gB',)),-.16,{'wpn':1.},**({} if v=='B' else dict(key='gB',gs=22)));b('handR','S',-.13,{'handR':1.},key='S');b('handL','S',-.12,{'handL':1.})
    b('skG','S',-.05,{'hips':1.},off=(40,0),tint=.48)
    for s in 'RL':
        b('thighL','S',.0,{'th'+s:1.},key='S' if s=='L' else 'Sw');b('shin','lB',.02,{'sh'+s:1.},name='shin'+s+'_B');b('foot','lB',.01,{'ft'+s:1.},name='foot'+s+'_B')
    b('foreL','L',.0,{'foreR':1.},key='Lx',tint=.9);b('foreL','L',.004,{'foreL':1.},key='Lm',tint=.9)
    b('head','hB',.12,{'head':1.});b('torso','tB',.13,TOR,rel=14,p=3,eps=14);b('col','cB',.10,{'neck':1.})
    b('skL','L',.115,['sk']+pc['c0'],key='Lx',**cl);b('skL','L',.11,['skf']+pc['c1'],key='Lm',**cl);b('str','L',.12,{'c02':1.},key='Lx');b('str','L',.115,{'c12':1.},key='Lm')
    b('armL','L',.15,{'armR':1.},key='Lx');b('armL','L',.152,{'armL':1.},key='Lm')
    b('paul','S',.21,{'paR':1.},key='Sm');b('cap','L',.19,{'paL':1.},key='Lm')
back();back('BA')
C.paint('fx',muz=((26,55),(64,55)))
for v,z in(('A',.14),('FA',.42),('BA',-.15)):
    bor('flash','fx',v,z,{'muz':1.},into='x'+v,key='fx',fz=0.)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT+'/tags.json','w'));clips,meta=MO.all_clips(C);print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];sk=dict(w=9.5,c=9.2,g=0,wind=.7,gm=.26,max=18,up=.7,taper=.93,fl=.014)
    for n,q in [('c0',sk),('c1',{**sk,'max':15})]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in MO.VIS}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1],k=.4,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.24,17,.28),('paR',.16,12,.24),('paL',.10,12,.24),('armR',.16,11,.26),('armL',.18,10,.26),('foreR',.10,10,.24),('foreL',.12,9,.24))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.42,wind=dict(idle=.6,walk=1.1,death=.15,burst=1.7)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    RA,RE=[0],[0,1];X['shed']=dict(atk2=[[.87,2,['sk','c02'],1,.8,RE]],cast=[[.99,4,['sk','c02','c12'],-1,1.1,RE]],hit=[[.03,2,['chest','paR'],-1,.7,RE]],death=[[.04,2,['chest','paR'],-1,.8,RE],[1.80,4,['c02','c12','sk'],0,.8,RE]])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['muz','wpn','handR','handL']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
