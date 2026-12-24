"""의존 신호 포식자 — 원화 조각 인형(카드). 묶음 1 S, 2 SP 집게 들기, 3 SA 내지르기, 4 F, 5 FP, 6 FA, 7 B, 8 BA"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b68']
from rig import *
import pcs as PCS
from joints import V as JV
t0=time.time();D=PCS.X.all();print('조각',len(D),round(time.time()-t0,1),'초')
PAR=dict(hips='root',spine='hips',chest='spine',head='chest',hrR='head',hrL='head',armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',clT='handL',clO='handL',clS='handL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
def JB(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),head=(j['neck'],j['top']))
    for n in('hrR','hrL','clT','clO','clS'):o[n]=j[n]
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
CHN=dict(m1=('chest',2),m2=('chest',3),m3=('chest',3),m4=('chest',3),st=('hips',3),cp=('chest',3))
B=Boss('/tmp/b68',JV,D,PAR,JB,CHN)
SC=dict(S=1.,SP=.86,SA=.92,F=.80,FP=.72,FA=.66,B=.76,BA=.72)
def scale(n):
    p,v=n.rsplit('_',1);return .86*SC[v]*(1.12 if p in('hood','claw') else .72 if p in('torso','cp') else .8 if p in('thighR','thighL','str') else 1.)
FE=dict(fe0=chip(D,'m1_S',z=.55,h=.34),fe1=chip(D,'m3_SP',z=.5,h=.30),fe2=chip(D,'clS_S',z=.8,h=.26))
def col(c):   # 잿빛 껍질: 밝은 결에 옅은 찬빛을 돌려 2D 와 같은 은회색으로
    return c
B.pack(scale,FE,g=.87,top=1.42,fn=col)
rag=lambda n,**k:(lambda C:['chest']+C.pc[n],dict(rel=4,p=3,eps=9,fz=.05,**k))
W=dict(hrR={'hrR':1.},hrL={'hrL':1.},hood={'head':1.},m1=rag('m1'),m2=rag('m2'),m3=rag('m3'),m4=rag('m4'),cp=rag('cp'),torso=(['hips','spine','chest'],dict(rel=5,p=3,fz=.06)),str=(lambda C:['hips']+C.pc['st'],dict(rel=3,p=3,eps=10,fz=.03)),
    armL=(['chest','armL'],dict(rel=3,p=4,eps=6,fz=.05,rad=dict(chest=.45))),claw=({'handL':1.},dict(gs=17)),**{n:({n:1.},dict(gs=16,fz=.02)) for n in('clT','clO','clS')},**{n:({n:1.},dict(fz=.04)) for n in('armR','foreR','handR','foreL')},
    **{a+s:({b+s:1.},dict(fz=.03)) for a,b in(('thigh','th'),('shin','sh'),('foot','ft')) for s in 'RL'})
ZS=dict(hrL=-.02,footL=-.085,shinL=-.065,thighL=-.045,footR=-.01,shinR=.01,thighR=.03,clO=.0,claw=.03,clS=.035,clT=.04,foreL=.06,armL=.08,m4=.10,str=.11,torso=.12,armR=.18,foreR=.165,handR=.15,m3=.215,m2=.245,m1=.275,hood=.29,hrR=.38)
ZF=dict(hrL=.03,m4=.04,footR=.0,thighR=.03,shinR=.015,footL=.07,shinL=.09,thighL=.11,str=.12,torso=.13,clO=.20,clS=.21,clT=.215,claw=.225,foreL=.26,armL=.28,handR=.20,foreR=.215,armR=.23,m3=.27,m2=.30,m1=.33,hood=.345,hrR=.44)
ZB=dict(hrL=.0,hrR=.0,handR=.03,foreR=.05,armR=.06,footR=.08,shinR=.10,thighR=.12,footL=.12,shinL=.14,thighL=.16,clS=.17,clO=.18,clT=.185,claw=.20,foreL=.23,armL=.25,str=.27,cp=.29,m4=.34,m3=.37,m2=.40,m1=.43,hood=.46)
FAR=dict(thighL=.84,shinL=.84,footL=.84,hrL=.9)
B.suit('S',ZS,W,tint=FAR);B.suit('SP',ZS,W,tint=FAR);B.suit('SA',ZS,W,tint=FAR)
B.suit('F',ZF,W);B.suit('FP',ZF,W);B.suit('FA',{**ZF,'clO':.33,'clT':.36,'claw':.40,'foreL':.345,'armL':.33},W,src=dict(thighL='FP',shinL='FP',footL='FP',str='FP'))
B.suit('B',ZB,W);B.suit('BA',ZB,W)
# 다리가 움직인 뒤에도 뒤가 뚫려 보이지 않게, 허벅지 자리에 그늘진 옆구리를 한 겹 깔아 둔다
for v,L in dict(S=['thighR'],SP=['thighR'],F=['thighR','thighL'],FP=['thighR','thighL'],B=['thighR','thighL'],BA=['thighR','thighL']).items():
    for n in L:B.P(n,v,dict(S=-.03,F=-.01,B=.05)[v[0]],{'hips':1.},name=f'hip{n[-1]}_{v}',tint=.62,gs=26)
if __name__=='__main__':
    import boss_mo as MO
    pl=dict(w=9.5,c=5.4,g=0,wind=.7,gm=.25,max=11,up=.8,taper=.92,fl=.015)
    CH=[('m1',{**pl,'max':8}),('m2',pl),('m3',pl),('m4',{**pl,'max':14}),('st',{**pl,'w':8.4,'c':5.8,'max':6}),('cp',{**pl,'max':9})]
    A=[0,1,2];X=dict(foot=dict(p=[.02,-.10,.02],y=.12,l=.16,w=.14),names=dict(footL='ftL',footR='ftR'),shed=dict(atk1=[[.87,3,['handL'],1,.7,A]],atk2=[[.87,5,['handL'],1,1.,A]],cast=[[.99,5,['chest','head'],0,1.1,A]],hit=[[.03,3,['chest','m21'],-1,.7,A]],death=[[.05,3,['chest'],-1,.7,A],[.86,5,['chest','hips'],0,.9,A]]))
    ch9=[dict(b=B.C.pc[n],**q) for n,q in CH];X['card']=dict(rest={v:B.C.rests(v,ch9) for v in B.VIS},keep='^(hips|th|sh|ft)',aim=.42,wind=dict(idle=.6,walk=1.1,death=.15,burst=1.7),grow=['foreL','handL'])   # 치는 순간 집게만 조금 커진다(가까이 다가오는 느낌, 바닥까지 닿게)
    B.save(MO,CH,X,reach=('handL','clO','clT','clS','handR'),kick=(('spine',.10,15,.34),('chest',.15,15,.32),('head',-.24,16,.28),('hrR',-.34,24,.12),('hrL',-.38,26,.12),('armR',.20,11,.26),('armL',.16,11,.26),('foreL',.12,10,.24)))
