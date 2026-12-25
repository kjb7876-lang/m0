"""첫 동료의 악마잔영 — 원화 조각 인형(카드).
묶음: 1 S 몸, 2 S 왼발(서기), 3 S 왼발(걷기), 4 SR 치켜들기, 5 SA 내리꽂기 몸, 6 온 칼, 7 땅에 박힌 칼(SA), 8 P 웅크린 몸, 9 P 칼, 10 땅에 박힌 칼(K), 11 옆으로 디딘 먼 다리, 12 앞으로 디딘 먼 다리, 13 SR 먼 다리, 14 B 뒤"""
from paths26 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
from rig import *
SLOT=dict(S=1,Sf=2,SWf=3,SR=4,SA=5,SAb=6,SAp=7,P=8,Pb=9,Kb=10,Sr=11,Fr=12,SRr=13,B=14)
# ================= 그림 =================
SCA=dict(S=.86,SR=.74,SA=.74,P=.74,B=.98);SOFT=('skB','skR','skL','capL','capR')
def scale(n):
    p,v=n.rsplit('_',1);return (.82 if p in SOFT else 1.12 if p=='head' else 1.)*SCA[v]
def wisp(v,b,z=2.6):
    """바람에 뜯겨 날리는 자락 끝 하나(네모 b 안에서 가장 큰 덩어리)"""
    s=np.s_[b[1]:b[3],b[0]:b[2]];a=PCS.pic(v)[s].astype(np.float32).copy();n,c=cv2.connectedComponents((a[...,3]>90).astype(np.uint8));k=np.bincount(c.ravel());k[0]=0;m=cv2.dilate((c==k.argmax()).astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32);h,w=m.shape;ed=np.clip(np.minimum.reduce([*np.mgrid[0:h,0:w],h-1-np.mgrid[0:h,0:w][0],w-1-np.mgrid[0:h,0:w][1]])/7,0,1);a[...,3]*=m*ed;a[...,:3]*=a[...,3:]/255;a=cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);A=np.clip(a[...,3]/255,0,1);return np.clip(a[...,:3]/np.maximum(A[...,None],.02),0,255),np.clip(A*1.3-.12,0,1)
