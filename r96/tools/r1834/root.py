"""망각 묘지기 — 원화 조각 인형(카드). 묶음: 1 S 선 옆, 2 SR 머리 뒤로 든 옆, 3 SA 내려찍는 옆, 4 SG 웅크린 옆, 5 SC 두 손으로 든 옆, 6 F, 7 FR 든 앞, 8 FA 찍는 앞, 9 FC 두 손으로 든 앞, 10 FS 낮은 앞, 11 B, 12 BR 든 뒤, 13 BA 뻗은 뒤, 14 BS 낮은 뒤, 15 BC 두 손으로 든 뒤.
지팡이(wpn)·방패(shd)는 각각 뼈 하나에 통째로 붙은 한 장이라 휘지 않는다. msk = 두건 속 얼굴빛, glo = 초승달을 밝히는 덧판."""
from paths34 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time,json
import joints as JT
from joints import V as JV,Z as ZT,PROP,SHD,BASE,PW,T18
t0=time.time()
def pieces():
    if os.environ.get('FAST'):
        import glob;D={}
        for f in sorted(glob.glob(OUT9+'/cache/*.pkl'),key=os.path.getmtime):n=os.path.basename(f).rsplit('_',1)[0];D[n]=f
        D={f'{n}_{v}':PCS.whole(n,pickle.load(open(D[f'{n}_{v}'],'rb'))) for v in [*PCS.JV,*PCS.PROPS] for n in PCS.table(v) if f'{n}_{v}' in D and f'{n}_{v}' not in PCS.DROP}
    else:D=PCS.allp()
    for v in PCS.JV:      # 허리 이음: 몸통 밑으로 덧댄 속은 치마 그림 위에 남기지 않아 둥근 밑단 금이 보이지 않게 한다(굽을 때 벌어지는 틈은 치마 윗속이 뒤에서 받친다)
        if f'torso_{v}' not in D or f'skirt_{v}' not in D:continue
        q=D[f'torso_{v}']=dict(D[f'torso_{v}']);im=q['im']=q['im'].copy();h_,w_=im.shape[:2];Y,X=np.mgrid[:h_,:w_];Y=np.clip(Y+q['y0'],0,1023);X=np.clip(X+q['x0'],0,1023);t=PCS.lab(v,'torso');k=(PCS.lab(v,'skirt')&(PCS.edt(~t)>.5))[Y,X];im[...,3]=np.where(k,0,im[...,3])
    q=D['wpn_FA']=dict(D['wpn_FA']);im=q['im']=q['im'].copy();L=PCS.cv2.GaussianBlur((im[...,:3].astype(np.float32)@np.array([.3,.59,.11],np.float32)),(0,0),1.6);m=((L>58)&(im[...,3]>120)).astype(np.uint8);m=PCS.cv2.morphologyEx(np.pad(m,30),PCS.cv2.MORPH_CLOSE,PCS.EL_(9))[30:-30,30:-30];m=PCS.cv2.morphologyEx(m,PCS.cv2.MORPH_OPEN,PCS.EL_(4));m=PCS.cv2.dilate(m,PCS.EL_(3));im[...,3]=np.minimum(im[...,3],PCS.cv2.GaussianBlur(m.astype(np.float32),(0,0),1.)*255)      # 초승달 둘레에 묻어 온 옷 부스러기를 뗀다
    q=D['skirt_FC']=dict(D['skirt_F']);im=q['im']=q['im'].copy();w=PCS.poly([(x-q['x0'],y-q['y0']) for x,y in[(260,430),(420,430),(425,505),(402,538),(408,548),(378,590),(385,602),(350,640),(356,654),(320,692),(300,708),(260,708)]],im.shape[:2])>.5;d=PCS.edt(~w);im[...,3]=np.where(w,0,im[...,3]);im[...,:3]=im[...,:3]*np.clip(d/3.5,.25,1)[...,None]      # 두 팔을 든 앞모습: 소매 뒤에 가렸던 옷자락 귀퉁이를 비스듬히 잘라 낸다
    q=D['skirt_S']=dict(D['skirt_S']);im=q['im']=q['im'].copy();w=PCS.poly([(x-q['x0'],y-q['y0']) for x,y in[(622,536),(664,536),(680,710),(642,710),(630,640)]],im.shape[:2])>.5;c=im[...,:3];L=c@np.array([.299,.587,.114],np.float32);k=PCS.cv2.GaussianBlur((w&(c[...,1]-c[...,0]>3)).astype(np.float32),(0,0),2.)[...,None].clip(0,.5)*2;im[...,:3]=c*(1-k)+(L[...,None]*.46*np.array([.95,.96,1.12],np.float32))*k      # 치마 오른쪽 가에 묻어 온 방패의 하늘빛을 옷빛으로 돌린다
    q=D['skirt_SC']=dict(D['skirt_S']);im=q['im']=q['im'].copy();w=PCS.poly([(x-q['x0'],y-q['y0']) for x,y in[(380,440),(531,440),(527,470),(515,492),(519,506),(502,524),(506,538),(487,552),(491,566),(474,580),(479,594),(459,603),(447,615),(428,617),(400,628),(380,632)]],im.shape[:2])>.5;d=PCS.edt(~w);im[...,3]=np.where(w,0,im[...,3]);im[...,:3]=im[...,:3]*np.clip(d/4,.25,1)[...,None]      # 두 손으로 든 옆모습은 망토가 없다: 창대 뒤를 메운 천을 원화 옷자락 금대로 도로 잘라 낸다
    q=D['armR_SC']=dict(D['armR_SA']);im=q['im']=q['im'].copy();h_,w_=im.shape[:2];Y,X=np.mgrid[:h_,:w_];(ax_,ay_),(bx_,by_)=JV['SA']['shR'],JV['SA']['elR'];t=((X+q['x0']-ax_)*(bx_-ax_)+(Y+q['y0']-ay_)*(by_-ay_))/((bx_-ax_)**2+(by_-ay_)**2);im[...,:3]=im[...,:3]*np.clip(.22+.78*(t+.05)/.5,.22,1)[...,None]      # 어깨 끝은 옷 그늘에서 나오는 것처럼 어둡게
    for k in [k for k in D if k[:5]=='head_' and 'msk' in D[k]]:D['msk_'+k[5:]]=PCS.lamp(D[k],k[5:],'msk_'+k[5:])
    return D
