"""파란불 역주행 목격자 — 원화 조각 인형(카드). 묶음 1 S, 2 W 걷는 옆, 3 SP 웅크림, 4 SA 손바닥 내지름, 5 F, 6 FP, 7 FA, 8 B, 9 BP, 10 BA, 11·12·13 옆·앞·뒤의 표지 짐, 14·15 옆·앞의 두건과 신호"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b72']
import os,importlib
from rig72 import *
import pcs as PCS,hero
from joints import V as JV
import hashlib,glob
t0=time.time();KEY=hashlib.md5(b''.join(open(f,'rb').read() for f in sorted(glob.glob('/tmp/b72/w/*_lab.npz')+glob.glob('/tmp/b72/art/*.png')+['/tmp/b72/'+x for x in('pcs.py','edit.py','hero.py','joints.py','reg_pts.json')]))).hexdigest();CF='/tmp/b72/cache/D.pkl'
if os.path.exists(CF) and pickle.load(open(CF,'rb'))[0]==KEY:D=pickle.load(open(CF,'rb'))[1]   # 조각이 그대로면 다시 뜨지 않는다
else:D=hero.add(PCS.X.all());pickle.dump((KEY,D),open(CF,'wb'))
from joints import SHIFT
for (v,n),(dx,dy) in SHIFT.items():D[f'{n}_{v}']['x0']+=dx;D[f'{n}_{v}']['y0']+=dy
print('조각',len(D),round(time.time()-t0,1),'초')
PAR=dict(hips='root',spine='hips',chest='spine',head='chest',dim='head',sig='chest',soff='sig',halo='chest',vent='halo',tri='halo',lamp='halo',pkB='halo',veB='vent',trB='tri',laB='lamp',pkF='halo',veF='vent',trF='tri',laF='lamp',
    armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
def JB(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),head=(j['neck'],j['top']))
    for n in('halo','vent','tri','lamp','sig'):
        if n in j:o[n]=j[n]
    for a,b in dict(dim='head',soff='sig',pkB='halo',pkF='halo',veB='vent',veF='vent',trB='tri',trF='tri',laB='lamp',laF='lamp').items():
        if b in o:o[a]=o[b]
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
CHN=dict(tA=('hips',3),tB=('hips',3),tC=('hips',3),tD=('hips',3),sk=('hips',3),st=('hips',2),fl=('hips',2),cA=('chest',2),cB=('chest',2),hem=('hips',2),rp=('hips',2),rt=('pkB',2),ru=('pkF',2))
B=Boss72('/tmp/b72',JV,D,PAR,JB,CHN,alias=dict(KS='S',KF='F',KB='B',HS='S',HF='F'))
for i,v in enumerate(('KS','KF','KB','HS','HF')):B.SLOT[v]=11+i
B.VIS={**{v:[B.SLOT[v],11,14] for v in('S','W','SP','SA')},**{v:[B.SLOT[v],12,15] for v in('F','FP','FA')},**{v:[B.SLOT[v],13] for v in('B','BP','BA')}}
SC=dict(S=.66,W=.62,SP=.60,SA=.60,F=.66,FP=.58,FA=.56,B=.62,BP=.58,BA=.60)
def scale(n):
    p,v=n.rsplit('_',1)
    if p=='lid':return .5
    if p in('sigon','sigoff'):return 1.25 if p=='sigon' else .8
    return SC[v]*(1.3 if p=='head' else 1.15 if p in('vent','tri','lamp') else 1.1 if p in('handL','handR','cA') else .72 if p in('torso','tB','tD','hem') or p[:5]=='thigh' else 1.1 if p=='hood' else 1.)
FE=dict(fe0=chip(D,'cA_S',z=.36,h=.17),fe1=chip(D,'tA_S',z=.36,h=.19),fe2=chip(D,'st_S',z=.36,h=.16))   # 튀는 부스러기: 망토·뒷자락·빗금 천 조각
B.pack(scale,FE,g=.82,top=1.55)
rag=lambda n,**k:(lambda C:['hips']+C.pc[n],dict(rel=4,p=3,eps=9,fz=.03,**k))
cloak=lambda n:(lambda C:['hips','spine','chest']+C.pc[n],dict(rel=4,p=3,eps=9,fz=.03,rad=dict(chest=1.8,spine=1.6)))   # 옆 원화에서 어깨까지 이어진 뒷자락: 윗동은 가슴·허리를 따라간다(자락이 굽을 때 가려진 속이 등 위로 솟지 않게)
cap=lambda n,**k:(lambda C:['chest']+C.pc[n],dict(rel=4,p=3,eps=9,fz=.03,**k))
W=dict(head={'head':1.},torso=(['hips','spine','chest'],dict(rel=5,p=3,fz=.075)),cA=cap('cA'),cB=cap('cB'),**{n:rag(n) for n in('tA','tB','tC','tD','sk','st','fl','hem','rp')},
    **{n:({n:1.},dict(fz=.03)) for n in('armR','foreR','handR','armL','foreL','handL')},**{a+s:({b+s:1.},dict(fz=.03)) for a,b in(('shin','sh'),('foot','ft')) for s in 'RL'},**{'thigh'+s:(['th'+s,'sh'+s],dict(rel=3,p=4,eps=7,fz=.03)) for s in 'RL'})
WS={**W,'tA':cloak('tA'),'tB':cloak('tB')}
ZS=dict(footL=-.04,shinL=-.025,thighL=-.01,footR=.005,shinR=.02,thighR=.035,tD=.05,tB=.065,tC=.08,tA=.095,sk=.11,fl=.125,st=.14,torso=.155,handL=.186,foreL=.20,armL=.214,handR=.30,foreR=.314,armR=.328,cB=.343,cA=.358)
ZF=dict(hem=-.02,footR=.0,footL=.0,shinR=.015,shinL=.015,thighR=.03,thighL=.03,tD=.045,tC=.06,tB=.075,tA=.09,sk=.105,fl=.12,st=.135,torso=.15,handL=.24,foreL=.254,armL=.268,handR=.24,foreR=.254,armR=.268,cB=.283,cA=.298)
ZB=dict(footL=-.03,shinL=-.015,thighL=.0,footR=-.03,shinR=-.015,thighR=.0,hem=.02,tD=.035,sk=.05,fl=.065,tC=.08,tB=.095,tA=.11,st=.125,handR=.14,foreR=.154,armR=.168,handL=.14,foreL=.154,armL=.168,torso=.183,cB=.198,cA=.213,rp=.228)
FAR=dict(thighL=.88,shinL=.88,footL=.90)
RL=lambda s,*n:{a+x:s for a in('thigh','shin','foot') for x in n}
B.suit('S',ZS,WS,tint=FAR)
B.suit('W',ZS,WS,tint=FAR,src=RL('S','R'))
B.suit('SP',ZS,WS,tint=FAR)
B.suit('SA',ZS,WS,tint=FAR)
B.suit('F',ZF,W)
B.suit('FP',{**ZF,'handR':.345,'foreR':.33},W)
B.suit('FA',{**ZF,'handR':.345,'foreR':.33},W)
B.P('torso','FA',.138,W['torso'][0](B.C) if callable(W['torso'][0]) else W['torso'][0],src='F',name='torso2_FA',**W['torso'][1])   # 손을 옮기고 드러난 가슴
B.P('torso','FP',.138,W['torso'][0](B.C) if callable(W['torso'][0]) else W['torso'][0],src='F',name='torso2_FP',**W['torso'][1])   # 주먹이 가렸던 가슴(팔을 옮기면 드러난다)
B.P('cA','FA',.282,{'chest':1.},src='FP',name='cA2_FA',fz=.03)   # 손가락 사이로 보이는 어깨 망토
B.suit('B',ZB,W)
B.suit('BP',{**ZB,'sk':.11,'tB':.095,'tC':.08,'tA':.065,'fl':.05},W)
B.suit('BA',{**ZB,'fl':.11,'tA':.095,'tB':.08,'tC':.065,'tD':.05,'sk':.035,'thighL':.01,'shinL':.0,'footL':-.01},W)
# 어느 자세나 함께 쓰는 단단한 조각: 두건, 가슴 신호(켜짐·꺼짐), 등짐(등에 진 것 …B, 벗어 휘두르는 것 …F)
for v,s in(('HS','W'),('HF','F')):
    z=.248 if s=='W' else .313;y=.229 if s=='W' else .165   # 옆에서는 신호가 먼 팔보다 앞(팔이 신호를 가리지 않게)
    B.P('head',v,z,{'head':1.},src=s);B.P('lid',v,z+.012,{'dim':1.},src=s,gs=9);B.P('sigon',v,y,{'sig':1.},src=s,gs=9);B.P('sigoff',v,y+.012,{'soff':1.},src=s,gs=12)
for v,s,a,b in(('KS','W',(-.10,-.088,-.076,-.062),(.256,.267,.278,.289)),('KF','F',(-.08,-.068,-.056,-.042),(.19,.202,.214,.227)),('KB','B',(.265,.277,.289,.302),(-.09,-.078,-.066,-.052))):
    for q,Z in(('B',a),('F',b)):
        for n,b9,z in zip(('tri','lamp','vent'),('tr','la','ve'),Z):B.P(n,v,z,{b9+q:1.},src=s,name=f'{n}{q}_{v}')
        B.P('pk',v,Z[3],['pk'+q]+B.C.pc['rt' if q=='B' else 'ru'],src=s,name=f'pk{q}_{v}',rel=3,p=4,eps=8,rad={'pk'+q:2.4})   # 밧줄 끝은 사슬로 늘어진다
B.P('hood','KB',.245,{'head':1.},src='F',tint=.92)
if __name__=='__main__':
    MO=importlib.import_module(os.environ.get('MO','boss_mo'))
    pl=dict(w=8.6,c=4.8,g=0,wind=.7,gm=.25,max=13,up=.8,taper=.92,fl=.012)
    CH=[('tA',pl),('tC',pl),('tB',pl),('tD',{**pl,'max':15}),('sk',{**pl,'max':9}),('st',{**pl,'max':12}),('fl',{**pl,'max':8}),('cA',{**pl,'w':10,'c':5.6,'max':10}),('cB',{**pl,'w':10,'c':5.6,'max':10}),('hem',{**pl,'max':9}),('rp',{**pl,'w':8,'c':3.6,'max':16}),('rt',{**pl,'w':7.4,'c':2.6,'max':24}),('ru',{**pl,'w':7.4,'c':2.6,'max':30})]
    A=[0,1,2];X=dict(foot=dict(p=[.03,-.10,.02],y=.12,l=.20,w=.13),names=dict(footL='ftL',footR='ftR'),shed=dict(atk1=[[.87,3,['handL'],1,.7,A]],atk2=[[.87,6,['halo'],1,1.,A]],cast=[[.99,5,['chest','head'],0,1.1,A]],hit=[[.03,3,['chest'],-1,.7,A]],death=[[.05,3,['chest'],-1,.7,A],[.95,5,['chest','hips'],0,.9,A]]))
    B.save(MO,CH,X,reach=('handL','handR','halo'),kick=(('spine',.08,15,.36),('chest',.12,15,.34),('head',-.20,16,.28),('halo',-.10,11,.22),('vent',-.16,13,.16),('tri',-.30,15,.13),('lamp',.30,14,.12),('armR',.12,11,.28),('armL',.12,11,.28)),
        grow=('pkB','veB','trB','laB','pkF','veF','trF','laF','soff','sig','handR','handL','halo','head','tD0','dim'))
