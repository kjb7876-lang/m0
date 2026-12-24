"""EGO 강탈 악몽왕 조각: 겹침 순서(앞→뒤)와 볼록함만 적으면 ext.py 가 관절 속까지 만든다"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b71']
import seg as SG
from ext71 import *
from joints import V as JV
PX={v:j['PX'] for v,j in JV.items()}
# 뒤→앞 층(숫자 = 층, 겹치지 않는 조각은 같은 층에 두어 두께를 얇게). 메우는 순서(ORDER)와 3D 깊이(root.py)가 이 한 표에서 나온다
LAY=dict(
 S='handL 0 armL 1 foreL 2 thighL 3 shinL 4 metaL 5 footL 6 thighR 3 shinR 4 metaR 5 footR 6 m4 6.5 s3 7.5 m3 7 m6 8 m1 8 armR 9 m5 10 m2 11 head 11 torso 12.4 s1 13.6 s2 14.6 handR 16.6 foreR 17.6',
 F='footR 0 thighR 1 shinR 2 footL 0 thighL 1 shinL 2 m6 3 m4 4 m8 4 m3 5 m7 5 m1 6 m2 7 m5 8 torso 9.4 s1 10.6 s3 11.6 s2 12.6 handL 13.6 armL 14.6 foreL 15.6 handR 16.6 armR 17.6 foreR 18.6 head 20',
 FA='footR 0 thighR .5 shinR 1 s2 2 m6 3 m4 4 m3 5 m1 6 m2 7 footL 3 thighL 4 shinL 5 handL 8 armL 9 foreL 10 s1 11 s3 12 torso 13.4 m5 14.6 head 15.6 armR 17 handR 18 foreR 19',
 B='footR 0 thighR 1 shinR 2 metaR 3 footL 0 thighL 1 shinL 2 metaL 3 handL 4 armL 5 foreL 6 head 7 m6 7 m4 7.5 m3 8.2 m1 9 m2 9.8 armR 11 handR 11.8 m5 12.6 foreR 13.6 torso 15 s1 16.2 s3 17.2 s2 18.2')
LAY={v:dict(zip(q.split()[::2],map(float,q.split()[1::2]))) for v,q in LAY.items()}
for v,b in dict(SP='S',SA='S',FP='F',BP='B',BA='B').items():LAY[v]=dict(LAY[b])
ORDER={v:sorted(L,key=lambda n:-L[n]) for v,L in LAY.items()}
ORDER['FP'].remove('m1')
Q=lambda d,D=.012,R=20:dict(R=R,D=D,d=d,open=0,q=1,qrim=1,dark=.85)
OPT=dict(head=dict(R=40,D=.04,d=34,open=0),torso=dict(R=46,D=.05,d=46,open=0),
 m1=Q(40),m2=Q(36),m3=Q(40),m4=Q(40),m5=Q(24),m6=Q(34),m7=Q(30),m8=Q(30),
 s1=dict(R=34,D=.028,d=30,open=0),s2=dict(R=30,D=.026,d=26,open=0),s3=dict(R=30,D=.02,d=30,open=0,bw=36),
 armR=dict(R=26,D=.024,d=26,open=0),foreR=dict(R=28,D=.026,d=16,open=0),handR=dict(R=28,D=.026,d=16,open=0),
 armL=dict(R=26,D=.024,d=26,open=0),foreL=dict(R=28,D=.026,d=16,open=0),handL=dict(R=28,D=.026,d=16,open=0))
for s in 'RL':
    OPT['thigh'+s]=dict(R=30,D=.03,d=34,open=0,over=['torso','s1','s2','s3','shin'+s]);OPT['shin'+s]=dict(R=26,D=.026,d=26,open=0,over=['torso','s1','s2','s3','thigh'+s,'meta'+s,'foot'+s]);OPT['meta'+s]=dict(R=22,D=.024,d=16,open=0,over=['shin'+s,'foot'+s]);OPT['foot'+s]=dict(R=20,D=.024,d=16,open=0,over=['meta'+s,'shin'+s])
BW=dict(head=22,armR=18,foreR=20,handR=17,armL=16,foreL=17,handL=15,thighR=19,shinR=17,metaR=13,footR=14,thighL=18,shinL=16,metaL=13,footL=14,m1=10,m2=13,m3=12,m4=8,m5=13,m6=11,m7=9,m8=9)
for n,b in BW.items():OPT[n]['bw']=b
ALLC=[[(-9,-9),(1290,-9),(1290,1290),(-9,1290)]]   # 뼈 빛깔이 온몸에 같으니 조각끼리 맞닿은 둘레에는 먹선을 긋지 않고 원화 제 빛깔을 둔다(이음선이 안 보인다)
for n in OPT:OPT[n].update(seam=ALLC,rimw=.55,rinse=(2.,12.,.68) if n[:5]=='thigh' or n in('s1','s2','s3') else (2.,8.,.8) if n[:4]=='shin' else (1.6,0,1.))   # 덮은 조각의 밝은 테가 밑 조각 둘레에 흰 점으로 묻지 않게(ext71.rinse)
for n,m in dict(m1=9,m2=10,m3=10,m4=12,m5=8,m6=12,m7=8,m8=8,s1=9,s2=9,s3=14,shinR=7,thighL=4,shinL=4,metaL=3,metaR=3,footL=3,footR=3,armR=6,foreR=4,handR=4,armL=6,foreL=4,handL=4,head=6).items():OPT[n]['mg']=m
def AX(v,n):
    """조각의 뼈 줄: 가려진 속은 이 줄 둘레로만 잇는다"""
    J=JV[v];s=n[-1];g=lambda *k:[J[i] for i in k if i in J];ex=lambda L,a,b:[tuple(np.array(L[0])+(np.array(L[0])-np.array(L[1]))*a)]+list(L)+[tuple(np.array(L[-1])+(np.array(L[-1])-np.array(L[-2]))*b)]
    if n=='head':return ex(g('neck','top')[:2],.16,-.8)
    if n[:-1]=='arm':return ex(g('sh'+s,'el'+s),-.02 if (v,s)==('S','R') else .12,.12)   # 옆 원화의 가까운 팔은 높이 치켜드니 어깨 너머로 자란 밑동을 남기지 않는다
    if n[:-1]=='fore':return ex(g('el'+s,'wr'+s),.10,.10)
    if n[:-1]=='hand':return ex(g('wr'+s,'tp'+s),.10,.0)
    if n[:-1]=='thigh':return ex(g('hp'+s,'kn'+s),.10,.03)
    if n[:-1]=='shin':return ex(g('kn'+s,'hk'+s,'an'+s)[:3 if 'meta'+s not in SG.ALL[v] else 2],.10,.08)
    if n[:-1]=='meta':return ex(g('hk'+s,'an'+s),.12,.10) if 'hk'+s in J else None
    if n[:-1]=='foot':return ex(g('an'+s,'to'+s),.14,.0)
    q=dict(m1='q1',m2='q2',m3='q3',m4='q3',m5='q4',m7='q5',m8='q5').get(n);L=[]
    if q and q in J:L+=list(J[q])
    if n in J:L+=list(J[n])
    return L if len(L)>1 else None
SK=set()
EDIT={('FP','m2'):dict(take=('m1',))}
for v in('S','SP','SA'):EDIT[(v,'shinR')]=dict(d=9,rinse=(2.,0,1.),**({} if v=='S' else dict(cut=[dict(SP=[(622,900),(760,900),(760,1120),(628,1120)],SA=[(452,900),(620,900),(620,1100),(480,1100)])[v]])))   # 가려진 무릎은 앞다리의 무릎 그림(kneeR)이 뒤에서 받쳐 준다
def cap(L,r):
    """꺾은선 둘레의 가는 띠(다각형)"""
    L=[np.array(p,float) for p in L];a=[];b=[]
    for i,p in enumerate(L):d=(L[min(i+1,len(L)-1)]-L[max(i-1,0)]);n=np.array([-d[1],d[0]])/max(np.hypot(*d),1e-6);a.append(tuple(p+n*r));b.append(tuple(p-n*r))
    return a+b[::-1]
_n=[(701+44*np.cos(q),592-44*np.sin(q)) for q in np.radians(np.arange(10,171,16))]   # 목덜미 속은 목 관절 둘레의 둥근 자리에만: 고개가 돌아도 턱 밖으로 비어져 나오지 않는다
EDIT[('F','torso')]=dict(noin=[[(540,430),(960,430),(960,562),(772,562)]+[tuple(map(float,q)) for q in _n]+[(624,562),(540,562)],[(748,690),(830,690),(830,800),(788,800),(766,752),(750,724)],[(656,690),(570,690),(570,800),(614,800),(636,752),(652,724)],[(440,560),(618,560),(626,600),(626,640),(612,760),(440,760)],[(960,560),(776,560),(768,598),(764,612),(764,622),(761,634),(764,644),(770,655),(784,760),(960,760)]])   # 팔을 치켜들면 겨드랑이 밖으로 비어져 나오던 몸통 속을 어깨에서 끊는다
EDIT[('FP','torso')]=dict(noin=[[(570,800),(652,812),(646,870),(640,900),(570,900)],[(850,800),(790,806),(778,840),(776,900),(850,900)],[(540,430),(920,430),(920,612),(800,612),(778,590),(775,556),(692,556),(692,576),(660,596),(540,596)],[(440,560),(612,560),(608,626),(622,648),(640,662),(640,680),(628,760),(440,760)],[(1000,560),(834,560),(826,620),(825,705),(838,780),(1000,780)]])
EDIT[('F','s1')]=dict(noin=[[(530,860),(582,860),(608,908),(608,980),(530,980)]])
for v in('F','FP','FA'):
    for n in('footR','footL'):EDIT[(v,n)]=dict(d=30,bw=17)   # 발목이 젖혀져도 정강이 밑에서 금이 가지 않게 발등을 깊이 잇는다
_t=[[(398,472),(441,472),(441,502),(398,502)]];_u=[[(420,453),(434,453),(436,447),(453,443),(453,472),(420,472)]]   # 옆 원화: 앞팔 가시의 토막이 갈래에 붙어 온 것을 떼어 낸다
EDIT[('S','m5')]=dict(cut=_u,noin=_u)
for v,q in dict(S=[(600,520),(672,530),(646,580),(632,640),(600,640)],B=[(560,690),(634,690),(612,730),(606,790),(560,790)],SP=[(590,780),(664,792),(640,830),(634,870),(590,880)],SA=[(460,770),(530,783),(508,826),(500,870),(460,870)],BP=[(530,780),(589,791),(574,850),(586,900),(530,900)],BA=[(620,650),(690,660),(682,700),(688,745),(620,745)]).items():EDIT[(v,'torso')]=dict(noin=[q])   # 허리가 꺾일 때 치마 위로 비어져 나오던 몸통 속의 모서리
EDIT[('FA','torso')]=dict(noin=[[(540,390),(920,390),(920,524),(842,522),(834,492),(700,488),(540,488)],[(560,575),(615,574),(636,602),(625,611),(648,641),(637,652),(659,682),(648,692),(668,722),(657,734),(677,764),(666,776),(684,800),(560,800)]])   # 뿔 사이로 비어져 나오던 목덜미 속
_w=[[(540,599),(566,596),(566,632),(536,632)]];EDIT[('FA','m6')]=dict(cut=_w,noin=_w)
# 팔꿈치·손목이 바깥으로 젖혀질 때 둘레에서 벌어지던 가는 금: 밑에 놓인 조각의 뿌리를 둘레 가까이까지 이어 막는다
EDIT[('S','s3')]=dict(dark=.9,rinse=(2.,10.,.75),noin=[[(430,590),(720,590),(720,700),(660,676),(640,660),(628,654),(592,674),(555,698),(512,723),(472,740),(455,747),(430,742)]],graft=[dict(src=[(472,753),(440,788),(408,832)],dst=[(472,753),(512,737),(555,712)],hw=13,sg=-1),dict(src=[(408,832),(440,788),(472,753)],dst=[(555,712),(592,688),(628,668)],hw=13)])   # 쓰러지며 앞 치마가 내려앉으면 드러나는 밑동: 검은 덩어리 대신 제 깃의 뼈 능선으로 허리까지 잇는다
EDIT[('B','handL')]=dict(under=[[(884,797),(886,782),(900,781),(915,785),(930,793),(943,797),(946,813),(930,817),(915,805),(900,799)]])
EDIT[('F','handL')]=dict(under=[[(952,824),(946,811),(941,798),(952,788),(968,786),(985,790),(985,806),(970,812),(958,818)]])
EDIT[('F','armL')]=dict(under=[[(833,714),(836,730),(847,737),(857,728),(863,716),(873,712),(868,703),(850,706)]])
EDIT[('FP','handR')]=dict(under=[[(378,814),(380,795),(395,789),(411,793),(420,802),(418,815),(408,819),(392,819)],[(340,816),(341,798),(352,790),(366,800),(360,814)]])
EDIT[('FA','handR')]=dict(under=[[(468,790),(469,772),(476,753),(500,744),(545,748),(560,778),(585,787),(602,800),(598,822),(560,828),(530,800),(500,792)]])   # 손목이 젖혀질 때 낫 뿌리 왼쪽에 가던 금을 앞팔 밑까지 이어 막는다
EDIT[('FA','s1')]=dict(noin=[[(470,800),(612,800),(596,880),(600,1110),(470,1110)]])   # 낫 안쪽을 따라 길게 새던 꼬리를 끊는다
EDIT[('FA','shinR')]=dict(d=0,under=[[(446,900),(462,868),(484,846),(508,836),(528,842),(536,860),(524,884),(504,916),(486,950),(470,984),(452,960)]])   # 낫이 비키면 드러나는 정강이를 무릎까지 잇는다
EDIT[('FA','s2')]=dict(d=14,under=[[(468,664),(540,690),(640,722),(738,742),(742,768),(640,758),(540,742),(440,722)],[(432,748),(520,742),(640,756),(742,764),(742,786),(640,790),(540,788),(462,800)],[(424,828),(470,806),(560,790),(660,778),(742,776),(742,794),(660,806),(560,828),(500,858),(456,876)]])   # 뒤쪽 치마 세 갈래의 밑동을 허리까지 모아 잇는다
EDIT[('S','m4')]=dict(cut=_t,noin=_t,graft=[dict(src=[(402,469),(350,467),(305,484)],dst=[(402,469),(455,466),(505,452)],hw=13,sg=-1),dict(src=[(305,484),(350,467),(402,469)],dst=[(504,453),(560,428),(612,400)],hw=13)])   # 팔을 치켜들면 드러나는 밑동을 제 가지 무늬로 어깨 속까지 잇는다
if os.path.exists('/tmp/b71/edit.py'):exec(open('/tmp/b71/edit.py').read())
X=Ext71(SG,'/tmp/b71/w',PX,ORDER,OPT,EDIT,skip=SK,tag='e71j');X.AX=AX
if __name__=='__main__':
    t=time.time();vs=sys.argv[2].split(',') if len(sys.argv)>2 else None;D=X.all(vs);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .45);print(round(time.time()-t,1),'초',len(D))