def rigging(at=None):
    """뼈대와 원화마다의 뼈 자리"""
    VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in {**JV,**PCS.JV}.items()}
    VW.update(CW=View(441.,341,970),CG=View(441.,341,970),CM=View(441.,561,970),CN=View(441.,561,970),D=View(473.,703,970),FD=View(353.,637,970),BD=View(330.,312,970))
    for a,cx in(('XA',510),('XL',510),('XM',1023-510)):w=View(372/1.35,cx,970);w.PY=372*math.cos(EL)/1.10;VW[a]=w      # 다시 단 팔: 내지른 팔 원화를 길이 1.35배로 쓴다
    C=Card(VW,at);B=C.bone;R=C.R;J=JV['S'];R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
    ax=lambda w,t0_,t1_:tuple(tuple(w[0][i]+(w[1][i]-w[0][i])*t for i in(0,1)) for t in(t0_,t1_))
    def body(j):
        o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),shd=j['shd'],wpn=j['wpn'],glo=ax(j['wpn'],.80,1.))
        if 'msk' in j:o['msk']=j['msk']
        for s in 'RL':o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
        return o
    b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',msk='head',armR='chest',foreR='armR',handR='foreR',wpn='handR',glo='wpn',armL='chest',foreL='armL',handL='foreL',shd='root',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
    for n,p in PAR.items():B(n,*b0[n],p)
    B('sk',J['hip'],(J['hip'][0],J['hip'][1]+50),'hips');CHN=dict(c0=('sk',3),c1=('sk',3),c2=('sk',3),c3=('sk',3),cp=('chest',2))
    for n,(p,k) in CHN.items():C.chain(n,J[n],p,seg=k)
    for v,j in JV.items():
        if v=='S':continue
        C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50));o.update({n:j[n] for n in CHN if n in j});C.paint(v,**o)
    a=((341.,345.),(289.,62.));m=tuple((x+220,y) for x,y in a)
    for v,w in(('CW',a),('CG',a),('CM',m),('CN',m)):C.paint(v,wpn=w,glo=ax(w,.80,1.))
    C.paint('D',shd=((703,500),(703,290)));C.paint('FD',shd=((637,618),(637,408)));C.paint('BD',shd=((312,583),(312,373)))
    q=PCS.JV['SA'];a9=lambda s:{'arm'+s:(q['shR'],q['elR']),'fore'+s:(q['elR'],q['wrR']),'hand'+s:(q['wrR'],q['tpR'])};C.paint('XA',**a9('R'));C.paint('XL',**a9('L'));q=PCS.JV['SAm'];C.paint('XM',**a9('R'))
    q=PCS.JV['Fm'];C.paint('Fm',thR=(q['hpL'],q['knL']),shR=(q['knL'],q['anL']),ftR=(q['anL'],q['toL']));q=PCS.JV['W2'];C.paint('W2',thL=(q['hpL'],q['knL']),thR=(q['hpL'],q['knL']));return C,VW
