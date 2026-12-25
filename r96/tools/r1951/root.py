"""종이 왕 — 원화 조각 인형(카드). 콘셉트 원화 한 벌이 비스듬한 앞과 앞을 함께 맡고, 머리·앞팔·발·날개만 묶음으로 바꿔 켠다. 뒤는 따로 한 벌."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import pcs as PCS,pickle,os,io,time
from joints import V as JV
import king_mo as MO      # 함께 쓰는 연장이 길 순서를 바꾸므로 이 보스 것을 먼저 부른다
from card import *
from paths51 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
def stroke(n,r,*L):
    """왕관 가시의 가는 목을 굵게 잇는다: 화면에서 두 점보다 가늘면 끝이 떨어진 점처럼 보인다. L 은 원화 칸의 꺾은선, r 은 반 굵기"""
    q=D[n];e=6;ty=np.asarray(q['im']).dtype;m=np.pad(np.asarray(q['im']).astype(np.float32),((e,e),(e,e),(0,0)));y,x=np.mgrid[:m.shape[0],:m.shape[1]].astype(np.float32);G=np.stack([x+q['x0']-e,y+q['y0']-e],-1);o=np.full(x.shape,99.,np.float32);A=m[...,3]>200
    for P in L:
        for a,b in zip(P[:-1],P[1:]):
            a,b=np.array(a,np.float32),np.array(b,np.float32);t=np.clip(((G-a)@(b-a))/max((b-a)@(b-a),1e-6),0,1);o=np.minimum(o,np.linalg.norm(G-a-t[...,None]*(b-a),axis=-1)+(r*.5*(1-t) if tuple(a)==tuple(np.float32(P[0])) else 0))      # 끝 쪽은 뾰족하게 가늘어진다
    al=np.clip(r+.5-o,0,1)*255;z=al>m[...,3];i=PCS.edt(~A,return_distances=False,return_indices=True);c=cv2.GaussianBlur(m[i[0],i[1],:3],(0,0),.7);k=1-.45*np.clip((o-r+2.2)/2.2,0,1)[...,None];m[z,:3]=(c*k)[z];m[z,3]=al[z];p2=lambda g:np.pad(np.asarray(g),e)
    D[n]={**q,'x0':q['x0']-e,'y0':q['y0']-e,'im':np.clip(m,0,255).astype(ty),**{g:p2(q[g]) for g in 'hu'}}
stroke('crown_S',4.6,[(709,74),(713.2,88),(713.5,100),(708,115)],[(621.5,58),(619,69),(616.5,78),(615.5,90)]);stroke('crown_B',5.2,[(827,304),(830,322),(832.5,342)])
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()}
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S'];SLOT=MO.SLOT
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
def body(j):
    """이 원화에 찍힌 관절만으로 뼈를 만든다(팔만 있는 원화, 머리만 있는 원화도 있다)"""
    P=dict(hips=('hip','waist'),spine=('waist','belly'),chest=('belly','chest'),neck=('chest','neck'),head=('neck','top'))
    for s in 'RL':P.update({'arm'+s:('sh'+s,'el'+s),'fore'+s:('el'+s,'wr'+s),'hand'+s:('wr'+s,'tp'+s),'th'+s:('hp'+s,'kn'+s),'sh'+s:('kn'+s,'an'+s),'ft'+s:('an'+s,'to'+s)})
    o={n:(j[a],j[b]) for n,(a,b) in P.items() if a in j and b in j};o.update({n:j[n] for n in ('crown','wing') if n in j});return o
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',crown='head',wing='chest',armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
B('sk',J['hip'],(J['hip'][0],J['hip'][1]+60),'hips')
FB=5;FL=1.12;s0=J['shR'];up=lambda p,m,v='S':(p[0],p[1]-m*VW[v].PY)      # 큰 부채 날개: 어깨에서 다섯 장, 장마다 뿌리와 끝 두 마디(쉬는 자세는 위를 본다)
B('fan',s0,up(s0,.3),'chest')
for k in range(FB):B(f'f{k}',s0,up(s0,FL*.55),'fan');B(f'g{k}',up(s0,FL*.55),up(s0,FL),f'f{k}')
CHN=dict(c0=3,c1=2,c2=3,c3=3,c4=2);HNG=dict(hr=(2,'head'),cp=(2,'chest'),mn=(2,'chest'),rr=(3,'handR'),r1=(2,'foreL'),r2=(2,'handL'))
for n,k in CHN.items():C.chain(n,J[n],'sk',seg=k)
for n,(k,p) in HNG.items():C.chain(n,J[n],p,seg=k)
def pose(v):
    """몸 전체가 있는 자세: 관절·사슬·부채 뿌리"""
    j=JV[v];o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);q=j['PX']/456;o['sk']=(tuple(h),tuple(h+d*60*q));s=j['shR'] if v[0]=='B' else J['shR'];o['fan']=(s,up(s,.3,v))
    for k in range(FB):o[f'f{k}']=(s,up(s,FL*.55,v));o[f'g{k}']=(up(s,FL*.55,v),up(s,FL,v))
    for n in (*CHN,*HNG):
        if n in j:o[n]=j[n]
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));C.paint(v,**o)
for v in MO.VIS:
    if v!='S':pose(v)
for v in ('FP','FPh','FA','A3','BA'):C.paint(v,**{n:q for n,q in body(JV[v]).items() if n[:2] not in('hi','sp','ch')})
def view(v,src,PX=None,**k):j=JV[src];VW[v]=View(PX or j['PX'],j['cx'],j['gy']);C.pt[v]={};C.paint(v,**k)
view('C','S',ftR=(J['anR'],JV['C']['toR']));view('Sx','S',ftR=(J['anL'],J['toL']))      # 뒷발: 그린 그대로 / 앞발 그림으로
mx=lambda j,p:(2*j['cx']-p[0],p[1]);jb=JV['B'];view('Bw','B',armL=(mx(jb,jb['shR']),mx(jb,jb['elR'])))      # 뒤 왼 윗소매: 오른 윗소매를 뒤집어 어깨 망토 밑에
CK=1.2      # 왕관은 콘셉트 원화보다 조금 크게: 게임의 2D 는 왕관이 머리보다 넓어 멀리서도 왕으로 읽힌다
for v,q in (('cS','S'),('cF','FPh'),('cB','B')):
    j=JV[q];b=j['crown'][0];VW[v]=View(j['PX']/CK,b[0]-(b[0]-j['cx'])/CK,b[1]+(j['gy']-b[1])/CK);C.pt[v]={};C.paint(v,crown=j['crown'])
# ================= 그림 =================
SC=dict(S=1.,B=.97,FP=.97,FA=.68,A3=.95,BA=.97)
def scale(n):
    p,v=n.rsplit('_',1);return (.5 if p=='skB' else .8 if p[:5]=='thigh' else 1.14 if p in('head','crown') else 1.)*SC[v]
def lift(im,g=1.,con=1.05):
    """먹선 대비만 살짝 살린다(원화의 밝기는 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=(np.clip(.5+(L**g-.5)*con,0,1)/L);o=im.copy();o[...,:3]=np.clip(c*k[...,None]*255+.5,0,255).astype(im.dtype);return o
# 원화마다 조금씩 다른 명암을 콘셉트 원화의 명암에 맞춘다(왕관의 금빛은 그대로). 앞으로 내민 큰 손은 접힌 골을 또렷하게
LV=dict(S=(23.5,43.9,61.6,72.9,80.8),FA=(36.5,49.,61.6,76.5,84.7),A3=(31.8,43.1,60.,75.7,83.1),BA=(34.,45.9,58.,66.3,76.1),B=(25.5,43.1,58.,69.4,77.3))
FACE=[(131,43),(150,44),(161,56),(163,77),(154,98),(140,112),(121,127),(111,125),(101,105),(101,84),(110,63),(121,49)]      # 옆 머리 조각에서 매끈한 얼굴의 둘레
def pale(n,p):
    """옆모습의 빈 얼굴: 게임 크기에서 머리칼 종이와 같은 밝기라 묻힌다 → 얼굴만 밝히고 둘레의 종이 가닥은 그늘로 누른다"""
    im=p['im'].astype(np.float32);h,w=im.shape[:2];m=np.zeros((h,w),np.uint8)
    if n=='head_S':cv2.fillPoly(m,[np.array(FACE,np.int32)],255)
    f=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),1.3)[...,None];y=np.arange(h)[:,None,None]
    dk=1-.24*np.clip((y-34)/16,0,1) if n=='head_S' else 1-.20*np.clip((130-y)/60,0,1)
    im[...,:3]=np.clip(im[...,:3]*dk*(1-f)+255*(im[...,:3]/255)**.62*f,0,255);o=dict(p);o['im']=im.astype(p['im'].dtype);return o
