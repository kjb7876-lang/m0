"""루시퍼 · 가면 벗은 초천사 — 원화 조각 인형. 묶음: 0 날개·후광, 1 비스듬한 앞, 2 내지르기, 3 앞, 4 뒤, 5 뒤 두 팔 내림, 6 뒤 두 팔 들기, 7 앞의 가까운 팔, 8 뻗은 손바닥과 그 소매, 10 앞으로 내딛는 몸"""
import sys,os;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.join(os.path.dirname(os.path.abspath(__file__)),'../r1590')]
from paths import OUT,ART,HERE
from card import *
import pcs as PCS,pickle,os,io,time,hashlib
FAST='--fast' in sys.argv
def pieces():
    f=OUT+'/pcs.pkl';k=hashlib.md5(b''.join(open(x,'rb').read() for x in [os.path.join(HERE,q) for q in ('pcs.py','parts.py','refine.py','piece.py')])).hexdigest()
    try:
        q,D=pickle.load(open(f,'rb'));assert q==k;return D
    except Exception:D=PCS.allp();pickle.dump((k,D),open(f,'wb'));return D
D=pieces()
V=dict(S=View(323.,520,985),F=View(275.,519,974),B=View(277.,510,972),P=View(275.,595,976),BR=View(277.,520,972),FP=View(290.,528,970))
at=Atlas(2048,1536,3);C=Card(V,at);B=C.bone;R=C.R
# ================= 뼈대(쉬는 자세 = 비스듬한 앞 원화) =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
B('hips',(522,500),(522,460),'root');B('spine',(522,460),(520,400),'hips');B('chest',(520,400),(516,345),'spine');B('chest2',(516,345),(510,300),'chest');B('neck',(510,300),(510,266),'chest2');B('head',(510,266),(510,205),'neck')
B('halo',(499,215),(499,143),'neck',-.10)
B('clavR',(500,315),(437,318),'chest2');B('armR',(437,318),(410,424),'clavR');B('foreR',(410,424),(366,350),'armR');B('handR',(366,350),(334,276),'foreR')
B('clavL',(535,318),(590,338),'chest2');B('armL',(590,338),(612,432),'clavL');B('foreL',(612,432),(636,500),'armL');B('handL',(636,500),(690,580),'foreL')
WG=dict(w1R=[(428,300),(318,218),(214,128)],w2R=[(414,392),(236,356),(60,505)],w3R=[(410,505),(222,560),(128,905)],w1L=[(578,316),(690,212),(836,68)],w2L=[(612,388),(772,366),(964,494)],w3L=[(620,482),(776,600),(846,902)])
ZW={'1':-.20,'2':-.30,'3':-.40};zw=lambda n:ZW[n[1]]-(.05 if n[2]=='L' else 0)   # 여섯 날개는 저마다 한 층
for n,(a,b,c) in WG.items():z=zw(n);B(n+'a',a,b,'chest2',z);B(n+'b',b,c,n+'a',z)
B('sk',(522,492),(522,540),'hips')
SK=dict(c0=[(458,498),(398,640),(328,760),(250,850),(182,922)],c1=[(488,498),(452,640),(412,770),(368,870),(325,955)],c2=[(522,498),(506,640),(490,770),(474,880),(462,965)],c3=[(556,498),(562,640),(566,760),(570,850),(572,905)],c4=[(588,498),(620,620),(642,740),(652,825),(642,905)])
for n,L in SK.items():C.chain(n,L,'sk',seg=4)
LG=[.50,.50,.50]   # 엉덩이→무릎→장화 목→발끝(m)
C.chain('lgR',[(494,498),(452,650),(404,800),(370,972)],'sk',lens=LG);C.chain('lgL',[(548,498),(556,650),(558,800),(577,945)],'sk',lens=LG)
C.chain('sa',[(345,352),(340,450),(342,540),(352,622)],'foreR',seg=3);C.chain('sb',[(386,372),(390,460),(386,540),(368,602)],'foreR',seg=3);C.chain('sc',[(430,392),(440,450),(428,505),(402,552)],'armR',seg=2)
C.chain('sl',[(630,480),(642,580),(656,702)],'foreL',seg=2)
C.chain('hr',[(462,236),(438,268),(412,290)],'head',seg=2);C.chain('hl',[(545,222),(556,262),(568,302)],'head',seg=2)
# ================= 다른 원화에 그려진 자세 =================
def pose(v,j,**k):   # j: 몸 가운데 관절들 [엉덩이, 허리, 가슴, 윗가슴, 목, 머리, 정수리]
    n=['hips','spine','chest','chest2','neck','head'];C.paint(v,**{a:(p,q) for a,p,q in zip(n,j,j[1:])},**k)
