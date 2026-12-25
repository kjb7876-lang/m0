"""R1943 순찰자 — 빈 얼굴의 학교 순찰자. 우리 큰 원화(앞 비스듬 F, 옆 걸음 S)의 옷·머리 결을 띠로 떠서 진짜 입체에 두른다. 앞 +Z, 오른쪽 -X, 키 1.79 m.
정본: 눈코입 없는 허연 평평한 얼굴, 짤랑거리는 열쇠 꾸러미, 거대한 쇠열쇠, 끝에 얼굴에 금이 간다."""
import sys;sys.path[:0]=['/tmp/h3','/tmp/s86']
from hb import *
F=Big('/tmp/s86/art/F.png');S=Big('/tmp/s86/art/S.png');pi=math.pi
# ---------- 원화 부위 ----------
JF=[(552,345),(575,398),(612,392),(645,372),(660,402),(668,470),(672,560),(672,618),(668,640),(560,624),(546,585),(556,520),(553,450),(545,400)]
JR=[(672,405),(690,372),(712,368),(740,385),(748,470),(754,555),(738,585),(700,612),(690,560),(676,480)]
F.layer('jkt',[JF,JR],er=4,soft=30).layer('bak',[JF],fill=[[(588,530),(626,534),(598,634),(548,634),(556,598)],[(650,390),(680,390),(684,640),(652,640)]],er=6,soft=60)
F.layer('hem',[[(545,622),(600,632),(672,640),(672,656),(600,660),(548,640)]],er=2,soft=20).layer('slv',[[(478,400),(500,384),(525,395),(548,440),(556,500),(545,580),(535,640),(528,670),(470,668),(450,620),(445,585),(455,540),(462,470)]],er=5,soft=30).layer('cuf',[[(476,668),(530,664),(530,694),(480,700)]],er=3,soft=20)
F.layer('trs',[[(548,662),(662,668),(650,720),(632,780),(620,850),(612,910),(616,985),(606,1045),(535,1045),(524,1000),(524,900),(536,800)]],er=5,soft=40).layer('sho',[[(532,1050),(604,1050),(616,1100),(606,1150),(560,1160),(536,1120)]],er=3,soft=20)
F.layer('fac',[[(622,196),(648,176),(690,196),(690,240),(662,284),(640,286),(612,262),(616,220)]],er=4,soft=60).layer('nek',[[(585,285),(650,302),(662,330),(660,380),(640,365),(612,330)]],er=2,soft=16).layer('col',[[(552,278),(580,300),(638,360),(622,372),(580,396),(556,350),(548,305)]],er=2,soft=16)
F.layer('hai',[[(534,140),(560,110),(600,94),(660,98),(700,115),(722,150),(726,176),(700,182),(690,160),(655,150),(625,178),(612,215),(590,215),(575,200),(545,230),(530,190)]],er=3,soft=20)
S.layer('jkt',[[(618,372),(650,360),(705,336),(722,400),(728,520),(728,668),(600,668),(596,610),(610,520),(628,440)]],er=4,soft=30).layer('hem',[[(560,686),(722,686),(722,716),(570,712)]],er=2,soft=20)
S.layer('slv',[[(494,470),(510,400),(545,346),(580,342),(612,380),(626,440),(610,530),(592,600),(578,690),(555,714),(486,716),(462,676),(470,610),(470,550)]],er=6,soft=30).layer('cuf',[[(486,720),(556,718),(550,764),(482,756)]],er=3,soft=20).layer('hnd',[[(486,768),(546,772),(550,808),(536,846),(500,836),(478,812)]],er=3,soft=20)
S.layer('trs',[[(600,735),(700,722),(716,765),(740,830),(770,930),(805,990),(806,1060),(832,1130),(858,1210),(880,1230),(884,1290),(776,1328),(744,1240),(706,1140),(690,1050),(650,960),(610,875)]],er=6,soft=40).layer('sho',[[(778,1330),(880,1296),(905,1296),(950,1316),(980,1340),(980,1364),(935,1382),(860,1362),(850,1384),(780,1384)]],er=2,soft=16)
S.layer('col',[[(582,238),(612,250),(695,325),(668,346),(620,308),(572,258)]],er=2,soft=16).layer('hai',[[(540,60),(600,30),(680,24),(740,60),(740,92),(700,120),(668,190),(640,160),(612,168),(600,190),(630,214),(600,225),(560,205),(544,150)]],er=3,soft=20).layer('ear',[[(618,160),(640,165),(652,205),(632,205),(616,185)]],er=1,soft=10)
rs=np.random.RandomState(3)
def noise(h,w,s,a=1.):n=cv2.GaussianBlur(rs.randn(h,w).astype(np.float32),(0,0),s);return n/(np.abs(n).max()+1e-6)*a
def metal(col,h=256,w=256):   # 녹슨 쇠: 길쭉한 긁힘과 얼룩
    n=noise(h,w,14,.22)+noise(h,w,4,.12)+cv2.GaussianBlur(rs.randn(h,w).astype(np.float32),(0,0),sigmaX=7,sigmaY=.7)*.35;r=np.clip(noise(h,w,18,1.)*2.2-.35,0,1)[...,None];c=np.array(col,np.float32)*(1+n[...,None]);return np.clip(c*(1-r*.55)+np.array([112,70,46],np.float32)*(1+n[...,None])*r*.55,0,255)
