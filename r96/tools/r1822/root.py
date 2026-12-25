"""백의 안정화 감독 — 원화 조각 인형(카드). 묶음: 1 S, 2 SA 내지르기, 3 F, 4 FA 앞으로 치기, 5 B, 6 BA 뒤에서 치기, 7 H 젖힌 몸, 8 K 한 무릎 꿇기(SA 의 몸을 더 숙이고 내려앉힌 가상의 자리)"""
from paths22 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time
from joints import V as JV,WG,WGL,Z0,F9,B9,FAZ,BAZ
t0=time.time()
if os.environ.get('FAST'):      # 조각을 새로 다듬지 않고 가장 최근 것으로 동작만 빨리 본다
    import glob;D={}
    for f in sorted(glob.glob(OUT9+'/cache/*.pkl'),key=os.path.getmtime):n=os.path.basename(f).rsplit('_',1)[0];D[n]=f
    D={f'{n}_{v}':PCS.whole(n,pickle.load(open(D[f'{n}_{v}'],'rb'))) for v in PCS.JV for n in PCS.table(v) if f'{n}_{v}' in D}
else:D=PCS.allp()
print('조각',len(D),round(time.time()-t0,1),'초')
D={k:p for k,p in D.items() if k not in PCS.DROP}
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};VW['W']=VW['H']
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
VIS=('S','SA','F','FA','B','BA','H','K');SLOT={v:i+1 for i,v in enumerate(VIS)}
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
CHN=dict(c0=('sk',3),c1=('sk',3),c2=('sk',3),c3=('sk',3),vl=('sk',1),tp=('chest',2))
for n,(p,k) in CHN.items():C.chain(n,J[n],p,seg=k)
def pose(v):
    j=JV[v];o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50))
    for n in CHN:
        if n in j:o[n]=j[n]
    C.paint(v,**o)
for v in JV:
    if v!='S':C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));pose(v)
C.paint('W',wpn=(WG[0],tuple(WG[0][i]+(WG[1][i]-WG[0][i])/WGL for i in(0,1))))
# ================= 그림 =================
SC=dict(S=.92,F=.88,B=.86,SA=.84,FA=.82,BA=.82,H=.70)
def scale(n):
    p,v=n.rsplit('_',1);k=SC[v];return k*(.62 if p in('skT',) else .72 if p=='leg' else .80 if p[:5]=='thigh' else .92 if p=='skirt' else 1.12 if p=='head' else 1.)
def lift(im,g=.90,top=1.4):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
D['wpn_W']=D.pop('wpn_H')
def leg(n='thighR_S',a=(455,512),b=(466,768),r0=37,r1=31):
    """앞·뒤 원화가 빌려 쓰는 허벅지: 무릎 둘레의 들쭉날쭉한 가장자리를 둥근 다리 꼴로 깎는다"""
    p=dict(D[n]);im=p['im'].copy();yy,xx=np.mgrid[:im.shape[0],:im.shape[1]].astype(np.float32);xx+=p['x0'];yy+=p['y0'];d=np.array([b[0]-a[0],b[1]-a[1]],np.float32);L=float(d@d);t=np.clip(((xx-a[0])*d[0]+(yy-a[1])*d[1])/L,0,1);r=np.hypot(xx-a[0]-t*d[0],yy-a[1]-t*d[1])-(r0+(r1-r0)*t);im[...,3]=im[...,3]*np.clip(.5-r,0,1);k=np.clip(1-np.maximum(r+9,0)/9*.45,0,1);im[...,:3]=im[...,:3]*k[...,None];p['im']=im;return p
D['leg_S']=leg()
def scale_(n):return dict(wpn_W=.95,wpn_FA=.66,wpn_BA=.46).get(n) or scale(n)
def slash():
    """곤봉이 지나간 자리: 곤봉 원화를 자루 방향으로 잰 빛깔을 길게 끌고, 결마다 다른 길이로 갈라지게 한다(새 그림을 만들지 않는다)"""
    q=D['wpn_W'];im=q['im'].astype(np.float32);a,b=np.array(WG[0],float),np.array(WG[1],float);d=b-a;L=np.linalg.norm(d);d/=L;n=np.array([-d[1],d[0]]);H_,W_=200,64;rs=np.random.RandomState(5);u=np.linspace(.12,1.03,W_);P9=np.zeros((W_,3),np.float32);A9=np.zeros(W_,np.float32)
    for s in np.linspace(-9,9,13):
        x=(a[0]+d[0]*u*L+n[0]*s-q['x0']).astype(np.float32)[None];y=(a[1]+d[1]*u*L+n[1]*s-q['y0']).astype(np.float32)[None];c=cv2.remap(im,x,y,cv2.INTER_LINEAR)[0];P9+=c[:,:3]*c[:,3:]/255;A9+=c[:,3]/255
    P9/=np.maximum(A9[:,None],1.);k=np.interp(np.arange(W_),np.linspace(0,W_-1,15),rs.rand(15));k2=np.interp(np.arange(W_),np.linspace(0,W_-1,31),rs.rand(31));v=np.linspace(0,1,H_)[:,None];e=np.sin(np.pi*np.linspace(.02,.98,W_))**.55;ln=.45+.55*(.6*k+.4*k2)
    m=e*np.clip((ln-v)/.30,0,1)*(.55+.45*k2);c=np.repeat(P9[None],H_,0)*1.08+14;return np.clip(c,0,255),np.clip(m,0,1)
