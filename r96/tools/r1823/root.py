"""병원 심부의 집도의 — 원화 조각 인형(카드). 묶음: 1 S, 2 SR 뒤로 뺀 준비, 3 SA 파고들어 긋기, 4 ST 내뻗어 찌르기, 5 SH 메스 치켜들기, 6 H 젖힌 몸, 7 F, 8 FR, 9 FO 활짝 벌리기, 10 FA, 11 B, 12 BR, 13 BA,
14 등 뒤의 팔 넷(몸 뒤에 깔림: S·SR·SH·H·F·FR·FO), 15 등 뒤의 팔 넷(등을 볼 때: 몸 앞). SA·ST·FA 는 제 묶음 안에 등 뒤의 팔을 따로 갖는다(앞뒤 순서가 다르다)"""
from paths23 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time
t0=time.time();_dk=OUT9+'/cache/_all.pkl';_src=[OUT9+'/'+f for f in ('pcs.py','edit.py','joints.py','seg.py','old.pkl')]
if os.path.exists(_dk) and os.path.getmtime(_dk)>max(os.path.getmtime(f) for f in _src):D=pickle.load(open(_dk,'rb'))
else:D=PCS.allp();pickle.dump(D,open(_dk,'wb'))
print('조각',len(D),round(time.time()-t0,1),'초')
from skel import *
# ================= 그림 =================
SC=dict(S=.76,F=.74,B=.74,SA=.72,SR=.70,H=.66,SH=.68,ST=.72,FR=.70,FO=.70,FA=.70,BR=.84,BA=.84,M=.84)
def scale(n):
    p,v=n.rsplit('_',1)
    if p[:2] in('ba','bf','bh') and p[2:] in 'ABC' and v!='B':return 1.05
    if p in('raA','raB'):return 1.1
    return {'wpn':1.05,'head':1.12,'handR':1.05,'handL':1.05,'skB':.8,'skF':.9}.get(p,1.)*SC.get(v,.74)*1.2
def lift(im,g=.88,top=1.4):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
def inked(q,r=2.2,ink=(34,27,32)):
    """메스: 잘려 나간 먹선 테를 다시 두른다(흰 날이 흰 앞치마 위에서 번져 보이지 않게). 손에 가려졌던 자루의 검푸른 얼룩은 쇠빛으로"""
    from scipy.ndimage import distance_transform_edt as edt
    p=5;im=np.pad(q['im'],((p,p),(p,p),(0,0))).astype(np.float32);a=im[...,3]/255;h,w=a.shape;yy,xx=np.mgrid[:h,:w];xx=xx+q['x0']-p
    c=im[...,:3];g=c@np.array([.3,.59,.11],np.float32);e=edt(a>.5);d=(xx>712)&(xx<756)&(e>3.)&(g<96);g2=np.where(d,96+(g-g[d].mean() if d.any() else 0)*.35,g);m=(xx<800)[...,None];c=np.where(m,g2[...,None]*np.array([1.0,1.0,1.03]),c)
    o=edt(a<=.5);t=np.clip(r-o+.5,0,1)*(a<=.5);k=np.where(a>.5,np.clip(1.9-e,0,1)*.85,1.)[...,None];c=c*(1-k)+np.array(ink,np.float32)*k;z=np.maximum(a*(a>.5),t);im=np.dstack([c,z*255]).astype(np.float32)
    f=lambda x:np.pad(x,p) ;return {**q,'im':im,'u':f(q['u']).astype(np.float32),'h':f(q['h']).astype(np.float32),'x0':q['x0']-p,'y0':q['y0']-p}
