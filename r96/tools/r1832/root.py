"""대수문장 04 — 원화 조각 인형(카드). 묶음: 1 S, 2 SR 치켜듦, 3 SA 내려침, 4 F, 5 FR 낮게 감음, 6 FA 앞으로 내려침, 7 B, 8 BR, 9 BA, 10 옆 다리, 11 앞 다리, 12 뒤 다리(다리는 원화가 바뀌어도 그대로 서 있게 따로 묶는다)"""
from paths32 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time
from joints import V as JV,WG,WGL,WLEN,Z0,ZR,ZA,F9,B9,FAZ,BAZ,BRZ,CORE,EYE
t0=time.time()
if os.environ.get('FAST'):      # 조각을 새로 다듬지 않고 가장 최근 것으로 동작만 빨리 본다
    import glob;D={}
    for f in sorted(glob.glob(OUT9+'/cache/*.pkl'),key=os.path.getmtime):n=os.path.basename(f).rsplit('_',1)[0];D[n]=f
    D={f'{n}_{v}':PCS.calm(n,PCS.whole(n,pickle.load(open(D[f'{n}_{v}'],'rb')))) for v,n in [*((v,n) for v in PCS.JV for n in PCS.table(v)),('W','wpn')] if f'{n}_{v}' in D}
else:D=PCS.allp()
print('조각',len(D),round(time.time()-t0,1),'초')
for k_,p_ in D.items():      # 볼록함을 눌러 앞뒤 순서가 볼록한 몸통에 묻히지 않게
    f_=.60 if k_[:5]=='torso' else .45 if k_[:3]=='wpn' else .75 if k_[:4] in('head','padR','padL','thig') else 1.
    if f_<1:p_['h']=p_['h']*f_
D={k:p for k,p in D.items() if k not in PCS.DROP}
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};VW['W']=View(352./WGL,400,300);VW['SL']=VW['S'];VW['FL']=VW['F'];VW['BT']=VW['F'];VW['BL']=VW['F']
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
VIS=('S','SR','SA','F','FR','FA','B','BR','BA','LS','LF','LB');SLOT={v:i+1 for i,v in enumerate(VIS)}
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
up=lambda v,q:(q,(q[0],q[1]-60*JV[v]['PX']/350))
def body(v):
    j=JV[v];o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'])
    for s in 'RL':
        o['pd'+s]=j['pd'+s];o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    if v in CORE:o['glo']=o['drk']=up(v,CORE[v][0])
    if v in EYE:o['dre']=up(v,EYE[v][0])
    return o
b0=body('S');PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',pdR='chest',armR='chest',foreR='armR',handR='foreR',wpn='handR',pdL='chest',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL',glo='chest',drk='chest',dre='head')
for n,p in PAR.items():B(n,*b0[n],p)
C.paint('W',wpn=WG);_a,_o=C.mat('W','wpn');_c=VW['W']((283.5,276.5));_r=R.J['wpn'][:2]+R2(-_a)@(_c-_o);B('tick',_r,_r+np.array([0,.13]),'wpn',m=True);C.pt['W']['tick']=(_c,_c+np.array([0,.13]))
B('sk',J['hip'],(J['hip'][0],J['hip'][1]+50),'hips')
CHN=dict(c0=('sk',3),c1=('sk',3),c2=('sk',3),c3=('sk',3),pR=('pdR',2),pL=('pdL',2))
for n,(p,k) in CHN.items():C.chain(n,J[n],p,seg=k)
def pose(v):
    j=JV[v];o=body(v);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50))
    for n in CHN:
        if n in j:o[n]=j[n]
    C.paint(v,**o)
for v in JV:
    if v!='S':C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));pose(v)
# 빌려 다는 다리의 자리: 옆은 S 의 앞다리를 두 다리에, 앞은 F 의 오른다리를 거울로 왼다리에, 뒤 허벅지는 F 것을 치마 속에
js,jf=JV['S'],JV['F'];mx=lambda p:(2*jf['cx']-p[0],p[1])
C.paint('SL',thR=(js['hpL'],js['knL']),shR=(js['knL'],js['anL']),ftR=(js['anL'],js['toL']))
C.paint('FL',thL=(mx(jf['hpR']),mx(jf['knR'])),shL=(mx(jf['knR']),mx(jf['anR'])),ftL=(mx(jf['anR']),mx(jf['toR'])))
C.paint('BT',thR=(jf['hpR'],jf['knR']),thL=(jf['hpR'],jf['knR']))
# ================= 그림 =================
SC=dict(S=.90,F=.86,B=.92,SR=.66,SA=.76,FR=.62,FA=.66,BR=.70,BA=.70,W=1.0)
def scale(n):
    p,v=n.rsplit('_',1);return dict(wpn_FA=.62,tick_W=1.3).get(n) or SC[v]*(.80 if p in('skirt','pan') else 1.15 if p in('head','glo','drk','dre') else .84 if p in('thighR','thighL','shinL','shinR') else .92 if p[:3]=='arm' else 1.)
