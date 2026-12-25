"""뼈대: 원화마다 찍은 뼈 자리(joints.py)를 한 뼈대로 엮는다. 그림 없이도 돌아 동작만 따로 재 볼 수 있다"""
from paths23 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
from joints import V as JV,ARM
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()}
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
SV=('S','SR','SA','ST','SH','H','F','FR','FO','FA','B','BR','BA');SLOT={v:i+1 for i,v in enumerate(SV)};BACK,FRONT=14,15
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
def body(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'])
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',armR='chest',foreR='armR',handR='foreR',wpn='handR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
B('sk',J['hip'],(J['hip'][0],J['hip'][1]+50),'hips')
CHN=dict(c0=3,c1=3,c2=3,cB=3)
for n,k in CHN.items():C.chain(n,J[n],'sk',seg=k)
# 등 뒤의 팔: 마디 셋. 쉬는 자세는 원화(SA·FO)에 그려진 그대로, 뿌리만 원화마다 제자리에 둔다. XA~XD 는 그 그림의 자, XAm~ 은 좌우로 뒤집은 자세(등을 볼 때)
AJ={}
for c,(sv,px,ro,el,wr,tp) in ARM.items():
    r0=VW['S'](J['r'+c]);w=View(px,ro[0]-px*r0[0],ro[1]+px*math.cos(EL)*r0[1]);VW['X'+c]=w;P_=[w(q) for q in (ro,el,wr,tp)];M_=[w((2*ro[0]-q[0],q[1])) for q in (ro,el,wr,tp)];AJ[c]=P_;par='chest'
    for i,n in enumerate(('ba','bf','bh')):B(n+c,P_[i],P_[i+1],par,m=True);par=n+c
    for k,Q in (('X'+c,P_),('X'+c+'m',M_)):
        VW[k]=w;C.pt[k]={n+c:(Q[i],Q[i+1]) for i,n in enumerate(('ba','bf','bh'))}
def pose(v):
    j=JV[v];o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50*j['PX']/400))
    for n in CHN:o[n]=j[n]
    C.paint(v,**o)
    for c,P_ in AJ.items():
        r=VW[v](j['r'+c]);s=-1 if v[0]=='B' else 1;q=[r+np.array([s*(p[0]-P_[0][0]),p[1]-P_[0][1]]) for p in P_]
        for i,n in enumerate(('ba','bf','bh')):C.pt[v][n+c]=(q[i],q[i+1])
for v in JV:
    if v!='S':C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));pose(v)
# 앞을 보는 다리: 또렷한 오른다리를 거울로 뒤집어 왼다리로도 쓴다
m9=lambda p,cx:(2*cx-p[0],p[1])
def twin(v,a,b):
    o=body(JV[v]);cx=JV[v]['hip'][0]
    for p in('th','sh','ft'):x,y=o[p+a];C.paint(v,**{p+b:(m9(x,cx),m9(y,cx))})
for v in ('F','FR','FO','FA'):twin(v,'R','L')

# ================= 앞에서 닿는 순간(FA): 메스 든 팔과 등 뒤의 팔이 보는 쪽으로 다가온다. 원근을 그림의 자로 준다 =================
NEAR=dict(arm=(1.10,.96),fore=(1.30,.98),hand=(1.42,1.42),wpn=(1.5,1.5),head=(1.07,1.07),bone=(1.18,1.18))      # (너비, 길이) 배율. 팔은 앞모습(F)의 온전한 소매를 쓰고, 주먹은 닿는 순간(FA) 원화
def zoom(name,src,k,p,q):
    """원화 src 의 자를 k 배로. 그림의 점 p(칸)가 자리 q(m)에 온다"""
    w=View(VW[src].PX/k[0],0,0);w.PY=VW[src].PY/k[1];w.cx=p[0]-w.PX*q[0];w.gy=p[1]+w.PY*q[1];VW[name]=w;C.pt[name]={};return w
_v,_j,_f=VW['FA'],JV['FA'],JV['F'];_c=VW['F'](_f['belly']);_s=_v(_j['belly'])+VW['F'](_f['shR'])-_c      # 몸통도 앞모습(F) 것을 쓰므로 어깨는 그 몸통의 자리
_w=zoom('FAa','F',NEAR['arm'],_f['shR'],_s);_e=_w(_f['elR']);C.pt['FAa']['armR']=(_s,_e)
_w=zoom('FAf','F',NEAR['fore'],_f['elR'],_e);_r=_w(_f['wrR']);C.pt['FAf']['foreR']=(_e,_r)
_w=zoom('FAh','FA',NEAR['hand'],_j['wrR'],_r);_t,_g=_w(_j['tpR']),_w(_j['wpn'][0]);C.pt['FAh']['handR']=(_r,_t)
_a,_b=C.pt['ST']['wpn'];_w=zoom('FAw','ST',NEAR['wpn'],JV['ST']['wpn'][0],_a);C.pt['FAw']['wpn']=(_a,_w(JV['ST']['wpn'][1]))
_n,_m=C.pt['FA']['head'];_w=zoom('FAk','FA',NEAR['head'],_j['neck'],_n);C.pt['FAk']['head']=(_n,_w(_j['top']))
_d=C.pt['FA']['wpn'];C.pt['FA'].update(armR=(_s,_e),foreR=(_e,_r),handR=(_r,_t),wpn=(_g,_g+NEAR['wpn'][0]*(_d[1]-_d[0])))
_o=C.pt['F'];_q=_v(_j['belly'])+VW['F'](_f['shL'])-_c;_k=[_o[n][1]-_o[n][0] for n in('armL','foreL','handL')]      # 맨손 팔도 앞모습 한 벌
C.pt['FA'].update(armL=(_q,_q+_k[0]),foreL=(_q+_k[0],_q+_k[0]+_k[1]),handL=(_q+_k[0]+_k[1],_q+_k[0]+_k[1]+_k[2]))
for c,(sv,px,ro,el,wr,tp) in ARM.items():
    p0=np.asarray(AJ[c][0]);w=zoom('N'+c,'X'+c,NEAR['bone'],ro,p0);C.pt['N'+c]={n+c:(w(a),w(b)) for n,a,b in(('ba',ro,el),('bf',el,wr),('bh',wr,tp))}

# ================= 뒤에서 닿는 순간(BA): 몸은 선 뒷모습(B) 그대로 숙이고, 두 팔은 치켜든 원화(BR)의 온전한 한 벌을 쓴다 =================
C.pt['BA']=dict(C.pt['B'])
for x in 'RL':
    o=C.pt['BR'];p=np.asarray(C.pt['B']['arm'+x][0])+np.array([0,.02])
    for n in('arm','fore','hand'):d=o[n+x][1]-o[n+x][0];C.pt['BA'][n+x]=(p,p+d);p=p+d
C.pt['BA']['wpn']=tuple(q+C.pt['BA']['handR'][0]-C.pt['BR']['handR'][0] for q in C.pt['BR']['wpn'])
