"""EGO 강탈 악몽왕 — 원화 조각 인형(카드).
묶음 1 S 서기, 2 SP 웅크려 감기, 3 SA 수평 베기, 4 F, 5 FP, 6 FA, 7 B, 8 BP, 9 BA, 10 SX 옆 X 자 내려찍기(SA 몸 + 뒤집은 가까운 낫), 11 BX 뒤 X 자 내려찍기(BP 몸 + B 두 팔), 12 FX 앞 X 자 내려찍기(FP 몸 + F 두 팔)"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b71']
import rig as RG
from rig import *
from card71 import *
RG.Card=Card71
import pcs as PCS
from joints import V as JV0
JV=dict(JV0);JV['SX']=dict(JV0['SA']);JV['BX']=dict(JV0['BP']);JV['FX']=dict(JV0['FP'])
def lend(v,src,arms,mir=False):
    """보기 v 의 팔 자리를 다른 원화의 팔로: 어깨만 v 에 맞추고 길이·각도는 src 에 그려진 그대로(mir 좌우 거울)"""
    for x in arms:
        o=np.array(JV0[v[1]=='X' and dict(SX='SA',BX='BP',FX='FP')[v] or v]['sh'+x],float);b=np.array(JV0[src]['sh'+x],float)
        for k in('sh','el','wr','tp'):d=(np.array(JV0[src][k+x],float)-b)*JV[v]['PX']/JV0[src]['PX'];JV[v][k+x]=tuple(o+d*np.array([-1. if mir else 1.,1.]))
lend('SX','S','R',True);lend('BX','B','RL');lend('FX','F','RL')      # SX: 가까운 낫은 S 의 것을 뒤집어 앞으로 내민 팔. BX: 두 팔 모두 B 의 것
SV=('S','SP','SA','SX');FV=('F','FP','FA','FX');BV=('B','BP','BA','BX')
for v in(*SV,'Sm','Sq','Pq','Aq'):PAR[v]=5.
for v in BV:PAR[v]=-5.
t0=time.time();D=PCS.X.all();print('조각',len(D),round(time.time()-t0,1),'초')
PR=dict(hips='root',spine='hips',chest='spine',head='chest',armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',q1='chest',q2='chest',q3='chest',q4='chest',q5='chest',thR='hips',shR='thR',ftR='shR',toR='ftR',thL='hips',shL='thL',ftL='shL',toL='ftL')
def JB(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),head=(j['neck'],j['top']))
    for n in('q1','q2','q3','q4','q5'):
        if n in j:o[n]=j[n]
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s])
        if 'hk'+s in j:o['sh'+s]=(j['kn'+s],j['hk'+s]);o['ft'+s]=(j['hk'+s],j['an'+s]);o['to'+s]=(j['an'+s],j['to'+s])
        else:o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
CHN=dict(m1=('q1',2),m2=('q2',2),m3=('q3',2),m4=('q3',2),m6=('chest',2),m7=('q5',2),m8=('q5',2),s1=('hips',3),s2=('hips',2),s3=('hips',2))
B=Boss('/tmp/b71',JV,D,PR,JB,CHN,alias={'Sm':'S','Sq':'S','Pq':'SP','Aq':'SA'});C=B.C;js=JV0['S']
mr=lambda p:(2*js['cx']-p[0],p[1])
C.paint('Sm',armR=(mr(js['shR']),mr(js['elR'])),foreR=(mr(js['elR']),mr(js['wrR'])),handR=(mr(js['wrR']),mr(js['tpR'])))   # 뒤집은 가까운 낫
for a,b in dict(Sq='S',Pq='SP',Aq='SA').items():C.paint(a,thR=(JV0[b]['hpL'],JV0[b]['knL']),shR=(JV0[b]['knL'],JV0[b]['hkL']))                                                                                    # 가려진 뒤쪽 허벅지·무릎은 앞다리 그림을 빌려 채운다
VS=dict(S=1.36,SP=.93,SA=.95,F=.95,FP=.87,FA=.92,B=.92,BP=.85,BA=.87)   # 가장 자주 보이고 원본도 가장 고운 옆모습(큰 그림)에 그림판을 더 준다. 나머지는 512 칸이 밑그림이라 더 키워도 고와지지 않는다
def scale(n):
    p,v=n.rsplit('_',1);return 330/JV[v]['PX']*VS[v]*(1.12 if p in('head','handL','handR','foreL','foreR') else .8 if p in('torso','s3','m4','m6') else .95)
FE=dict(fe0=chip(D,'m6_S',z=.42,h=.13),fe1=chip(D,'m7_F',z=.5,h=.10),fe2=chip(D,'m8_F',z=.5,h=.12))
def col(c):
    """뼈의 밝은 결이 빛을 받아 하얗게 날아가지 않게 가장 밝은 쪽을 눌러 무늬를 남기고, 어두운 골은 조금 더 눌러 먹선을 또렷이 한다"""
    L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=.66;N=np.where(L>k,k+.24*(1-np.exp(-(L-k)/.24)),L);d=.40;N=np.where(L<d,L*(L/d)**.30,N);return c*(N/L)[...,None]
B.pack(scale,FE,g=.87,top=1.42,fn=col)
def crisp(im,k=.75,sg=1.7):
    """그림판에 줄여 담으며 흐려진 잔금을 되살린다(투명한 자리는 셈에서 뺀다)"""
    c=im[...,:3].astype(np.float32)/255;w=(im[...,3]>40).astype(np.float32);L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);b=cv2.GaussianBlur(L*w,(0,0),sg)/np.maximum(cv2.GaussianBlur(w,(0,0),sg),1e-3);N=np.clip(L+k*(L-b)*w,.02,1.);o=im.copy();o[...,:3]=np.clip(c*(N/L)[...,None]*255+.5,0,255).astype(im.dtype);return o
B.at.im=crisp(B.at.im)
# ================= 무게 =================
def rag(p,n,**k):
    p=[p] if isinstance(p,str) else list(p);return p+C.pc[n],dict(rel=3,p=3,eps=8,**k)
one=lambda b,gs=19,**k:({b:1.},dict(gs=gs,**k))
W=dict(head=one('head',gs=18),torso=(['hips','spine','chest'],dict(rel=5,p=3,gs=17)),m1=rag('q1','m1'),m2=rag('q2','m2'),m3=rag('q3','m3'),m4=rag('q3','m4'),m5=one('q4'),m6=rag('chest','m6'),m7=rag('q5','m7'),m8=rag('q5','m8'),
    s1=rag('hips','s1',gs=15),s2=rag('hips','s2',gs=16),s3=rag('hips','s3',gs=17),**{a+s:one(a+s) for a in('arm','fore','hand') for s in 'RL'})
LEG={True:dict(thigh='th',shin='sh',meta='ft',foot='to'),False:dict(thigh='th',shin='sh',meta='sh',foot='ft')}   # 옆은 다리 네 마디, 앞뒤는 세 마디(발목뼈는 정강이와 한 뼈)
for a in('thigh','shin','meta','foot'):
    for s in 'RL':W[a+s]=None
W['kneeR']=one('shR')
BONE=dict(torso=('hips','spine','chest'),head=('head',),m1=('q1',),m2=('q2',),m3=('q3',),m5=('q4',),m7=('q5',),**{a+s:(a+s,) for a in('arm','fore','hand') for s in 'RL'})
ST=.0125;MID=dict(S=5.,F=0.,FA=0.,B=0.);ZK={}
def suit(v,lay,src={},pv={},skip=(),tint={},opt={}):
    """한 원화의 몸 한 벌. src {조각: 빌릴 원화}, pv {조각: (그림 조각 이름, 그 그림이 놓인 자세, 뒤집기)}"""
    L=dict(PCS.LAY[lay]);side=v in SV;mid=MID.get(lay,MID.get(lay[0]));zk={}
    if side:L['kneeR']=3.55
    for n,l in L.items():
        if n in skip:continue
        z=round((l-mid)*ST,4);w,k=W[n] or ({LEG[side][n[:-1]]+n[-1]:1.},dict(gs=20));k=dict(gs=13,fz=.02);k.update((W[n] or (0,dict(gs=20)))[1]);k.update(opt.get(n,{}))
        if n in pv:q,sv,fl=pv[n]
        else:sv=src.get(n,v);q=f'{n}_{sv}';fl=False
        for b in BONE.get(n,()) or (LEG[side][n[:-1]]+n[-1],) if W[n] is None or n in BONE else ():zk[b]=z
        if q not in D:continue
        if n in tint:k['tint']=tint[n]
        if sv[1:]=='q':ln=lambda w,b:float(np.linalg.norm(np.subtract(*C.pt[w][b])));b9=dict(thighR='thR',kneeR='shR')[n];k['st']=ln(v,b9)/ln(sv,b9)
        k['gs']=k['gs']*JV[q.rsplit('_',1)[1]]['PX']/300+2;C.plate(q,sv,B.SLOT[v],z,w,tv=v,flip=fl,cx=js['cx'] if fl else None,name=f'{n}_{v}',**k)
    if side:
        for s in 'RL':
            if 'ft'+s not in zk:zk['ft'+s]=zk['sh'+s]
    ZK[v]=zk
TH={v:dict(thighR=('thighL_'+v,q,False),kneeR=('shinL_'+v,q,False)) for v,q in dict(S='Sq',SP='Pq',SA='Aq').items()};LA={n:'S' for n in('armL','foreL','handL')};MR=dict(armR=('armR_S','Sm',True),foreR=('foreR_S','Sm',True),handR=('handR_S','Sm',True))
TS=dict(thighR=.8,kneeR=.86)
suit('S','S',pv=TH['S'],tint=TS);suit('SP','SP',src=LA,pv=TH['SP'],tint=TS);suit('SA','SA',src=dict(m3='SP'),pv=TH['SA'],tint=TS)
WEB=dict(F=dict(armR=dict(web=('chest',[(643,598),(645,618),(646,636),(655,652),(634,657)],6.,48.),gs=11)),FP=dict(armR=dict(web=('chest',[(634,622),(648,648),(662,680),(666,694),(652,712)],8.,56.),gs=11)))
suit('F','F',opt=WEB['F']);suit('FP','FP',opt=WEB['FP']);suit('FA','FA',src=dict(thighR='FP'),tint=dict(thighR=.55))
suit('B','B');suit('BP','BP');suit('BA','BA',src=dict(armL='BP',foreL='BP',handL='BP'))
body=lambda b,a,L:{n:(a if n[:-1] in('arm','fore','hand') else b) for n in L}
suit('SX','SA',src={**body('SA','SA',PCS.LAY['SA']),'m3':'SP'},pv={**TH['SA'],**MR},tint=TS)
suit('BX','BP',src=body('BP','B',PCS.LAY['BP']))
suit('FX','FP',src=body('FP','F',PCS.LAY['FP']))
C.ZK=ZK
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=="still":import still_mo as MO
    else:import boss_mo as MO
    pl=dict(w=11,c=6.5,g=0,wind=.35,gm=.12,max=7,up=.0,taper=.95,fl=.012);sk=dict(w=8.4,c=4.6,g=0,wind=.6,gm=.2,max=10,up=.5,taper=.92,fl=.014)
    CH=[('m1',pl),('m2',pl),('m3',pl),('m4',pl),('m6',{**pl,'max':9}),('m7',pl),('m8',pl),('s1',sk),('s2',{**sk,'max':9}),('s3',{**sk,'max':9})]
    A=[0,1,2];X=dict(foot=dict(p=[.02,-.10,.02],y=.12,l=.16,w=.14),names=dict(footL='toL',footR='toR'),shed=dict(atk1=[[.87,3,['q2'],1,.7,A]],atk2=[[.87,5,['handL','handR'],1,1.,A]],cast=[[.99,6,['q1','q2','q3'],0,1.1,A]],hit=[[.03,3,['chest','q2'],-1,.7,A]],death=[[.05,3,['chest'],-1,.7,A],[.86,5,['chest','hips'],0,.9,A]]))
    B.save(MO,CH,X,reach=('handL','handR'),kick=(('spine',.08,15,.34),('chest',.12,15,.32),('head',-.18,16,.28),('q1',-.20,20,.14),('q2',-.22,18,.16),('q3',-.24,16,.18),('armR',.16,11,.26),('armL',.14,11,.26),('foreL',.10,10,.24)))
