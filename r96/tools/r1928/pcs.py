"""옥상 인과보관인 조각: 겹침 순서(앞→뒤)와 볼록함만 적으면 ext.py 가 관절 속까지 만든다"""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4','/tmp/b75']
import seg as SG
from ext import *
from joints import V as JV
PX={v:j['PX'] for v,j in JV.items()}
LEG=['thighR','shinR','footR','thighL','shinL','footL']
S_=['cA','armR','foreR','handR','rgR','hood','head','cB','bk','torso','armL','foreL','handL','rgL','sk','bxR','tA','tB','tC']+LEG+['bxL','hem']
SPO=['cA','rgR','armR','foreR','handR','hood','head','cB','bk','torso','armL','foreL','handL','rgL','sk','bxR','tA','tB','tC']+LEG+['bxL','hem']
SAO=['cA','rgR','armR','foreR','handR','bd','hood','head','cB','bk','torso','armL','foreL','handL','rgL','sk','bxR','tA','tB','tC','hem']+['thighL','shinL','footL','thighR','shinR','footR','bxL']
F_=['hood','head','cA','cB','armR','foreR','handR','armL','foreL','handL','rgR','rgL','torso','sk','tA','tB','tC','bxR','bxL']+LEG+['hem']
FQ=['handR','foreR']+[n for n in F_ if n not in('handR','foreR')]
B_=['bxR','bxL','hood','cA','cB','torso','head','armR','foreR','handR','armL','foreL','handL','rgR','rgL','tA','tB','tC','sk']+LEG
ART=('S','SP','SA','F','FP','FA','B','BP','BA')   # 원화가 있는 보기(joints 의 SX·SU 는 이들의 조각을 빌린다)
ORDER=dict(S=S_,SP=SPO,SA=SAO,F=F_,FP=FQ,FA=F_,B=B_,BP=B_,BA=B_)
rag=dict(R=30,D=.026,d=34);limb=dict(R=38,D=.045,d=30)
OPT=dict(bxR=dict(R=40,D=.05,d=40,open=0,over=['cA','hood','head','cB']),bxL=dict(R=34,D=.045,d=36,open=0,over=['cB','hood','head','cA','armR']),head=dict(R=60,D=.035,d=16,open=0),hood=dict(R=36,D=.045,d=30),torso=dict(R=90,D=.05,d=46),cA=dict(R=36,D=.035,d=30),cB=dict(R=34,D=.03,d=30),
 rgR=rag,rgL=rag,bk=dict(R=50,D=.03,d=40),bd=dict(R=20,D=.02,d=10),tA=rag,tB=rag,tC=rag,sk=dict(R=50,D=.03,d=34),hem=dict(R=30,D=.015,d=60),
 armR=limb,armL=limb,foreR=dict(R=30,D=.04,d=24),foreL=dict(R=30,D=.04,d=24),handR=dict(R=20,D=.03,d=14,open=0),handL=dict(R=20,D=.03,d=14,open=0),
 **{a+s:o for s in 'RL' for a,o in(('thigh',dict(R=44,D=.04,d=64)),('shin',dict(R=34,D=.035,d=36)),('foot',dict(R=28,D=.035,d=18)))})
BODY=['torso','sk','tA','tB','tC']
for s in 'RL':
    OPT['thigh'+s]['over']=BODY+(['thighR'] if s=='L' else []);OPT['shin'+s]['over']=BODY+['thigh'+s];OPT['foot'+s]['over']=['shin'+s,'thigh'+s]
    del OPT['arm'+s],OPT['fore'+s],OPT['hand'+s]
OPT['armR']=OPT['armL']=dict(limb);OPT['foreR']=OPT['foreL']=dict(R=30,D=.04,d=24);OPT['handR']=OPT['handL']=dict(R=20,D=.03,d=16,open=0)
for v in ORDER:   # 팔과 가슴은 제 앞에 있는 것들 밑으로만 이어진다
    O=ORDER[v]
    for n in O:
        up=O[:O.index(n)]
        if n[:3]=='arm':OPT[(v,n)]=dict(over=[q for q in up if q in('cA','cB','hood','rgR','torso','bd','bxR','bxL')])
        elif n[:4]=='fore':OPT[(v,n)]=dict(over=[q for q in up if q in('arm'+n[-1],'hand'+n[-1])])
        elif n[:4]=='hand':OPT[(v,n)]=dict(over=[q for q in up if q=='fore'+n[-1]])
        elif n in('bxR','bxL'):OPT[(v,n)]=dict(d=0) if v[0]=='B' else dict(d=28)
        elif n=='hood':OPT[(v,n)]=dict(d=0 if v[0]!='B' else 30)
        elif n=='torso':OPT[(v,n)]=dict(over=[q for q in up if q[:4]!='hand' or v in('S','SP','FP','FA')])