IR=Flat(metal((158,142,116)));
# ---------- 뼈대 ----------
R=rig(hips=.92,spine=1.02,chest=1.18,neck=1.455,top=1.83,sh=(.180,1.365,-.012),el=(.235,1.09,-.030),wr=(.262,.850,.035),th=(.092,.90,0),kn=(.102,.50,.028),an=(.112,.105,-.02),toe=(.132,0,.16),
      extra=[('hf',(0,1.780,.090),(0,1.63,.150),'head'),('hs',(0,1.74,.0),(0,1.60,.0),'head'),('hb',(0,1.71,-.090),(0,1.51,-.12),'head'),('crk',(0,1.63,-.02),(0,1.63,.10),'head')])
HR=R.AR['R'][2];RG=HR+V(-.004,-.105,.012);GP=HR+V(-.002,-.055,.010);R.add('ring',GP,GP-Y*.13,'handR');KL=(.56,.42,.34);KB=RG-Y*.075
for i in range(3):R.add(f'ky{i}',KB,KB-Y*KL[i],'ring')
M=Model();HD={'head':1.}
# ---------- 몸통: 점퍼 ----------
WT=w_torso(R)
limb(M,[(0,1.470,-.012),(0,1.437,-.012),(0,1.392,-.010),(0,1.295,-.002),(0,1.155,.002),(0,1.035,.004),(0,.945,.002),(0,.912,.0)],
     {'F':(F,'jkt',[(650,372,92,60),(655,392,100,70),(658,420,108,72),(662,470,110,72),(668,530,112,72),(674,580,112,66),(676,606,108,46)]),'S':(S,'jkt',[(662,372,46),(660,420,52),(662,480,56),(664,540,58),(664,600,58),(664,655,56)]),
      'B':(F,'bak',[(606,372,44),(606,420,48),(606,500,48),(606,560,48),(606,606,44)])},WT,nu=30,nv=17,wide=[.064,.116,.164,.187,.188,.196,.197,.174],deep=[.066,.090,.110,.123,.125,.132,.135,.122],sq=.86,g=1.10,ao=.35,tag='jkt',dens=1.9)
JI=len(M.parts)-1
def w_hem(p,i,j):   # 밑단은 든 허벅지에 조금 밀린다
    k=.30*float(smooth((.905-p[1])/.06));r=float(smooth(.5-p[0]/.16));return mix((.85*(1-k),{'hips':1.}),(.15*(1-k),{'spine':1.}),(k*r,{'thR':1.}),(k*(1-r),{'thL':1.}))
limb(M,[(0,.924,.0),(0,.900,.0),(0,.872,.0),(0,.846,.0)],{'F':(F,'hem',[(606,634,56),(606,641,56),(606,648,56)]),'S':(S,'hem',[(646,690,70),(646,700,70),(646,712,70)]),'B':(S,'hem',[(646,690,70),(646,700,70),(646,712,70)])},w_hem,nu=26,nv=5,wide=[.170,.184,.187,.179],deep=[.120,.135,.139,.132],sq=.86,g=1.02,ao=.25,tag='hem',dens=1.7)
# 지퍼: 가운데 굵은 줄
zp=[];
def torso_at(y,a):
    p=M.parts[JI]['P'];n=p.shape[1]-1;j=(a+pi)/(2*pi)*n;j0=int(j);q=p[:,j0]*(1-j+j0)+p[:,min(j0+1,n)]*(j-j0);ys=q[:,1];o=np.argsort(ys);return np.array([np.interp(y,ys[o],q[o,k]) for k in range(3)])
ys=np.linspace(1.372,.885,13);zp=[torso_at(max(y,.918),.0)*V(1,0,1)+Y*y+Z*(.004 if y>.925 else -.006) for y in ys]
tube(M,zp,[.0085]*2,lambda t:WT(V(0,1.372-.487*t,0),0,0),Paint('leg1',gain=.30,tint=(1,1,1.05),ao=.2),nu=6,nv=16,flat=.8,tag='zip',dens=.7,up=X)
# ---------- 목·깃 ----------
limb(M,[(0,1.545,.004),(0,1.510,.002),(0,1.482,-.002),(0,1.462,-.006),(0,1.440,-.008)],{'F':(F,'nek',[(622,304,24),(628,316,26),(634,330,26),(644,350,18)])},lambda t:ramp(t,[(.12,'head'),(.55,'chest')]),nu=18,nv=9,wide=[.054,.058,.066,.088,.108],deep=[.056,.060,.068,.086,.100],bump=lambda th,v:1+.018*np.sin(v*26),g=.62,ao=.35,tag='nek',dens=1.5)
def on_torso(y,a,off=0.):
    p=M.parts[JI];n=p['P'].shape[1]-1;j=(((a+pi)%(2*pi))/(2*pi))*n;j0=int(j)%n;f=j-int(j);q=p['P'][:,j0]*(1-f)+p['P'][:,j0+1]*f;m=p['N'][:,j0]*(1-f)+p['N'][:,j0+1]*f;o=np.argsort(q[:,1]);v=np.array([np.interp(y,q[o,1],q[o,k]) for k in range(3)]);k=nz(np.array([np.interp(y,q[o,1],m[o,k]) for k in range(3)]));return v+k*off,k