def tidy(q,cut=(),rim=(),r=2.3,ink=(34,27,32)):
    """자르고 남은 부스러기를 떼고(cut: 다각형들) 손에 가려 먹선이 없던 가장자리에 먹선을 두른다(rim: 다각형들). 자리는 원화의 점"""
    from scipy.ndimage import distance_transform_edt as edt
    from PIL import ImageDraw as DR
    im=q['im'].copy();h,w=im.shape[:2]
    def m(P):i=Image.new('L',(w*4,h*4));DR.Draw(i).polygon([((x-q['x0'])*4,(y-q['y0'])*4) for x,y in P],fill=255);return np.asarray(i.resize((w,h),Image.BOX),np.float32)/255
    for P in cut:im[...,3]=im[...,3]*(1-m(P))
    a=im[...,3]>128;e=edt(np.pad(a,1))[1:-1,1:-1]
    for P in rim:k=(np.clip(r+.5-e,0,1)*m(P)*.9*a)[...,None];im[...,:3]=im[...,:3]*(1-k)+np.array(ink,np.float32)*k
    return {**q,'im':im}
D['skF_F']=tidy(D['skF_F'],cut=[[(380,536),(428,536),(425,560),(415,580),(404.5,678),(380,678)]],rim=[[(395,556),(431,556),(431,686),(395,690)]])
D['skF_S']=tidy(D['skF_S'],cut=[[(395,546),(436,546),(434,566),(425,612),(417,660),(409.5,680),(395,672)]],rim=[[(402,552),(441,552),(436,600),(428,684),(402,690)]])
D['foreR_F']=tidy(D['foreR_F'],rim=[[(400,538),(426,538),(426,608),(405,608)]])
D['armR_F']=tidy(D['armR_F'],cut=[[(366,342),(398,342),(392,382),(366,384)]]);D['head_S']=tidy(D['head_S'],cut=[[(500,254),(519,254),(519,280),(500,280)]])
D['wpn_ST']=inked(D['wpn_ST'])
def capped(q,c,r=54.,ink=(34,27,32)):
    """어깨에서 크게 돌아가는 팔(앞에서 닿는 순간): 몸통에 묻혀 있던 어깨 끝에 먹선을 둘러 잘린 자리로 보이지 않게 한다"""
    from scipy.ndimage import distance_transform_edt as edt
    im=q['im'].copy();a=im[...,3]>128;h,w=a.shape;yy,xx=np.mgrid[:h,:w];e=edt(np.pad(a,1))[1:-1,1:-1];d=np.hypot(xx+q['x0']-c[0],yy+q['y0']-c[1]);k=(np.clip(3.3-e,0,1)*np.clip((r-d)/10,0,1)*.9*a)[...,None];im[...,:3]=im[...,:3]*(1-k)+np.array(ink,np.float32)*k;return {**q,'im':im}
D['armR_N'],D['armL_N']=(capped(D[f'arm{s}_F'],JV['F']['sh'+s]) for s in 'RL')
D['armR_B'],D['armL_B']=(capped(D[f'arm{s}_B'],JV['B']['sh'+s],46.) for s in 'RL')      # 뒷모습: 뒤 팔 뿌리 옆으로 보이는 어깨 끝
def cuff(q,c,e,r0,r1,t1=.45,ink=(34,27,32)):
    """소매의 어깨 끝을 둥글게 자르고 먹선을 두른다: 치켜든 원화의 겨드랑이 천 자락이 팔을 휘두를 때 너덜거리지 않게"""
    from scipy.ndimage import distance_transform_edt as edt
    im=q['im'].copy();h,w=im.shape[:2];yy,xx=np.mgrid[:h,:w];X,Y=xx+q['x0']-c[0],yy+q['y0']-c[1];dx,dy=e[0]-c[0],e[1]-c[1];L=math.hypot(dx,dy);t=(X*dx+Y*dy)/L**2;d=np.where(t<0,np.hypot(X,Y),np.abs(X*dy-Y*dx)/L);cut=(t<t1)&(d>r0+(r1-r0)*np.clip(t/t1,0,1))
    a0=im[...,3]>128;a=a0&~cut;im[...,3]=np.where(cut,0,im[...,3]);k=np.clip(3.-edt(np.pad(a,1))[1:-1,1:-1],0,1)*a*(edt(~(cut&a0))<4.5)*.92;im[...,:3]=im[...,:3]*(1-k[...,None])+np.array(ink,np.float32)*k[...,None];return {**q,'im':im}
