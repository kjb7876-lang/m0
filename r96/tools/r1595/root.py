"""늪의 뿔악마 군주 — 원화 조각 인형(카드). 묶음: 1 S, 2 SR 치켜들기, 3 SA 가로 베기, 4 SG 땅 찍기, 5 F, 6 FR, 7 FA, 8 B, 9 BR, 10 BA, 11 K 무릎 꿇기, 12 H 포효"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import pcs as PCS,pickle,os,io,time   # card 보다 먼저: card 가 r1592 를 찾는 길 맨 앞에 두므로 뒤에 두면 r1592 의 pcs 를 불러온다
from card import *
from paths95 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
from joints import V as JV
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()}
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
SLOT=dict(S=1,SR=2,SA=3,SG=4,F=5,FR=6,FA=7,B=8,BR=9,BA=10,K=11,H=12)
MKV=lambda v:v[0] if v[0] in 'FB' else 'S'      # 뿔에 매달린 가면은 선 원화의 것을 모든 원화가 함께 쓴다
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
def body(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'])
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',armR='chest',foreR='armR',handR='foreR',wpn='handR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
B('sk',(455,595),(455,645),'hips')
for i in range(3):C.chain(f'c{i}',J[f'c{i}'],'sk',seg=2 if i!=1 else 3)
for i in range(3):C.chain(f'mk{i}',J[f'mk{i}'],'head',seg=1)
B('gnd',(700,975),(700,880),'root',.30)
def pose(v):
    j=JV[v];o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50*j['PX']/400))
    for i in range(3):o[f'c{i}']=j[f'c{i}'];o[f'mk{i}']=j[f'mk{i}']
    C.paint(v,**o)
for v in JV:
    if v!='S':C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));pose(v)
GND=dict(SG=((690,775),(690,700)),FA=((455,785),(455,710)),BA=((715,775),(715,700)),FR=((435,785),(435,710)),BR=((425,785),(425,710)),H=((640,1105),(640,990)))   # 뒤의 셋은 포효할 때 솟는 진흙
for v,(a,b) in GND.items():C.paint(v,gnd=(a,b));C.pt[v]['gnd']=tuple(q+np.array([0,.30*math.tan(EL)]) for q in C.pt[v]['gnd'])
# ================= 그림 =================
SC=dict(S=.68,F=.66,B=.64,K=.60,H=.51)
def scale(n):
    p,v=n.rsplit('_',1);return .55 if p in('skB','gnd','gnc') else (.8 if p[:5]=='thigh' else 1.12 if p=='head' else 1.)*SC.get(v,.74)
def chip(v,q,z=3.):
    """공격 원화에 그려진 튀는 진흙 하나(q 를 품은 덩어리)"""
    l=PCS.lab(v,'fly').astype(np.uint8);n,c=cv2.connectedComponents(cv2.dilate(l,np.ones((3,3),np.uint8)));i=c[q[1],q[0]];assert i>0,q;y,x=np.nonzero(c==i);p=2;s=np.s_[max(0,y.min()-p):y.max()+p+1,max(0,x.min()-p):x.max()+p+1];a=PCS.pic(v)[s].astype(np.float32).copy();a[...,3]*=(c[s]==i);a[...,:3]=a[...,:3].mean(-1,keepdims=True)*np.array([.80,.66,.48]);a[...,:3]*=a[...,3:]/255;a=cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);A=np.clip(a[...,3]/255,0,1);return np.clip(a[...,:3]/np.maximum(A[...,None],.02),0,255),np.clip(A*1.3-.12,0,1)
FE={k:(*chip(v,q),h) for k,(v,q,h) in PCS.CHIP.items()}
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
DROP={'pd_BR','pd_BA','armR_BR','armL_BR','armR_BA','armL_BA','head_BR','wpn_SG','wpn_B','thighR_F','shinR_F','footR_F','thighR_B','shinR_B','footR_B'}
D={k:p for k,p in D.items() if k not in DROP}
def lift(im,g=.86,top=1.5):
    """게임의 어두운 숲 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);o=im.copy();o[...,:3]=np.clip(c*k[...,None]*255+.5,0,255).astype(im.dtype);return o
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,slot=None,src=None,**k):
    q=f'{n}_{src or v}'
    if q in D:C.plate(q,src or v,SLOT[slot or v],z,W,**{**dict(gs=21*JV[src or v]['PX']/400+2),**k})
