"""오만의 폐허핵 — 원화 조각 인형(카드). 묶음: 1 S 서기, 2 SR 두 주먹 치켜들기, 3 SM 내려치는 길·휘두르기, 4 SA 땅을 친 몸(쓰러짐에도), 5 F, 6 FR, 7 FM, 8 FA, 9 B, 10 BR, 11 BM, 12 BA, 13 H 젖힌 몸(핵 터뜨리기), 14 W 옆걸음"""
from paths25 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
import pcs as PCS,pickle,os,io,time
from joints import V as JV
t0=time.time();D=PCS.allp();print('조각',len(D),round(time.time()-t0,1),'초')
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()}
at=Atlas(2048,2560,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
SETS=('S','SR','SM','SA','F','FR','FM','FA','B','BR','BM','BA','H','W');SLOT={v:i+1 for i,v in enumerate(SETS)}
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
def body(j):
    o={}
    if 'hip' in j:o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),pdR=j['pdR'],pdL=j['pdL'])
    for s in 'RL':
        if 'sh'+s in j:o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s])
        if 'hp'+s in j:o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
CORE=dict(S=((364,410),52,84),SR=((288,292),27,58),SA=((318,425),0,0),F=((361,425),58,86),FR=((291,292),37,56),FM=((385,330),41,46),FA=((304,395),40,36),H=((484,488),66,108),W=((307,284),0,0))   # 가슴 핵의 자리와 반지름(칸)
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',pdR='chest',pdL='chest',armR='chest',foreR='armR',handR='foreR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
def core(v):q=CORE[v][0];return (q,(q[0],q[1]-60*JV[v]['PX']/400))
for n in ('glo','drk'):B(n,*core('S'),'chest')
L_=lambda c:c@np.array([.3,.59,.11],np.float32)
CK=[f'ck{i}' for i in range(12)];CKP=[(.9+.12*(i%6),.06+.12*(i//6)) for i in range(12)]
for n,(x,y) in zip(CK,CKP):B(n,(x,y),(x,y+.08),'root',m=True)      # 땅을 친 순간 솟는 바닥 돌판 넷(ck0..3)과 부채꼴로 튀는 돌 여덟(ck4..11). 다른 때는 크기 0
CHN=dict(cR=(2,'foreR'),cH=(2,'handR'),cL=(2,'foreL'),cB=(1,'chest'))
ZC=dict(cR=.262,cH=.282,cL=.262,cB=0.);TB=dict(cR='dR',cH='dH',cL='dL');ZB=dict(dR=.122,dH=.15,dL=.122)      # 붕대 끝의 축을 그 조각의 깊이에 둔다: 팔이 앞뒤로 기울 때 끝이 손에서 떨어지지 않게. 뒷모습은 깊이가 달라 제 사슬(d·)을 쓴다
for n,(k,p) in list(CHN.items()):C.chain(n,J[n],p,ZC[n],seg=k)
for n,q in TB.items():CHN[q]=CHN[n];C.chain(q,J[n],CHN[n][1],ZB[q],seg=CHN[n][0])
bk=lambda v,n:TB.get(n,n) if v[0]=='B' else n
for v,j in JV.items():
    if v=='S':continue
    C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));C.paint(v,**body(j),**{bk(v,n):j[n] for n in ('cR','cH','cL','cB') if n in j},**({n:core(v) for n in ('glo','drk')} if v in CORE else {}))
# ================= 그림 =================
SC=dict(S=.64,F=.62,F2=.62,B=.58,B2=.56,B3=.56,H=.47,W=.88,BR=.78,BM=.80,BA=.80)
def scale(n):
    p,v=n.rsplit('_',1);return (.92 if p in('gut','hips') or p[:5]=='thigh' else 1.16 if p=='head' else 1.)*SC.get(v,.84)
def chip(v,b,z=3.):
    """바닥에서 튄 돌 조각 하나(네모 b 안의 가장 큰 덩어리)"""
    s=np.s_[b[1]:b[3],b[0]:b[2]];a=PCS.pic(v)[s].astype(np.float32).copy();m=(a[...,3]>120)&PCS.lab(v,'gnd')[s];k=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));n,c=cv2.connectedComponents(k);i=np.bincount(c[k>0]).argmax();m=cv2.dilate((c==i).astype(np.uint8),np.ones((3,3),np.uint8),iterations=2).astype(np.float32)*(a[...,3]>60);ys,xs=np.where(m>0);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];m=m[ys.min():ys.max()+1,xs.min():xs.max()+1];a=np.pad(a,((3,3),(3,3),(0,0)));m=np.pad(m,3);a[...,3]*=cv2.GaussianBlur(m,(0,0),.7);a[...,:3]*=a[...,3:]/255;a=cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);A=np.clip(a[...,3]/255,0,1);return np.clip(a[...,:3]/np.maximum(A[...,None],.02),0,255),np.clip(A*1.3-.12,0,1)