_w=[wisp('S',(88,490,150,572)),wisp('S',(206,350,240,412)),wisp('SA',(228,728,262,806))]
FE=dict(w0=(*_w[0],.42),w1=(*_w[1],.33),w2=(*_w[2],.38));FE2=dict(w0=.25,w1=.20,w2=.22)      # 같은 그림을 큰 것·작은 것 두 벌로 쓴다
def slash(H_=560,W_=136,seed=5):
    """칼이 지나간 자리: 큰 붓을 한 번 휘두른 자국 한 장. 날 끝 쪽(u=1)은 가늘고 또렷하고 안쪽(u=0)으로 갈수록 옅으며, 꼬리(v=1)로 갈수록 붓털이 갈라져 마른 가닥만 남는다.
    결과 빛깔은 S 원화 밝은 앞자락 꼬리의 붓질에서 가져온다(붓털마다 원화 한 줄)"""
    a=PCS.pic('S').astype(np.float32);p,q=np.array([318.,560.]),np.array([192.,708.]);d=(q-p)/np.linalg.norm(q-p);n=np.array([-d[1],d[0]]);L=np.linalg.norm(q-p);v,u=np.mgrid[0:220,0:72]/np.array([219.,71.])[:,None,None];X=(p[0]+d[0]*v*L*.92+n[0]*(u-.5)*44).astype(np.float32);Y=(p[1]+d[1]*v*L*.92+n[1]*(u-.5)*44).astype(np.float32);A=cv2.remap(a[...,3],X,Y,cv2.INTER_LINEAR)/255;c=cv2.remap(a[...,:3]*(a[...,3:]/255),X,Y,cv2.INTER_CUBIC).mean(-1)/np.maximum(A,.05)
    g=cv2.GaussianBlur(np.where(A>.5,c,c[A>.5].mean()).astype(np.float32),(0,0),sigmaX=.7,sigmaY=26);g=cv2.resize((g-g.mean())/g.std(),(W_,H_),interpolation=cv2.INTER_CUBIC)      # 원화 붓결을 길이로만 문지른 것: 붓털 줄
    rs=np.random.RandomState(seed);ss=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1));v,u=np.mgrid[0:H_,0:W_]/np.array([H_-1.,W_-1.])[:,None,None]
    def hair(sg,k):z=cv2.GaussianBlur(rs.randn(1,W_*3).astype(np.float32),(0,0),sigmaX=sg,sigmaY=.01)[0];z=(z-z.mean())/z.std();x=np.arange(W_)[None]+W_+k*np.sin(v*2.1+.6)+k*.5*np.sin(v*5.3+1.9);return np.interp(x.ravel(),np.arange(W_*3),z).reshape(H_,W_)      # 살짝 굽이치는 붓털
    b=.42*hair(.8,3.)+.62*hair(1.7,3.)+.42*hair(4.2,3.)+.40*g;b=(b-b.mean())/b.std()
    e=ss(u,-.05,.60)*ss(1-u,.0,.050)*(.25+.75*ss(v,.0,.085));life=.50+.42*u**1.6+.17*hair(2.2,2.);dry=1-ss(v,life-.26,life+.10);gap=ss(b,-2.7+1.9*(1-u)+2.7*v,-1.3+1.7*(1-u)+2.4*v)      # 안쪽은 옅게 · 붓털마다 다른 데서 마른다 · 꼬리로 갈수록 사이가 벌어진다
    f=np.clip(e*(.16+.84*gap)*(.06+.94*dry)*(.84+.16*np.clip(b,-1,1)),0,1);f=np.maximum(f,.92*ss(u,.86,.94)*ss(1-u,.0,.050)*(1-ss(v,.66,1.))*(.35+.65*ss(v,.0,.07)))      # 날 끝이 지나간 가는 선. 칼에 닿는 머리는 붓을 대는 자리처럼 살짝 옅게 연다(눕힌 칼에서 조금 떨어져도 잘린 듯 보이지 않게)
    f*=1-ss(v,.90,1.);m=np.where(f>.004,.12+.50*(.5-np.sin(np.arcsin(1-2*f)/3)),0.)      # 셰이더의 문턱(.12~.62)을 거꾸로 푼 값
    k=np.clip(.46+.24*b+.34*(u-.5),0,1)[...,None];t=np.array([92,48,186.])*(1-k)+np.array([186,124,252.])*k;w=(np.maximum(.85*ss(u,.85,.955),.35*ss(b,.9,2.)*ss(u,.45,.8))*(1-.55*v))[...,None];t=t*(1-w)+np.array([244,226,255.])*w;return np.clip(t,0,255),np.clip(m,0,1)
def lift(im,g=.93,top=1.35):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로). 보랏빛 밝은 면만 조금 더 맑게"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None]
    vio=np.clip((c[...,2]-1.18*c[...,1])/.14,0,1);w=np.clip((c.max(-1)-.34)/.26,0,1);w=vio*w*w*(3-2*w);c=c*np.stack([1+.04*w,1-.05*w,1+.09*w],-1)
    o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
def ramp(q,a,b,k=.22):
    """허리띠 아래 그늘: a 에서 어둡고 b 까지 차츰 제 밝기로"""
    p={n:(x.copy() if hasattr(x,'copy') else x) for n,x in q.items()};a,b=np.array(a,float),np.array(b,float);d=b-a;h,w=p['im'].shape[:2];y,x=np.mgrid[0:h,0:w];t=np.clip(((x+p['x0']-a[0])*d[0]+(y+p['y0']-a[1])*d[1])/(d@d),0,1);t=t*t*(3-2*t);p['im'][...,:3]*=((k+(1-k)*t)[...,None]*np.array([.93,.86,1.03])).astype(np.float32);return p
