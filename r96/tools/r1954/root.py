"""스토리텔러 — 원화 조각 인형(카드). 큰 원화 한 장을 책 한 권씩 떼어 책마다 뼈를 달았다. 옆모습은 몸통을 원기둥으로 돌려 펴고, 뒤는 옆구리 책을 좌우로 펼치고 표지를 기와처럼 다시 건다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import pcs as PCS,comp as CP,joints,st_mo as MO,pickle,os,io,time,inspect      # 함께 쓰는 연장이 길 순서를 바꾸므로 이 보스 것을 먼저 부른다
import card as CARD
from card import *
from paths54 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
exec(inspect.getsource(CARD.Card).replace('np.clip(Q[:,0],0,w_-1).astype(np.float32)[None]','np.clip(w_-Q[:,0] if flip else Q[:,0],0,w_-1).astype(np.float32)[None]').replace('class Card','class Card9'),CARD.__dict__)      # 뒤집은 조각의 메운 속 자리도 함께 뒤집어 읽는다
from joints import *
t0=time.time();MOT0=os.environ.get('MOT') and os.path.exists(OUT+'/geo.pkl');D={} if MOT0 else PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
f9=OUT+'/cache/extra_'+PCS.hashlib.md5(open(HERE+'/comp.py','rb').read()+PCS.CODE).hexdigest()[:10]+'.pkl'
if MOT0:pass
elif os.path.exists(f9):D.update(pickle.load(open(f9,'rb')))
else:
    a,own,m=CP.scroll();E9=dict(scr_R=PCS.make(a,own,name='scr',PX=505.,under=[CP.SCR],R=60,D=.02,dark=.9,q=1,fade=40,sat0=1.,desat=0.,inner=1),page_K=CP.pageback())
    for i,(a,m) in enumerate(CP.leaf()):E9[f'leaf{i}_O']=PCS.make(a,m,name=f'leaf{i}',PX=540.,R=20,D=.01,ink=.5)
    pickle.dump(E9,open(f9,'wb'));D.update(E9)
O9=View(PX,CX,GY);VW={v:O9 for v in ('O',*MO.VIS,'RN','LM','Bf','T','HR1','HR2','HL1','HL2')};VW['R']=View(505.,900,1100);VW['big']=View(PX/1.55,CX,GY);VW['big2']=View(PX/1.28,CX,GY);VW['lv']=O9
at=Atlas(2048,2048,3);C=CARD.Card9(VW,at,rest='O');B=C.bone;R=C.R;SLOT=MO.SLOT;mx=lambda p:(2*CX-p[0],p[1]);T=lambda p:(float(rot_x(p[0],WD)),p[1])
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['O']['root']=(np.zeros(2),np.array([0,.2]))
CKC=dict(t0=(652,310),t1L=(540,500),t1R=(760,500),t2L=(560,690),t2R=(740,690));PAR=dict(cA='spine',cB='spine',cC='hips',cD='chest',cE='chest',cF='chest',cG='spine',cH='spine',cK='chest',cT='chest',t0='chest',t1L='spine',t1R='spine',t2L='hips',t2R='hips')
def core(f=lambda p:p,neck=None):
    b=BODY;o=dict(hips=(f(b['hip']),f(b['waist'])),spine=(f(b['waist']),f(b['belly'])),chest=(f(b['belly']),f(b['chest'])));n=neck or f(b['neck']);dx=n[0]-b['neck'][0];s=1
    o['neck']=(f(b['chest']),n);o['head']=(n,(n[0]-12,200));return o
def pieces(f=lambda p:p):
    o={k:(f(c),(f(c)[0],c[1]-60)) for k,c in CKC.items()};o.update({n:(f(a),f(b)) for n,(a,b) in COVJ.items()});return o
def armp(s,f=lambda p:p,sh=None):
    """그린 그대로의 팔(어깨를 sh 로 옮길 수 있다)"""
    J=ARM[s];d=(0,0) if sh is None else (sh[0]-J[0][0],sh[1]-J[0][1]);g=lambda p:f((p[0]+d[0],p[1]+d[1])) if sh is None else (p[0]+d[0],p[1]+d[1]);o={'a0'+s:(g(PAD[s][0]),g(PAD[s][1]))};m=len(J)-2
    for i in range(1,m+1):o[f'a{i}{s}']=(g(J[i-1]),g(J[i]))
    o['hn'+s]=(g(J[-2]),g(J[-1]));return o
def leg(s,f=lambda p:p,at=None,k=1.):
    d=(0,0) if at is None else (at[0]-LEG[0][0],at[1]-LEG[0][1]);L=[f((p[0]+d[0],p[1]+d[1])) for p in LEG];return {a+s:(L[i],L[i+1]) for i,a in enumerate(('th','sh','ft'))}
PG=[(660,200),(652,112),(642,18)];ER=[(772,132),(832,124),(862,184)];SC=[(716,862),(1108,784)]
o0={**core(),**pieces(),**armp('R'),**armp('L'),**leg('L'),**leg('R',mx)}
par=lambda n:PAR.get(n) or ('root' if n=='hips' else 'hips' if n=='spine' else 'spine' if n=='chest' else 'chest' if n=='neck' else 'neck' if n=='head' else 'chest' if n[0]=='a' or n[:2]=='hn' else 'hips' if n[:2]=='th' else 'th'+n[-1] if n[:2]=='sh' else 'sh'+n[-1])
for n,(a,b) in o0.items():B(n,a,b,par(n))
C.chain('pg',PG,'head',seg=2);C.chain('er',ER,'pg0',seg=2)
for n,p in (('sL',SC[0]),('sR',SC[1])):B(n,p,(p[0],p[1]-60),'chest')
for i in range(5):B(f'l{i}',(645,900),(645,840),'root')
def pose(v,o,pg=None,f=lambda p:p):
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));C.paint(v,**o);d=(0,0) if pg is None else pg;g=lambda p:f((p[0]+d[0],p[1]+d[1]));C.paint(v,pg=[g(p) for p in PG],er=[g(p) for p in ER])
NS=(752,352);dS=(NS[0]-BODY['neck'][0],0)
pS={**core(neck=NS),**pieces(T),**armp('R',sh=(500,334)),**armp('L',sh=(836,402)),**dict(thR=((590,735),(545,900)),shR=((545,900),(505,1083)),ftR=((505,1083),(575,1230))),**dict(thL=((738,722),(803,890)),shL=((803,890),(809,1072)),ftL=((809,1072),(879,1219)))}
pF={**core(),**pieces(),**armp('R'),**armp('L'),**leg('L'),**leg('R',mx)}
BC=dict(cA=((640,392),(652,540)),cB=((706,520),(700,656)),cC=((594,560),(588,660)),cD=((654,246),(648,366)),cE=((556,258),(546,344)),cF=((764,330),(778,450)),cG=((520,420),(514,545)),cH=((640,650),(644,752)),cK=((468,330),(462,400)),cT=((690,232),(800,236)))
pB={**core(mx),**pieces(mx),**armp('R',mx),**armp('L',mx),**leg('R'),**leg('L',mx)};pB.update(BC)
for x in 'RL':a=pB['ft'+x][0];pB['ft'+x]=(a,(a[0],a[1]+136))
for v in MO.VIS:pose(v,dict(S=pS,F=pF,B=pB)[v[0]],dS if v[0]=='S' else None,mx if v[0]=='B' else (lambda p:p))
# 그림이 그려진 자리(뒤집은 그림, 다른 다리에 쓰는 그림)
C.paint('T',**pieces(T));C.paint('Bf',**core(mx),**pieces(mx),**armp('R',mx),**armp('L',mx));C.pt['Bf']['root']=C.pt['O']['root'];C.paint('Bf',pg=[mx(p) for p in PG],er=[mx(p) for p in ER]);C.paint('RN',**leg('R'));C.paint('LM',**leg('L',mx));H1=((1024,664),(1084,768));H2=((1068,682),(1090,822));C.paint('HR1',ftR=H1);C.paint('HR2',ftR=H2);C.paint('HL1',ftL=(mx(H1[0]),mx(H1[1])));C.paint('HL2',ftL=(mx(H2[0]),mx(H2[1])));C.paint('R',sL=(SC[0],(SC[0][0],SC[0][1]-60)),sR=(SC[1],(SC[1][0],SC[1][1]-60)))
for v in ('big','big2'):C.paint(v,**armp('R'),**armp('L'))
C.paint('lv',**{f'l{i}':(q,(q[0],q[1]-60)) for i,q in enumerate([(656,158),(664,254),(690,92),(656,158),(664,254)])})
# ================= 그림 =================
MOT=os.environ.get('MOT') and os.path.exists(OUT+'/geo.pkl')
if MOT:C.M,at,FE,H_=pickle.load(open(OUT+'/geo.pkl','rb'))
else:
    GSC=float(os.environ.get('SC','.72'))
    def scale(n):
        p=n.rsplit('_',1)[0];return GSC*(1.22 if p in('page','pageB') else 1.12 if p in('hnR','hnL','scr','cA') else 1.)
    C.put(D,scale);LEAF={}
    def chip(n,z=1.):
        im=D[n]['im'];h,w=im.shape[:2];k=z;a=im.astype(np.float32);a[...,:3]*=a[...,3:]/255;b=cv2.resize(a,(int(w*k),int(h*k)),interpolation=cv2.INTER_AREA);A=b[...,3]/255;return np.clip(b[...,:3]/np.maximum(A[...,None],.02),0,255),A
    def drop9(seed):
        """잉크 방울: 원고지 먹선의 색 그대로, 둘레가 살짝 비치는 물방울꼴"""
        s=96;y,x=np.mgrid[0:s,0:s].astype(np.float32);x=(x-s/2)/(s/2);y=(y-s/2)/(s/2);r=np.hypot(x*1.25,np.where(y<0,y*.92,y*1.35));th=np.arctan2(y,x);r=r/(.78+.05*np.sin(3*th+seed)+.03*np.sin(5*th+2*seed));A=np.clip((1-r)*14,0,1);L=np.clip(1-np.hypot(x+.18,y+.22)/.30,0,1)**1.6;c=np.array([26,21,24],np.float32)*(1-.25*(1-r)[...,None])+L[...,None]*np.array([96,88,92],np.float32);return np.clip(c,0,255),A
    FE=dict(fp0=(*chip('leaf0_O',.62),.20),fp1=(*chip('leaf2_O',.8),.17),ink=(*drop9(1.),.075))
    for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
    at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_
    def lift(im,g=.86,top=1.5):
        """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
        c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.03)/.08,0,1);c=c*k[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
    at.im=lift(at.im);print('그림판',at.W,at.H)
    GS=float(os.environ.get('GS','34'))
    def P(n,v,slot,z,W,view=None,flip=False,**k):
        q=f'{n}_{v}';vv=view or v;w=VW[vv]
        if flip:o=k.get('off',(0,0));k['off']=(o[0]+2*w.cx-2*D[q]['x0']-D[q]['im'].shape[1],o[1])
        C.plate(q,vv,SLOT[slot],z,W,flip=flip,**{**dict(gs=GS,fz=.03,kh=.5,name=f'{n}_{slot}'),**k})
    CZ=dict(cT=.100,cE=.104,cK=.098,cF=.106,cD=.108,cH=.092,cG=.094,cC=.090,cB=.098,cA=.108);TZ=dict(t0=.024,t1L=.014,t1R=.018,t2L=.0,t2R=.004)
    for v,sl,vw in (('T','S','T'),('F','F','O')):
        for n in MO.CK:P(n,v,sl,TZ[n],{n:1.},view=vw,kh=.8,gs=60)
        for n in MO.COV:P(n,v,sl,CZ[n],{n:1.},view=vw,kh=.35)
    def legs(sl,s,view,flip,z,tint,foot=True):
        for a,b,dz in (('ft','ft',.03),('sh','sh',.0),('kn','sh',.014),('th','th',.026)):
            if a!='ft' or foot:P(a,'O',sl,z+dz,{b+s:1.},view=view,flip=flip,tint=tint,kh=.6)
    legs('S','R','RN',False,-.05,1.);legs('S','L','O',False,-.17,.80);legs('F','L','O',False,-.075,1.);legs('F','R','O',True,-.070,1.);legs('B','R','RN',False,-.075,.95,False);legs('B','L','LM',True,-.070,.95,False)
    P('page','O','pg',.135,['head']+C.pc['pg']+C.pc['er'],rel=4,p=3,eps=16,gs=26,kh=1.);P('page','K','B',-.10,['head']+C.pc['pg']+C.pc['er'],view='Bf',flip=True,rel=4,p=3,eps=16,gs=26,kh=1.) if 'page_K' in D else None
    def A(n,sl,vw,view='O',fl=False,dz=0.,bone=None,**k):
        """팔의 책: 층(lay)은 화면 자리를 바꾸지 않게 꼭짓점에만 더한다"""
        P(n,'O',sl,dz,{(bone or n):1.},view=view,flip=fl,**{**dict(kh=.6),**k});C.M.P[-1][:,2]+=MO.lay(vw,bone or n)
    for s in 'RL':
        N=MO.NA[s]
        for n,dz in [(f'a{i}{s}',(.030-.004*i) if i else .036) for i in range(N+1)]+[('hn'+s,.04)]:
            A(n,f'a{s}','S',dz=dz);A(n,'fR' if s=='R' else 'F','F',dz=dz);A(n,'bA','B','Bf',True,dz);A(n,'kA','BA','Bf',True,dz)
            if s=='L':A(n,'cL','SC',dz=dz)
    for i in range(0,7):A(f'a{i}R','aG','FA','big2' if i>3 else 'O',dz=-.012*(6-i))
    A('hnR','aG','FA','big',dz=.05,kh=.7)
    for i in range(5):P(f'leaf{i%3}','O','lf',.0,{f'l{i}':1.},view='lv',gs=40);C.M.P[-1][:,2]+=.33
    P('scr','R','sc',.182,['sL','sR'],view='R',rel=3,p=1.6,eps=30,gs=30)
    P('scr','R','sB',-.215,['sL','sR'],view='R',rel=3,p=1.6,eps=30,gs=30,tint=.8)
    for x in 'RL':
        for i,(n,z) in enumerate((('h4L',-.042),('h5L',-.050))):P(n,'O','B',z,{'ft'+x:1.},view=f'H{x}{i+1}',flip=x=='L',kh=.5,tint=.95)      # 뒤에서는 발이 가로로 누운 책 두 권
    for n in MO.CK:P(n,'F','B',TZ[n],{n:1.},view='Bf',flip=True,kh=.8,gs=60)
    for n in MO.COV:P(n,'F','B',CZ[n]+(.012 if n in('cD','cE') else 0),{n:1.},view='Bf',flip=True,kh=.35)
    pickle.dump((C.M,at,FE,H_),open(OUT+'/geo.pkl','wb'))
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import json
if __name__=='__main__':
    P9,N,U,TI9,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    only=os.environ.get('ONLY');C.M.SET=SL;C.M.GLOW=np.zeros(len(P9));json.dump(C.M.tag,open(OUT+'/tags.json','w'));clips,meta=MO.all_clips(MO.ST(C),only and only.split(','));print('동작',len(clips),round(time.time()-t0,1),'초')
    pap=dict(w=10.,c=5.2,g=0,wind=.7,gm=.3,max=15,up=.6,taper=.93,fl=.02);CH=[dict(b=C.pc['pg'],**pap),dict(b=C.pc['er'],**{**pap,'w':8.,'c':4.,'max':24,'wind':1.1})]
    RS={v:C.rests(v,CH) for v in MO.VIS};MD=[0,1,2]
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,14,.36),('chest',.18,14,.34),('neck',-.10,15,.30),('head',-.30,16,.26),('t0',.10,12,.24),('cA',.34,11,.2),('cB',.30,10,.2),('cC',.34,9,.2),('cG',.40,10,.2),('cH',.40,10,.2),('cD',.24,12,.2),('cF',.24,12,.2))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.42,wind=dict(idle=.6,walk=1.1,death=.15,burst=1.7)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.17,w=.15),names=dict(footL='ftL',footR='ftR'),
        feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()],
        shed=dict(atk1=[[.87,4,['hnR'],1,1.,[0,1]]],atk2=[[.87,7,['hnR','hnL'],1,1.1,MD]],cast=[[.99,10,['sL','sR'],1,1.3,[2,2,0]]],hit=[[.03,4,['chest','cA','cD'],-1,.8,[0,1]]],death=[[.04,3,['chest','head'],-1,.8,[0,1]],[1.05,8,['chest','hips'],1,1.1,MD]]))
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['hnR','hnL']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