def rock(v,P,z=3.):
    """원화의 모난 돌 하나를 윤곽선째 오린다(튀는 돌)"""
    P=np.array(P,float);x0,y0=np.floor(P.min(0)).astype(int)-3;x1,y1=np.ceil(P.max(0)).astype(int)+4;a=PCS.pic(v)[y0:y1,x0:x1,:3].astype(np.float32);m=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(m,[np.round((P-(x0,y0))*16).astype(np.int32)],255,shift=4,lineType=cv2.LINE_AA)
    a=np.clip(cv2.resize(a,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC),0,255);m=np.clip(cv2.resize(m.astype(np.float32)/255,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC),0,1);return a,m
ROCK=(('B',[(196,228),(230,211),(238,212),(249,233),(249,241),(236,257),(217,260),(199,248),(195,236)]),('B',[(222,253),(235,250),(241,253),(253,284),(231,300),(212,277),(210,268)]),('B',[(361,234),(378,213),(386,214),(412,228),(415,238),(402,260),(394,260),(368,244)]),('B',[(374,252),(384,251),(400,268),(399,276),(382,301),(378,300),(357,284)]))
SLAB=('sh0','sh1','sh3','sh2')      # 왼·오·왼·오: 원화 as3·ad3 의 주먹 둘레에 솟은 바닥 돌판
CKH=(.165,.160,.150,.145,.190,.175,.155,.140,.125,.112,.100,.088)      # 높이(m): 돌판 넷, 큰 돌에서 잔돌까지 여덟
for i9,(n,(x,y)) in enumerate(zip(CK,CKP)):
    h=CKH[i9]
    if i9<4:v,q,_=PCS.CHIP[SLAB[i9]];c,m=chip(v,q);c=np.repeat(L_(c.astype(np.float32))[...,None],3,2)*np.array([1.0,.95,.87],np.float32)
    else:c,m=rock(*ROCK[i9%4]);c,m=(c[:,::-1],m[:,::-1]) if i9>7 else (c,m)
    hp=max(10,int(h*400));wp=max(8,int(c.shape[1]*hp/c.shape[0]));c=cv2.resize(c.astype(np.float32),(wp,hp),interpolation=cv2.INTER_AREA);m=cv2.resize(m.astype(np.float32),(wp,hp),interpolation=cv2.INTER_AREA);X0,Y0=x*400+J['cx']-wp/2,J['gy']-y*400*math.cos(EL)-hp/2;D[n+'_S']=dict(PX=400.,x0=X0,y0=Y0,im=np.dstack([np.clip(c,0,255),np.clip(m,0,1)*255]).astype(np.float32),h=np.zeros((hp,wp),np.float32),u=np.zeros((hp,wp),np.float32))
def oval(v,n,f):
    """가슴 핵만 오려 밝히거나(glo) 끈(drk) 덧판"""
    (cx,cy),rx,ry=CORE[v];a=PCS.pic(v);H,W=a.shape[:2];yy,xx=np.mgrid[0:H,0:W];d=np.hypot((xx-cx)/rx,(yy-cy)/ry);m=PCS.lab(v,'torso')&(d<1);m=cv2.erode(m.astype(np.uint8),np.ones((3,3),np.uint8))>0;q=make9(a,m,JV[v]['PX']);q['im'][...,:3]=f(q['im'][...,:3]);t=D[f'torso_{v}'];h=np.zeros((H+400,W+400),np.float32);h[t['y0']+200:t['y0']+200+t['h'].shape[0],t['x0']+200:t['x0']+200+t['h'].shape[1]]=t['h'];q['h']=h[q['y0']+200:q['y0']+200+q['h'].shape[0],q['x0']+200:q['x0']+200+q['h'].shape[1]].copy();D[f'{n}_{v}']=q
def make9(a,m,PX):
    ys,xs=np.where(m);y0,y1,x0,x1=ys.min()-3,ys.max()+4,xs.min()-3,xs.max()+4;im=a[y0:y1,x0:x1].copy();al=cv2.GaussianBlur(m[y0:y1,x0:x1].astype(np.float32),(0,0),.8);im[...,3]=np.clip(al*1.4-.2,0,1)*255;return dict(PX=PX,x0=x0,y0=y0,im=im,h=np.zeros(al.shape,np.float32),u=np.zeros(al.shape,np.float32))