def lift(im,g=.88,top=1.45):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
def vivid(im,k=1.5):
    """게임의 한지빛 거르개를 지나면 푸른 눈빛과 남보라 천이 잿빛 갈색으로 가라앉는다: 푸른 기가 도는 자리만 골라 빛깔을 짙게, 밝은 푸른 빛(눈·갈빗대 사이)은 더 밝게"""
    c=im[...,:3].astype(np.float32);l=L_(c)[...,None];b=np.clip((c[...,2]-np.maximum(c[...,0],c[...,1]*.98)-5)/34,0,1)[...,None];q=l+(c-l)*k;q[...,2]*=1.10;q[...,0]*=.90;h=np.clip((c[...,2]-c[...,0]-46)/50,0,1)[...,None]*np.clip((l-60)/60,0,1);q=q*(1+.42*h)+np.array([-10,26,46],np.float32)*h;o=im.copy();o[...,:3]=np.clip(c+(q-c)*b+.5,0,255).astype(im.dtype);return o
L_=lambda c:c@np.array([.30,.59,.11],np.float32)
def make9(a,m,PX):
    ys,xs=np.where(m);y0,y1,x0,x1=ys.min()-3,ys.max()+4,xs.min()-3,xs.max()+4;im=a[y0:y1,x0:x1].copy();al=cv2.GaussianBlur(m[y0:y1,x0:x1].astype(np.float32),(0,0),.8);im[...,3]=np.clip(al*1.4-.2,0,1)*255;return dict(PX=PX,x0=x0,y0=y0,im=im,h=np.zeros(al.shape,np.float32),u=np.zeros(al.shape,np.float32))
def oval(v,n,f,E=CORE,part='torso',src=None):
    """몸 그림에서 빛나는 자리만 오려 밝히거나(glo) 끈(drk dre) 덧판"""
    (cx,cy),rx,ry=E[v];a=PCS.pic(v);H,W=a.shape[:2];yy,xx=np.mgrid[0:H,0:W];d=np.hypot((xx-cx)/rx,(yy-cy)/ry);wob=1+.10*np.sin(np.arctan2(yy-cy,xx-cx)*5+1)+.06*np.sin(np.arctan2(yy-cy,xx-cx)*9);m=PCS.lab(v,part)&(d<wob);m=cv2.erode(m.astype(np.uint8),np.ones((3,3),np.uint8))>0;q=make9(a,m,JV[v]['PX']);q['im'][...,:3]=np.clip(f(q['im'][...,:3]),0,255);t=D[f'{part}_{v}'];h=np.zeros((H+400,W+400),np.float32);h[t['y0']+200:t['y0']+200+t['h'].shape[0],t['x0']+200:t['x0']+200+t['h'].shape[1]]=t['h'];q['h']=h[q['y0']+200:q['y0']+200+q['h'].shape[0],q['x0']+200:q['x0']+200+q['h'].shape[1]].copy();D[f'{n}_{v}']=q
GLOV,DRKV,DREV=('S','SR','F','FR','FA'),('S','F'),('S','F')
blue=lambda c:np.clip((c[...,2]-c[...,0]-18)/60,0,1)      # 푸른 빛이 도는 자리(갈빗대 사이)만 고른다
for v in GLOV:oval(v,'glo',lambda c:c*(1-.62*blue(c)[...,None]*.6)+np.array([120,196,255],np.float32)*(.52*blue(c)*(.5+.5*np.clip(L_(c)/110,0,1)))[...,None]+c*.06)
for v in DRKV:oval(v,'drk',lambda c:np.clip(np.minimum(L_(c),78)[...,None]*np.array([.62,.60,.72],np.float32)*(1-.35*blue(c)[...,None]),0,255))
for v in DREV:oval(v,'dre',lambda c:np.clip(np.minimum(L_(c),84)[...,None]*np.array([.60,.58,.70],np.float32)*(1-.45*blue(c)[...,None]),0,255),EYE,'head')
import wpiece as WP
D['tick_W']=WP.needle()
def slash():
    """철퇴가 지나간 자리: 철퇴 원화를 자루 방향으로 잰 빛깔을 길게 끌고, 결마다 다른 길이로 갈라지게 한다(새 그림을 만들지 않는다)"""
    q=D['wpn_W'];im=q['im'].astype(np.float32);a,b=np.array(WG[0],float),np.array(WG[1],float);d=b-a;L=np.linalg.norm(d);d/=L;n=np.array([-d[1],d[0]]);H_,W_=200,64;rs=np.random.RandomState(5);u=np.linspace(.62,1.50,W_);P9=np.zeros((W_,3),np.float32);A9=np.zeros(W_,np.float32)
    for s in np.linspace(-26,26,17):
        x=(a[0]+d[0]*u*L+n[0]*s-q['x0']).astype(np.float32)[None];y=(a[1]+d[1]*u*L+n[1]*s-q['y0']).astype(np.float32)[None];c=cv2.remap(im,x,y,cv2.INTER_LINEAR)[0];P9+=c[:,:3]*c[:,3:]/255;A9+=c[:,3]/255
    P9/=np.maximum(A9[:,None],1.);P9=np.where(A9[:,None]>.5,P9,np.array([92,84,112]));k=np.interp(np.arange(W_),np.linspace(0,W_-1,13),rs.rand(13));k2=np.interp(np.arange(W_),np.linspace(0,W_-1,29),rs.rand(29));v=np.linspace(0,1,H_)[:,None];e=np.sin(np.pi*np.linspace(.03,.97,W_))**.55;ln=.42+.58*(.6*k+.4*k2)
    m=e*np.clip((ln-v)/.30,0,1)*(.50+.50*k2);c=np.repeat(P9[None],H_,0)*1.25+16;return np.clip(c,0,255),np.clip(m,0,1)