def collar(sd):
    """접은 깃 한쪽: 뒤 가운데에서 앞 뾰족한 끝까지. 안쪽 선 자락이 목을 두르고, 겉자락은 어깨와 가슴 위에 얹힌다"""
    n=15;P=[];O=[];ts=np.linspace(0,1,n);I=lambda t,k:float(np.interp(t,[0,.35,.6,.8,1.],k))
    for t in ts:
        aF=I(t,(pi,2.25,1.45,.72,.13));yF=I(t,(1.505,1.503,1.486,1.440,1.385));aE=I(t,(pi,2.3,1.55,1.02,.70));yE=I(t,(1.408,1.418,1.415,1.385,1.318));d=V(math.sin(aF)*sd,0,math.cos(aF));front=float(smooth((t-.62)/.38))
        e,ne=on_torso(yE,aE*sd,.012);q,nq=on_torso(min(yF,1.455),aF*sd,.010);ring=V(0,yF,-.006)+d*V(.083,0,.086);fold=ring*(1-front)+(q*V(1,0,1)+Y*yF)*front;base=V(0,yF-.05,-.006)+d*V(.076,0,.078);base=base*(1-front)+(fold-nq*.012-Y*.004)*front
        up=nz(ne+Y*.6);mid=fold*.55+e*.45+up*(.017-.006*front);m2=fold*.22+e*.78+up*.009;P.append([base,fold-d*.004,fold+Y*.002,mid,m2,e,e-ne*.010]);O.append([-d,-d,Y,up,up,ne,-ne])
    P=np.array(P).transpose(1,0,2);O=np.array(O).transpose(1,0,2);G=np.zeros(P.shape[:2]+(2,))
    f0=[(566,284),(572,292),(586,304),(604,322),(622,342),(634,360)];f1=[(553,300),(553,320),(557,345),(566,370),(576,388),(584,391)]
    for j,t in enumerate(ts):
        q=t*5;i=min(int(q),4);u=q-i;A=np.array(f0[i])*(1-u)+np.array(f0[i+1])*u;B_=np.array(f1[i])*(1-u)+np.array(f1[i+1])*u
        for k,v in enumerate((.15,.06,.0,.45,.78,.97,.97)):G[k,j]=A*(1-v)+B_*v
    M.add(P,{'chest':1.},art([(F,'col',G,np.ones(G.shape[:2]))],1.24,.35),O,False,1.9,'col')
collar(1);collar(-1)
vq=[];vo=[];vg=[]
for i,y in enumerate(np.linspace(1.462,1.372,7)):
    hw=.80*(1-(i/6)**1.1)+.05;r=[on_torso(min(y,1.458),a*1.,.0055) for a in np.linspace(-hw,hw,7)];vq.append([q[0]*V(1,0,1)+Y*y for q in r]);vo.append([q[1] for q in r]);vg.append([(628+20*a,308+7*i) for a in np.linspace(-hw,hw,7)])
M.add(np.array(vq),{'chest':1.},art([(F,'nek',np.array(vg,float),np.ones((7,7)))],.60,.3),np.array(vo),False,1.4,'nek')
# ---------- 팔 ----------
def fold(x):   # 넓은 볼록과 좁고 깊은 골: 접힌 천의 주름
    return 2*np.abs(np.cos(np.asarray(x)*.5))**.55-1.25
SEAM=.215
def ph_slv(th,v):   # 주름 셋: 팔꿈치 둘레의 엇갈린 접힘, 아래팔에 고인 천, 위팔의 비스듬한 당김
    e=np.exp(-((v-.51)/.105)**2);lo=smooth((v-.64)/.10)*smooth((.97-v)/.07);up=smooth((v-.25)/.06)*smooth((.42-v)/.10)
    return [(50*(v-.51)+3.4*np.abs(np.sin(th*.5+.4)),e*(.60+.40*np.cos(th))),(38*v+2.0*np.sin(th),lo),(19*v+2.6*np.sin(th+.6),.55*up)]
def slv(th,v):return sum(a*fold(x)*m for a,(x,m) in zip((.085,.070,.050),ph_slv(th,v)))+.055*smooth((v-SEAM)/.012)*smooth((.42-v)/.2)-.035*np.exp(-((v-SEAM)/.012)**2)
def crease(pf,seam=None,dk=.62,lt=.20):
    """골을 그림에도 어둡게 긋고, 골 바로 아래 볼록한 자리를 조금 밝힌다. 옷감 그림의 밝기는 그대로 둔다"""
    def f(c,H,W,hm,wm,r):
        v=np.linspace(0,1,H)[:,None];th=np.linspace(-pi,pi,W)[None];m=np.ones((H,W))
        for x,k in pf(th,v):q=np.cos(x*.5);g=np.exp(-(np.abs(q)/.17)**2);l=np.exp(-((np.abs(q)-.48)/.22)**2);k=np.clip(k,0,1);m=m*(1-dk*g*k)*(1+lt*l*k)
        if seam:m=m*(1-.62*np.exp(-((v-seam)/.0075)**2))*(1+.22*np.exp(-((v-seam-.020)/.010)**2))
        return c*m[...,None]
    return f