GLOV,DRKV=('S','F','FM','H'),('S','F','SA','FA')
for v in GLOV:oval(v,'glo',lambda c:c*.70+np.array([214,244,255],np.float32)*.30*(.45+.55*np.clip(L_(c)/150,0,1))[...,None])
CORE['SA']=((318,424),34,20)
for v in DRKV:oval(v,'drk',lambda c:np.clip(L_(c)[...,None]*np.array([.36,.40,.47],np.float32)+c*.06,0,255))
def lift(im,g=.86,top=1.5):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None]
    o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
def crisp(im,k=.5,s=1.2):
    """줄여 담으며 무뎌진 먹선을 아주 조금 되살린다"""
    c=im[...,:3].astype(np.float32);o=im.copy();o[...,:3]=np.clip(c+(c-cv2.GaussianBlur(c,(0,0),s))*k,0,255).astype(im.dtype);return o
def crumbs(n,q):
    """조각에서 떨어져 있는 작은 점(원화의 튄 먹·돌가루)을 지운다"""
    a=q['im'][...,3]>36;L,m=ndi.label(a,np.ones((3,3)));z=np.bincount(L.ravel());z[0]=0
    if m<2:return 0
    bad=[i for i in range(1,m+1) if z[i]<max(130,z.max()*.012)];k=np.isin(L,bad);k=cv2.dilate(k.astype(np.uint8),np.ones((7,7),np.uint8))>0;g=np.isin(L,[i for i in range(1,m+1) if i not in bad]);q['im'][...,3][k&~g]=0;return len(bad)
import scipy.ndimage as ndi
CR={n:crumbs(n,q) for n,q in D.items() if n[:3]!='cab' and n[:2]!='ck'};print('지운 부스러기',sum(CR.values()),{n:c for n,c in CR.items() if c>3})
def P(n,v,z,W,slot=None,src=None,**k):
    q=f'{n}_{src or v}';sv=src or v
    if q in D and sv!=v and len(W)==1 and isinstance(W,dict):   # 다른 원화에서 빌린 조각: 깊이만큼 올려 둔 몫이 뼈가 도는 각도에 끌려가지 않게 미리 되돌린다
        b=next(iter(W));L=np.array([0,z*math.tan(EL)]);d=R2(C.mat(sv,b)[0]-C.mat(v,b)[0])@L-L;w=VW[sv];o=k.get('off',(0,0));k['off']=(o[0]+d[0]*w.PX,o[1]-d[1]*w.PY)
    if q in D:C.plate(q,sv,SLOT[slot or v],z,W,**{**dict(gs=22*JV[sv]['PX']/400+2),**k})