D['armR_M']=cuff(D['armR_BR'],JV['BR']['shR'],JV['BR']['elR'],25,36);D['armL_M']=cuff(D['armL_BR'],JV['BR']['shL'],JV['BR']['elL'],20,34,.5)
for n in 'armL_S foreL_S handL_S armL_SA handL_SA armL_H foreL_H handL_H foreL_FR torso_FA armR_FA foreR_FA armL_FA foreL_FA handL_FA head_BA torso_BA armR_BA foreR_BA handR_BA armL_BA foreL_BA handL_BA'.split():D.pop(n,None)      # 어느 묶음도 쓰지 않는 조각은 그림판에 싣지 않는다
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,v,z,W,slot=None,src=None,**k):
    q=f'{n}_{src or v}'
    tv=slot or v;sv=src or v
    if q in D and sv!=tv and isinstance(W,dict) and len(W)==1:   # 다른 원화에서 빌린 조각: 깊이만큼 올려 둔 몫(보는 눈높이 18도)이 뼈가 도는 각도에 끌려가지 않게 미리 되돌린다
        b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(tv,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    if q in D:C.plate(q,src or v,SLOT[slot or v],z,W,**{**dict(gs=GS*JV[src or v]['PX']/400+2),**k})
def plx(q,sv,tv,slot,z,b,flip=None,**k):
    """조각 q(그림의 자 sv)를 뼈 b 에. tv: 그 묶음이 바로잡기에 쓰는 자세(su_mo.Eng.lifts). flip: 좌우로 뒤집을 때의 가운데 줄"""
    L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(tv,b)[0])@L-L;w=VW[sv];o=np.array([d[0]*w.PX,-d[1]*w.PY])
    if flip is not None:o=o+np.array([2*flip-2*D[q]['x0']-D[q]['im'].shape[1],0]);k['flip']=True
    C.plate(q,sv,slot,z,{b:1.},off=tuple(o),**{**dict(gs=GS*w.PX/400+2),**k})
GS=17
LOWSRC=dict(ST='SA',FR='F',FO='F',FA='F',BR='B',BA='B')
LOW=PCS.LOW
import depth as DP
from joints import LFROM
ZV=DP.ZV
KNOT=dict(SR=(20,-2),SA=(18,0),ST=(16,0))      # 허리 뒤 매듭: 몸을 틀 때 허리에서 떨어져 보이지 않게 몸 쪽으로 당겨 붙인다(원화의 점)
SKW=['sk']+C.pc['c0']+C.pc['c1']+C.pc['c2']
FARL=('thighL','shinL','footL','armL','foreL','handL')
def suit(v,skip=(),src={},far=(),dim=.86):
    """한 원화의 몸 한 벌. src: 다른 원화에서 빌려 오는 조각, far: 그늘지게 할 먼 쪽"""
    ls=LOWSRC.get(v);Z=ZV[v]
    def Q(n,W,**k):
        if n in skip:return
        s=src.get(n) or (ls if ls and n in LOW else None) or ('ST' if n=='wpn' else None);P(n,v,Z[n],W,slot=v,src=s,**({'tint':dim} if n in far else {}),**k)
    Q('torso',['hips','spine','chest'],rel=5,p=3,fz=.05);Q('skF',SKW,rel=5,p=2.6,eps=12,fz=.0);Q('skB',*((SKW,) if v in PCS.FLAP else (['sk']+C.pc['cB'],)),**(dict(rel=5,p=2.6,eps=12) if v in PCS.FLAP else dict(rel=3,p=3,eps=10,off=KNOT.get(v,(0,0)))))      # 옆모습의 뒷자락은 앞치마 끝에 붙어 다닌다(따로 놀면 떠 보인다)
    Q('head',{'head':1.},fz=.03,**(dict(off=(0,5)) if v[0]=='B' else {}));Q('wpn',{'wpn':1.},gs=30)
    for s in 'RL':
        Q('arm'+s,{'arm'+s:1.},fz=.04);Q('fore'+s,{'fore'+s:1.},fz=.03);Q('hand'+s,{'hand'+s:1.});Q('shin'+s,{'sh'+s:1.},fz=.03);Q('foot'+s,{'ft'+s:1.},fz=.02)
    Q('thighR',{'thR':1.},fz=.02)