for s in 'RL':
    a,e,w=R.AR[s];fl=1 if s=='R' else -1;x=V(-SX[s],0,0)
    limb(M,[a+x*.085+Y*.020,a+x*.032+Y*.010,a-x*.010-Y*.030,a*.62+e*.38,e+V(0,.03,0),e*.62+w*.38,e*.30+w*.70,e*.13+w*.87],{'S':(S,'slv',[(560,352,36),(560,376,50),(560,425,56),(548,490,63),(536,565,62),(526,630,60),(522,680,54),(520,706,40)]),'F':(F,'slv',[(508,396,26),(504,420,34),(500,460,42),(500,520,44),(494,580,46),(494,630,40),(500,664,26)],fl)},w_slv(R,s,top=.07),nu=20,nv=40,
         wide=[.038,.055,.063,.061,.057,.060,.060,.042],deep=[.050,.066,.072,.070,.064,.068,.067,.046],bump=lambda th,v:1+slv(th,v),g=1.12,ao=.35,tag='slv',dens=1.9,fn=crease(ph_slv,SEAM))
    limb(M,[e*.20+w*.80,e*.13+w*.87,e*.02+w*.98,w-(w-e)*.0+nz(w-e)*.004],{'S':(S,'cuf',[(520,724,33),(518,740,33),(516,758,32)]),'F':(F,'cuf',[(504,672,22),(504,682,22),(505,692,22)],fl)},{'fore'+s:1.},nu=14,nv=5,wide=[.040,.046,.047,.042],deep=[.044,.050,.051,.046],g=1.02,ao=.25,tag='cuf',dens=1.6)
def clean_skin(A,name,lo=150):   # 손 그림 한가운데의 손가락 사이 어둠은 손등에 검은 얼룩으로 앉는다: 둘레 살색으로 메운다
    c,ok=A.lay[name];l=c@np.array([.3,.59,.11],np.float32);k=cv2.dilate((l<lo).astype(np.uint8),np.ones((9,9),np.uint8));q=cv2.inpaint(np.clip(c,0,255).astype(np.uint8),k,7,cv2.INPAINT_TELEA).astype(np.float32);w=cv2.GaussianBlur(k.astype(np.float32),(0,0),3.)[...,None];A.lay[name]=(c*(1-w)+cv2.GaussianBlur(q,(0,0),2.)*w,ok);return k.mean()
clean_skin(S,'hnd',150);hs=[(516,776,24),(514,800,28),(512,836,18)]
fist(M,R,'R',S,'hnd',hs,c=HR+V(-.002,-.055,.010),ax=Z,g=1.02,k=1.08);palm(M,R,'L',S,'hnd',hs,g=1.02,curl=.75,spread=.16,k=1.08)
# ---------- 바지·구두 ----------
def w_pel(p,i,j):
    k=.42*float(smooth((.90-p[1])/.09));r=float(smooth(.5-p[0]/.14));return mix((1-k,{'hips':1.}),(k*r,{'thR':1.}),(k*(1-r),{'thL':1.}))
limb(M,[(0,.945,.0),(0,.90,.0),(0,.860,.0),(0,.822,.0),(0,.792,.002)],{'F':(F,'trs',[(606,672,50),(606,690,50),(604,712,40),(602,730,24)]),'S':(S,'trs',[(662,742,46),(668,770,50),(676,800,52)])},w_pel,nu=22,nv=8,wide=[.150,.156,.140,.088,.030],deep=[.092,.098,.098,.088,.062],sq=.9,cap=(0,.006),g=1.0,ao=.45,tag='trs',dens=1.4)
ph_trs=lambda th,v:[(24*v+np.sin(th)*1.6,.9*smooth((v-.72)/.12)*smooth((1.02-v)/.05)),(44*(v-.47)+2.4*np.abs(np.sin(th*.5)),np.exp(-((v-.475)/.055)**2)*(.55-.35*np.cos(th)))]
for s in 'RL':
    h,k,c,t=R.LG[s];fl=1 if s=='R' else -1;f=nz((t-c)*V(1,0,1))
    limb(M,[h+V(-SX[s]*.007,.030,0),h*.86+k*.14+V(-SX[s]*.007,0,0),h*.70+k*.30,h*.36+k*.64,k+V(0,.0,.004),k*.62+c*.38,k*.28+c*.72+f*.004,c+Y*.012+f*.012],{'F':(F,'trs',[(604,692,56,54),(602,724,60,50),(598,770,60,44),(588,840,56,44),(574,920,46,44),(570,990,44,44),(570,1036,36,36)],fl),'S':(S,'trs',[(664,770,56),(690,860,66),(726,960,66),(752,1060,58),(782,1160,56),(812,1240,58),(828,1300,52)])},
         w_shin(R,s),front=f*.9+Z*.1,nu=18,nv=26,wide=[.084,.0865,.0835,.076,.070,.066,.067,.072],deep=[.088,.098,.099,.089,.079,.074,.076,.084],bump=lambda th,v:1+sum(a*fold(x)*m for a,(x,m) in zip((.040,.034),ph_trs(th,v)))+.03*np.exp(-(np.abs(th)/.20)**2),g=1.05,ao=.35,tag='trs',dens=1.7,fn=crease(ph_trs,None,.45,.16))
    p=M.parts[-1];q=p['P'][-1];nq=p['N'][-1];cc=q[:-1].mean(0);M.add(np.array([q,cc+(q-cc)*.90+Y*.004,cc+(q-cc)*.80+Y*.06]),{'si'+s:.6,'ft'+s:.4},Paint('leg1',gain=.20,ao=.3),np.array([-Y+0*q,cc-q,cc-q]),True,.4,'in')
    boot(M,R,s,{'S':(S,'sho',[(792,1340,14),(830,1330,24),(880,1326,26),(925,1342,20),(962,1356,12)]),'F':(F,'sho',[(570,1066,28),(572,1090,34),(574,1120,36),(574,1144,26)],fl)},w=.056,h=.108,back=.075,g=1.0,toe=.035,blunt=.85,dens=1.7)
    gd=V(c[0],0,c[2]);L=np.linalg.norm((t-c)*V(1,0,1))+.045;OL=[(-.080,.034),(-.060,.050),(-.01,.054),(.05,.050),(.12,.058),(L-.03,.056),(L-.004,.040),(L+.008,.016)];sd=nz(np.cross(Y,f))
    ring=[gd+f*z+sd*w for z,w in OL]+[gd+f*z-sd*w for z,w in OL[::-1]];ring=np.array(ring+[ring[0]]);ct=ring[:-1].mean(0);M.add(np.array([ct+(ring-ct)*.80+Y*.036,ct+(ring-ct)*.99+Y*.034,ct+(ring-ct)*1.03+Y*.020,ct+(ring-ct)*1.0+Y*.003,ct+(ring-ct)*.7+Y*.003]),{'ft'+s:1.},Paint('leg1',gain=.34,tint=(1,.98,1.02),ao=.2),np.array([Y+0*ring,nz(ring-ct)+Y*.4,nz(ring-ct),nz(ring-ct)-Y*.4,-Y+0*ring]),True,.8,'sole')