# 깊이 순서(보는 쪽이 +). 옆모습: 화면 왼쪽(오른팔)이 가깝다
Z0=dict(tL=-.09,tM=-.09,thighL=-.10,footL=-.075,shinL=-.065,armL=-.045,foreL=-.03,handL=-.01,cab=-.005,hips=.015,thighR=.045,footR=.05,shinR=.06,gut=.065,torso=.085,padL=.10,head=.13,armR=.16,tR=.168,foreR=.18,tH=.19,handR=.205,padR=.22,glo=.103,drk=.106)
F9=dict(tR=.262,tL=.262,tM=.262,tH=.282,thighL=.06,thighR=.06,footL=.095,footR=.095,shinL=.11,shinR=.11,hips=.13,gut=.17,torso=.24,cab=.10,glo=.258,drk=.261,armR=.20,armL=.20,foreR=.27,foreL=.27,handR=.29,handL=.29,padR=.33,padL=.33,head=.36)
B9=dict(tR=.122,tL=.122,tH=.142,cab=.02,armR=.10,armL=.10,foreR=.13,foreL=.13,handR=.15,handL=.15,footL=.095,footR=.095,thighL=.12,thighR=.12,shinL=.15,shinR=.15,hips=.18,gut=.22,torso=.27,padR=.33,padL=.33,head=.36)
BONE={'head':'head','torso':'chest','hips':'hips','cab':'cB0','glo':'glo','drk':'drk'};TAIL=dict(tR='cR',tH='cH',tL='cL',tE='cR',tM='cL')
def suit(v,Z,src={},far=(),skip=(),tail={}):
    """한 원화의 몸 한 벌. src: 다른 원화에서 빌려 오는 조각, far: 그늘지게 할 먼 쪽"""
    LZ[v]={{'thigh':'th','shin':'sh','foot':'ft'}.get(n[:-1],n[:-1])+n[-1]:Z[n]+bulge(n,src.get(n) or v) for n in Z if n[:-1] in ('thigh','shin','foot','arm','fore','hand')}      # 관절 조각의 깊이(앞뒤로 기울일 때 제자리에 두려고)
    ft=max(.05,Z['torso']-min(Z['armR'],Z['armL'])+.12) if min(Z['armR'],Z['armL'])<Z['torso'] else .05      # 몸통의 메운 속은 뒤에 있는 팔보다 더 뒤로
    for n in Z:
        if n in skip:continue
        k=dict(src=src.get(n));k.update({'tint':.84} if n in far else {})
        if n=='gut':P(n,v,Z[n],['hips','spine','chest'],rel=5,p=3,fz=.16,**k)      # 메운 속은 엉덩이 판 뒤로
        elif n=='tL' and v=='H':P(n,v,Z[n],{'foreL':1.},**k)      # 늘어진 고리는 아래팔에 붙어 있다
        elif n in TAIL or n in tail:
            q=bk(v,tail.get(n,TAIL.get(n)));k['tint']=k.get('tint',1.)*.84      # 붕대 끝이 몸 위에서 흰 실처럼 번쩍이지 않게 한 톤 낮춘다
            if q and q[0]!='B' and not (v[0]=='B' and n=='tR'):      # 붕대 끝의 뿌리를 손·아래팔 밑으로 조금 밀어 넣어, 팔이 흔들려도 뿌리가 드러나지 않게
                j=JV[v];c=j.get('c'+q[1:]);e=n[1:] if n!='tH' else 'R';e='L' if q[1:]=='L' else 'R'
                if c:o=np.array(j['wr'+e] if q[1:]=='H' else mid9(j['el'+e],j['wr'+e]),float)-np.array(c[0],float);k['off']=tuple(o/np.linalg.norm(o)*(15 if q[1:]=='H' else 22 if v in('H','SA') else 9)*j['PX']/400)
            if v=='BR' and n=='tR':k['off']=(2,-13)      # 두 팔을 든 뒷모습: 팔꿈치 밑 끈의 뿌리를 팔 밑으로
            if q and v in C.V and q+'0' in C.pt[v]:P(n,v,Z[n],{'armR':1.} if v=='BR' and n=='tR' else {'fore'+n[1]:1.} if v in ('SR','FR','BR') and n in ('tR','tL') else ([CHN[q][1]] if n!='tL' or v!='H' else [])+C.pc[q],rel=2,p=3,eps=5,**k)      # 팔을 든 원화의 끈은 그려진 대로 아래팔에 붙인다(사슬로 흔들면 거꾸로 접혀 검게 뭉갠다)
        elif n[:3]=='pad':P(n,v,Z[n],{'pd'+n[3]:1.},fz=.05,**k)
        elif n=='cab' and v[0] in 'BS':P(n,v,Z[n],{'cB0':1.},fz=.05,off=((-12 if v[0]=='B' else 24)*JV[v]['PX']/400,(-14 if v[0]=='B' else -22)*JV[v]['PX']/400),**k)      # 겨드랑이 낡은 끈의 뿌리를 몸통 밑으로
        else:P(n,v,Z[n],{BONE.get(n) or dict(arm='arm',fore='fore',hand='hand',thigh='th',shin='sh',foot='ft')[n[:-1]]+n[-1]:1.},fz=ft if n=='torso' else .12 if n[:4]=='shin' else .05 if n!='head' else .02,**k)
mid9=lambda p,q:((p[0]+q[0])/2,(p[1]+q[1])/2)
LZ={}
def bulge(n,v):
    """조각의 평균 볼록함(m)"""
    q=D.get(f'{n}_{v}');return 0. if q is None else float(q['h'][(q['im'][...,3]>150)&(q['u']<.5)].mean())
