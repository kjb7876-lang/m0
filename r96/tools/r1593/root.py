"""뿌리의 문지기 — 원화 조각 인형(카드). 묶음: 0 후광, 1 S, 2 SA 뻗기, 3 SG 땅 짚기, 4 F, 5 FA, 6 FR, 7 B, 8 BA, 9 BR, 10 앞날개, 11 뒤에서 본 날개, 12 발밑 뿌리, 13 솟은 뿌리"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1592','../r1590')]
import pcs as PCS,pickle,os,io,time   # card 보다 먼저: card 가 r1592 를 찾는 길 맨 앞에 두므로 뒤에 두면 r1592 의 pcs 를 불러온다
from card import *
from paths93 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
from joints import V as JV
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()}
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
SLOT=dict(S=1,SA=2,SG=3,F=4,FA=5,FR=6,B=7,BA=8,BR=9)
# ================= 뼈대(쉬는 자세 = 비스듬한 앞) =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
mid=PCS.mid
def body(j):
    h=j['halo'];o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']))
    for s in 'RL':
        if 'sh'+s in j:o['arm'+s]=(j['sh'+s],j['el'+s])
        if 'el'+s in j:o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s])
        o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
HT=dict(S=(648,130),F=(511,120),B=(527,112),SA=(471,105),SG=(508,145),FA=(436,140),FR=(431,83),BA=(552,150),BR=(345,60))
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
B('halo',J['halo'],HT['S'],'neck')
B('wgRa',(505,330),(418,172),'chest',-.0);B('wgRb',(418,172),(338,500),'wgRa')
C.chain('wt',[(338,500),(312,690),(290,885)],'wgRb',seg=2)
B('sk',(655,650),(655,700),'hips')
for i in range(3):C.chain(f'c{i}',J[f'c{i}'],'sk',seg=3)
B('rtR',(478,1085),(478,1000),'root');B('rtL',(720,1045),(720,960),'root');B('gnd',(655,1085),(655,985),'root',.30)
def pose(v):
    j=JV[v];o=body(j);k={n:q for n,q in o.items()};k['halo']=(j['halo'],HT[v]);h=np.array(j['hip'],float);d=np.array(j['hip'],float)-np.array(j['waist'],float);d/=np.linalg.norm(d);k['sk']=(tuple(h),tuple(h+d*50*j['PX']/400))
    for i in range(3):k[f'c{i}']=j[f'c{i}']
    C.paint(v,**k)
for v in JV:
    if v!='S':C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));pose(v)
for v in JV:
    if v!='S':
        j=JV[v];u=95*j['PX']/400;p=(j['toR'][0],j['toR'][1]-8);q=(j['anL'][0]+6,j['anL'][1]+28);C.paint(v,rtR=(p,(p[0],p[1]-u)),rtL=(q,(q[0],q[1]-u)))
GND=dict(SG=((655,775),(655,700)),FA=((408,780),(408,700)),BA=((680,765),(680,680)))
for v,(a,b) in GND.items():C.paint(v,gnd=(a,b))
for v in JV:   # 앞으로 나온 만큼 올려 둔 그림(plate)과 같은 높이에서 눕고 선다
    if 'gnd' in C.pt[v]:C.pt[v]['gnd']=tuple(q+np.array([0,.30*math.tan(EL)]) for q in C.pt[v]['gnd'])
# 날개는 한 장을 모든 원화가 함께 쓴다: 원화마다 어깨 자리만 옮긴다
WR=dict(F=(424,330),SA=(345,275),SG=(362,305),FA=(330,290),FR=(350,238),B=(500,345),BA=(415,300),BR=(355,290))
def rel(v,q,o):S9=VW['S'];p=VW[v](q);w=lambda x:p+S9(x)-S9((505,330));return w
for v,q in WR.items():
    w=rel(v,q,0)
    if v[0]!='B':C.pt[v]['wgRa']=(w((505,330)),w((418,172)));C.pt[v]['wgRb']=(w((418,172)),w((338,500)))
C.paint('B',wgRa=((488,350),(368,150)),wgRb=((368,150),(290,470)),wt=[(290,470),(270,620),(258,778)])
for v in('BA','BR'):
    q=VW[v](WR[v]);o=q-C.pt['B']['wgRa'][0]
    for n in('wgRa','wgRb'):C.pt[v][n]=tuple(x+o for x in C.pt['B'][n])
# ================= 그림 =================
SC=dict(S=.74,F=.76,B=.76)
def scale(n):p,v=n.rsplit('_',1);return .70 if p=='wing' and v=='S' else .62 if p=='wing' else .55 if p in('skB','gnd','rtR','rtL') else .6 if p[:5]=='thigh' else SC.get(v,.80)
def feather(n,a,b,w,L=150):
    """원화 a(깃뿌리)→b(깃끝) 를 세로로 편 깃 한 장"""
    p=D[n];a=np.array(a,float)-[p['x0'],p['y0']];b=np.array(b,float)-[p['x0'],p['y0']];d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=int(round(w*2*L/l));y,x=np.mgrid[0:L,0:W_].astype(np.float32);P_=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(p['im'].astype(np.float32),P_[...,0].astype(np.float32),P_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);v=(y+.5)/L;u=np.abs((x+.5)/W_*2-1);r=np.interp(v,[0,.06,.22,.55,.82,1.],[.12,.34,.80,.94,.62,.02]);m=np.clip((r-u)*W_*.5+.5,0,1)*np.clip(c[...,3]/255*1.6-.3,0,1);k=1-.62*np.clip(1-(r-u)*W_*.5/2.6,0,1)[...,None];return np.clip(c[...,:3]*k,0,255),m
def chip(v,q,z=3.):
    """공격 원화에 그려진 튀는 나뭇잎·뿌리 조각 하나(q 를 품은 덩어리)"""
    l=PCS.lab(v,'fly').astype(np.uint8);n,c=cv2.connectedComponents(cv2.dilate(l,np.ones((3,3),np.uint8)));i=c[q[1],q[0]];y,x=np.nonzero(c==i);p=2;s=np.s_[max(0,y.min()-p):y.max()+p+1,max(0,x.min()-p):x.max()+p+1];a=PCS.pic(v)[s].astype(np.float32).copy();a[...,3]*=(c[s]==i);a[...,:3]*=a[...,3:]/255;a=cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);A=np.clip(a[...,3]/255,0,1);return np.clip(a[...,:3]/np.maximum(A[...,None],.02),0,255),np.clip(A*1.3-.12,0,1)
FE=dict(fe0=(*feather('wing_S',(216,575),(211,790),19),.46),fe1=(*feather('wing_S',(262,640),(307,898),24),.42),lf0=(*chip('SG',(734,598)),.27),lf1=(*chip('SG',(508,682)),.22))
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;print('atlas',at.W,at.H)
def P(n,v,z,W,slot=None,**k):
    if f'{n}_{v}' in D:C.plate(f'{n}_{v}',v,SLOT[v] if slot is None else slot,z,W,**{**dict(gs=21*JV[v]['PX']/400+2),**k})
SKW=['sk']+[f'c{i}{j}' for i in range(3) for j in range(3)]
def suit(v,**z):
    """한 원화의 몸 한 벌. z: 층 바꾸기"""
    Z=dict(skB=-.10,thighL=-.07,thighR=-.06,skL=-.05,shinL=-.03,footL=-.02,skR=0.,shinR=.04,footR=.05,torso=.03,skF=.06,hips=.09,armL=-.02,foreL=.0,handL=.02,head=.10,foreR=.13,handR=.14,armR=.17);Z.update(z);PX=JV[v]['PX']
    P('skB',v,Z['skB'],SKW,rel=4,p=3,eps=12);P('skF',v,Z['skF'],['sk','c10','c11','c12'],rel=3,p=3,eps=10,fz=.04);P('skR',v,Z['skR'],['sk','c00','c01','c02'],rel=3,p=3,eps=10,fz=.04);P('skL',v,Z['skL'],['sk','c20','c21','c22'],rel=3,p=3,eps=10,fz=.04)
    P('torso',v,Z['torso'],['hips','spine','chest'],rel=5,p=3,fz=.10);P('hips',v,Z['hips'],{'hips':1.});P('head',v,Z['head'],{'head':1.},fz=.05)
    for s in 'RL':
        P('arm'+s,v,Z['arm'+s],{'arm'+s:1.});P('fore'+s,v,Z['fore'+s],{'fore'+s:1.},fz=.05);P('hand'+s,v,Z['hand'+s],{'hand'+s:1.},fz=.03)
        P('thigh'+s,v,Z['thigh'+s],{'th'+s:1.});P('shin'+s,v,Z['shin'+s],{'sh'+s:1.},fz=.03);P('foot'+s,v,Z['foot'+s],{'ft'+s:1.})
C.plate('halo_S','S',0,-.12,{'halo':1.},gs=14)
C.plate('wing_S','S',10,-.30,['wgRa','wgRb','wt0','wt1'],gs=24,rel=4,p=4,eps=14)
C.plate('wing_B','B',11,.40,['wgRa','wgRb','wt0','wt1'],gs=22,rel=4,p=4,eps=14)
suit('S');suit('SA',head=.02,shinR=.05,footR=.06);suit('SG',head=.02)
suit('FA',armL=.12,foreL=.10,handL=.11,armR=.20,foreR=.24,handR=.26);suit('FR',armL=.12,foreL=.10,handL=.11,foreR=.19,handR=.18)
F9=dict(skF=.34,skR=.24,skL=.24,torso=.31,hips=.37,head=.38,armR=.45,foreR=.41,handR=.42,armL=.45,foreL=.41,handL=.42,skB=-.02,thighL=.06,thighR=.06,shinL=.10,shinR=.10,footL=.11,footR=.11)
def twin(v,part,bone,z,s):
    """다리 한쪽 그림을 뒤집어 반대쪽에도 쓴다(앞·뒤에서 볼 때 두 다리의 또렷함을 맞춘다)"""
    n=f'{part}_{v}';q=D[n];cx=JV[v]['cx'];C.plate(n,v+'m',SLOT[v],z,{bone:1.},gs=21*JV[v]['PX']/400+2,flip=True,off=(2*cx-2*q['x0']-q['im'].shape[1],0),name=n+'m')
for v,src,dst in(('F','L','R'),('B','R','L')):
    VW[v+'m']=C.V[v];C.V[v+'m']=C.V[v];C.pt[v+'m']=dict(C.pt[v]);cx=JV[v]['cx'];m=lambda p:(2*cx-p[0],p[1]);b=body(JV[v])
    for p in('th','sh','ft'):a,c=b[p+src];C.paint(v+'m',**{p+dst:(m(a),m(c))});C.pt[v][p+dst]=C.pt[v+'m'][p+dst]
suit9=lambda v,skip,**z:None
def suitF():
    keep={k:D.pop(k) for k in('thighR_F','shinR_F','footR_F')};suit('F',**F9);D.update(keep)
    for p,b in(('thighL','thR'),('shinL','shR'),('footL','ftR')):twin('F',p,b,F9[p],1)
def suitB():
    keep={k:D.pop(k) for k in('thighL_B','shinL_B','footL_B')};suit('B',**{**F9,'torso':.31,'head':.27,'armL':.40,'foreL':.37,'handL':.38,'foreR':.22,'handR':.23,'hips':.37});D.update(keep)
    C.plate('thighL_B','B',SLOT['B'],.06,{'thL':1.},gs=16);twin('B','thighL','thR',.06,1)
    for p,b in(('shinR','shL'),('footR','ftL')):twin('B',p,b,F9[p],1)
suitF();suitB()
BZ=dict(armL=.18,foreL=.14,handL=.16,foreR=-.04,handR=-.03,head=.0);suit('BA',**BZ);suit('BR',**{**BZ,'foreL':.17,'handL':.15,'armL':.18})
for v in JV:
    for s in 'RL':P('rt'+s,v,-.05 if v not in 'FB' else .02,{'rt'+s:1.},gs=14,**(dict(off=((16,-2) if s=='R' else (-12,-30))) if v=='B' else {}))
for v in GND:C.plate(f'gnd_{v}',v,SLOT[v],.30,{'gnd':1.},gs=13)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import root_mo as MO,json
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9))
    for t,a,b in C.M.tag:GW[a:b]={'halo_S':.12}.get(t,0.)
    C.M.GLOW=GW;json.dump(C.M.tag,open(OUT+'/tags.json','w'));K=Kin(C,['wgR']);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];sk=dict(w=11.,c=6.,g=0,wind=.55,gm=.25,max=16,up=.7,taper=.93,fl=.015);wt=dict(w=13.,c=5.,g=0,wind=.35,gm=.2,max=9,up=.4)
    for n,q in [('c0',sk),('c1',sk),('c2',sk),('wt',wt)]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in MO.VIS}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2],k=.4,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.26,17,.28),('halo',.40,9,.18),('armR',.24,11,.26),('armL',.24,11,.26),('foreR',.16,10,.24),('foreL',.16,10,.24),('wgRa',-.14,9,.24))},
        card=dict(rest=RS,keep='^(wg|halo|hips|th|sh|ft)',aim=.42,wind=dict(idle=.5,walk=1.1,death=.1,burst=1.8)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()])
    LF=[2,3];WF=[0,1];wt9=['wgRb','wt0','wt1'];X['shed']=dict(atk1=[[.84,3,['handR'],1,.8,LF]],atk1B=[[.84,3,['handL'],1,.8,LF]],atk2=[[.87,6,['gnd'],1,1.1,LF],[.89,2,wt9,-1,.5,WF]],cast=[[.60,2,['gnd'],1,.6,LF],[.99,7,['gnd'],1,1.4,LF],[1.0,2,wt9,-1,.6,WF]],hit=[[.03,1,wt9,-1,.7,WF],[.04,2,['chest','armR'],-1,.7,LF]],death=[[.04,2,wt9,-1,.7,WF],[.78,4,['gnd'],1,.8,LF],[1.32,2,wt9,-1,.4,WF],[1.9,3,wt9,-1,.4,WF]])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wgRb','handR','handL','halo','gnd']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