def grade(n,p):
    a,v=n.rsplit('_',1);im=p['im'].astype(np.float32)
    if n in('head_S','hairR_S'):return pale(n,p)
    if a=='crown' or v not in LV or v=='S':return p
    if v=='FA':
        for s,k in ((10.,.34),(2.6,.16)):A=im[...,3:]/255.;b=cv2.GaussianBlur(im[...,:3]*A,(0,0),s)/np.maximum(cv2.GaussianBlur(A,(0,0),s)[...,None],.05);im[...,:3]=np.clip(im[...,:3]+k*(im[...,:3]-b),0,255)
    l=cv2.cvtColor(np.clip(im[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);L=l[...,0]*100/255;l[...,0]=np.interp(L,(0,*LV[v],100),(0,*LV['S'],97))*255/100
    if v in('FA','A3'):l[...,1]-=.8;l[...,2]-=.7
    if v=='FA':l[...,0]=np.minimum(l[...,0],204+.3*(l[...,0]-204))
    o=dict(p);im[...,:3]=cv2.cvtColor(np.clip(l,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB);o['im']=trim(im,a!='handL') if v=='FA' else im;return o
def trim(im,eat=True):
    """큰 손과 팔의 둘레에 먹선을 다시 두른다. 둘레에 묻은 어두운 치마는 먼저 뗀다(테두리를 손으로 딴 손은 가장자리 몇 칸만, 팔은 넓게)"""
    from scipy.ndimage import distance_transform_edt as edt
    m=im[...,3]>127;L=cv2.GaussianBlur(im[...,:3].mean(-1),(0,0),1.6 if eat else .8);m&=~((L<(92 if eat else 66))&(edt(m)<(16 if eat else 9)))
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11) if eat else (5,5)));n,c,st,_=cv2.connectedComponentsWithStats(m);m=(c==1+st[1:,4].argmax()).astype(np.float32)
    m=(cv2.GaussianBlur(m,(0,0),2.6 if eat else 1.6)>.5)&(im[...,3]>40);im[...,3]=np.minimum(im[...,3],cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)*255)
    im[...,:3]*=(1-(.62 if eat else .5)*np.clip(1-(edt(m)-1.)/2.6,0,1))[...,None];return im