for v in ORDER:
    for x in 'RL':OPT[(v,'rg'+x)]=dict(over=[q for q in ORDER[v][:ORDER[v].index('rg'+x)] if q[:4]!='hand'])   # 소매 누더기가 손가락 사이로 비치지 않게
for v in('S','SP','SA'):OPT[(v,'bk')]=dict(over=[q for q in ORDER[v][:ORDER[v].index('bk')] if q!='handR'])
for v in ORDER:
    for n in('tA','tB','tC','sk'):
        if n in ORDER[v]:OPT[(v,n)]=dict(over=[q for q in ORDER[v][:ORDER[v].index(n)] if q[:3] not in('han','for','arm','rgR','rgL') or (v=='FA' and n in('tA','tB'))],**(dict(d=60) if v=='FA' and n in('tA','tB') else {}))   # 손 밑으로 이어 메우면 고리 모양 자투리가 남는다
OPT['head']['over']=['hood'];OPT['head']['d']=20
SK=set()
# 가슴의 가려진 속은 띠(벨트) 무늬가 아니라 가슴 천 결로만 메운다
QS=dict(S=[(600,480),(720,560),(720,620),(610,610)],SP=[(640,605),(745,680),(735,720),(670,700)],SA=[(700,640),(800,640),(780,705),(715,715)],F=[(650,560),(790,560),(790,628),(650,628)],FP=[(690,590),(800,590),(790,650),(690,640)],FA=[(570,560),(640,560),(650,690),(580,690)],B=[(610,520),(720,520),(720,590),(610,590)],BP=[(620,660),(700,660),(700,715),(620,715)],BA=[(650,500),(740,500),(740,550),(650,550)])
EDIT={(v,'torso'):dict(qsrc=[q]) for v,q in QS.items()}
for v in('FP','FA'):EDIT[(v,'tC')]=dict(d=14,open=0)
ALLP=[(0,0),(1280,0),(1280,1280),(0,1280)]   # 팔에 가려 둘로 떨어져 보이는 조각은 작은 쪽도 버리지 않는다
for q in(('SP','torso'),('SA','torso'),('SA','bd'),('S','hem'),('F','hem'),('FP','hem'),('FA','hem'),('FA','tB'),('FP','torso')):EDIT.setdefault(q,{}).update(open=0,keep=[ALLP])
EDIT[('F','foreR')]=dict(cut=[[(376,684),(399,686),(401,708),(376,708)]])   # 옅은 실오라기 끝이 흰 점으로 뜬다
for v in('B','BP','BA'):EDIT[(v,'sk')]=dict(d=20)   # 자락 밑으로 길게 이으면 걸을 때 검은 끝이 비친다
for v in('F','FP','FA'):EDIT[(v,'thighR')]=dict(dark=.42)   # 치마 밑에 숨은 허벅지 위쪽이 밝은 조각으로 비치지 않게
EDIT[('SP','thighR')]=dict(dark=.42,cut=[[(628,900),(705,900),(705,962),(688,962),(668,948),(640,930)]])   # 쪼그려 앉으면 허벅지 위쪽 메운 귀퉁이가 허리띠 옆으로 희게 비친다
# FA: 손 그늘에 검게 물든 치맛자락 속은 드러난 자락 결로 다시 메운다(두 팔을 벌려 내려찍으면 손 옆에 검은 덩이로 비친다)
EDIT.setdefault(('FA','tA'),{}).update(cut=[[(395,875),(452,875),(452,972),(395,972)],[(368,940),(388,940),(388,980),(368,980)]],under=[[(390,820),(500,815),(500,960),(395,975)]],qsrc=[[(322,850),(366,838),(352,885),(312,900)]],dark=.8)
EDIT.setdefault(('FA','tB'),{}).update(cut=[[(470,825),(605,825),(605,955),(560,965),(530,945),(495,950),(470,940)]],under=[[(480,830),(600,805),(604,945),(560,975),(520,985),(485,930)]],qsrc=[[(452,1035),(540,990),(556,1006),(452,1062)]],dark=.8)
HEMF=[(634,804),(648,785),(672,778),(697,788),(706,828),(699,823),(686,812),(674,805),(660,812),(639,822)]   # 앞 원화: 허벅지 쪽으로 잘못 나뉜 앞치마 밝은 단은 앞치마로
EDIT[('F','sk')]=dict(add=[HEMF]);EDIT[('F','thighR')].update(cut=[HEMF],under=[HEMF])
for q in(('B','rgR'),('B','rgL'),('BP','rgR'),('BP','rgL'),('BA','rgR'),('BA','rgL')):EDIT[q]=dict(d=7)   # 팔 밑으로 메운 둥근 속이 팔을 들면 솜 넣은 소매처럼 남는다: 드러난 자락만 남긴다
EDIT[('F','rgL')]=dict(d=16)
EDIT[('FP','rgR')]=dict(d=10)   # 큰 앞손을 들면 손 뒤로 검은 둥근 속이 비친다
if os.path.exists('/tmp/b75/edit.py'):exec(open('/tmp/b75/edit.py').read())
# 치마 안감(hem)의 가려진 속은 손으로 그은 너덜한 아랫단 안에만 메운다(그냥 두면 둥근 검은 덩이가 다리 사이로 삐져나온다)
CLIP={('S','hem'):[(500,780),(720,780),(728,890),(695,930),(640,960),(605,975),(588,1040),(556,1035),(505,1100),(498,1050),(470,1070),(485,1000),(480,930)],
 ('F','hem'):[(590,800),(790,800),(780,960),(755,935),(735,1000),(715,1030),(700,1035),(675,1075),(650,1035),(630,1085),(615,1030),(590,1060),(585,960)],
 ('FP','hem'):[(560,800),(800,800),(790,920),(760,960),(735,940),(700,980),(680,1040),(655,1030),(645,1060),(610,1110),(585,1070),(560,1095),(545,1040),(525,1060),(520,960)],
 ('FA','hem'):[(560,800),(790,800),(800,960),(770,960),(740,1010),(710,1010),(690,1080),(665,1050),(640,1100),(615,1080),(590,1100),(570,1050),(550,1090),(540,960)]}