def mirror(v,n,bone,z,src=None,cx=None,tint=1.):
    """원화 src 의 조각을 좌우로 뒤집어 v 의 반대쪽 팔다리로 쓴다"""
    s=src or v;q=D[f'{n}_{s}'];cx=JV[s]['hip'][0] if cx is None else cx;C.plate(f'{n}_{s}',s,SLOT[v],z,{bone:1.},gs=GS*JV[s]['PX']/400+2,flip=True,off=(2*cx-2*q['x0']-q['im'].shape[1],0),name=f'{n}_{v}m',tint=tint)
def arms(slot,Z,mir=False,which='ABCD',tint=lambda c:1.):
    """등 뒤의 팔 한 벌. Z: 마디마다 깊이. mir: 등을 볼 때는 좌우가 바뀌고, 윗마디는 뒷모습 원화에서 살이 돋은 뿌리째 뜬 것을 쓴다. D 는 맨손 팔(C)을 한 번 더"""
    for c in which:
        sv,px,ro=ARM[c][:3];k=c if c!='D' else 'C';w='X'+c+('m' if mir else '')
        for n,z in zip(('ba','bf','bh'),Z[c]):
            if mir and n=='ba':t='raA' if c in 'AC' else 'raB';plx(t+'_B','Y'+c,w,slot,z,n+c,flip=ROOTJ[t][0][0] if c in 'CD' else None,gs=16,name=f'{n}{c}_{slot}',fz=.012);continue
            q=D[f'{n}{k}_{sv}'];o=dict(flip=True,off=(2*ro[0]-2*q['x0']-q['im'].shape[1],0)) if mir else {};C.plate(f'{n}{k}_{sv}',w,slot,z,{n+c:1.},gs=17,name=f'{n}{c}_{slot}',tint=tint(c),fz=.012,**o)
# 먼 쪽 허벅지는 가까운 허벅지 그림을 한 번 더 쓴다
VW['XT']=VW['SA'];C.pt['XT']={'thL':C.pt['SA']['thR']}
ROOTJ=dict(raA=((558,334),(641,281)),raB=((560,371),(652,373)))
for c in 'ABCD':   # 뒷모습에서 뜬 윗마디: 길이가 뼈와 같아지게 자를 맞춘다
    ro,el=ROOTJ['raA' if c in 'AC' else 'raB'];n='ba'+c;Lb=float(np.linalg.norm(R.T[n]-R.J[n]));px=math.hypot(el[0]-ro[0],(el[1]-ro[1])/math.cos(EL))/Lb;w=View(px,0,0);r0=AJ[c][0];w=View(px,ro[0]-px*r0[0],ro[1]+px*math.cos(EL)*r0[1]);VW['Y'+c]=w;C.pt['Y'+c]={n:(w(ro),w(el if c in 'AB' else (2*ro[0]-el[0],el[1])))}
S_L=lambda s:dict(armL=s,foreL=s,handL=s)
for v in ('S','SR','SA','ST','SH','H'):
    suit(v,far=FARL,src={**(dict(thighR='SA') if v!='SR' else {}),**(S_L(LFROM[v]) if v in LFROM else {})});plx('thighR_SA','XT',v,SLOT[v],ZV[v]['thighL'],'thL',gs=26,name=f'thighL_{v}',tint=.72)
for v in ('F','FR','FO','FA'):
    suit(v,src=dict(foreL='F',handL='F') if v=='FR' else dict(torso='F') if v=='FA' else {},skip=('armR','foreR','handR','wpn','head','armL','foreL','handL') if v=='FA' else ())
    for n,q in(('shin','sh'),('foot','ft')):mirror(v,n+'R',q+'L',ZV[v][n+'L'],src='F')