def cut(q,j,L,soft=5.):
    """칼을 손잡이에서 L(m) 자리까지만 남긴다: 그 아래는 땅속"""
    p={k:(x.copy() if hasattr(x,'copy') else x) for k,x in q.items()};a,b=np.array(j[0],float),np.array(j[1],float);d=(b-a)/np.linalg.norm(b-a);h,w=p['im'].shape[:2];y,x=np.mgrid[0:h,0:w];t=(x+p['x0']-a[0])*d[0]+(y+p['y0']-a[1])*d[1];n=(x+p['x0']-a[0])*-d[1]+(y+p['y0']-a[1])*d[0];e=L*400+3.*np.sin(n*.9)+2.*np.sin(n*2.1+1);p['im'][...,3]*=np.clip((e-t)/soft,0,1);p['im'][...,:3]*=np.clip(.35+(e-t)/60,.35,1)[...,None]**.6;ys,xs=np.where(p['im'][...,3]>2);y1,x1=ys.max()+4,xs.max()+4
    for k in('im','h','u'):p[k]=p[k][:y1,:x1]
    return p
def heel(q,an,to):
    """앞모습 장화를 뒤꿈치로: 뾰족한 발끝을 둥글게 덜어 내고 아래에 밑창 그늘을 넣는다(뒷모습에서 발끝이 이쪽을 보지 않게)"""
    p={k:(x.copy() if hasattr(x,'copy') else x) for k,x in q.items()};h,w=p['im'].shape[:2];y,x=np.mgrid[0:h,0:w].astype(float);L=to[1]-an[1];v=(y+p['y0']-an[1])/L;al=p['im'][...,3]>90
    m=al&(np.abs(v-.40)<.10);xs=np.where(m)[1];cx=xs.mean();hw=max((xs.max()-xs.min())/2,4.);e=(x-cx)/hw;yb=.86-.22*np.clip(np.abs(e),0,1.3)**2.4;k=np.clip((yb-v)*L/2.2+.5,0,1);p['im'][...,3]=(p['im'][...,3]*k).astype(p['im'].dtype)
    s=np.clip((v-(yb-.17))/.05,0,1)*.62;c=np.clip((v-.02)/.5,0,1)*.16;p['im'][...,:3]=(p['im'][...,:3]*(1-s)[...,None]*(1-c)[...,None]).astype(p['im'].dtype);return p
