"""숨이 끊긴 전령의 그림자 — 원화 조각 인형(카드). 묶음: 1 S, 2 SR 귀 기울임, 3 SA 뻗기, 4 SG 숙이고 뻗기, 5 F, 6 B, 7 K 내려앉은 옷, 8 풀린 두루마리, 9 뒤에서 본 풀린 두루마리, 10 KB 등을 보이고 내려앉은 옷"""
from paths27 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from hcard import *
import pcs as PCS,pickle,os,io,time,json
from mkp import LX,LC,PC
from joints import V as JV
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초',flush=True)
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()};J=JV['S'];SEG=82;PSEG=68;NEX=4;NPP=6;PV=430.
VW['L']=View(400.,LX,LC);VW['L'].PY=float(os.environ.get('LPY','345'));VW['P']=View(PV,0,PC);VW['P'].PY=PV
at=Atlas(2048,2048,3);C=HCard(VW,at);B=C.bone;R=C.R
SLOT=dict(S=1,SR=2,SA=3,SG=4,F=5,B=6,K=7,P=8,PB=9,KB=10);SK=['c0','c1','c2','c3','c4','c5'];KP_=['k0','k1','k2','k3'];FN=['f1','f2','f3','f4','f5'];STR=['s0','s1']
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
PAR=dict(hips='root',chest='hips',head='chest',armN='chest',sleN='armN',armF='chest',foreF='armF',wpn='foreF')
EX=[f'ex{i+1}' for i in range(NEX)];PP=[f'pp{i}' for i in range(NPP)]
def body(j):
    o=dict(hips=(j['hip'],j['waist']),chest=(j['waist'],j['neck']),head=(j['neck'],j['top']));o.update({n:j[n] for n in PAR if n not in o})
    w,h=np.array(j['wpn'][1],float),np.array(j['wpn'][1],float)-np.array(j['wpn'][0],float);h/=np.linalg.norm(h);c0,c1=(np.array(q,float) for q in j['cuff']);cd=(c1-c0)/np.linalg.norm(c1-c0)
    for e in EX:o[e]=(tuple(c0),tuple(c0+cd*SEG))      # 접혀 있을 때는 모두 소매 끝에 포개진다
    o['foreN']=j['cuff'];o['handN']=j['handN']
    for f in FN:o[f+'a']=(j[f][0],j[f][1]);o[f+'b']=(j[f][1],j[f][2])
    w0=w-h*34
    for p in PP:o[p]=(tuple(w0),tuple(w0+h*PSEG*400/PV))
    a=np.array(j['hip'],float);d=a-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(a),tuple(a+d*60));return o
b0=body(J)
for n,p in PAR.items():B(n,*b0[n],p)
for i,e in enumerate(EX):B(e,*b0[e],EX[i-1] if i else 'sleN')
B('foreN',*b0['foreN'],EX[-1]);B('handN',*b0['handN'],'foreN')
for f in FN:B(f+'a',*b0[f+'a'],'handN');B(f+'b',*b0[f+'b'],f+'a')
for i,p in enumerate(PP):B(p,*b0[p],PP[i-1] if i else 'wpn')
B('sk',*b0['sk'],'hips')
for n in KP_:C.chain(n,J[n],'chest',seg=3)
C.chain('k4',J['k4'],'chest',seg=3)
for n in SK:C.chain(n,J[n],'sk',seg=3)
C.chain('drN',J['drN'],'sleN',seg=2);C.chain('drF',J['drF'],'armF',seg=2)
for n in STR:C.chain(n,J[n],'wpn',seg=2)
CH_=KP_+['k4']+SK+['drN','drF']+STR
for v,j in JV.items():
    if v=='S':continue
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));o=body(j);o.update({n:j[n] for n in CH_});C.paint(v,**o)
C.pt['L'].update({e:(VW['L']((LX+i*SEG,LC)),VW['L']((LX+i*SEG+SEG,LC))) for i,e in enumerate(EX+['foreN'])});C.pt['P'].update({p:(VW['P']((i*PSEG,PC)),VW['P']((i*PSEG+PSEG,PC))) for i,p in enumerate(PP)})
a_=np.linalg.norm(R.J['pp0'][:2]-R.J['wpn'][:2]);C.pt['P']['wpn']=(np.array([-a_,0.]),np.array([np.linalg.norm(R.T['wpn'][:2]-R.J['wpn'][:2])-a_,0.]))      # 종이 첫머리는 두루마리를 따르다가 차츰 제 마디로 휜다
# ================= 그림 =================
SC=dict(KB=.74,S=.92,F=.88,SR=.74,SA=.84,SG=.82,B=.80,K=.74,L=1.,P=.96)
def scale(n):
    p,v=n.rsplit('_',1);return float(os.environ.get('ATS','.94'))*SC[v]*(1.14 if p in('head','handN','foreN','hndF') else .84 if p in('capN','capF') else .94 if p=='body' else 1.)