# ---------- 머리: 빈 얼굴 ----------
FC=[(0,1.765,.004),(0,1.735,.008),(0,1.690,.012),(0,1.640,.014),(0,1.595,.018),(0,1.560,.026),(0,1.532,.034),(0,1.518,.040)]
limb(M,FC,{'F':(F,'fac',[(666,190,16),(667,203,20),(663,222,25),(657,244,29),(655,262,23),(654,275,14)])},HD,nu=26,nv=16,wide=[.028,.060,.074,.075,.070,.058,.036,.012],deep=[.034,.074,.090,.091,.082,.064,.040,.012],sq=.94,cap=(.006,.004),g=1.0,ao=.18,top=.1,tag='fac',dens=2.2)
FI=len(M.parts)-1
for sx in (1,-1):   # 귀
    c=V(sx*.077,1.625,-.004);o=nz(V(sx,0,.25));tb(M,[c+Y*.026-Z*.004,c+Y*.030-Z*.016+o*.008,c+Y*.004-Z*.020+o*.010,c-Y*.022-Z*.006+o*.004,c-Y*.026+Z*.002],[.007,.010,.010,.008,.004],HD,S,'ear',(632,168),(640,200),1.0,nu=6,nv=9,hw=8,tag='ear',ao=.3)
# 머리카락 ------------------------------------------------
HC=V(0,1.672,-.012)
def cap():
    """두피를 덮는 머리 덩어리: 가르마에서 뒤통수까지"""
    P=[];O=[];G=[]
    for i,v in enumerate(np.linspace(0,1,13)):
        rowp=[];rowo=[];g=[]
        for j,u in enumerate(np.linspace(-pi,pi,25)):
            fr=math.cos(u);ph=v*(1.05 if fr>.55 else 1.05+1.85*smooth((.55-fr)/1.35));d=V(math.sin(ph)*math.sin(u),math.cos(ph),math.sin(ph)*math.cos(u));q=HC+d*V(.094,.118,.108)*(1+.030*math.sin(u*7+v*5)*smooth(v/.3));rowp.append(q);rowo.append(d);y=30+150*ph/2.0;x=640-95*math.sin(u if abs(u)<pi/2 else pi-u)*math.sin(ph) if False else 640+75*fr*math.sin(ph);g.append((x,52+120*min(ph,2.)/2.))
        P.append(rowp);O.append(rowo);G.append(g)
    G=np.array(G,float);M.add(np.array(P),HD,art([(S,'hai',G,np.ones(G.shape[:2]))],1.0,.4),np.array(O),True,1.6,'hair')
cap()
HS={'bang':[(733,90,7),(716,96,9),(705,116,10),(700,142,8),(688,168,4)],'side':[(712,74,10),(690,92,13),(662,118,13),(646,146,11),(652,176,6)],'top':[(694,58,9),(660,62,12),(622,78,13),(590,98,11),(566,92,4)],'mid':[(662,98,8),(632,110,10),(600,122,10),(570,132,8),(548,130,3)],'nape':[(592,150,9),(598,168,11),(606,188,11),(616,208,9),(624,222,4)]}
def lock(P,r,W,st,g=1.,flat=.42,out=None,nv=9,nu=6,A=S):
    """머리 한 가닥: 뿌리에서 굵고 끝이 뾰족한 납작한 관. 원화의 머릿결 띠(st)를 길이대로 편다"""
    P=np.array(P,float);o=nz(P.mean(0)-HC) if out is None else nz(out);tube(M,P,r,W if callable(W) else (lambda t:W),Paint('leg1'),nu=nu,nv=nv,tag='hair',dens=2.0,up=o,flat=flat);p=M.parts[-1];n,m=p['P'].shape[:2];c,x,l,r_=band(HS[st],np.linspace(0,1,n),200);th=np.linspace(0,2*np.pi,m);u=np.cos(th)
    G=c[:,None]+u[None,:,None]*(l*.92)[:,None,None]*x[:,None];p['paint']=art([(A,'hai',G,np.ones((n,m)))],g,.5)