SKW=['sk']+[n for i in range(3) for n in C.pc[f'c{i}']]
Z0=dict(skB=-.10,thighL=-.07,thighR=-.06,skL=-.05,shinL=-.03,footL=-.02,skR=.0,shinR=.04,footR=.05,torso=.03,skF=.06,hips=.09,armL=-.02,foreL=.0,handL=.02,head=.10,mk=.20,foreR=.14,wpn=.165,handR=.18,armR=.17)
F9=dict(skB=-.02,thighL=.06,thighR=.06,shinL=.10,shinR=.10,footL=.11,footR=.11,skR=.24,skL=.24,torso=.31,skF=.34,hips=.37,head=.38,mk=.49,armR=.45,foreR=.42,wpn=.435,handR=.44,armL=.45,foreL=.42,handL=.44)
B9={**F9,'skB':.34,'torso':.31,'head':.27,'mk':.23,'armR':.40,'foreR':.37,'wpn':.365,'handR':.38,'armL':.40,'foreL':.37,'handL':.38}
def suit(v,Z,skip=(),src={},grip=0):
    """한 원화의 몸 한 벌. src: 다른 원화에서 빌려 오는 조각"""
    def Q(n,W,**k):
        if n not in skip:P(n,v,Z[n],W,slot=v,src=src.get(n),**k)
    Q('skB',SKW,rel=4,p=3,eps=12);Q('skF',['sk']+C.pc['c1'],rel=3,p=3,eps=10,fz=.04);Q('skR',['sk']+C.pc['c0'],rel=3,p=3,eps=10,fz=.04);Q('skL',['sk']+C.pc['c2'],rel=3,p=3,eps=10,fz=.04)
    Q('torso',['hips','spine','chest'],rel=5,p=3,fz=.10);Q('hips',{'hips':1.});Q('head',{'head':1.},fz=.05);Q('wpn',{'wpn':1.})
    for s in 'RL':
        if grip and s=='L':Q('armL',{'armL':1.});Q('foreL',{'foreR':1.},fz=.05);Q('handL',{'handR':1.});[Q(p+'L',{b+'L':1.}) for p,b in(('thigh','th'),('shin','sh'),('foot','ft'))];continue   # 두 손으로 쥔 자루: 먼 손은 칼 쥔 손을 그대로 따라간다
        Q('arm'+s,{'arm'+s:1.});Q('fore'+s,{'fore'+s:1.},fz=.05);Q('hand'+s,{'hand'+s:1.},fz=.03);Q('thigh'+s,{'th'+s:1.});Q('shin'+s,{'sh'+s:1.},fz=.03);Q('foot'+s,{'ft'+s:1.})
    for i in range(3):P(f'm{i}',v,Z['mk'],{f'mk{i}0':1.},slot=v,src=MKV(v),gs=14)
def mirror(v,n,bone,z,src=None,cx=None):
    """원화 src 의 조각을 좌우로 뒤집어 v 의 반대쪽 팔다리로 쓴다"""
    q=D[f'{n}_{src or v}'];cx=JV[v]['cx'] if cx is None else cx;C.plate(f'{n}_{src or v}',v,SLOT[v],z,{bone:1.},gs=21*JV[v]['PX']/400+2,flip=True,off=(2*cx-2*q['x0']-q['im'].shape[1],0),name=f'{n}_{v}m',**(dict(fz=.05) if n[:4]=='fore' else {}))