D={n:grade(n,p) for n,p in D.items()};C.put(D,scale)
# 떨어지는 종이 조각 셋과 먹 얼룩 밴 조각 하나(원화의 찢긴 끝을 그대로 오린 것)
def chip(v,P,z=1.4):
    a=PCS.pic(v).astype(np.float32);P=np.array(P,float);x0,y0=(P.min(0)-3).astype(int);x1,y1=(P.max(0)+4).astype(int);a=a[y0:y1,x0:x1].copy();m=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(m,[np.round((P-[x0,y0])*16).astype(np.int32)],255,cv2.LINE_AA,4)
    ed=cv2.GaussianBlur((m>127).astype(np.float32),(0,0),1.6);A=m/255.*(a[...,3]/255);c=a[...,:3]*(.62+.38*np.clip((ed-.5)*2.6,0,1))[...,None];h,w=m.shape;f=lambda q:cv2.resize(q.astype(np.float32),(int(w*z),int(h*z)),interpolation=cv2.INTER_CUBIC);A2=np.clip(f(A),0,1);return np.clip(f(c*A[...,None])/np.maximum(A2[...,None],.02),0,255),A2
FE={k:(*chip(v,P),h) for k,(v,P,h) in PCS.CHIP.items()}
for n,(c,m,h) in FE.items():at.put(n,c.astype(np.uint8),m)
at.pack();H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im);print('그림판',at.W,at.H)
GS=float(os.environ.get('GS','13'))
def P(n,v,slot,z,W,view=None,flip=False,**k):
    """조각 n(원화 v)을 slot 묶음에 단다. view: 자세 변환에 쓸 다른 자, flip: 좌우로 뒤집기"""
    q=f'{n}_{v}'
    if q not in D:return
    vv=view or v;w=VW[vv]
    if flip:o=k.get('off',(0,0));k['off']=(o[0]+2*w.cx-2*D[q]['x0']-D[q]['im'].shape[1],o[1])
    C.plate(q,vv,SLOT[slot],z,W,flip=flip,**{**dict(gs=GS*JV[v]['PX']/456+1,fz=.02,name=f'{n}_{slot}'),**k})
