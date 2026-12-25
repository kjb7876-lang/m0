"""첫 동료의 악마잔영 뼈대: 원화마다 그려진 자세, 두 원화를 이은 앞모습, 무릎 꿇은 자세. 그림 없이 뼈만 세우므로 동작을 빨리 시험할 수 있다."""
from paths26 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
from joints import V as JV
VW={v:View(j['PX'],j['cx'],j['gy']) for v,j in JV.items()}
VW.update(SW=VW['S'],SP=VW['SA'],SL=VW['S'],Sx=VW['S'],Sm=VW['S'],SAt=View(310.,JV['SA']['cx'],JV['SA']['gy']),SAk=View(310.,JV['SA']['cx'],JV['SA']['gy']),F=VW['S'],FR=VW['SR'],K=VW['P'],Bl=VW['S'],Br=VW['S'])
at=Atlas(2048,2048,3);C=Card(VW,at);B=C.bone;R=C.R;J=JV['S']
# ================= 뼈대 =================
R.add('root',np.zeros(3),np.array([0,.2,0.]));ROOT=(np.zeros(2),np.array([0,.2]));C.pt['S']['root']=ROOT
def body(j):
    o=dict(hips=(j['hip'],j['waist']),spine=(j['waist'],j['belly']),chest=(j['belly'],j['chest']),neck=(j['chest'],j['neck']),head=(j['neck'],j['top']),wpn=j['wpn'])
    for s in 'RL':
        o['arm'+s]=(j['sh'+s],j['el'+s]);o['fore'+s]=(j['el'+s],j['wr'+s]);o['hand'+s]=(j['wr'+s],j['tp'+s]);o['th'+s]=(j['hp'+s],j['kn'+s]);o['sh'+s]=(j['kn'+s],j['an'+s]);o['ft'+s]=(j['an'+s],j['to'+s])
    return o
b0=body(J);PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',armR='chest',foreR='armR',handR='foreR',wpn='handR',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL')
for n,p in PAR.items():B(n,*b0[n],p)
B('sk',J['hip'],(J['hip'][0],J['hip'][1]+50),'hips')
CHN=dict(h0=('head',4),h1=('head',3),cp=('armL',3),cq=('armL',3),cr=('armR',3),c0=('sk',3),c1=('thL',3),c2=('sk',3),c3=('sk',3),c4=('thL',3),cb=('sk',3))
XT=dict(cr=[(505,205),(512,262),(522,330)],cb=[(430,470),(430,600),(430,738)])
for n,(p,k) in CHN.items():C.chain(n,J.get(n) or XT[n],p,seg=k)
def pose(v,j):
    o=body(j);h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50*j['PX']/400))
    for n in CHN:
        if n in j:o[n]=j[n]
    C.pt[v]['root']=ROOT;C.paint(v,**o)
for v in JV:
    if v!='S':pose(v,JV[v])
C.pt['SP']=C.pt['SA'];mx=lambda p,cx:(2*cx-p[0],p[1])
# 앞모습: 몸은 S·SR 원화 그대로, 오른다리만 또렷한 왼 정강이·발을 뒤집어 앞을 보게 딛는다
C.pt['F']=dict(C.pt['S']);C.paint('F',thR=((470,400),(468,549)),shR=((468,549),(516,696)),ftR=((516,696),(520,802)))
C.pt['FR']=dict(C.pt['SR']);C.paint('FR',thR=((470,470),(476,585)),shR=((476,585),(528,745)),ftR=((528,745),(532,860)))
C.pt['Sm']=dict(C.pt['S']);C.paint('Sm',shR=tuple(mx(p,430) for p in b0['shL']),ftR=tuple(mx(p,430) for p in b0['ftL']))
C.pt['SAt']={'root':ROOT};C.paint('SAt',thR=((540,455),(600,572)))      # 먼 허벅지: 짧게 그려진 것을 키워 무릎까지 닿게
C.pt['SAk']={'root':ROOT};C.paint('SAk',shR=((600,572),(578,645)))      # 먼 무릎: 깊이 굽힐 때만 자락 밖으로 드러난다
C.pt['SW']=dict(C.pt['S']);C.paint('SW',shL=((370,575),(350,727)),ftL=((350,727),(430,781)))
C.pt['SL']=dict(C.pt['S']);C.paint('SL',ftL=((480,678),(560,732)))
C.pt['Sx']=dict(C.pt['S']);C.paint('Sx',wpn=tuple(mx(p,430) for p in J['wpn']))      # 웅크린 원화는 칼날이 반대로 서 있어 칼을 뒤집어 쥔다
C.pt['Bl']=dict(C.pt['S']);C.pt['Br']=dict(C.pt['S']);C.paint('Br',shR=b0['shL'],ftR=b0['ftL'])      # 뒷모습 두 다리: S 왼다리 조각을 양쪽에
# 무릎 꿇기: 웅크린 원화를 낮추고 두 팔을 앞으로 돌려 칼에 기댄다
jp=JV['P'];DX,DY,AR=6,150,45.
def rotv(p,a):c,s=math.cos(math.radians(a)),math.sin(math.radians(a));return (c*p[0]+s*p[1],-s*p[0]+c*p[1])      # 그림 칸에서 반시계
sh=lambda p,dx=DX,dy=DY:(p[0]+dx,p[1]+dy);df=lambda a,b:(a[0]-b[0],a[1]-b[1]);ad=lambda a,b:(a[0]+b[0],a[1]+b[1])
jk={k:([sh(q) for q in x] if isinstance(x,list) else sh(x)) for k,x in jp.items() if k not in('PX','cx','gy','wpn')};jk.update(PX=465.,cx=470,gy=780)
def elbow(S,A,l1,l2):
    """어깨 S 에서 손목 A: 팔꿈치는 몸 뒤·아래로"""
    S,A=np.array(S,float),np.array(A,float);d=A-S;L=min(np.linalg.norm(d),(l1+l2)*.999);u=d/np.linalg.norm(d);x=(l1*l1-l2*l2+L*L)/(2*L);h=math.sqrt(max(l1*l1-x*x,0));n=np.array([-u[1],u[0]]);n=n if n[1]>0 else -n;return tuple(S+u*x+n*h)
ln=lambda a,b:math.dist(a,b)
jk['wrR']=(606,520);jk['tpR']=ad(jk['wrR'],rotv(df(jp['tpR'],jp['wrR']),AR));g9=ad(jk['wrR'],rotv(df(jp['wpn'][0],jp['wrR']),AR));jk['wpn']=((g9[0]-20,g9[1]),(g9[0]-10,g9[1]+350));jk['wrL']=ad(jk['wrR'],rotv(df(jp['wrL'],jp['wrR']),AR*.35));jk['tpL']=ad(jk['wrL'],rotv(df(jp['tpL'],jp['wrL']),AR))
for s in 'RL':jk['el'+s]=elbow(jk['sh'+s],jk['wr'+s],ln(jp['sh'+s],jp['el'+s]),ln(jp['el'+s],jp['wr'+s]))
jk.update(hpL=(438,634),knL=(338,756),anL=(190,742),toL=(98,768),hpR=(538,602),knR=(650,574),anR=(576,686),toR=(662,754),c0=[(664,610),(676,655),(690,716)],c1=[(408,690),(392,735),(362,768),(318,780)],c2=[(392,575),(290,585),(196,612),(104,690)],c3=[(392,622),(275,672),(160,728),(52,772)],c4=[(452,672),(440,722),(412,760),(384,782)])
pose('K',jk)