VIS=('S','SR','SA','SG','SC','F','FR','FA','FC','FS','B','BR','BA','BS','BC');SLOT={v:i+1 for i,v in enumerate(VIS)}
SC=dict(S=.76,SR=.68,SA=.66,SG=.70,F=.74,FR=.68,FA=.62,B=.70,BR=.64,BA=.62,SAm=.66,FC=.74,Fm=.72,W2=.60,CW=.74,CM=.74,CG=.80,CN=.80,D=.66,FD=.90,BD=.90)
def scale(n):p,v=n.rsplit('_',1);v={'armR_SC':'SA','skirt_SC':'S'}.get(n,v);return SC[v]*(.86 if n=='skirt_SC' else 1.)*(.92 if p=='skirt' else 1.18 if p in('head','msk') else 1.)
def lift(im,g=.86,top=1.55):
    """게임의 어두운 방에서 남빛 천이 가라앉지 않게 중간 어둠을 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
TINT=float(os.environ.get('TINT','.80'));GAM=float(os.environ.get('GAM','.22'))
if __name__=='__main__':
    D=pieces();print('조각',len(D),round(time.time()-t0,1),'초');at=Atlas(2048,2400,3);C,VW=rigging(at);R=C.R;GL=[]
    q=D['wpn_CW'];im=q['im'].astype(np.float32)      # 지나간 자리의 붓결: 초승달 원화의 빛깔을 길게 끈다
    H_,W_=200,64;rs=np.random.RandomState(5);ys=np.linspace(6,150,W_);P9=np.zeros((W_,3),np.float32)
    for i,y in enumerate(ys):r=im[int(y)];a=r[:,3]>120;P9[i]=r[a,:3].mean(0) if a.any() else 60
    k=np.interp(np.arange(W_),np.linspace(0,W_-1,15),rs.rand(15));k2=np.interp(np.arange(W_),np.linspace(0,W_-1,31),rs.rand(31));v=np.linspace(0,1,H_)[:,None];e=np.sin(np.pi*np.linspace(.02,.98,W_))**.55;ln=.45+.55*(.6*k+.4*k2);at.put('slash',np.clip(np.repeat(P9[None],H_,0)*1.12+18,0,255).astype(np.uint8),np.clip(e*np.clip((ln-v)/.30,0,1)*(.55+.45*k2),0,1),lo=60)
    C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=lift(at.im[:H_]);at.H=H_;print('atlas',at.W,at.H)
    def P(n,tv,W,sv=None,art=None,z=None,glow=0.,**k):
        """조각 n: tv 묶음(자리), sv 뼈 자리를 읽을 원화, art 그림 이름"""
        sv=sv or tv;q=art or f'{n}_{sv}'
        if q not in D:return
        z=ZT[tv][n] if z is None else z
        if sv!=tv and isinstance(W,dict) and len(W)==1:      # 빌린 조각: 깊이만큼 올려 둔 몫이 뼈가 도는 각도에 끌려가지 않게 미리 되돌린다
            b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(tv,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
        n0=C.M.n;C.plate(q,sv,SLOT[tv],z,W,**{**dict(gs=22),**k});GL.append((n0,C.M.n,glow))
    pc=C.pc
    for v in VIS:
        b=BASE.get(v,v);dup=v in BASE;fz9=.05;side=v[0]=='S';g=1.35 if dup else 1.;src=lambda n:b
        P('skirt',v,['sk']+pc['c0']+pc['c1']+pc['c2']+pc['c3'],b,art={'FC':'skirt_FC','SC':'skirt_SC'}.get(v),rel=5,p=3.2,eps=10,fz=.02,gs=20*g)
        if b in('S','SR'):
            if v!='SC':P('cape',v,pc['cp'],b,rel=2,p=3,eps=8,gs=20*g)
            P('torso',v,{'chest':1.},b,fz=fz9,gs=22*g)
        elif 'cp' in JV[b]:P('torso',v,['chest']+pc['cp'],b,rad=dict(chest=2.1),rel=4,p=4,eps=8,fz=fz9,gs=22*g)
        else:P('torso',v,{'chest':1.},b,fz=fz9,gs=22*g)
        P('head',v,{'head':1.},b,gs=20*g)
        if v[0]!='B':P('msk',v,{'msk':1.},b,glow=.42,gs=14)
        # 팔
        sl=['armR','foreR']
        if v in('S','F','FR','B','BR'):P('armR',v,sl,rel=2,p=3,eps=9,gs=18);P('foreR',v,{'foreR':1.},gs=18);P('handR',v,{'handR':1.},gs=16)
        elif v in('SR','SA','SG','BA'):P('armR',v,{'armR':1.},gs=18);P('foreR',v,{'foreR':1.},gs=18);P('handR',v,{'handR':1.},gs=16)
        elif v=='FA':P('armR',v,{'armR':1.},gs=18);P('handR',v,{'handR':1.},gs=18)
        elif v in('SC','BS','BC'):[P(n,v,{n:1.},'XA',art=n+('_SC' if (n,v)==('armR','SC') else '_SA'),gs=18) for n in('armR','foreR','handR')]
        else:[P(n,v,{n:1.},'XM',art=n+'_SAm',gs=18) for n in('armR','foreR','handR')]
        if v in('SC','SR','SG','FC','BC'):[P(n+'L',v,{n+'L':1.},'XL',art=f'{n}R_SA',gs=18,tint=.80 if v[0]=='S' else .92) for n in('arm','fore','hand')]
        if b=='BR':P('armL',v,['armL','foreL'],b,rel=2,p=3,eps=9,gs=20)
        if v=='BA':P('armL',v,{'chest':1.},b,art='armL_BA',z=.055,gs=20)
        # 다리
        far=dict(tint=.93) if side else {}
        if b in('S','F','B'):P('thighR',v,{'thR':1.},'W2',art='thighL_W2',gs=26);P('thighL',v,{'thL':1.},'W2',art='thighL_W2',gs=26,**far)
        else:P('thighL',v,{'thL':1.},b,gs=20)
        lk=dict(gs=20)
        if b=='F':P('shinR',v,{'shR':1.},'Fm',art='shinL_Fm',**lk);P('footR',v,{'ftR':1.},'Fm',art='footL_Fm',**lk)
        else:P('shinR',v,{'shR':1.},b,**lk);P('footR',v,{'ftR':1.},b,**lk)
        P('shinL',v,{'shL':1.},b,**lk,**far);P('footL',v,{'ftL':1.},b,**lk,**far)
        if v=='FA':P('shinL',v,{'shL':1.},'FR',art='shinL_FR',z=-.15,**lk)
        # 지팡이·방패
        if v=='FA':P('wpn',v,{'wpn':1.},gs=24,glow=.10)
        else:pr=PROP[v];P('wpn',v,{'wpn':1.},pr,gs=26,tint=1.12,glow=.10);P('glo',v,{'glo':1.},'CG' if pr=='CW' else 'CN',gs=18,tint=1.2,glow=.30)
        P('shd',v,{'shd':1.},SHD[v],gs=26,tint=1.08,glow=.08)
    print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
    import boss_mo as MO
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*TINT,0,1)
    C.M.SET=SL;G=np.zeros(len(P9))
    for a,b,g in GL:G[a:b]=g
    C.M.GLOW=G;json.dump(C.M.tag,open(OUT9+'/tags.json','w'));clips,meta=MO.all_clips(C);print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];sk=dict(w=9.0,c=4.6,g=0,wind=.7,gm=.3,max=17,up=.75,taper=.92,fl=.015)
    for n,q in [('c0',{**sk,'w':9.8,'max':14}),('c1',sk),('c2',{**sk,'w':8.4}),('c3',{**sk,'w':7.6,'c':3.7,'max':22,'wind':1.,'fl':.02}),('cp',dict(w=7.8,c=3.4,g=0,wind=.9,gm=.35,max=22,up=.6,taper=.95,fl=.02))]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in JV}
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2,3],k=.42,max=1.35,min=.55,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.10,14,.36),('chest',.16,14,.34),('neck',-.10,15,.30),('head',-.24,16,.28),('armR',.10,11,.26),('shd',.10,9,.34))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft|wpn|handR)',aim=.30,grow=['wpn','chest','glo','msk','thL'],wind=dict(idle=.7,walk=1.1,death=.15,burst=1.6)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'))
    ax9=(R.T['wpn']-R.J['wpn'])/JT.LW;uv=r4([*at.uv('slash',.03,0.),*at.uv('slash',.97,1.)])
    X['blade']=dict(b='wpn',p=r4(ax9*.16),q=r4(ax9*.72),window=.085,cap=.42,only=1,soft=dict(atk1=.50,atk2=.62,cast=.001,idle=.001,walk=.001,hit=.001,death=.001),head=[.86,1.06,1.10],tail=[.42,.56,.62],strands=[dict(uv=uv,v=[.30,1.0],w=[.80,1.0],len=1.,a=.95),dict(uv=uv,v=[.05,.55],w=[.50,.72],len=.7,a=.45)])
    X['reach']={'wpn':r4(ax9*.70),'handR':r4(R.T['handR']-R.J['handR'])}
    L=at.im[...,:3].astype(np.float32)@np.array([.299,.587,.114],np.float32);at.im[...,:3]=np.clip(at.im[...,:3]*np.clip((np.maximum(L,1)/140)**GAM,.64,1)[...,None],0,255).astype(np.uint8)      # 어두운 옷 주름을 원화만큼 더 가라앉힌다(밝은 결정·방패 빛은 그대로)
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