pc=C.pc;cl=dict(rel=3,p=3,eps=12);rb=dict(rel=2,p=3,eps=8,gs=12)
# ---- 앞(비스듬히): 콘셉트 한 벌
Z=dict(skB=-.20,thighL=-.15,shinL=-.14,footL=-.125,thighR=-.13,shinR=-.12,footR=-.105,skM=-.06,skR=-.03,skL=-.035,robe=.03,torso=.06,capeL=.10,ribL1=.106,ribL2=.112,foreL=.118,handL=.13,mane=.142,armR=.148,hairR=.15,wing=.158,ribR=.16,foreR=.168,handR=.18,head=.21,crown=.24)
P('skB','S','S',Z['skB'],['sk']+pc['c4']+pc['c0'][1:2]+pc['c2'][1:2],rel=4,p=3,eps=16,gs=21)
for n,c in (('skM','c3'),('skR','c0'),('skL','c2')):P(n,'S','S',Z[n],['sk']+pc[c],**cl)
P('robe','S','S',Z['robe'],['spine','hips','sk']+pc['c1'],rel=5,p=3,eps=12);P('torso','S','S',Z['torso'],['spine','chest','neck'],rel=5,p=3,eps=14);P('mane','S','S',Z['mane'],['chest']+pc['mn'],**cl);P('capeL','S','S',Z['capeL'],['chest']+pc['cp'],**cl);P('ribR','S','S',Z['ribR'],pc['rr'],**rb)
for a,b in (('armR','armR'),('foreR','foreR'),('handR','handR'),('thighR','thR'),('thighL','thL'),('shinR','shR'),('shinL','shL')):P(a,'S','S',Z[a],{b:1.})
P('hairR','S','hS',Z['hairR'],['head']+pc['hr'],**cl);P('head','S','hS',Z['head'],{'head':1.});P('crown','S','hS',Z['crown'],{'crown':1.},view='cS')
P('foreL','S','aS',Z['foreL'],{'foreL':1.},fz=.045);P('handL','S','aS',Z['handL'],{'handL':1.});P('ribL1','S','aS',Z['ribL1'],pc['r1'],**rb);P('ribL2','S','aS',Z['ribL2'],pc['r2'],**rb)
P('wing','S','S',Z['wing'],{'wing':1.},fz=.035)
P('footL','S','fS',Z['footL'],{'ftL':1.});P('footL','S','fS',Z['footR'],{'ftR':1.},view='Sx');P('footL','S','fF',Z['footL'],{'ftL':1.});P('footR','S','fF',Z['footR'],{'ftR':1.},view='C')
# ---- 바꿔 켜는 머리와 앞팔
P('head','FP','hF',Z['head'],{'head':1.},view='FPh');P('crown','FP','hF',Z['crown'],{'crown':1.},view='cF')
for v,s,z in (('FP','aR',(.09,.115,.13)),('A3','aT',(.09,.116,.13)),('FA','aG',(.104,.13,.155))):
    for a,q in zip(('armL','foreL','handL'),z):P(a,v,s,q,{a:1.},**({'gs':24} if v=='FA' else {}))
# ---- 뒤: 겹을 얕게 두어 몸을 안으로 숙일 때 벌어지지 않게
BZ=dict(thighL=-.10,thighR=-.10,shinL=-.095,shinR=-.095,footL=-.085,footR=-.085,skB=-.135,skM=-.015,skL=.0,skR=.005,robe=.03,armL=.028,torso=.04,ribL2=.045,foreL=.05,handL=.06,ribR=.045,armR=.05,foreR=.056,handR=.066,capeL=.07,wing=.085,head=.105,crown=.12);kb=dict(kh=.45)
P('skB','B','B',BZ['skB'],['sk']+pc['c4']+pc['c0'][1:2]+pc['c2'][1:2],rel=4,p=3,eps=16,gs=27,**kb)
for n,c in (('skM','c3'),('skR','c0'),('skL','c2')):P(n,'B','B',BZ[n],['sk']+pc[c],**cl,**kb)
P('robe','B','B',BZ['robe'],['spine','hips','sk']+pc['c1'],rel=5,p=3,eps=12,**kb);P('torso','B','B',BZ['torso'],['spine','chest','neck'],rel=5,p=3,eps=14,**kb);P('capeL','B','B',BZ['capeL'],['chest']+pc['cp'],**cl,**kb);P('ribL2','B','B',BZ['ribL2'],pc['r2'],**rb,**kb)
P('armR','B','B',BZ['armL'],{'armL':1.},view='Bw',flip=True,name='armL_B',tint=.8,**kb)
for a,b in (('foreL','foreL'),('handL','handL'),('thighR','thR'),('thighL','thL'),('shinR','shR'),('shinL','shL'),('footR','ftR'),('footL','ftL'),('head','head'),('crown','crown')):P(a,'B','B',BZ[a],{b:1.},**kb,**(dict(off=(0,11/CK),view='cB') if a=='crown' else {}))
for a in ('armR','foreR','handR'):P(a,'B','bR',BZ[a],{a:1.},**kb)
P('ribR','B','bR',BZ['ribR'],pc['rr'],**rb,**kb);P('armR','B','bU',BZ['armR'],{'armR':1.},**kb);P('foreR','BA','bU',BZ['foreR'],{'foreR':1.},**kb);P('handR','BA','bU',BZ['handR'],{'handR':1.},**kb);P('wing','B','B',BZ['wing'],{'wing':1.},**kb)
# ---- 큰 부채 날개: 어깨 날개 그림을 키워 다섯 장으로 겹쳐 편다
def fan(slot,z0,dz,sc,K,tint):
    """K: 장마다 (원화, 뒤집기). 두 원화의 날개를 번갈아 써서 같은 무늬가 되풀이되지 않게 한다"""
    for k,(src,fl) in enumerate(K):
        j=JV[src];a,b=j['wing'];L=np.linalg.norm(VW[src](b)-VW[src](a));fl=fl^(src=='B')      # 뒤 원화의 날개는 반대쪽 어깨: 뒤집어 결의 방향을 맞춘다
        v=f'{slot}{k}';p,q=(mx(j,a),mx(j,b)) if fl else (a,b);PX=j['PX']*L/(FL*sc[k]);VW[v]=View(PX,j['cx'],j['gy']);A,Q=VW[v](p),VW[v](q);u=(Q-A)/np.linalg.norm(Q-A);C.pt[v]={f'f{k}':(A,A+u*FL*.55),f'g{k}':(A+u*FL*.55,A+u*FL)}
        P('wing',src,slot,z0+dz*k,[f'f{k}',f'g{k}'],view=v,flip=fl,rel=3,p=3,eps=10,name=f'fan{k}_{slot}',gs=12.5*j['PX']/456,fz=.0,kh=.5,tint=tint[k])
