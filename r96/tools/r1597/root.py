"""핏빛 수호로 추격자 — 원화 조각 인형(카드). 묶음: 1 S, 2 SP 웅크려 겨누기, 3 SA 찌르기, 4 F, 5 FR 치켜들기, 6 FA 내려 베기, 7 B, 8 BR, 9 BA, 10 K 무릎 꿇기, 11 H 젖힌 몸(포효)"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import pcs as PCS,pickle,os,io,time
from joints import V as JV
from card import *
from paths97 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()}
VW['FRm']=VW['FR'];at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
SLOT={v:i+1 for i,v in enumerate(('S','SP','SA','F','FR','FA','B','BR','BA','K','H'))}
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
def body(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'])
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',armR='chest',foreR='armR',handR='foreR',wpn='handR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
B('sk',J['hip'],(J['hip'][0],J['hip'][1]+50),'hips')
CHN=dict(c0=2,c1=3,c2=2,c3=3)
for n,k in CHN.items():C.chain(n,J[n],'sk',seg=k)
C.chain('cp',J['cp'],'chest',seg=3)
def pose(v):
    j=JV[v];o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50*j['PX']/400))
    for n in (*CHN,'cp'):o[n]=j[n]
    C.paint(v,**o)
for v in JV:
    if v!='S':C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));pose(v)
C.pt['FRm']=dict(C.pt['FR']);b9=body(JV['FR']);m9=lambda p,cx:(2*cx-p[0],p[1])      # FRm: 치켜든 원화의 왼다리를 거울로 뒤집어 오른다리로 쓰는 자리
for p in('th','sh','ft'):x,y=b9[p+'L'];C.paint('FRm',**{p+'R':(m9(x,JV['FR']['cx']),m9(y,JV['FR']['cx']))})
# ================= 그림 =================
SC=dict(S=.68,F=.66,B=.66,H=.52,K=.66)
def scale(n):
    p,v=n.rsplit('_',1);return .62 if p in('skB','cape','gut','skT') else (.85 if p[:5]=='thigh' else 1.14 if p=='head' else 1.)*SC.get(v,.74)
def chip(v,b,z=3.):
    """쓰러지는 원화에 그려진 갑옷 조각 하나(네모 b 안에서 가장 붉은 덩어리와 그 먹선)"""
    s=np.s_[b[1]:b[3],b[0]:b[2]];a=PCS.pic(v)[s].astype(np.float32).copy();L,A,_=PCS.labc(a);red=(A>9)&(a[...,3]>120);n,c=cv2.connectedComponents(red.astype(np.uint8));i=np.bincount(c[red]).argmax();m=cv2.morphologyEx((c==i).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));m=cv2.dilate(m,np.ones((3,3),np.uint8),iterations=2).astype(np.float32);a[...,3]*=cv2.GaussianBlur(m,(0,0),.7);a[...,:3]*=a[...,3:]/255;a=cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);A=np.clip(a[...,3]/255,0,1);return np.clip(a[...,:3]/np.maximum(A[...,None],.02),0,255),np.clip(A*1.3-.12,0,1)
FE={k:(*chip(v,q),h) for k,(v,q,h) in PCS.CHIP.items()}
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m);print(n,c.shape)
DROP=PCS.DROP
D={k:p for k,p in D.items() if k not in DROP}
def lift(im,g=.86,top=1.5):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None]
    # 핏빛: 갑옷의 밝은 면과 칼날만 붉은 기를 더한다(먹선·어두운 면·누런 천은 그대로)
    red=np.clip((c[...,0]-1.45*np.maximum(c[...,1],c[...,2]))/.12,0,1);w=np.clip((c.max(-1)-.30)/.22,0,1);w=red*w*w*(3-2*w);c=c*np.stack([1+.17*w,1-.08*w,1-.06*w],-1)
    o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,slot=None,src=None,**k):
    q=f'{n}_{src or v}'
    tv=slot or v;sv=src or v
    if q in D and sv!=tv and isinstance(W,dict) and len(W)==1:   # 다른 원화에서 빌린 조각: 깊이만큼 올려 둔 몫(보는 눈높이 18도)이 뼈가 도는 각도에 끌려가지 않게 미리 되돌린다
        b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(tv,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    if q in D:C.plate(q,src or v,SLOT[slot or v],z,W,**{**dict(gs=21*JV[src or v]['PX']/400+2),**k})
# 깊이 순서(보는 쪽이 +). 옆모습: 오른쪽(칼 쥔 쪽)이 가깝다
Z0=dict(cape=-.16,skB=-.12,skT=-.11,thighL=-.09,footL=-.075,shinL=-.06,armL=-.045,foreL=-.02,handL=.0,skL=-.02,gut=-.01,thighR=-.03,footR=.0,shinR=.015,skF=.03,skR=.05,hips=.085,torso=.06,head=.11,armR=.15,foreR=.165,wpn=.185,handR=.20)
F9=dict(cape=.0,skB=.02,skT=.03,thighL=.06,thighR=.06,footL=.095,footR=.095,shinL=.11,shinR=.11,gut=.20,skL=.25,skR=.25,skF=.22,hips=.30,torso=.31,head=.40,armR=.36,foreR=.40,wpn=.42,handR=.435,armL=.36,foreL=.40,handL=.42)
B9=dict(skF=.21,thighL=.06,thighR=.06,footL=.095,footR=.095,shinL=.11,shinR=.11,skL=.22,skR=.22,gut=.20,hips=.27,skB=.29,skT=.25,torso=.30,head=.31,cape=.37,armR=.33,foreR=.34,wpn=.30,handR=.32,armL=.33,foreL=.24,handL=.23)
def suit(v,Z,skip=(),src={},far=()):
    """한 원화의 몸 한 벌. src: 다른 원화에서 빌려 오는 조각, far: 그늘지게 할 먼 쪽"""
    def Q(n,W,**k):
        if n not in skip:P(n,v,Z[n],W,slot=v,src=src.get(n) or (('FA' if v=='BA' else 'FR') if n=='wpn' and f'wpn_{v}' in DROP else None),**({'tint':.86} if n in far else {}),**k)
    Q('cape',['chest']+C.pc['cp'],rel=4,p=3,eps=10,fz=.04);Q('skB',['sk']+C.pc['c3'],rel=4,p=3,eps=12,fz=.04);Q('skT',['sk']+C.pc['c2'],rel=3,p=3,eps=12)
    Q('skF',['sk']+C.pc['c1'],rel=3,p=3,eps=10,fz=.03)
    for s,c in (('skR','c0'),('skL','c2')):Q(s,['sk']+C.pc[c],rel=3,p=3,eps=10,fz=.03)
    Q('gut',['hips','spine','chest'],rel=5,p=3);Q('torso',{'chest':1.},fz=.06);Q('hips',{'hips':1.});Q('head',{'head':1.});Q('wpn',{'wpn':1.})
    for s in 'RL':
        Q('arm'+s,{'arm'+s:1.},fz=.04);Q('fore'+s,{'fore'+s:1.},fz=.04);Q('hand'+s,{'hand'+s:1.},fz=.03);Q('thigh'+s,{'th'+s:1.},fz=.03);Q('shin'+s,{'sh'+s:1.},fz=.03);Q('foot'+s,{'ft'+s:1.})
def mirror(v,n,bone,z,src=None,cx=None,pose=None):
    """원화 src 의 조각을 좌우로 뒤집어 v 의 반대쪽 팔다리로 쓴다"""
    q=D[f'{n}_{src or v}'];cx=JV[v]['cx'] if cx is None else cx;C.plate(f'{n}_{src or v}',pose or v,SLOT[v],z,{bone:1.},gs=21*JV[src or v]['PX']/400+2,flip=True,off=(2*cx-2*q['x0']-q['im'].shape[1],0),name=f'{n}_{v}m',fz=.03)
LEGS=dict(F=('L','R'),B=('R','L'))      # 또렷한 다리 한 짝을 뒤집어 양쪽에 쓴다
for v,(a,b) in LEGS.items():
    o=body(JV[v]);cx=JV[v]['cx']
    for p in('th','sh','ft'):x,y=o[p+a];C.paint(v,**{p+b:(m9(x,cx),m9(y,cx))})
FARL=('thighL','shinL','footL','armL','foreL','handL')
suit('S',Z0,far=FARL,src=dict(shinL='SA'));suit('H',Z0,far=FARL,src=dict(shinL='SA'));suit('SP',Z0,far=FARL,src=dict(hips='SA',skR='SA',skL='SA'));suit('SA',Z0,far=FARL);suit('K',{**Z0,'thighR':.02,'shinR':.04,'footR':.03,'skF':.05,'skR':.06},src=dict(cape='S'))
suit('FR',{**F9,'armR':.36,'foreR':.41,'wpn':.38,'handR':.40});suit('FA',{**F9,'foreR':.42,'wpn':.44,'handR':.46,'foreL':.405,'handL':.47},src=dict(hips='FR',skL='FR',thighL='FR'))
for v,Z in (('F',F9),('B',B9)):
    a,b=LEGS[v];F_=v=='F';suit(v,Z,skip=tuple(p+b for p in('thigh','shin','foot')),src=dict(shinL='FR') if F_ else {})
    for n,q in(('thigh','th'),('shin','sh'),('foot','ft')):mirror(v,n+a,q+b,Z[n+a],**(dict(src='FR',pose='FRm',cx=JV['FR']['cx']) if F_ and n=='shin' else {}))
suit('BR',{**B9,'wpn':.43,'handR':.46,'handL':.46,'foreR':.38,'armR':.36,'head':.33,'shinR':.115});suit('BA',{**B9,'cape':.30,'foreR':.42,'wpn':.44,'handR':.46,'armR':.38,'skB':.10,'skF':.21,'skR':.26,'skL':.26,'foreL':.29,'handL':.45})
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import hunter_mo as MO,json
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT+'/tags.json','w'));K=Kin(C,[]);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];sk=dict(w=11.,c=6.,g=0,wind=.5,gm=.25,max=16,up=.7,taper=.93,fl=.015);rag=dict(w=8.4,c=4.2,g=0,wind=1.,gm=.3,max=26,up=.7,taper=.93,fl=.02);cape=dict(w=7.6,c=3.6,g=0,wind=1.2,gm=.3,max=30,up=.8,taper=.93,fl=.02)
    for n,q in [('c0',{**sk,'max':9}),('c1',sk),('c2',{**sk,'max':9}),('c3',rag),('cp',cape)]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in MO.VIS}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2],k=.4,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.26,17,.28),('armR',.24,11,.26),('armL',.26,10,.26),('foreR',.16,10,.24),('foreL',.18,9,.24),('wpn',.14,10,.24))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.42,wind=dict(idle=.6,walk=1.1,death=.15,burst=1.7)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    MD=[0,1,2];X['shed']=dict(atk1=[[.87,2,['wpn'],1,.7,MD]],atk1F=[[.87,3,['wpn'],1,.8,MD]],atk1B=[[.87,3,['wpn'],1,.8,MD]],atk2=[[.87,4,['wpn'],1,1.,MD]],cast=[[.99,5,['chest','armR','armL'],1,1.2,MD]],hit=[[.03,2,['chest','armR'],-1,.7,MD]],death=[[.04,3,['chest','armR'],-1,.8,MD],[.80,4,['chest','hips'],1,.8,MD]])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wpn','handR','handL']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