sph=lambda u,ph,k=1.:HC+V(math.sin(ph)*math.sin(u),math.cos(ph),math.sin(ph)*math.cos(u))*V(.094,.118,.108)*k
MI=lambda q,sx:V(q[0]*sx,q[1],q[2])
wf=lambda t:mix((1-smooth(t/.8)*.9,{'head':1.}),(float(smooth(t/.8))*.9,{'hf':1.}));ws_=lambda t:mix((1-smooth(t/.8)*.8,{'head':1.}),(float(smooth(t/.8))*.8,{'hs':1.}));wb=lambda t:mix((1-smooth(t/.8)*.9,{'head':1.}),(float(smooth(t/.8))*.9,{'hb':1.}))
wn=lambda t:mix((1-smooth(t/.8)*.42,{'head':1.}),(float(smooth(t/.8))*.42,{'hb':1.}))   # 목덜미 줄은 덜 흔들려 턱을 뚫지 않는다
FR=[([(.004,1.768,.060),(.038,1.782,.080),(.072,1.762,.072),(.092,1.728,.046),(.098,1.698,.016)],[.010,.019,.019,.012,.0025],'bang',1.05,wf),
    ([(.006,1.780,.036),(.050,1.792,.054),(.088,1.752,.036),(.102,1.706,.000),(.104,1.668,-.030)],[.013,.024,.025,.016,.003],'side',.98,ws_),
    ([(.006,1.789,.008),(.058,1.793,.020),(.100,1.744,.006),(.112,1.688,-.030),(.117,1.640,-.056)],[.015,.027,.028,.018,.003],'side',1.08,ws_),
    ([(.006,1.792,-.018),(.060,1.792,-.016),(.104,1.742,-.024),(.115,1.680,-.050),(.121,1.626,-.072)],[.015,.027,.030,.020,.003],'side',.95,ws_),
    ([(.004,1.790,-.040),(.058,1.786,-.046),(.102,1.736,-.050),(.114,1.668,-.062),(.121,1.604,-.082)],[.015,.027,.030,.021,.003],'mid',1.05,ws_)]
for sx in (1,-1):
    for i,(q,r,st,g,w) in enumerate(FR):
        q=[MI(v,sx) for v in q];q[-1]=q[-1]+V(0,(.012 if sx>0 else -.008)*(i%2*2-1),0);lock(q,r,w,st,g)
lock([V(-.004,1.768,.072),V(-.026,1.776,.098),V(-.054,1.746,.102),V(-.072,1.708,.086),V(-.076,1.672,.074)],[.007,.011,.011,.007,.0018],wf,'bang',1.12)   # 이마에 흐른 한 가닥
lock([V(.008,1.770,.066),V(.042,1.780,.086),V(.076,1.750,.080),V(.092,1.716,.058),V(.098,1.688,.040)],[.007,.012,.012,.008,.0018],wf,'bang',1.15)
# 옆머리 끝을 갈라 투구처럼 한 덩어리로 보이지 않게 한다
for sx in (1,-1):
    for q,r in (([(.100,1.738,.018),(.116,1.700,.010),(.126,1.660,.002),(.140,1.628,.010)],[.010,.013,.010,.0018]),([(.104,1.728,-.034),(.122,1.672,-.052),(.134,1.622,-.062),(.150,1.586,-.058)],[.011,.014,.010,.0018]),([(.100,1.716,-.062),(.118,1.650,-.082),(.126,1.600,-.098),(.140,1.560,-.102)],[.011,.014,.010,.0018])):
        lock([MI(v,sx) for v in q],[k*1. for k in r],ws_,'side',1.12,nv=8)
# 뒤통수: 정수리에서 겹겹이 내려와 끝이 삐친다
for row,(n,ph0,y1,k1,rr,st,ks) in enumerate(((8,.06,1.612,1.20,.033,'top',(1.,1.13,1.17)),(7,.70,1.566,1.14,.031,'mid',(.92,1.02,1.10)),(6,1.05,1.520,1.03,.028,'nape',(.90,.99,1.04)))):
    for i in range(n):
        u=pi+(i-(n-1)/2)*((2.7,2.2,1.8)[row]/(n-1));dx=V(math.sin(u),0,math.cos(u));ph1=math.acos(np.clip((y1+.05-HC[1])/.118,-1,1));a=sph(u,ph0,ks[0]);b=sph(u,ph0*.5+ph1*.5,ks[1]);c=sph(u,ph1,ks[2]);tw=.012*math.sin(i*2.1+row);e=HC*V(0,0,1)+dx*V(.094,0,.108)*k1+Y*(y1+.012*((i*3+row)%3-1))+V(tw,0,0)+dx*(.018 if row<2 else .010)
        lock([a,sph(u,ph0*.75+ph1*.25,(ks[0]+ks[1])/2+(.03 if row==0 else -.02)),b,c,(c+e)/2-dx*.004,e],[rr*.6,rr*.95,rr,rr,rr*.66,.003],wb if row<2 else wn,st,(1.0,.90,.80)[row]+.10*((i+row)%2),nv=10)