KF=(('B',0),('S',0),('B',1),('S',1),('B',0));SF=(1.04,1.12,1.20,1.12,1.04);TF=(.84,.92,1.,.94,.88)
fan('wb',-.34,.014,SF,KF,TF);fan('wf',.166,.008,SF,KF,TF);fan('bF',-.20,-.014,SF,KF,TF)
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import json
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;C.M.GLOW=np.zeros(len(P9));json.dump(C.M.tag,open(OUT+'/tags.json','w'));clips,meta=MO.all_clips(MO.PK(C,[]));print('동작',len(clips),round(time.time()-t0,1),'초')
    CH=[];pap=dict(w=11.,c=5.6,g=0,wind=.5,gm=.25,max=14,up=.7,taper=.93,fl=.014);rag=dict(w=8.4,c=4.,g=0,wind=1.1,gm=.32,max=30,up=.8,taper=.93,fl=.02)      # 빳빳한 종이 자락, 손목 끈
    for n,q in [('c0',{**pap,'w':8.6,'max':18}),('c1',{**pap,'w':13.,'max':9,'wind':.3}),('c2',{**pap,'w':8.6,'max':18}),('c3',{**pap,'max':14}),('c4',{**pap,'w':9.,'max':16,'wind':.6}),('hr',{**pap,'w':10.,'max':16,'wind':.7}),('cp',{**pap,'w':10.,'max':14,'wind':.6}),('mn',{**pap,'w':12.,'max':10}),('rr',rag),('r1',rag),('r2',rag)]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in MO.VIS};MD=[0,1,2,3]
    X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=[0,3,2],k=.4,max=1.3,min=.5,open=1)],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.26,17,.28),('wing',.30,11,.20),('armR',.20,11,.26),('armL',.26,10,.26),('foreR',.12,10,.24),('foreL',.18,9,.24))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.42,wind=dict(idle=.6,walk=1.1,death=.15,burst=1.7)),paint=dict(puppet=1,card=1),foot=dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13),names=dict(footL='ftL',footR='ftR'),
        feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in FE.items()],
        shed=dict(atk1=[[.87,2,['handL'],1,.7,MD]],atk1B=[[.87,2,['handR'],1,.7,MD]],atk2=[[.87,5,['g1','g2','g3'],1,1.,MD]],cast=[[.99,5,['handL','handR'],1,1.1,MD]],hit=[[.03,2,['chest','wing'],-1,.7,MD]],death=[[.04,3,['chest','wing'],-1,.8,MD],[1.0,3,['chest','hips'],1,.8,MD]]))
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['handR','handL','wing','g1','g2','g3']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'))
    os.makedirs(OUT+'/out',exist_ok=True);print(glb(OUT+'/out/root.glb',R,C.M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