def squeeze(q,a,b,k):
    """뼈 줄(a→b)을 따라서는 그대로 두고 너비만 k 배로 좁힌다"""
    p=dict(q);o=np.array([p['x0'],p['y0']],float);a,b=np.array(a,float)-o,np.array(b,float)-o;d=(b-a)/np.linalg.norm(b-a);n=np.array([-d[1],d[0]]);A=np.outer(d,d)+np.outer(n,n)/k;M=np.c_[A,a-A@a];h,w=p['im'].shape[:2];W=lambda x:cv2.warpAffine(x,M,(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
    im=p['im'].astype(np.float32);al=im[...,3:]/255;c=W(np.dstack([im[...,:3]*al,im[...,3]]));p['im']=np.dstack([np.clip(c[...,:3]/np.maximum(c[...,3:]/255,.02),0,255),c[...,3]]).astype(np.float32);p['h']=W(p['h'].astype(np.float32));p['u']=W(p['u'].astype(np.float32));return p
def top(q,a,b,t0,t1):
    """뼈 줄에서 t0 위쪽은 지우고 t1 부터 온전하게"""
    p=dict(q);p['im']=p['im'].copy();a,b=np.array(a,float),np.array(b,float);d=b-a;h,w=p['im'].shape[:2];y,x=np.mgrid[0:h,0:w];t=((x+p['x0']-a[0])*d[0]+(y+p['y0']-a[1])*d[1])/(d@d);p['im'][...,3]*=np.clip((t-t0)/(t1-t0),0,1);return p
if __name__=='__main__' or True:
    gy9=lambda v,y:(JV[v]['gy']-y)/VW[v].PY
    D['thighR_SA']=ramp(D['thighR_SA'],(540,440),(566,520));D['thighN_SA']=squeeze(D['thighR_SA'],(540,455),(600,572),.66)
    for v in ('S','SR'):D[f'shinR_{v}']=top(D[f'shinR_{v}'],JV[v]['knR'],JV[v]['anR'],.16,.30)
    LS=.70;LK=C.pt['K']['wpn'][0][1]+.03
    D['footL_Sh']=heel(D['footL_S'],J['anL'],J['toL'])
    D['wpn_Sp']=cut(D['wpn_S'],J['wpn'],LS);D['wpn_Sk']=cut(D['wpn_S'],J['wpn'],LK);print('박힌 칼 길이',round(LS,2),round(LK,2))
    for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
    c,m=slash();at.put('slash',c.astype(np.uint8),m,lo=60);SCA['Sp']=SCA['Sk']=SCA['Sh']=SCA['S']
    C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H)
def P(n,a,z,W,slot,bind=None,**k):
    """조각 n(원화 a)을 묶음 slot 에. bind: 뼈에 매는 자세(없으면 그 원화). 원화와 뼈 자세가 달라 도는 각도만큼 높이 몫(18도)도 돌려 둔다"""
    q=f'{n}_{a}'
    if q not in D:return
    v=bind or a;rig=isinstance(W,dict);C.plate(q,v,SLOT[slot],z,W,**{**dict(gs=(30 if rig else 17)*JV.get(a,J)['PX']/400),**k})
SOFTK=dict(rel=4,p=3,eps=10,fz=.04)
def cloth(a,slot,Z,bind=None,skip=(),tint={}):
    """자락·머리카락 한 벌"""
    pc=C.pc;Q=lambda n,W,**k:None if n in skip or f'{n}_{a}' not in D else P(n,a,Z[n],W,slot,bind,**{**SOFTK,**({'tint':tint[n]} if n in tint else {}),**k})
    Q('skB',['sk']+(pc['c2']+pc['c3'] if a!='B' else pc['cb']));Q('skL',['sk']+pc['c2']+pc['c3']);Q('skR',['sk']+pc['c0'] if a!='P' else {'thR':1.},fz=.03);Q('skF',['hips','thL']+pc['c1']+pc['c4'],fz=.03)
def upper(a,slot,Z,skip=(),tint={}):
    pc=C.pc;Q=lambda n,W,**k:None if n in skip or f'{n}_{a}' not in D else P(n,a,Z[n],W,slot,**{**k,**({'tint':tint[n]} if n in tint else {})})
    Q('capL',['armL']+pc['cp']+pc['cq'],**SOFTK);Q('capR',['armR']+pc['cr'],**SOFTK);Q('hairR',['head']+pc['h1'],**SOFTK);Q('hairL',['head']+pc['h0'],**{**SOFTK,'rel':3})
    Q('torso',['hips','spine','chest'],rel=5,p=3,eps=14,fz=.05);Q('hips',{'hips':1.});Q('head',{'head':1.});Q('wpn',{'wpn':1.})
    for s in 'RL':Q('arm'+s,{'arm'+s:1.},fz=.04);Q('fore'+s,{'fore'+s:1.},fz=.03);Q('hand'+s,{'hand'+s:1.},fz=.02)
def leg(a,slot,Z,s,skip=(),bind=None,**k):
    for n,b in(('thigh','th'),('shin','sh'),('foot','ft')):
        if n+s not in skip and f'{n}{s}_{a}' in D:P(n+s,a,Z[n+s],{b+s:1.},slot,bind,**{**dict(fz=.03),**k})
ZS=dict(capL=-.16,capR=-.15,skB=-.12,thighR=-.10,shinR=-.085,footR=-.075,hairR=-.05,armR=-.03,skR=-.02,skF=.045,shinL=.06,footL=.072,torso=.07,hips=.088,hairL=.095,head=.115,armL=.15,foreL=.165,handL=.18,foreR=.20,wpn=.21,handR=.225)
FAR=dict(shinR=.86,footR=.86,thighR=.60)
def farleg(a,slot,bind=None):
    leg(a,slot,ZS,'R',tint=.86);P('thighN','SA',-.10,{'thR':1.},slot,'SAt',tint=.5,fz=.02);P('shinR','SA',-.0875,{'shR':1.},slot,'SAk',tint=.62,fz=.02,name='kneeR_x')
upper('S','S',ZS);cloth('S','S',ZS);farleg('S','Sr');P('shinL','S',ZS['shinL'],{'shL':1.},'S',fz=.03)
P('footL','S',ZS['footL'],{'ftL':1.},'Sf');P('footR','S',ZS['footL'],{'ftL':1.},'SWf','SL')
for n,b in(('shin','sh'),('foot','ft')):q=D[f'{n}L_S'];P(n+'L','S',dict(shin=-.045,foot=-.04)[n],{b+'R':1.},'Fr','Sm',flip=True,off=(2*430-2*q['x0']-q['im'].shape[1],0),name=n+'R_Fm',fz=.03,tint=.84)
P('thighN','SA',-.055,{'thR':1.},'Fr','SAt',tint=.5,fz=.02)
ZR={**ZS,'foreR':.13,'handR':.215,'handL':.228};upper('SR','SR',ZR);cloth('SR','SR',ZR);farleg('SR','SRr');leg('SR','SR',ZR,'L')
def torso(slot,z=.07):
    """두 팔에 가려 속이 그려지지 않은 원화(SA·P)는 또렷한 S 의 갑옷 몸통을 입힌다: 팔이 벌어져도 속이 비지 않고, 원화가 바뀌어도 몸통이 이어진다"""
    P('torso','S',z,['hips','spine','chest'],slot,rel=5,p=3,eps=14,fz=.05)
ZA={**ZS,'thighR':.02,'shinR':.03,'footR':.035,'armR':.145,'foreR':.16};upper('SA','SA',ZA,skip=('wpn','torso'));torso('SA');cloth('SA','SA',ZA)
for s in 'RL':leg('SA','SA',ZA,s)
P('wpn','SA',.21,{'wpn':1.},'SAb');P('wpn','Sp',.21,{'wpn':1.},'SAp','S')
ZP=dict(capL=-.16,skB=-.12,skR=-.06,shinR=-.02,footR=-.01,thighR=.0,skF=.02,shinL=.04,thighL=.05,footL=.06,hairL=.095,armR=.10,head=.12,foreR=.13,armL=.15,foreL=.165,wpn=.21,handR=.225);upper('P','P',ZP,skip=('torso',));torso('P',-.03);cloth('P','P',ZP)
for s in 'RL':leg('P','P',ZP,s)
P('handL','S',.155,{'handL':1.},'P');q=D['wpn_S'];P('wpn','S',.21,{'wpn':1.},'Pb','Sx',flip=True,off=(2*430-2*q['x0']-q['im'].shape[1],0),name='wpn_Sx');P('wpn','Sk',.145,{'wpn':1.},'Kb','S')
ZB=dict(shinL=-.10,shinR=-.10,footL=-.09,footR=-.09,skL=.02,skR=.02,skB=.03,hips=.05,torso=.07,wpn=-.045,foreL=-.03,foreR=-.03,handL=-.02,handR=-.02,armL=.09,head=.115,armR=.13,hairL=.08);upper('B','B',ZB);cloth('B','B',ZB);P('wpn','S',ZB['wpn'],{'wpn':1.},'B',off=(-11,-17))      # 뒤에서는 주먹이 자루를 덮는다: 걸을 때 손과 코등이 사이가 벌어지지 않게 2.5cm 당긴다

for s,b in(('L','Bl'),('R','Br')):
    for n,k,a in(('shin','sh','S'),('foot','ft','Sh')):P(n+'L',a,ZB[n+s],{k+s:1.},'B',b,tint=.62,name=f'{n}{s}_Bm')
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import json
from cmo import Kin
if __name__=='__main__':
    import boss_mo as MO
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;GW=np.zeros(len(P9));C.M.GLOW=GW;json.dump(C.M.tag,open(OUT9+'/tags.json','w'));K=Kin(C,[])
    # 물속처럼 흐르게: 사슬은 느린 용수철(w 작게), 바람은 약하게, 큰 물결은 동작마다 적은 bend 가 만든다
    hair=dict(w=7.4,c=3.6,g=0,wind=.55,gm=.35,max=26,up=.55,taper=.94,fl=.02);rib=dict(w=7.6,c=4.0,g=0,wind=.75,gm=.35,max=24,up=.8,taper=.94,fl=.02);sk=dict(w=8.6,c=4.4,g=0,wind=.4,gm=.25,max=18,up=.75,taper=.93,fl=.015);rag=dict(w=7.4,c=3.6,g=0,wind=.6,gm=.3,max=24,up=.7,taper=.93,fl=.02);tail=dict(w=8.,c=3.9,g=0,wind=.5,gm=.3,max=24,up=.8,taper=.93,fl=.02)
    PH=dict(h0=hair,h1={**hair,'max':18},cp=rib,cq=rib,cr=rib,c0=sk,c1=tail,c2=rag,c3=rag,c4=tail,cb=sk);CH=[dict(b=C.pc[n],**PH[n]) for n in CHN];MO.CH=CH;MO.CI={n:i for i,n in enumerate(CHN)};MO.NS={n:len(C.pc[n]) for n in CHN}
    clips,meta=MO.all_clips(K,C);print('동작',len(clips),round(time.time()-t0,1),'초')
    RS={v:C.rests(v,CH) for v in MO.VIS}
    a9,b9=C.pt['S']['wpn'];u9=lambda t:[*r4(R.J['wpn'][:2]+(R.T['wpn'][:2]-R.J['wpn'][:2])/np.linalg.norm(R.T['wpn'][:2]-R.J['wpn'][:2])*t-R.J['wpn'][:2]),-.06]
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.26,17,.28),('armR',.20,11,.26),('armL',.26,10,.26),('foreR',.14,10,.24),('foreL',.18,9,.24),('wpn',.10,10,.24))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=0,wind=dict(idle=.5,walk=1.0,death=.12,burst=1.5)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(FE[n][1].shape[1]/FE[n][1].shape[0],3),round(h/.52,3)] for n,h in [*((n,x[2]) for n,x in FE.items()),*FE2.items()]])
    uv=r4([*at.uv('slash',0.,0.),*at.uv('slash',1.,1.)]);uw=r4([*at.uv('slash',.30,.10),*at.uv('slash',.74,1.)])
    # 자취는 늘 칼에 붙어 있고(stay 없음) 칼이 멎으면 꼬리가 칼을 따라잡으며 통째로 가늘어지고 옅어진다. 베지 않는 동작에서는 그리지 않는다(soft)
    X['blade']=dict(b='wpn',p=u9(.22),q=u9(.99),window=.062,cap=.56,only=1,soft=dict(cast=.62,walk=.001,idle=.001,hit=.001,death=.001),head=[1.16,1.08,1.20],tail=[.72,.52,1.02],strands=[dict(uv=uv,v=[.36,1.0],w=[.93,1.0],tp=.72,len=1.,a=1.),dict(uv=uw,v=[.02,.40],w=[.80,.93],tp=.62,len=.74,a=.42)])
    BIG,SML=[0,1,2],[3,4,5];e_=lambda *n:[C.pc[x][-1] for x in n]      # 자락 끝에서 뜯겨 나온다
    # 뜯겨 나오는 자락 끝은 뜻이 있는 두 때에만(땅에 꽂을 때 · 무너져 풀릴 때), 크고 작은 것을 섞어 한꺼번에. 한두 점만 떠다니면 얼룩으로 읽힌다
    X['shed']=dict(cast=[[.985,4,e_('c0','c2','c3'),0,1.15,BIG],[.995,6,e_('c0','c1','c2','c3','c4'),0,1.25,SML]],death=[[1.40,5,e_('c2','c3'),-1,.7,BIG],[1.42,4,e_('c2','c3','cq'),-1,.8,SML],[2.30,8,e_('c2','c3','cq','cp'),-1,.75,BIG],[2.36,6,e_('c1','c2','c3','cp','cq'),-1,.9,SML]])
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['wpn','handR','handL']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    os.makedirs(OUT9+'/out',exist_ok=True);print(glb(OUT9+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
