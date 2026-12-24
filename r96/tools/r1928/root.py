"""옥상 인과보관인 — 원화 조각 인형(카드). 묶음 1 S, 2 SP 웅크림, 3 SA 덮침, 4 F, 5 FP, 6 FA, 7 B, 8 BP, 9 BA, 10 SX(안 씀), 11 SU 두 팔 치켜든 옆"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b75']
import os,importlib
from rig75 import *
import pcs as PCS
from joints import V as JV
t0=time.time();D=PCS.all75();print('조각',len(D),round(time.time()-t0,1),'초')
PAR=dict(hips='root',spine='hips',chest='spine',hood='chest',head='chest',bxR='chest',bxL='chest',armR='chest',foreR='armR',handR='foreR',fnR='handR',tmR='handR',armL='chest',foreL='armL',handL='foreL',fnL='handL',tmL='handL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
def JB(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),head=(j['neck'],j['top']),hood=(j['neck'],j['top']),bxR=j['bxR'],bxL=j['bxL'])
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j[f'kn{s}9']);o['fn'+s]=j['fn'+s];o['tm'+s]=j['tm'+s];o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
CHN=dict(tA=('hips',3),tB=('hips',3),tC=('hips',3),sk=('hips',2),hem=('hips',2),cA=('chest',2),cB=('chest',2),rgR=('chest',2),rgL=('armL',2),bk=('chest',2),rgM=('chest',2))
B=Boss75('/tmp/b75',JV,D,PAR,JB,CHN)
SC=dict(S=1.,SP=.82,SA=.82,F=1.,FP=.76,FA=.76,B=.92,BP=.76,BA=.80)
def scale(n):
    p,v=n.rsplit('_',1);return SC[v]*(1.25 if p=='head' else 1.12 if p in('handL','handR','bxR','bxL') else .5 if p=='hin' else .72 if p in('torso','hem','bk') or p[:5]=='thigh' else 1.)
FE=dict(fe0=chip(D,'cB_S',z=.6,h=.11),fe1=chip(D,'rgR_S',z=.4,h=.12),fe2=chip(D,'rgL_S',z=.4,h=.12))
B.pack(scale,FE,g=.90,top=1.34)
for n in('arm','fore','hand'):B.D[n+'L_SX']=B.C.D[n+'L_SX']=D[n+'R_SA'];B.at.box[n+'L_SX']=B.at.box[n+'R_SA'];B.at.edge[n+'L_SX']=B.at.edge[n+'R_SA']   # 같은 그림을 두 번 싣지 않는다
rag=lambda n,pa='hips',**k:(lambda C:[pa]+C.pc[n],dict(rel=4,p=3,eps=9,fz=.03,**k))
hand=lambda s:(['hand'+s,'fn'+s,'tm'+s],dict(rel=2,p=3,eps=7,fz=.02,gs=14))
# 소매 자락은 사슬 마디에만 매단다: 윗팔까지 섞으면 SP 처럼 팔이 S 와 반대로 놓인 원화에서 면이 1m 넘게 찢어진다
W=dict(head={'head':1.},hood=({'hood':1.},dict(fz=.03)),hin={'hood':1.},bxR=({'bxR':1.},dict(fz=.03)),bxL=({'bxL':1.},dict(fz=.03)),torso=(['hips','spine','chest'],dict(rel=5,p=3,fz=.06)),
    cA=rag('cA','chest'),cB=rag('cB','chest'),**{n:(lambda C,n=n:list(C.pc[n]),rag(n)[1]) for n in('rgR','rgL')},bk=rag('bk','chest'),bd=(['hips','spine','chest'],dict(rel=5,p=3,eps=10)),**{n:rag(n) for n in('tA','tB','tC','sk','hem')},
    **{n:({n:1.},dict(fz=.03)) for n in('armR','foreR','armL','foreL')},handR=hand('R'),handL=hand('L'),**{a+s:({b+s:1.},dict(fz=.03)) for a,b in(('shin','sh'),('foot','ft')) for s in 'RL'},**{'thigh'+s:({'th'+s:1.},dict(fz=.03)) for s in 'RL'})
ZS=dict(hem=-.06,bxL=-.05,footL=-.04,shinL=-.025,thighL=-.01,footR=.005,shinR=.02,thighR=.035,tC=.05,tB=.065,tA=.08,bxR=.095,sk=.11,rgL=.125,handL=.128,foreL=.14,armL=.152,torso=.166,bk=.18,cB=.182,hin=.186,head=.20,hood=.25,rgR=.24,handR=.262,foreR=.276,armR=.29,cA=.305)
ZP={**ZS,'rgR':.302,'cA':.316}
ZA={**ZP,'bd':.25,'hem':.045,'thighR':.02,'shinR':.005,'footR':-.01,'thighL':.035,'shinL':.02,'footL':.005}
ZF=dict(hem=-.02,footL=-.01,shinL=.005,thighL=.02,footR=.005,shinR=.02,thighR=.035,bxL=.04,bxR=.04,tC=.05,tB=.065,tA=.08,sk=.105,torso=.15,rgL=.20,rgR=.225,handL=.24,foreL=.254,armL=.268,handR=.24,foreR=.254,armR=.268,cB=.285,cA=.30,hin=.302,head=.316,hood=.368)
ZQ={**ZF,'handR':.36,'foreR':.346,'armR':.29,'rgR':.24,'cA':.304}
ZB=dict(footL=-.03,shinL=-.015,thighL=.0,footR=-.03,shinR=-.015,thighR=.0,sk=.05,tC=.065,tB=.08,tA=.095,rgR=.125,rgL=.125,handR=.14,foreR=.154,armR=.168,handL=.14,foreL=.154,armL=.168,head=.17,torso=.185,cB=.20,cA=.20,hood=.216,bxR=.235,bxL=.235)
TS=dict(thighL=.90,shinL=.90,footL=.92,hin=.8,head=1.1);TF=dict(hin=.8,head=1.1)
# 앞치마는 허벅지를 덮은 만큼 허벅지를 따라간다(안 그러면 다리만 빠져나가고 치마에 다리 자국 구멍이 남는다)
skT=lambda *th:rag('sk')[0] if not th else (lambda C:['hips']+C.pc['sk']+list(th))
WS={**W,'sk':(skT('thR'),rag('sk')[1])};WF={**W,'sk':(skT('thR','thL'),rag('sk')[1])}
B.suit('S',ZS,WS,tint=TS);B.suit('SP',ZP,WS,tint=TS);B.suit('SA',ZA,W,tint=TF)
RM=(lambda C:list(C.pc['rgM']),rag('rgL')[1]);WB={**W,'rgL':RM}
# FA 의 치맛자락은 큰 손에 거의 다 가려 있다. 다리 자리가 같은 FP 원화의 다 드러난 자락을 빌린다(메워 그린 네모 자국이 없어진다)
B.suit('F',ZF,{**WF,'rgL':RM},tint=TF);B.suit('FP',ZQ,WF,tint=TF);B.suit('FA',ZF,WF,tint=TF,src=dict(tA='FP',tB='FP'))
for v in('B','BP','BA'):B.suit(v,ZB,WB)
ZU=dict(armR=.25,armL=.12)   # 치켜든 팔은 소매(아래팔)가 윗팔을 덮는다
# SU 두 팔을 치켜든 옆모습: 몸은 S, 두 팔은 SA 의 앞팔
B.suit('SU',ZS,WS,tint=TS,skip=('armR','foreR','handR','armL','foreL','handL','rgL'),src={n:'S' for n in ZS})
def hoff(n,sv):   # 손은 뼈 셋에 물려 rig.P 의 깊이 되돌림을 받지 못한다: 같은 셈을 여기서 해 준다
    L=np.array([0,ZS[n]*math.tan(EL)]);d=R2(B.C.mat(sv,n)[0]-B.C.mat('SU',n)[0])@L-L;w=B.VW[sv];return (d[0]*w.PX-(48 if n=='handR' else 30),-d[1]*w.PY)   # 빼는 칸은 손목을 소매 속으로 밀어 넣는 몫
for n in('armR','foreR','handR'):w=W[n];B.P(n,'SU',ZU.get(n,ZS[n]),w[0](B.C) if callable(w[0]) else w[0],src='SA',**w[1],**(dict(off=hoff(n,'SA')) if n[0]=='h' else {}))
for n in('armL','foreL','handL'):B.P(n,'SU',ZU.get(n,ZS[n]),W[n][0],src='SX',tint=.86,**W[n][1],**(dict(off=hoff(n,'SX')) if n[0]=='h' else {}))
if __name__=='__main__':
    if os.environ.get('HIDE'):   # 점검용: HIDE=rgR,bd 처럼 적은 조각을 투명하게
        for n,b in B.at.box.items():
            if n.rsplit('_',1)[0] in os.environ['HIDE'].split(','):B.at.im[b[1]:b[1]+b[3],b[0]:b[0]+b[2],3]=0
    MO=importlib.import_module(os.environ.get('MO','boss_mo'))
    pl=dict(w=8.6,c=4.8,g=0,wind=.7,gm=.25,max=8,up=.8,taper=.92,fl=.012)
    CH=[('tA',pl),('tC',pl),('tB',pl),('sk',{**pl,'max':6}),('hem',{**pl,'max':6}),('cA',{**pl,'w':10,'c':5.6,'max':9}),('cB',{**pl,'w':10,'c':5.6,'max':9}),('rgR',{**pl,'max':14}),('rgL',{**pl,'max':14}),('bk',{**pl,'max':10}),('rgM',{**pl,'max':14})]
    A=[0,1,2];X=dict(foot=dict(p=[.03,-.10,.02],y=.12,l=.20,w=.13),names=dict(footL='ftL',footR='ftR'),shed=dict(atk1=[[.87,3,['handR'],1,.7,A]],atk2=[[.87,6,['handR','handL'],1,1.,A]],cast=[[.99,5,['chest','head'],0,1.1,A]],hit=[[.03,3,['chest'],-1,.7,A]],death=[[.05,3,['chest'],-1,.7,A],[.95,5,['chest','hips'],0,.9,A]]))
    B.save(MO,CH,X,grow=('armR','armL','handR','handL'),reach=('fnR','fnL','bxR'),kick=(('spine',.08,15,.36),('chest',.12,15,.34),('head',-.20,16,.28),('hood',-.10,14,.26),('bxR',-.24,12,.18),('bxL',.24,12.5,.18),('armR',.12,11,.28),('armL',.12,11,.28)))