lock([sph(2.6,.30,1.0),sph(2.6,.42,1.10),sph(2.6,.62,1.24)+Y*.010,sph(2.6,.80,1.38)],[.012,.013,.009,.002],HD,'top',1.05,nv=7);lock([sph(-2.3,.9,1.02),sph(-2.3,1.10,1.14),sph(-2.3,1.22,1.32)+Y*.006,sph(-2.3,1.25,1.46)+Y*.022],[.013,.014,.009,.002],HD,'mid',1.05,nv=7)
# ---------- 얼굴의 금: 평소 머릿속에 숨어 있다가 끝에 드러난다 ----------
def crack():
    cr=[[(-.004,1.700),(.006,1.672),(-.008,1.648),(.004,1.622),(-.006,1.598),(.006,1.570),(.0,1.540)],[(.006,1.672),(.026,1.660),(.036,1.640),(.052,1.632)],[(-.008,1.648),(-.030,1.640),(-.044,1.618),(-.056,1.612)],[(.004,1.622),(.022,1.604),(.028,1.580)],[(-.006,1.598),(-.026,1.584),(-.032,1.562)]]
    p=M.parts[FI]['P'];n=p.shape[1]-1
    def on(x,y):
        best=None
        for j in range(n//2-7,n//2+8):
            q=p[:,j];o=np.argsort(q[:,1]);v=np.array([np.interp(y,q[o,1],q[o,k]) for k in range(3)])
            if best is None or abs(v[0]-x)<abs(best[0]-x):best=v
        return V(x,y,best[2])
    for k,l in enumerate(cr):
        Q=np.array([on(x,y) for x,y in l]);Q=Q+Z*.0015-Z*.060;m=len(Q);w=np.array([.0045+.0035*math.sin(pi*i/(m-1)) for i in range(m)])*(1.15 if k==0 else .85);w[0]=w[-1]=.0012;T_=nz(np.gradient(Q,axis=0));sdv=nz(np.cross(T_,Z));P=np.stack([Q-sdv*w[:,None],Q,Q+sdv*w[:,None]],1);M.add(P,{'crk':1.},Paint('leg1',gain=.07,tint=(1.2,.8,.9),ao=0.),np.tile(Z,(m,3,1)),False,1.,'crk')
crack()
HK=1.13;HP=V(0,1.500,.005)
for p in M.parts:
    if p['tag'] in('fac','ear','hair','crk'):p['P']=(p['P']-HP)*HK+HP
# ---------- 쇠열쇠 꾸러미 ----------
def ringT(c,ax,r,q,W,tag,nu=8,nv=22,g=1.,flat=1.,sx=1.):
    ax=nz(ax);a=nz(np.cross(ax,Z if abs(ax@Z)<.9 else X));b=np.cross(ax,a);th=np.linspace(0,2*pi,nv);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);G=np.zeros((nv,nu+1,2))
    for i,t in enumerate(th):
        o=a*math.cos(t)*sx+b*math.sin(t);
        for j,p in enumerate(np.linspace(0,2*pi,nu+1)):n=nz(a*math.cos(t)+b*math.sin(t))*math.cos(p)+ax*math.sin(p)*flat;P[i,j]=c+o*r+n*q;O[i,j]=n;G[i,j]=(30+190*i/(nv-1),40+150*abs(j/nu*2-1))
    M.add(P,W,art([(IR,'all',G,np.ones(G.shape[:2]))],g,.2),O,True,1.2,tag)
ringT(RG,X,.075,.0100,{'ring':1.},'iron',g=1.05)
def key(i,L,bow,q,g):
    n0=len(M.parts)
    W={f'ky{i}':1.};a=(-1,0,1)[i]*0.;b=KB-Y*(bow+.002);n=V(1,0,0);ringT(b,n,bow,q,W,'iron',nu=7,nv=17,g=g,flat=.9,sx=.92)
    s0=b-Y*bow;s1=KB-Y*L;G=lambda P:np.stack([np.broadcast_to(np.linspace(30,220,P.shape[1])[None],P.shape[:2]),np.broadcast_to(np.linspace(20,230,P.shape[0])[:,None],P.shape[:2])],-1)
    tube(M,[s0+Y*.012,s0-Y*.02,(s0+s1)/2,s1],[q*1.25,q*1.05,q*.98,q*.98],lambda t:W,Paint('leg1'),nu=7,nv=9,tag='iron',tip=.8,dens=1.2);p=M.parts[-1];p['paint']=art([(IR,'all',G(p['P']),np.ones(p['P'].shape[:2]))],g,.2)
    for y in (.028,.052):ringT(s0-Y*y,Y,q*.95,q*.62,W,'iron',nu=5,nv=11,g=g*1.08)
    for k,(y,l,h) in enumerate(((.030,.066,.017),(.072,.050,.014))) if L>.4 else ((0,(.026,.046,.014)),(1,(.058,.034,.011))):   # 이: 두 단
        l=l*(L/.5)**.5;c=s1+Y*(y*(L/.5)**.4)+Z*(q*.6+l/2);box(M,c,V(0,0,l/2),V(0,h,0),V(q*.62,0,0),W,{f:(IR,'all',[(30+60*k,30),(200,30),(200,150),(30+60*k,150)],1.1 if f in 'TB' else 1.) for f in 'FBRTD'},g=g,tag='iron',nu=2,nv=2,dens=1.)
    yaw,tilt=KT[i];Q=Rz(tilt)@Ry(yaw)   # 고리에서 저마다 다른 쪽을 보고 매달린다
    for p in M.parts[n0:]:
        p['P']=(p['P']-KB)@Q.T+KB
        if p.get('N') is not None:p['N']=p['N']@Q.T