m9=lambda p,cx:(2*cx-p[0],p[1])
LEG=('F','B','FA','BA','BR')
for v in LEG:   # 다리는 또렷한 왼 다리 한 짝을 뒤집어 양쪽에 쓴다
    b=body(JV[v]);cx=JV[v]['cx']
    for p in('th','sh','ft'):a,c=b[p+'L'];C.paint(v,**{p+'R':(m9(a,cx),m9(c,cx))})
suit('S',Z0);suit('SR',{**Z0,'head':.06,'armR':.15});suit('K',Z0);suit('H',{**Z0,'armL':.05,'foreL':.04,'handL':.06});suit('SA',{**Z0,'head':.02,'armL':.0,'foreL':.13,'handL':.185,'wpn':.17},grip=1)
suit('SG',{**Z0,'head':.02,'armL':.0,'foreL':.13,'handL':.185,'wpn':.17},src=dict(wpn='SA'),grip=1)
F1={**F9,'thighL':.106,'thighR':.106,'shinL':.10,'shinR':.10};RL=('thighR','shinR','footR')
suit('F',F1);suit('FR',{**F9,'head':.40});suit('FA',{**F9,'armR':.44,'foreR':.46,'wpn':.475,'handR':.49},skip=(*RL,'skR'));mirror('FA','skL','sk',F9['skR'])
for v in LEG:
    Z=F1 if v=='F' else F9 if v=='FA' else B9
    for n,b in(('thighL','thR'),('shinL','shR'),('footL','ftR')):mirror(v,n,b,Z[n])
suit('B',B9,skip=('foreR','handR','foreL','handL'))
for n in('foreL','handL'):mirror('B',n,n[:-1]+'R',B9[n]);
for n in('foreR','handR'):mirror('B',n,n[:-1]+'L',B9[n])
mirror('B','wpn','wpn',B9['wpn'],src='F')
A9=dict(armR='B',armL='B');suit('BR',{**B9,'foreR':.36,'wpn':.33,'handR':.35},src={**A9,'head':'BA'},skip=RL);suit('BA',{**B9,'foreR':.24,'wpn':.235,'handR':.25},src=A9,skip=RL)
for v,q in dict(SG='SG',FA='FAc',BA='BA',FR='FAc',BR='FAc',H='FAc').items():n,q=('gnc',q[:2]) if q[-1]=='c' else ('gnd',q);C.plate(f'{n}_{q}',q,SLOT[v],.30,{'gnd':1.},gs=13)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import lord_mo as MO,json
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT+'/tags.json','w'));K=Kin(C,[]);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];sk=dict(w=11.,c=6.,g=0,wind=.5,gm=.25,max=16,up=.7,taper=.93,fl=.015);mk=dict(w=6.4,c=1.5,g=0,wind=.35,gm=.2,max=62,up=1,floor=False)
    for n,q in [('c0',sk),('c1',sk),('c2',sk),('mk0',mk),('mk1',{**mk,'w':7.6}),('mk2',{**mk,'w':5.8})]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in MO.VIS}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2],k=.4,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.26,17,.28),('armR',.24,11,.26),('armL',.26,10,.26),('foreR',.16,10,.24),('foreL',.18,9,.24),('wpn',.14,10,.24))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.42,wind=dict(idle=.5,walk=1.,death=.15,burst=1.7)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    MD=[0,1,2];X['shed']=dict(atk1=[[.85,3,['wpn'],1,.7,MD]],atk1F=[[.87,5,['gnd'],1,1.,MD]],atk1B=[[.87,5,['gnd'],1,1.,MD]],atk2=[[.87,8,['gnd'],1,1.3,MD],[1.42,2,['wpn'],1,.5,MD]],cast=[[.99,9,['gnd'],1,1.5,MD]],hit=[[.03,2,['chest','armR'],-1,.7,MD]],death=[[.04,2,['chest','armR'],-1,.7,MD],[.80,4,['wpn'],1,.7,MD]])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wpn','handR','handL','gnd']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