pose('F',[(519,555),(519,520),(519,468),(519,425),(519,394),(519,366),(519,306)],clavR=((506,410),(452,432)),armR=((452,432),(425,522)),foreR=((425,522),(389,458)),handR=((389,458),(362,395)),clavL=((534,410),(604,436)),armL=((604,436),(614,520)),foreL=((614,520),(638,570)),handL=((638,570),(672,640)),
     sk=((519,548),(519,590)),c0=[(458,552),(408,690),(368,800),(330,880),(306,935)],c1=[(488,552),(460,700),(430,820),(408,900),(396,955)],c2=[(519,552),(515,700),(512,820),(511,900),(510,955)],c3=[(552,552),(570,700),(582,800),(588,860),(592,915)],c4=[(585,552),(626,680),(652,780),(670,860),(682,930)],
     lgR=[(496,552),(480,700),(462,838),(450,960)],lgL=[(544,552),(562,700),(576,838),(594,960)],sa=[(376,462),(376,540),(382,610),(388,700)],sb=[(410,474),(412,550),(406,630),(392,712)],sc=[(450,470),(458,500),(450,532),(440,566)],sl=[(612,555),(622,640),(648,730)],hr=[(478,336),(462,370),(455,400)],hl=[(562,336),(580,380),(592,470)])
pose('B',[(510,555),(510,520),(510,470),(510,430),(510,400),(510,368),(510,300)],clavR=((497,418),(432,452)),armR=((432,452),(420,532)),foreR=((420,532),(372,580)),handR=((372,580),(340,642)),clavL=((523,418),(594,452)),armL=((594,452),(606,532)),foreL=((606,532),(652,580)),handL=((652,580),(684,642)),
     sk=((510,548),(510,590)),c0=[(450,552),(400,690),(358,800),(318,870),(292,912)],c1=[(480,552),(452,700),(426,820),(410,890),(402,930)],c2=[(510,552),(508,700),(508,820),(508,900),(508,945)],c3=[(541,552),(560,700),(574,800),(582,870),(588,920)],c4=[(572,552),(616,680),(646,780),(662,850),(672,905)],
     lgR=[(488,552),(446,700),(412,838),(400,958)],lgL=[(532,552),(576,700),(612,838),(628,958)],sa=[(392,600),(405,660),(420,712)],sb=[(420,590),(428,650),(428,712)],sc=[(436,540),(440,600),(436,660)],sl=[(604,600),(600,660),(596,712)],hr=[(478,330),(466,380),(490,440)],hl=[(542,330),(556,380),(532,440)])
pose('P',[(595,570),(600,530),(602,480),(598,430),(592,388),(588,356),(560,292)],clavR=((592,408),(612,406)),armR=((612,406),(712,412)),foreR=((712,412),(804,394)),handR=((804,394),(858,342)),
     sk=((595,562),(595,604)),c0=[(556,580),(470,662),(388,742),(328,812),(286,872)],c1=[(574,580),(520,700),(462,800),(422,880),(400,935)],c2=[(596,580),(586,700),(566,800),(548,880),(536,925)],c3=[(616,580),(668,700),(688,780),(676,850),(640,900)],c4=[(634,580),(706,658),(758,720),(796,770),(788,824)],
     lgL=[(622,580),(710,690),(752,800),(758,950)],lgR=[(570,580),(462,740),(350,850),(312,955)],sa=[(700,440),(660,490),(600,522)],sb=[(560,500),(510,560),(455,612)],hr=[(545,318),(500,352),(462,382)])