BN=dict(thighR=('hpR','knR',50),thighL=('hpL','knL',50),shinR=('knR','anR',40),shinL=('knL','anL',40),armR=('shR','elR',48),armL=('shL','elL',44),foreR=('elR','wrR',36),foreL=('elL','wrL',36))
DOT=dict(S=[(399,960,16,18)],SP=[(416,987,12,13)],FP=[(704,604,32,24)])   # 천 위에 뜬금없이 찍힌 흰 점(원화 티끌)은 둘레 결로 지운다. 고치면 w/cache 의 그 조각을 지운다
TR=dict(FP=230)
RL=dict(B=(lambda x,y:x<437,lambda x,y:x>841),BP=(lambda x,y:x<352,lambda x,y:(x>886)&~((y>715)&(x<897))))   # 뒤 원화: 팔꿈치에 달린 바깥 누더기는 팔 조각으로 돌린다(가슴에 매달면 팔을 들 때 허공에 손처럼 남는다)
class Ext75(Ext):
    def lab(s,v):
        if v not in s.L:
            a,l=super().lab(v)
            if v in RL:
                y,x=np.mgrid[:l.shape[0],:l.shape[1]];l=l.copy()
                for q,f in zip('RL',RL[v]):l[(l==a.index('rg'+q))&f(x,y)]=a.index('arm'+q)
            s.L[v]=(a,l)
        return s.L[v]
    def pic(s,v):
        if v not in s.P:
            a=super().pic(v)
            for x,y,w,h in DOT.get(v,()):
                c=np.clip(a[y-20:y+h+20,x-20:x+w+20,:3],0,255).astype(np.uint8);m=np.zeros(c.shape[:2],np.uint8);m[20:20+h,20:20+w]=(c[20:20+h,20:20+w].min(-1)>78)*255;m=cv2.dilate(m,np.ones((3,3),np.uint8));a=a.copy();a[y-20:y+h+20,x-20:x+w+20,:3]=cv2.inpaint(c,m,4,cv2.INPAINT_TELEA)
            s.P[v]=a
        return s.P[v]
    def region(s,v,n,d,over=None,op=5):
        """팔다리의 가려진 속은 뼈를 따라 둥근 통 안으로만 이어 메운다(치마처럼 넓게 퍼지면 다리를 들 때 삐져나온다)"""
        P=super().region(v,n,d,over,op)
        if (v,n) in CLIP and P:
            own=s.own(v,n);m=np.zeros(own.shape,np.float32)
            for q in P:m=np.maximum(m,poly(q,own.shape))
            z=((m>.5)&((poly(CLIP[(v,n)],own.shape)>.5)|own)).astype(np.uint8);z=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.2)>.5;c,_=cv2.findContours(z.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
            P=[[tuple(map(float,q[0])) for q in k[::4]] for k in c if len(k)>42]
        if n=='torso' and P:   # 가슴 속은 몸통 통과 어깨 줄 안에만(그냥 두면 소매처럼 늘어진 검은 천이 겨드랑이 밑으로 보인다)
            own=s.own(v,n);j=JV[v];k=s.PX[v]/415.;m=np.zeros(own.shape,np.float32)
            for q in P:m=np.maximum(m,poly(q,own.shape))
            T=capsule(own.shape,[j['neck'],j['waist']],TR.get(v,92)*k)|(capsule(own.shape,[j['shR'],j['shL']],34*k) if v!='FP' else False)
            z=((m>.5)&(T|(edt(~own)<=6))).astype(np.uint8);z=cv2.morphologyEx(z,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))|(own&(m>.5)).astype(np.uint8);z=cv2.GaussianBlur(z.astype(np.float32),(0,0),2.)>.5;c,_=cv2.findContours(z.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
            P=[[tuple(map(float,q[0])) for q in k9[::7]] for k9 in c if len(k9)>42]
        if n in BN and P:
            a,b,r=BN[n];j=JV[v];r=(OPT.get((v,n),{}).get('tube') or r)*s.PX[v]/415.;own=s.own(v,n);T=capsule(own.shape,[j[a],j[b]],r);m=np.zeros(own.shape,np.float32)
            for q in P:m=np.maximum(m,poly(q,own.shape))
            z=((m>.5)&(T|(edt(~own)<=5)));z=cv2.morphologyEx(z.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(op,op)));z=cv2.GaussianBlur(z.astype(np.float32),(0,0),2.)>.5;c,_=cv2.findContours(z.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
            P=[[tuple(map(float,q[0])) for q in k[::7]] for k in c if len(k)>42]
        return P
    def opt(s,v,n):o=super().opt(v,n);o.pop('tube',None);return o
X=Ext75(SG,'/tmp/b75/w',PX,ORDER,OPT,EDIT,skip=SK,tag='t1'+str([(v,[JV[v].get(k) for k in('hpR','knR','anR','hpL','knL','anL','shR','elR','wrR','shL','elL','wrL')]) for v in JV]) if 0 else 't2')
def hin(v):
    """두건 속: 두건 둘레에 머리 자리까지 어두운 천을 메운 한 겹(머리 뒤에 깐다)"""
    O=dict(X.OR);O[v]=['head','hood'];Y=Ext75(SG,'/tmp/b75/w',PX,O,{**OPT,'hood':dict(R=40,D=.0,d=90,over=['head'],dark=.34,op=3)},{},tag='hin');Y.P=X.P;Y.L=X.L;return Y.one((v,'hood'))[1]
def all75(vs=None):
    D=X.all(vs)
    for v in(vs or ORDER):
        if v[0]!='B':D['hin_'+v]=hin(v)
    return D
if __name__=='__main__':
    t=time.time();vs=sys.argv[2].split(',') if len(sys.argv)>2 else None;D=X.all(vs);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .45);print(round(time.time()-t,1),'초',len(D))