FARL=('thighL','shinL','footL','armL','foreL','handL','tL','tM')
def dress():
    suit('S',Z0,far=FARL);suit('SR',Z0,far=FARL,skip=('cab',));suit('SM',{**Z0,'handR':.215,'foreR':.21,'armR':.20,'padR':.225},far=FARL,skip=('tR',));suit('SA',{**Z0,'shinR':.05,'footR':.04,'thighR':.06},far=FARL,skip=('hips',),src=dict(thighL='S',shinL='S',footL='S'));suit('H',Z0,far=FARL)
    # 옆걸음(W): 또렷한 가까운 다리 그림을 양쪽 다리에 쓴다
    suit('W',Z0,far=FARL,skip=('thighL','shinL','footL'))
    for n,q in(('thigh','thL'),('shin','shL'),('foot','ftL')):P(n+'R','W',Z0[n+'L'],{q:1.},tint=.62,fz=.05,name=f'{n}L_W',off=(26,-10))
    LF=dict(thighL='F2',shinL='F2',footL='F2');suit('F',F9,src=LF)
    suit('FR',{**F9,'foreR':.34,'foreL':.34,'handR':.37,'handL':.37});suit('FM',{**F9,'foreR':.35,'foreL':.35,'handR':.37,'handL':.37});suit('FA',{**F9,'foreR':.35,'foreL':.35,'handR':.37,'handL':.37,'armR':.25,'armL':.25,'footR':-.21,'footL':-.21,'shinR':-.20,'shinL':-.20,'thighR':-.26,'thighL':-.26,'head':.40},src={q+s:'FR' for q in ('thigh','shin','foot') for s in 'RL'})
    suit('B',{**B9,'tR':.16,'tE':.122},src=dict(thighL='B2',shinL='B2',footL='B2',thighR='B3',shinR='B3',footR='B3'),tail=dict(tR='cH',tE='cR'));suit('BR',{**B9,'tR':.302,'armR':.29,'armL':.29,'foreR':.31,'foreL':.31,'handR':.325,'handL':.325});suit('BM',{**B9,'armR':.06,'armL':.06,'foreR':.05,'foreL':.05,'handR':.04,'handL':.04});suit('BA',{**B9,'head':.20},skip=('cab',))
    for n in CK:C.plate(n+'_S','S',0,.42,{n:1.},gs=40,lift=False)
# 먼저 헛입혀 쓰는 조각만 추리고(그림판을 아낀다), 싸서, 제대로 입힌다
USED=set();plate9=C.plate
def note(n,*a,**k):USED.add(n)
C.D=D;C.plate=note;dress();C.plate=plate9;LZ.clear();out9=[n for n in D if n not in USED];print('안 쓰는 조각',len(out9),*out9)
for n in out9:D.pop(n)
C.put(D,scale);at.pack();H_=int(math.ceil((at.used+4)/64)*64);assert H_<=2048,H_;at.im=at.im[:H_];at.H=H_;at.im=lift(crisp(at.im));print('atlas',at.W,at.H)
dress()
print('꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
# ================= 동작·정보·저장 =================
import rc_mo as MO,json
from cmo import Kin
if __name__=='__main__':
    P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    C.M.SET=SL;C.M.GLOW=np.zeros(len(P9));json.dump(C.M.tag,open(OUT9+'/tags.json','w'));K=Kin(C,[]);KD=dict(base=K.base,bn=K.bn,J=R.J,T=R.T,P=R.P,order=R.order,pc=C.pc,LZ=LZ);pickle.dump(KD,open(OUT9+'/kin.pkl','wb'))
    CH=[];rag=dict(w=3.2,c=3.4,g=.8,wind=.8,gm=.3,max=165,up=.75,taper=.93,fl=.03);cab=dict(w=8.,c=3.2,g=0,wind=.4,gm=.3,max=16,up=.6,taper=.93,fl=.01)
    for n,q in [('cR',rag),('cH',rag),('cL',rag),('cB',cab),('dR',rag),('dH',rag),('dL',rag)]:CH.append(dict(b=C.pc[n],**q))
    RS={v:C.rests(v,CH) for v in SETS}
    X=dict(chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[],cols=[],
        kick={n:[0,s,0,w,z] for n,s,w,z in (('spine',.06,17,.42),('chest',.09,17,.40),('pdR',.20,13,.30),('pdL',.20,13,.30),('head',-.12,17,.32),('armR',.10,12,.32),('armL',.10,12,.32))},
        card=dict(rest=RS,keep='^(hips|th|sh|ft)',aim=.22,grow=['glo','drk','foreR','foreL','cR0','cH0','cL0','dR0','dH0','dL0','cB0',*CK],wind=dict(idle=.6,walk=1.,death=.15,burst=1.6)),paint=dict(puppet=1,card=1),foot=dict(p=[.03,-.12,.02],y=.13,l=.22,w=.19),names=dict(footL='ftL',footR='ftR'),feathers=[])
    X['shed']={}
    X['reach']={n:r4(R.T[n]-R.J[n]) for n in ['handR','handL']}
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT9+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT9+'/rig.pkl','wb'))
    pickle.dump(dict(R=R,M=C.M,png=b.getvalue(),X=X),open(OUT9+'/base.pkl','wb'));print('몸 끝',round(time.time()-t0,1),'초');import mot;mot.main(sys.argv[1:] or ['all'])