from motion86 import KT
key(0,KL[0],.060,.0150,1.10);key(1,KL[1],.048,.0125,.96);key(2,KL[2],.042,.0115,1.02)
# 세 열쇠는 고리에서 부챗살로 벌어져 매달린다(쉬는 자세)
FAN={0:(4,0,-3),1:(-15,0,6),2:(20,0,9)}
if __name__=='__main__':
    import os
    if os.path.exists('/tmp/s86/motion86.py') and not os.environ.get('POSE'):
        import motion86 as MO;clips,X,_=MO.build(R)
    else:
        clips={n:(np.array([0.,1.]),{b:(None,np.tile([0,0,0,1.],(2,1))) for b in R.order}) for n in ('idle','walk','turn','atk1','atk2','cast','hit','death')};X=dict(clips={n:dict(loop=1) for n in clips},chains=[],tails={},cols=[],kick={},reach={})
    X['paint']=dict(rim=.50,spec=.55,far=.92)
    # 금이 갈 때 얼굴에서 떨어지는 흰 조각 셋: 그림판의 빈 자리에 그린다
    def shards(img):
        A=np.dstack([img,np.full(img.shape[:2],255,np.uint8)]);e=~img.any(2);n=72;Q=[];H_,W_=e.shape;I=np.pad(e.astype(np.int32).cumsum(0).cumsum(1),((1,0),(1,0)))
        for y in range(4,H_-n-4,8):
            for x in range(W_-n-8,4,-8):
                if len(Q)<3 and I[y+n+8,x+n+8]-I[y,x+n+8]-I[y+n+8,x]+I[y,x]==(n+8)**2 and all(abs(x-u)>n+10 or abs(y-v)>n+10 for u,v in Q):Q.append((x,y))
            if len(Q)>=3:break
        from PIL import ImageDraw,ImageFilter
        SH=[[(.10,.62),(.22,.16),(.58,.05),(.93,.34),(.80,.88),(.44,.96)],[(.06,.30),(.46,.04),(.95,.20),(.72,.60),(.60,.97),(.26,.74)],[(.20,.06),(.72,.12),(.96,.52),(.66,.94),(.30,.86),(.04,.44)]];F=[]
        for (x,y),pl,ln in zip(Q,SH,([(.58,.05),(.50,.45),(.80,.88)],[(.06,.30),(.48,.42),(.72,.60)],[(.72,.12),(.46,.50),(.30,.86)])):
            k=4;N=n*k;m=Image.new('L',(N,N));ImageDraw.Draw(m).polygon([(a*(N-1),b*(N-1)) for a,b in pl],fill=255);yy,xx=np.mgrid[:N,:N]/N;c=np.array([238,224,216.])*(1.02-.20*yy-.10*xx)[...,None];im=Image.fromarray(np.clip(c,0,255).astype(np.uint8));d=ImageDraw.Draw(im);d.line([(a*N,b*N) for a,b in ln],fill=(120,96,96),width=k*2);inn=np.asarray(m.filter(ImageFilter.MinFilter(2*k*2+1)).filter(ImageFilter.GaussianBlur(k)),float)/255
            o=np.asarray(im,float)*(.52+.48*inn)[...,None];o=np.asarray(Image.fromarray(o.astype(np.uint8)).resize((n,n),Image.LANCZOS));al=np.asarray(m.resize((n,n),Image.LANCZOS));A[y:y+n,x:x+n,:3]=o;A[y-4:y+n+4,x-4:x+n+4,3]=0;A[y:y+n,x:x+n,3]=al;F.append([round(v,4) for v in (x/W_,y/H_,(x+n)/W_,(y+n)/H_)]+[1.,.24])
        X['feathers']=F;X['shed']={'death':[[.42,4,['head'],1,.45],[.60,2,['head'],1,.25]]};return A
    GL=dict(jkt=.12,hem=.12,slv=.12,cuf=.12,col=.14,trs=.08,sho=.55,boot=.6,sole=.3,hair=.20,fac=.10,iron=.85,zip=.8)
    for p in M.parts:
        if p['tag'] in('fac','ear'):p['sh']=1.26   # 빈 얼굴은 게임 거리에서도 희게
        elif p['tag'] in('hand','finger'):p['sh']=.90
        elif p['tag']=='hair':p['sh']=.74   # 밝은 결이 게임 거리에서 흰 머리처럼 보이지 않게
        elif p['tag'] in('jkt','hem','slv','cuf','col'):p['sh']=.90   # 남색 천으로 읽히게 바지보다 밝게
        elif p['tag']=='trs':p['sh']=.83
    r,D,K=finish(M,R,'/tmp/s86/out/root.glb',clips,X,size=(2048,1024),gloss=GL,lift=dict(fac=.93,iron=.80,crk=1.,hand=.7,finger=.7),cache='/tmp/s86/ao.npz',noself=('iron','crk'),tone=shards,png='/tmp/s86/atlas.png')
    print('면',M.tris(),'조각',len(M.parts),'화소/m',D,r)