c_,m_=slash();at.put('slash',c_.astype(np.uint8),m_,lo=60)
C.put(D,scale_);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,slot=None,src=None,**k):
    n,src=src if isinstance(src,tuple) else (n,src);q=f'{n}_{src or v}';tv=slot or v;sv=src or v
    if q in D and sv!=tv and isinstance(W,dict) and len(W)==1:   # 다른 원화에서 빌린 조각: 깊이만큼 올려 둔 몫(보는 눈높이 18도)이 뼈가 도는 각도에 끌려가지 않게 미리 되돌린다
        b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(tv,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    if q in D:C.plate(q,sv,SLOT[tv],z,W,**{**dict(gs=20),**k})
# 깊이 순서(보는 쪽이 +). 옆모습: 오른쪽(곤봉 쥔 쪽)이 가깝다
def suit(v,Z,skip=(),src={},far=(),off={}):
    """한 원화의 몸 한 벌. src: 다른 원화에서 빌려 오는 조각, far: 그늘지게 할 먼 쪽"""
    def Q(n,W,**k):
        s=src.get(n) or ('W' if n=='wpn' and f'wpn_{v}' not in D else None)
        if n not in skip:P(n,v,Z[n],W,slot=v,src=s,**({'tint':.84} if n in far else {}),**({'off':off[n]} if n in off else {}),**k)
    Q('skT',['sk']+C.pc['c1']+C.pc['c2'],rel=3,p=3,eps=14)
    Q('skirt',['sk']+C.pc['c0']+C.pc['c1']+C.pc['c2']+C.pc['c3'],rel=5,p=3.2,eps=10,fz=.02,gs=17)
    if v in JV and 'tp' in JV[v]:Q('tat',C.pc['tp'],rel=2,p=3,eps=8,gs=15)
    Q('vial',{'vl0':1.},gs=16);Q('torso',{'chest':1.},fz=.05);Q('hips',{'hips':1.});Q('head',{'head':1.});Q('wpn',{'wpn':1.},tint=1.18)
    for s in 'RL':
        Q('arm'+s,{'arm'+s:1.},fz=.03);Q('fore'+s,{'fore'+s:1.},fz=.03);Q('hand'+s,{'hand'+s:1.},fz=.02);Q('thigh'+s,{'th'+s:1.},fz=.02);Q('shin'+s,{'sh'+s:1.},fz=.02);Q('foot'+s,{'ft'+s:1.})
FARL=('thighL','shinL','footL','armL','foreL','handL')
suit('S',Z0,far=FARL,src=dict(armL='F'));suit('SA',{**Z0,'tat':.11},far=('shinL','footL'));suit('H',{**Z0,'tat':.02},far=FARL,src=dict(handR='S',armL='F'))
suit('K',{**Z0,'tat':.11,'thighR':.02,'shinR':.04,'footR':.03},far=FARL,src={**{n:'SA' for n in('torso','hips','head','armR','foreR','handR','tat','skirt','skT','vial','thighR','shinR','footR','shinL','footL')},'thighL':'S','armL':'F','foreL':'S','handL':'S'})
TH=dict(thighR=('leg','S'),thighL=('leg','S'))      # 치마에 가려 거의 안 그려진 앞·뒤 허벅지는 S 의 것을 빌린다
suit('F',F9,src=TH,off=dict(thighR=(0,10),thighL=(65,10)));suit('FA',FAZ,skip=('tat',));suit('B',B9,src=TH,off=dict(thighR=(0,34),thighL=(65,36)));suit('BA',BAZ,src=TH,off=dict(thighR=(0,8),thighL=(65,10)))
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import boss_mo as MO,json
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.74,0,1)
    C.M.SET=SL;C.M.GLOW=np.zeros(len(P9));json.dump(C.M.tag,open(OUT9+'/tags.json','w'));K=Kin(C,[]);clips,meta=MO.all_clips(K);print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];sk=dict(w=9.6,c=4.6,g=0,wind=.7,gm=.3,max=17,up=.75,taper=.92,fl=.015)
    for n,q in [('c0',{**sk,'w':10.4,'max':14}),('c1',sk),('c2',{**sk,'w':9.0}),('c3',{**sk,'w':8.2,'c':3.9,'max':22,'wind':1.,'fl':.02}),('vl',dict(w=9.,c=2.0,g=0,wind=.3,gm=.5,max=34,up=.9,taper=1.,fl=0.)),('tp',dict(w=8.6,c=3.2,g=0,wind=.8,gm=.4,max=26,up=.8,taper=.95,fl=.02))]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in VIS}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2,3],k=.42,max=1.35,min=.55,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.26,17,.28),('armR',.24,11,.26),('armL',.26,10,.26),('foreR',.16,10,.24),('foreL',.18,9,.24),('wpn',.14,10,.24))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.42,grow=['wpn','chest'],wind=dict(idle=.6,walk=1.1,death=.15,burst=1.7)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'))
    u9=lambda t:r4((np.array(R.T['wpn'])-np.array(R.J['wpn']))*t);uv=r4([*at.uv('slash',.03,0.),*at.uv('slash',.97,1.)])
    X['blade']=dict(b='wpn',p=u9(.12),q=u9(1.03*WGL),window=.085,cap=.42,only=1,soft=dict(atk1=.001,atk2=.72,cast=.5,idle=.001,walk=.001,hit=.001,death=.001),head=[1.06,1.04,.98],tail=[.60,.55,.52],strands=[dict(uv=uv,v=[.30,1.0],w=[.80,1.0],len=1.,a=.95),dict(uv=uv,v=[.05,.55],w=[.50,.72],len=.7,a=.45)])      # 곤봉이 빠르게 지나간 자리에 옅게 남는 붓결
    X['reach']={n:r4((R.T[n]-R.J[n])*(WGL if n=='wpn' else 1.)) for n in ['wpn','handR','handL']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