pose('BR',[(520,520),(520,486),(520,440),(520,396),(520,366),(520,336),(520,268)],clavR=((506,384),(455,385)),armR=((455,385),(428,345)),foreR=((428,345),(404,322)),handR=((404,322),(378,280)),clavL=((534,384),(585,385)),armL=((585,385),(612,345)),foreL=((612,345),(636,322)),handL=((636,322),(662,280)),sa=[(408,350),(406,440),(410,540)],sb=[(432,370),(425,450),(420,560)],sc=[(450,390),(446,420),(440,450)],sl=[(626,350),(628,450),(618,560)],hr=[(488,297),(476,347),(500,407)],hl=[(552,297),(566,347),(542,407)])
pose('FP',[(532,560),(534,522),(533,465),(530,415),(527,372),(525,338),(521,270)],clavR=((512,385),(468,350)),armR=((468,350),(436,376)),foreR=((436,376),(408,400)),handR=((406,398),(388,240)),clavL=((545,385),(612,402)),armL=((612,402),(646,500)),foreL=((646,500),(690,556)),handL=((688,554),(770,585)),
     sk=((534,552),(534,594)),c0=[(455,565),(380,680),(300,790),(250,870),(220,925)],c1=[(492,565),(440,700),(390,820),(340,900),(310,935)],c2=[(530,565),(520,700),(510,830),(505,900),(500,938)],c3=[(568,565),(600,690),(640,800),(660,880),(665,935)],c4=[(600,565),(650,680),(700,790),(730,860),(755,895)],
     lgR=[(508,560),(440,720),(390,850),(335,960)],lgL=[(560,560),(580,710),(600,840),(648,965)],sa=[(350,400),(312,490),(298,580),(300,690)],sb=[(395,420),(375,500),(340,560),(318,640)],sc=[(445,390),(425,470),(400,540)],sl=[(650,530),(665,610),(686,690)],hr=[(478,262),(455,300),(445,318)],hl=[(570,262),(588,320),(592,395)])
# ================= 그림 =================
def scale(n):return 1. if D[n]['PX']>300 else .66
def feather(n,a,b,w,L=150):
    """원화 a(깃뿌리)→b(깃끝) 를 세로로 편 깃 한 장"""
    p=D[n];h_,w_=p['im'].shape[:2];a=np.array(a,float)-[p['x0'],p['y0']];b=np.array(b,float)-[p['x0'],p['y0']];d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=int(round(w*2*L/l));y,x=np.mgrid[0:L,0:W_].astype(np.float32);P_=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(p['im'].astype(np.float32),P_[...,0].astype(np.float32),P_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);v=(y+.5)/L;u=np.abs((x+.5)/W_*2-1);r=np.interp(v,[0,.06,.22,.55,.82,1.],[.12,.34,.80,.94,.62,.02]);m=np.clip((r-u)*W_*.5+.5,0,1)*np.clip(c[...,3]/255*1.6-.3,0,1);k=1-.62*np.clip(1-(r-u)*W_*.5/2.6,0,1)[...,None];return np.clip(c[...,:3]*k,0,255),m