for v in ('B','BR','BA'):
    suit(v,src=dict(torso='B',head='B',**{n+x:'BR' for n in('fore','hand') for x in 'RL'}) if v=='BA' else {},skip=('armR','armL') if v=='BA' else ())
    if v=='BA':
        for x in 'RL':plx(f'arm{x}_M','BR',v,SLOT[v],ZV[v]['arm'+x],'arm'+x,name=f'arm{x}_BA',fz=.04)
    for n,q in(('shin','sh'),('foot','ft')):mirror(v,n+'L',q+'R',ZV[v][n+'R'],src='B')
    if v!='BR':plx('stub_B','B',v,SLOT[v],.235,'chest',flip=JV['B']['chest'][0],gs=16,name='stubL_'+v)      # 원화에 살이 그려지지 않은 쪽 등에도 팔이 돋은 자리
    else:plx('stub_B','B',v,SLOT[v],.235,'chest',gs=16,name='stubR_'+v)
arms(BACK,DP.BACK,tint=lambda c:.90);arms(FRONT,DP.FRONT,mir=True)
for v in ('SA','ST'):arms(SLOT[v],DP.SIDE,tint=lambda c:.90 if c in 'CD' else 1.)
for c in 'ABCD':   # 앞에서 닿는 순간: 보는 쪽으로 다가온 것은 크게
    k=c if c!='D' else 'C'
    for n,z in zip(('ba','bf','bh'),DP.OVER[c]):C.plate(f'{n}{k}_{ARM[c][0]}','N'+c,SLOT['FA'],z,{n+c:1.},gs=17,name=f'{n}{c}_{SLOT["FA"]}',fz=.012)
for q,sv,b in (('head_FA','FAk','head'),('armR_N','FAa','armR'),('foreR_F','FAf','foreR'),('wpn_ST','FAw','wpn'),('handR_FA','FAh','handR'),('armL_N','F','armL'),('foreL_F','F','foreL'),('handL_F','F','handL')):plx(q,sv,'FA',SLOT['FA'],ZV['FA'][b],b,**(dict(gs=30) if b=='wpn' else {}),name=f'{b}_FA',fz=.03 if b in('head','foreR','armR','foreL','armL') else 0.)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import su_mo as MO,json
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT9+'/tags.json','w'))
    sk=dict(w=11.,c=6.,g=0,wind=.42,gm=.25,max=12,up=.7,taper=.93,fl=.012);tail=dict(w=8.6,c=4.2,g=0,wind=.9,gm=.3,max=24,up=.7,taper=.93,fl=.015)
    CH=[dict(b=C.pc[n],**q) for n,q in [('c0',{**sk,'max':10}),('c1',sk),('c2',{**sk,'max':10}),('cB',tail)]]
    RS={v:C.rests(v,CH) for v in SV};only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None;clips,meta=MO.all_clips(C,CH,RS,only)
    if only:c0,m0=pickle.load(open(OUT9+'/cache/_clips.pkl','rb'));clips={**c0,**clips};meta={**m0,**meta}      # ONLY=atk1F,atk1B: 고른 동작만 다시 굽고 나머지는 앞에 구운 것을 쓴다(마지막에는 꼭 ONLY 없이)
    pickle.dump((clips,meta),open(OUT9+'/cache/_clips.pkl','wb'));print('동작',len(clips),round(time.time()-t0,1),'초')
    kb={}
    for c,s,w in (('A',.30,9),('B',-.26,8),('C',.34,10),('D',-.28,8.5)):kb['ba'+c]=[0,s,0,w,.20];kb['bf'+c]=[0,-s*1.1,0,w*.85,.18];kb['bh'+c]=[0,s*.9,0,w*.8,.16]
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,1,2],k=.4,max=1.25,min=.55,open=1)],cols=[],
        kick={**{n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.26,17,.28),('armR',.24,11,.26),('armL',.26,10,.26),('foreR',.16,10,.24),('foreL',.18,9,.24),('wpn',.14,10,.24))},**kb},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.42,wind=dict(idle=.45,walk=.9,death=.12,burst=1.6)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'))
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wpn','handR','handL','bhA','bhB','bhC','bhD']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