c_,m_=slash();at.put('slash',c_.astype(np.uint8),m_,lo=60)
USED=set()
def P(n,v,z,W,slot=None,src=None,tv=None,piece=None,**k):
    """n 조각을 v 묶음에. src: 그림을 가져온 원화의 자세, tv: 깊이 몫을 되돌릴 때 기준으로 삼을 원화"""
    sv=src or v;q=piece or f'{n}_{sv}'
    if q not in D:return
    tv=tv or v
    if sv!=tv and isinstance(W,dict) and len(W)==1:   # 빌린 조각: 깊이만큼 올려 둔 몫(보는 눈높이 18도)이 뼈가 도는 각도에 끌려가지 않게 미리 되돌린다
        b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(tv,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    USED.add(q);TODO.append((q,sv,SLOT[slot or v],z,W,{**dict(gs=20),**k}))
TODO=[]
def suit(v,Z,skip=(),src={},far=(),tint={}):
    """한 원화의 윗몸 한 벌. src: 다른 원화에서 빌려 오는 조각, far: 그늘지게 할 먼 쪽"""
    def Q(n,W,**k):
        s=src.get(n) or ('W' if n in('wpn','tick') and f'wpn_{v}' not in D else None)
        if n=='tick' and s!='W':return
        if n not in skip and f'{n}_{s or v}' in D:P(n,v,Z['wpn']+.046 if n=='tick' else Z[n],W,src=s,**{**({'tint':.82} if n in far else {}),**({'tint':tint[n]} if n in tint else {}),**k})
    ch=['sk']+C.pc['c0']+C.pc['c1']+C.pc['c2']+C.pc['c3']
    Q('skirt',ch,rel=5,p=3.2,eps=10,fz=.02,gs=19);Q('pan',ch,rel=5,p=3.2,eps=10,fz=.02,gs=18)
    Q('torso',['hips','spine','chest'],rel=4,p=3.2,eps=12,fz=.05,gs=18);Q('head',{'head':1.},gs=17);Q('wpn',{'wpn':1.},gs=22,tint=1.06);Q('tick',{'tick':1.},gs=12,tint=1.12)
    for s in 'RL':
        Q('pad'+s,{'pd'+s:1.},gs=18);Q('pen'+s,C.pc['p'+s],rel=2,p=3,eps=6,gs=15);Q('arm'+s,{'arm'+s:1.},fz=.03);Q('fore'+s,{'fore'+s:1.},fz=.03);Q('hand'+s,{'hand'+s:1.},fz=.02,gs=16)
    e=Z['torso']
    if f'glo_{v}' in D:P('glo',v,e+.014,{'glo':1.},gs=13)
    if f'drk_{v}' in D:P('drk',v,e+.022,{'drk':1.},gs=14)
    if f'dre_{v}' in D:P('dre',v,Z['head']+.012,{'dre':1.},gs=12)
FARL=('armL','foreL','handL','padL','penL')
suit('S',Z0,far=FARL);suit('SR',ZR,far=FARL);suit('SA',ZA,far=('armL','foreL','handL','padL','penL'))
suit('F',F9);suit('FR',F9,src=dict(skirt='F'));suit('FA',FAZ,tint=dict(wpn=1.0));suit('B',B9);suit('BR',BRZ);suit('BA',BAZ)
# 내려치는 옆 원화는 팔이 가슴을 다 가린다: 팔이 들리면 드러나는 가슴은 선 원화의 것(갈빗대 사이 푸른 빛까지)을 밑에 깐다
P('torso','SA',.004,['hips','spine','chest'],src='S',rel=4,p=3.2,eps=12,fz=.02,gs=20,kh=.35)
P('glo','SA',.050,{'glo':1.},src='S',gs=14)
# 앞으로 내려친 원화는 두 팔과 철퇴가 배와 골반을 가린다: 드러나는 자리에 선 앞 원화의 배 갑옷과 앞자락을 밑에 깐다
P('torso','FA',FAZ['torso']-.045,['hips','spine','chest'],src='F',rel=4,p=3.2,eps=12,fz=.02,gs=20,kh=.35)
P('pan','FA',FAZ['pan'],['sk']+C.pc['c1'],src='F',rel=5,p=3.2,eps=12,fz=.02,gs=19)
P('skirt','S',Z0['skB'],['sk']+C.pc['c0']+C.pc['c1']+C.pc['c2']+C.pc['c3'],rel=5,p=3.2,eps=10,gs=26,tint=.40,off=(46,-10))      # 치마 안쪽: 다리가 벌어진 사이로 보이는 어두운 뒷자락
for s in 'RL':
    sv='SL' if s=='R' else 'S'
    for p,b in(('thigh','th'),('shin','sh'),('foot','ft')):
        P(p+s,'LS',Z0[p+s],{b+s:1.},slot='LS',src=sv,tv='S',piece=f'{p}L_S',tint=.98 if s=='R' else .80,gs=21)
        if s=='R':P(p+s,'LF',F9[p+s],{b+s:1.},slot='LF',src='F',tv='F',piece=f'{p}R_F',gs=21)
        else:
            q=D[f'{p}R_F'];P(p+s,'LF',F9[p+s],{b+s:1.},slot='LF',src='FL',tv='F',piece=f'{p}R_F',flip=True,off=(2*jf['cx']-2*q['x0']-q['im'].shape[1],0),tint=.90,gs=21)
        if p=='thigh':P(p+s,'LB',B9[p+s],{b+s:1.},slot='LB',src='BT',tv='B',piece='thighR_F',tint=.55,gs=24)
        else:P(p+s,'LB',B9[p+s],{b+s:1.},slot='LB',src='B',tv='B',piece=f'{p}{s}_B',gs=21)
D={k:p for k,p in D.items() if k in USED};C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=vivid(lift(at.im));print('atlas',at.W,at.H,'조각',len(D))
for q,sv,sl,z,W,k in TODO:C.plate(q,sv,sl,z,W,**k)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import boss_mo as MO,json
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.74,0,1)
    C.M.SET=SL;C.M.GLOW=np.zeros(len(P9));json.dump(C.M.tag,open(OUT9+'/tags.json','w'));K=Kin(C,[]);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];sk=dict(w=9.0,c=4.6,g=0,wind=.6,gm=.3,max=17,up=.75,taper=.92,fl=.012);pn=dict(w=7.2,c=1.9,g=0,wind=.35,gm=.7,max=24,up=1.,taper=1.,fl=0.)
    for n,q in [('c0',{**sk,'w':9.8,'max':14}),('c1',sk),('c2',{**sk,'w':8.4}),('c3',{**sk,'w':7.6,'c':3.9,'max':22,'wind':.9,'fl':.016}),('pR',pn),('pL',{**pn,'w':6.7})]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in JV}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2,3],k=.42,max=1.35,min=.55,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.08,13,.40),('chest',.13,13,.38),('neck',-.08,14,.34),('head',-.20,15,.30),('pdR',.20,12,.26),('pdL',.20,11,.26),('armR',.14,10,.30),('armL',.18,9,.28),('foreR',.10,9,.28),('foreL',.14,9,.26),('wpn',.08,9,.28))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.42,grow=['wpn','chest','glo','drk','dre'],wind=dict(idle=.6,walk=1.,death=.15,burst=1.5)),paint=dict(puppet=1,card=1),foot=dict(p=[.10,-.20,.02],y=.22,l=.24,w=.17),names=dict(footL='ftL',footR='ftR'))
    u9=lambda t:r4((np.array(R.T['wpn'])-np.array(R.J['wpn']))*t);uv=r4([*at.uv('slash',.03,0.),*at.uv('slash',.97,1.)])
    X['blade']=dict(b='wpn',p=u9(.62),q=u9(1.50),window=.095,cap=.42,only=1,soft=dict(atk1=.001,atk2=.001,cast=.5,idle=.001,walk=.001,hit=.001,death=.001),head=[1.04,1.02,1.0],tail=[.56,.52,.62],strands=[dict(uv=uv,v=[.30,1.0],w=[.80,1.0],len=1.,a=.95),dict(uv=uv,v=[.05,.55],w=[.50,.72],len=.7,a=.45)])      # 철퇴 머리가 빠르게 지나간 자리에 옅게 남는 붓결
    X['reach']={n:r4((R.T[n]-R.J[n])*(1.35 if n=='wpn' else 1.)) for n in ['wpn','handR','handL']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