def lift(im,g=.97,top=1.35,sh=.5,mul=.88):      # 게임 안에서 2D 와 같은 밝기로(lum.py 로 잰 값: g=.90, mul=1 이면 2D 보다 22% 밝았다)
    c=im[...,:3].astype(np.float32);b=cv2.GaussianBlur(c,(0,0),1.2);c=np.clip(c+(c-b)*sh,0,255)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.04)/.08,0,1);c=c*k[...,None]*mul;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);wm=np.clip((cv2.GaussianBlur(c[...,0]-c[...,2],(0,0),1.)-.03)/.07,0,1);c=c*(1+(.27+.20*wm)*np.clip((.62-L)/.34,0,1))[...,None]   # 심사(8.30): 게임 크기에서 검정 한 톤으로 뭉침 → 어두운 쪽 1.27배, 갈색 앞섶과 금사슬 1.47배, 뼈손은 그대로
    o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('atlas',at.W,at.H,flush=True)
def P(n,v,z,W,src=None,**k):
    sv=src or v;q=f'{n}_{sv}'
    if q not in D:return
    if sv!=v and isinstance(W,dict) and len(W)==1:
        b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(v,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    C.plate(q,sv,SLOT[v],z,W,**{**dict(gs=24,name=f'{n}_{v}'),**k})
S9=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
def hoodw(v):
    """두건은 머리를, 어깨에 닿은 목깃은 가슴을 따른다"""
    j=JV['S' if v=='F' else v];nk,tp=np.array(j['neck'],float),np.array(j['top'],float);u=tp-nk;l=np.linalg.norm(u);u/=l;e=np.array([-u[1],u[0]])
    def f(X):
        r=X-nk;a=(r@u)/l;b=np.abs(r@e);w=(S9((a+.35)/.35) if v=='F' else S9((a-.02)/.50))*(1-S9((b-46)/46)*(1-S9((a-.55)/.3)));return [{'head':float(x),'chest':float(1-x)} if .005<x<.995 else {('head' if x>=.5 else 'chest'):1.} for x in w]
    return f
# 깊이 순서(보는 쪽이 +)
Z0=dict(mth=.100,capF=-.13,capN=-.12,armF=-.075,foreF=-.060,str=.082,wpn=.090,hndF=.095,body=-.02,lng=.108,foreN=.105,handN=.110,armN=.118,head=.135)
ZZ=dict(S={},F={},SR=dict(armF=.082,wpn=.112,handN=.20,armN=.118),SA=dict(armF=-.075,foreF=-.055,wpn=.092,str=.084),SG=dict(armF=-.05,wpn=.20,capN=-.12),B=dict(mth=-.080,wpn=-.078,foreF=-.074,armF=-.055,foreN=-.072,handN=-.066,lng=-.069,armN=-.052,body=.0,capN=-.13,capF=-.13),K=dict(cape=.11,armN=.165,handN=.155,wpn=.12,head=.17,body=-.02),KB=dict(cape=.10,armN=.105,handN=.10,wpn=.12,head=.17,body=-.02))
def lay(sv,z,deg):
    """긴 띠(팔뼈·종이)는 제 그림에서 가로로 그려져 있어, 깊이만큼 위로 올려 주는 보정이 돌면서 옆으로 샌다. 실제로 쓰이는 각도에 맞춰 미리 돌려 둔다"""
    L=np.array([0,z*math.tan(EL)]);d=R2(math.radians(deg))@L-L;w=VW[sv];return (d[0]*w.PX,-d[1]*w.PY)
def papw(X):
    """종이: 이웃 세 마디에 둥글게 나눈 무게(이차 B-스플라인). 마디마다 꺾이지 않고 활처럼 휜다"""
    u=X[:,0]/PSEG;N=['wpn']+PP;o=[]
    for x in u:
        w={}
        for j in range(-2,NPP+2):
            t=abs(x-(j-.5));b=.75-t*t if t<.5 else .5*(1.5-t)**2 if t<1.5 else 0.
            if b>1e-4:n=N[min(max(j,0),NPP)];w[n]=w.get(n,0.)+b
        s=sum(w.values());o.append({k:v/s for k,v in w.items()})
    return o
def heapw(X):
    """내려앉은 옷더미: 사슬은 절반만 따르게 해서, 떨어지는 바람에 한쪽 자락이 네모난 판처럼 들리지 않게"""
    v='K';L=[n for i in SK+KP_+['k4'] for n in C.pc[i]];P_=VW[v](X);D=np.stack([segd(P_,*(lambda a,o:(o,o+R2(a)@(R.T[b][:2]-R.J[b][:2])))(*C.mat(v,b))) for b in L]);w=1/(D+.07)**3;w=np.where(w>=np.sort(w,0)[-3],w,0);w/=w.sum(0);k=.42*np.clip((np.abs(X[:,0]-400)-70)/90.,0,1);return [{**{L[j]:float(w[j,i]*k[i]) for j in np.nonzero(w[:,i])[0] if w[j,i]*k[i]>.01},'hips':1.} if k[i]<.02 else (lambda q:{**q,'hips':1-sum(q.values())})({L[j]:float(w[j,i]*k[i]) for j in np.nonzero(w[:,i])[0] if w[j,i]*k[i]>.01}) for i in range(len(X))]
def suit(v):
    Z={**Z0,**ZZ[v]};src='S' if v=='F' else 'K' if v=='KB' else None;cs=[n for i in SK for n in C.pc[i]];ks=lambda *c:[n for i in c for n in C.pc[i]]
    P('capF',v,Z['capF'],['chest']+ks('k4'),rel=3,p=4,eps=9,gs=26);P('capN',v,Z['capN'],['chest']+ks(*KP_),src=src,rel=4,p=3,eps=11,gs=26,fz=.03)
    P('armF',v,Z['armF'],['armF']+ks('drF') if v!='B' else {'armF':1.},src=src,rel=3,p=4,eps=9,fz=.03);P('foreF',v,Z['foreF'],{'foreF':1.},src=src,gs=16)
    if v in('K','KB'):
        P('body',v,Z['body'],heapw,src=src);P('cape',v,Z['cape'],['chest','hips'],rel=4,p=3,eps=14);P('head',v,Z['head'],{'head':1.},gs=18)
    else:P('body',v,Z['body'],['hips','chest','sk']+cs,rel=6,p=3,eps=16,fz=.03);P('head',v,Z['head'],hoodw(v),gs=17)
    P('str',v,Z['str'],['wpn']+ks(*STR),src=src,gs=10,rel=1,p=5,eps=5);P('wpn',v,Z['wpn'],{'wpn':1.},src=src,gs=18);P('hndF',v,Z['hndF'],{'foreF':1.},src=src,gs=9)
    if v in('SA','SG','B'):P('mth',v,Z['mth'],{'sleN':1.},gs=12);C.plate('lng_L','L',SLOT[v],Z['lng'],EX+['foreN'],gs=9,rel=1,p=6,eps=5,name=f'lng_{v}',off=lay('L',Z['lng'],math.degrees(C.mat('L','foreN')[0]-C.mat(v,'foreN')[0])))
    P('foreN',v,Z['foreN'],['foreN','handN'],src=src,gs=11,rel=1,p=4,eps=8);P('handN',v,Z['handN'],['foreN','handN']+[f+x for f in FN for x in 'ab'],src=src,gs=6.5,rel=1,p=6,eps=2.5)
    P('armN',v,Z['armN'],['armN','sleN']+(ks('drN') if v!='SR' else []),src=src,rel=3,p=4,eps=10,gs=20)
for v in('S','SR','SA','SG','F','B','K','KB'):suit(v)
C.plate('pap_P','P',SLOT['P'],.086,papw,gs=11,name='pap_P',off=lay('P',.086,107));C.plate('pap_P','P',SLOT['PB'],-.085,papw,gs=11,name='pap_PB',tint=.86,off=lay('P',-.085,65))
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초',flush=True)
# ================= 그물 담아 두기 → 동작·저장은 fin.py =================
if __name__=='__main__':
    C.CFG=dict(KP_=KP_,SK=SK,STR=STR);C.D=None
    pickle.dump(C,open(OUT9+'/cache/mesh.pkl','wb'),4);print('그물 저장',round(time.time()-t0,1),'초',flush=True)
    if not os.environ.get('MESH'):
        import subprocess;subprocess.run([sys.executable,HERE9+'/fin.py'],check=True)