FE={f'fe{i}':feather(*q) for i,q in enumerate([('w2L',(820,424),(958,490),13),('w1L',(742,206),(830,78),13),('w3L',(806,660),(838,790),12),('w2R',(170,392),(66,500),13),('w3R',(170,640),(146,800),12),('w2L',(790,462),(846,556),11)])}
for n,(c,m) in FE.items():at.put(n,c.astype(np.uint8),m)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;print('atlas',at.W,at.H)
Pl=C.plate
def cloth(n,v,slot,z,L,**k):Pl(n,v,slot,z,L,**{**dict(gs=17 if V[v].PX>300 else 15,rel=4,p=3.2,eps=10),**k})
SKW=['sk']+[f'c{i}{j}' for i in range(5) for j in range(4)];TW=['hips','spine','chest','chest2'];HW=['head','hr0','hr1','hl0','hl1']
# ---- 늘 보이는 것
for n in WG:Pl(n,'S',0,zw(n),[n+'a',n+'b'],gs=20,rel=3,p=5,kh=1.,fz=0.)
Pl('halo','S',0,-.10,{'halo':1.},gs=13)
# ---- 비스듬한 앞
cloth('skirtS','S',1,0.,SKW,fz=.10);Pl('btRS','S',1,-.05,{'lgR2':1.});Pl('btLS','S',1,-.05,{'lgL2':1.})
Pl('torsoS','S',1,.03,TW,rel=6,p=3,gs=16,fz=.24);Pl('headS','S',1,.10,HW+['neck','chest2'],gs=12,p=4,rel=2,rad=dict(head=2.6))
cloth('linS','S',1,.02,['foreL','sl0','sl1']);Pl('hndS','S',1,.035,{'handL':1.},gs=12);Pl('armS','S',1,.06,['clavL','armL','foreL'],gs=13,rel=3,p=4,fz=.10)
Pl('handS','S',1,.16,['foreR','handR'],gs=11,rel=1);cloth('slvS','S',1,.19,['clavR','armR','foreR','sa0','sa1','sa2','sb0','sb1','sb2','sc0','sc1'])
# ---- 내지르기
cloth('skirtP','P',2,0.,SKW,fz=.10);Pl('btFP','P',2,-.04,{'lgL2':1.});Pl('btBP','P',2,-.05,{'lgR2':1.})
cloth('torsoP','P',2,.05,TW+['armR','sa0','sa1','sb0','sb1'],rad=dict(armR=1.7),fz=.24);Pl('headP','P',2,.02,['head','hr0','hr1'],gs=13,rel=2,rad=dict(head=2.2));Pl('foreP','P',2,.02,['foreR','handR'],gs=12,rel=1)
# ---- 앞
cloth('skirtF','F',3,0.,SKW,fz=.10);Pl('btRF','F',3,-.05,{'lgR2':1.});Pl('btLF','F',3,-.05,{'lgL2':1.})
Pl('torsoF','F',3,.03,TW,rel=6,p=3,gs=16,fz=.24);Pl('headF','F',3,.10,HW+['neck','chest2'],gs=12,p=4,rel=2,rad=dict(head=2.6));Pl('hndF','F',3,.035,{'handL':1.},gs=12);cloth('armF','F',3,.06,['clavL','armL','foreL','sl0','sl1'],fz=.10)
cloth('slvF','F',7,.19,['clavR','armR','foreR','sa0','sa1','sa2','sb0','sb1','sb2','sc0','sc1'])
cloth('skirtL','FP',10,0.,SKW,fz=.10);Pl('btRL','FP',10,-.05,{'lgR2':1.});Pl('btLL','FP',10,-.05,{'lgL2':1.})
Pl('torsoL','FP',10,.03,TW,rel=6,p=3,gs=16,fz=.24);Pl('headL','FP',10,.10,HW,gs=12,p=4,rel=2,rad=dict(head=2.6));Pl('hndL','FP',10,.035,{'handL':1.},gs=12);cloth('armL2','FP',10,.06,['clavL','armL','foreL','sl0','sl1'],fz=.10)
cloth('slvL','FP',8,.19,['clavR','armR','foreR','sa0','sa1','sa2','sb0','sb1','sb2','sc0','sc1'],fz=.06)
Pl('palm','FP',8,.34,{'handR':1.},gs=16);Pl('handS','S',9,.16,['foreR','handR'],gs=11,rel=1,name='handF')   # 앞에서 든 손은 비스듬한 앞 원화의 손을 그대로 쓴다
# ---- 뒤
cloth('skirtB','B',4,0.,SKW,fz=.10);Pl('btLB','B',4,-.05,{'lgR2':1.});Pl('btRB','B',4,-.05,{'lgL2':1.})
Pl('torsoB','B',4,.10,TW,rel=6,p=3,gs=16);Pl('hairB','B',4,.16,HW,gs=13,p=4,rel=2,rad=dict(head=2.))
cloth('aLB','B',5,.04,['clavR','armR','foreR','sa0','sb0','sb1','sc0','sc1']);Pl('hLB','B',5,.01,{'handR':1.},gs=12,fz=.06)
cloth('aRB','B',5,.04,['clavL','armL','foreL','sl0','sl1'],off=(-10,0));Pl('hRB','B',5,.01,{'handL':1.},gs=12,fz=.06)
cloth('aLU','BR',6,.12,['clavR','armR','foreR','sa0','sa1','sb0','sb1','sc0','sc1']);cloth('aRU','BR',6,.12,['clavL','armL','foreL','sl0','sl1'],off=(16,0))
Pl('handS','S',6,.10,['foreR','handR'],gs=11,rel=1,name='handUR')
C.V['SM']=V['S'];C.pt['SM']=dict(C.pt['S']);mx=lambda p:(1040-p[0],p[1]);C.paint('SM',foreL=(mx((410,424)),mx((366,350))),handL=(mx((366,350)),mx((334,276))));q=D['handS'];Pl('handS','SM',6,.10,['foreL','handL'],gs=11,rel=1,name='handUL',flip=True,off=(1040-2*q['x0']-q['im'].shape[1],0))
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order))
# ================= 동작·정보·저장 =================
import lucifer_mo as MO,json
from cmo import Kin
if __name__=='__main__':
    t0=time.time();P,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)      # 물감 셰이더가 1.389 를 곱한다
    C.M.SET=SL;GW=np.zeros(len(P))
    for t,a,b in C.M.tag:GW[a:b]={'halo':1.,'handS':.34,'handF':.34,'handUR':.34,'handUL':.34,'palm':.16,'hndL':.12,'foreP':.22,'hndS':.16,'hndF':.16}.get(t,0.)
    C.M.GLOW=GW;np.savez(OUT+'/mesh.npz',P=P,N=N,U=U,F=F,T=T,S=SL);json.dump(C.M.tag,open(OUT+'/tags.json','w'))
    K=Kin(C,MO.W6);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];lg=dict(w=9.6,c=6.6,g=0,wind=.5,gm=.2,max=8,up=.75,taper=.93,floor=False);sk=dict(w=9.4,c=6.4,g=0,wind=.62,gm=.25,max=9,up=.75,taper=.93,fl=.015);sv=dict(w=8.,c=4.2,g=.05,wind=.8,gm=.2,max=24,up=.85,taper=.9);ha=dict(w=10.,c=4.4,g=0,wind=1.3,gm=.2,max=26,up=.5)
    for n,q in [*[(f'c{i}',sk) for i in range(5)],('lgR',lg),('lgL',lg),('sa',sv),('sb',sv),('sc',sv),('sl',sv),('hr',ha),('hl',ha)]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in ('S','F','B','P','BR','FP')}
    for i,c in enumerate(CH):   # 내지르기 원화에서는 소매 사슬이 몸통 망토를 맡는다: 앞 원화의 소매 흔들림을 잇지 않고 조금만 굽힌다
        if c['b'][0] in('sa0','sb0') and i in RS['P']:RS['P'][i].update(n=1,l=8)
        if c['b'][0][:2]=='lg':RS['P'][i].update(l=3.5)   # 내딛고 버티는 다리: 발끝이 차오르지 않게
    nm={c['b'][0][:-1]:i for i,c in enumerate(CH)}
    for m in meta.values():
        if 'bend' in m:m['bend']={nm[n]:[[round(float(x),3) for x in k] for k in q] for n,q in m['bend'].items()}
    def face(n,x,y,rx,ry):u0,v0=at.uv(n,x,y);u1,v1=at.uv(n,x+rx,y+ry);return r4([u0,v0,abs(u1-u0),abs(v1-v0)])
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2,3,4],k=.5,max=1.22,min=.55,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.15,13,.32),('chest',.20,14,.30),('neck',-.12,15,.26),('head',-.30,16,.24),('halo',.50,9,.16),('armR',.26,11,.24),('armL',.26,11,.24),('w1Ra',-.15,9,.22),('w2Ra',-.13,9,.22),('w3Ra',-.11,8,.22),('w1La',-.15,9,.22),('w2La',-.13,9,.22),('w3La',-.11,8,.22))},
        card=dict(rest=RS,keep='^(w\\d|halo|hips)',aim=.5,grow=['handR'],spin=dict(b='halo',v=.10,atk1=1.5,atk2=1.2,cast=3.2),wind=dict(idle=.55,walk=1.5,death=.1,burst=2.2)),
        paint=dict(puppet=1,card=1,face=[face(*q) for q in (('headS',.61,.327,.155,.235),('headF',.467,.277,.165,.175),('headP',.83,.423,.16,.25))]),hover=dict(r=.44,a=.34,y=1.62),
        feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3)] for n,(c,m) in FE.items()])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['w1Rb','w2Rb','w3Rb','w1Lb','w2Lb','w3Lb','handR','handL','halo']}   # 그림판 폭을 정할 때 재는 끝점
    tip=['w1Rb','w2Rb','w1Lb','w2Lb','w3Rb','w3Lb'];X['shed']=dict(atk1=[[.78,5,['w1Rb','w2Rb','w3Rb'],-1,.6],[.84,4,['handR'],1,.7]],atk2=[[.76,5,['w1Lb','w2Lb'],1,.8],[.82,5,['w1Lb','w2Lb','w3Lb'],1,1.],[.84,4,['w1Rb','w2Rb'],-1,.6]],cast=[[.92,7,tip,0,1.1],[.98,7,tip,0,1.3]],hit=[[.03,4,tip,-1,.8]],death=[[.05,6,tip,0,.8],[.46,6,tip,0,.7],[1.10,8,tip,0,.9],[1.6,5,tip,0,.4]])
    u0,v0=at.uv('halo',0.,0.);u1,v1=at.uv('halo',1.,1.);sun=lambda t,b,s0,s1,life,a,**k:dict(t=t,b=b,s0=s0,s1=s1,life=life,a=a,**k)
    X['suns']=dict(uv=r4([u0,v1,u1,v0]),clips=dict(atk1S=[sun(.78,'handR',.34,1.45,.36,.666,p=[.06,.10,0],mv=[.18,-.70],dir=-1.15,sq=.62,fd=.6),sun(.84,'handR',.28,1.2,.34,.666,p=[.06,.10,0],mv=[.22,-.86],dir=-1.15,sq=.62,r=.2,w=-.7,fd=.6),sun(.90,'handR',.22,.95,.30,.62,p=[.06,.10,0],mv=[.20,-.78],dir=-1.15,sq=.62,r=.4,w=.6,fd=.7)],atk1F=[sun(.78,'handR',.4,1.5,.36,.34,p=[0,.2,.1],mv=[.10,-1.05],sq=1.,fd=.7),sun(.84,'handR',.3,1.15,.34,.34,p=[0,.2,.1],mv=[.12,-1.45],r=.2,w=-.7,fd=.7)],atk1B=[sun(.80,'halo',.6,1.9,.36,.46,z=-.3),sun(.86,'halo',.5,1.4,.28,.5,r=.2,w=-.7,z=-.3)],cast=[sun(.94,'halo',.7,2.9,.52,.62,z=-.3,stay=1),sun(.98,'halo',.6,2.2,.42,.62,r=.22,w=-.8,z=-.3,stay=1),sun(1.06,'halo',.6,1.8,.36,.5,r=.4,w=.9,z=-.3,stay=1)],death=[sun(.44,'halo',.7,2.1,.5,.45)]))
    for v,k in (('S',0),('F',1),('B',0)):
        if k:X['clips']['atk1'+v]['grow']=dict(handR=[[.72,.42],[.80,.70],[.86,.76],[1.0,.73],[1.16,.70],[1.31,.52]])
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/lucifer.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
