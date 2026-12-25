"""코어 운반 집행자 조각: 겹침 순서(앞→뒤)와 볼록함만 적으면 ext.py 가 관절 속까지 만든다. S2·F2 는 우리에 가려진 앞치마를 채운 판(mkfill.py)"""
import sys;sys.path[:0]=['/tmp/b69','/tmp/my','/tmp/pup','/tmp/kn4']
import seg as SG
from ext import *
from joints import V as JV
for v in('S2','F2','FP2','FA2'):SG.ALL[v]=dict(fill=1)
PX={v:j['PX'] for v,j in JV.items()};PX.update(S2=PX['S'],F2=PX['F'],FP2=PX['FP'],FA2=PX['FA'])
S_=['cpR','armR','foreR','handR','head','chn','cage','rag','torso','s1','s0','s2','armL','foreL','thighR','shinR','footR','thighL','shinL','footL']
F_=['chn','cage','head','cpR','cpL','armR','foreR','handR','armL','foreL','handL','rag','rgL','torso','s0','s2','s1','thighR','shinR','footR','thighL','shinL','footL']
B_=['cpR','head','torso','s1','s0','s2','hdR','hdL','armR','foreR','handR','armL','foreL','handL','thighR','shinR','footR','thighL','shinL','footL']
BB_=B_[:-6]+['shinR','thighR','footR','shinL','thighL','footL']   # 뒷모습 웅크림·내밀기: 종아리가 바지보다 이쪽에 있다
ORDER=dict(S=S_,SP=S_,SA=S_,F=F_,FP=F_,FA=F_,B=B_,BP=BB_,BA=BB_,S2=['s1','s0','s2'],F2=['s0','s2','s1'],FP2=['torso','s0','s2','s1'],FA2=['torso','s0','s2','s1'])
OPT=dict(head=dict(R=46,D=.08,d=26,open=2),cpR=dict(R=56,D=.07,d=0,open=0),cpL=dict(R=56,D=.07,d=0,open=0),torso=dict(R=70,D=.10,d=64),rag=dict(R=26,D=.03,d=16,open=0),rgL=dict(R=26,D=.03,d=16,open=0),
 s0=dict(R=50,D=.05,d=46,open=0),s1=dict(R=50,D=.05,d=46,open=0),s2=dict(R=50,D=.05,d=46,open=0),cage=dict(R=80,D=.16,d=3,open=0,q=0),chn=dict(R=16,D=.03,d=0,open=0),hdR=dict(R=16,D=.04,d=0,open=0),hdL=dict(R=16,D=.04,d=0,open=0),
 **{a+s:dict(R=34,D=.055,d=b,open=o) for a,b,o in(('arm',50,3),('fore',26,4),('hand',12,2)) for s in 'RL'},**{'thigh'+s:dict(R=44,D=.06,d=70,open=0,dark=.92) for s in 'RL'},**{'shin'+s:dict(R=30,D=.05,d=60,open=0,dark=.82) for s in 'RL'},**{'foot'+s:dict(R=28,D=.05,d=22) for s in 'RL'})
BODY=['torso','s0','s1','s2','cage','chn','handR','foreR']
for s in 'RL':
    OPT['thigh'+s]['over']=BODY+(['thighR'] if s=='L' else []);OPT['shin'+s]['over']=BODY+['thigh'+s];OPT['foot'+s]['over']=['shin'+s,'thigh'+s,'s0','s1','s2']
SK={f'{n}_{v}' for v in('S','F','FP','FA') for n in('s0','s1','s2')}|{'torso_FP','torso_FA'}   # 채운 판(…2)의 것을 쓴다
class Ext9(Ext):
    """팔꿈치·손목은 관절 자리에서 마디의 가운데 결을 가로질러 똑바로 자르고, 뒤에 놓인 마디에 둥근 마개를 단다(굽혀도 모서리가 서지 않게)"""
    CAP={}
    def lab(s,v):
        if v not in s.L:
            n,l=super().lab(v);l=l.copy();j=JV.get(v)
            if j:
                for q in 'RL':
                    for A,B,a,b,c in(('arm','fore','sh','el','wr'),('fore','hand','el','wr','tp')):
                        if A+q in n and B+q in n and (v,A+q) not in NOCUT:s.cut(v,n,l,A+q,B+q,*(np.array(j[k+q],float) for k in(a,b,c)),j['PX'])
            for A,B,P in RELAB.get(v,()):l[(l==n.index(A))&(poly(P,l.shape)>.5)]=n.index(B)      # 엄지 뿌리처럼 옆 마디에 잘못 붙은 자리
            s.L[v]=(n,l)
        return s.L[v]
    def cut(s,v,n,l,A,B,p,o,t,px):
        ia,ib=n.index(A),n.index(B);u=(l==ia)|(l==ib);d=(o-p)/np.hypot(*(o-p))+(t-o)/np.hypot(*(t-o));b=d/np.hypot(*d);m=np.array([-b[1],b[0]]);R=.19*px;H,W=l.shape;Y,X=np.mgrid[0:H,0:W].astype(np.float32);dx,dy=X-o[0],Y-o[1];k=dx*b[0]+dy*b[1];near=np.hypot(dx,dy)<R
        r=[]
        for g in(1,-1):
            w=0.
            while w<R*.98:
                x,y=o+g*m*(w+1);
                if not u[int(np.clip(round(y),0,H-1)),int(np.clip(round(x),0,W-1))]:break
                w+=1
            w2=0.;q0=o-b*.05*px          # 마디 A 만의 폭: 손가락처럼 옆에 이어진 덩이까지 마개로 삼지 않는다
            while w2<R*.98:
                x,y=q0+g*m*(w2+1)
                if l[int(np.clip(round(y),0,H-1)),int(np.clip(round(x),0,W-1))]!=ia:break
                w2+=1
            if w2>.03*px:w=min(w,w2*1.18+3)
            r.append(max(w,.06*px))
        mm=dx*m[0]+dy*m[1];h=.42*min(r);lim=np.where(mm>0,r[0],r[1])*(1-.26*np.clip((k+h)/h,0,1)**2);c9=(k<0)&(np.abs(mm)<=lim);l[u&near&(k<0)&c9]=ia;l[u&near&~c9&((k>=0)|(k>-h))]=ib;f=np.linspace(0,math.pi,25);P=[tuple(o-b*1.5+(m*math.cos(q)-b*math.sin(q))*(r[0]+(r[1]-r[0])*q/math.pi-1.5)) for q in f];Q=[tuple(o+b*1.5+(m*math.cos(q)+b*math.sin(q))*(r[0]+(r[1]-r[0])*q/math.pi-1.5)*.86) for q in f]
        if v in FRONT and B[:4]=='hand':s.CAP[(v,A+'+')]=[tuple(o+m*r[0]*.72-b*9)]+Q+[tuple(o-m*r[1]*.72-b*9)];return      # 주먹이 앞에 오는 원화: 마개를 팔뚝 끝에 달아 주먹 밑으로 넣는다
        s.CAP[(v,B)]=[tuple(o+m*r[0]*.72+b*9)]+P+[tuple(o-m*r[1]*.72+b*9)]
        if PRT:print('이음',v,B,[round(q) for q in r],end=' ')
import math
PRT=0;NOCUT=set();EDIT={};FRONT=('FA','FP')
RELAB=dict(B=[('thighL','s1',[(694,838),(715,838),(722,900),(728,968),(704,980),(694,978)])],F=[('foreL','armL',[(806,396),(847,396),(845,428),(838,447),(806,459)]),('thighR','s0',[(450,1000),(460,1000),(459,1019),(454,1021)]),('thighL','s2',[(834,1004),(844,1004),(842,1026),(836,1027)])],FP=[('foreR','handR',[(476,716),(510,716),(510,756),(468,756),(472,738)])],
 FA=[('foreL','handL',[(808,697),(846,673),(862,694),(868,708),(812,732),(804,712)]),('foreR','handR',[(404,698),(413,672),(441,680),(452,690),(447,708),(428,708)])])
if os.path.exists('/tmp/b69/edit.py'):exec(open('/tmp/b69/edit.py').read())
X=Ext9(SG,'/tmp/b69/w',PX,ORDER,OPT,EDIT,skip=SK,tag='f3')
for v in('S','SP','SA','F','FP','FA','B','BP','BA'):X.lab(v)
for (v,n),P in X.CAP.items():   # 마개만 잇는다(저절로 잇던 넓은 자락은 끈다)
    n=n.rstrip('+');e=EDIT.setdefault((v,n),{});e['under']=[P]+list(e.get('under',[]));e.setdefault('over',['-']);e.setdefault('d',1)
BALL=dict(S=((760,808),(88,72)),SP=((785,700),(70,72)),SA=((893,728),(98,88)),F=((643,710),(145,132)),FP=((673,797),(98,92)),FA=((645,768),(140,128)))   # 원화마다 구슬의 한가운데와 반지름(칸)
def jade(D):
    """코어 구슬을 옥빛으로: 원화에서도 옥색이지만 게임 크기에서는 잿빛으로 뭉친다. 쇠창살(갈색)과 가장 밝은 반짝임은 그대로 둔다"""
    for v,(c,r) in BALL.items():
        n='cage_'+v
        if n not in D:continue
        p=dict(D[n]);im=p['im'].astype(np.float32).copy();H,W=im.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);d=np.hypot((X+p['x0']-c[0])/r[0],(Y+p['y0']-c[1])/r[1]);C=im[...,:3]/255;L=C@np.array([.30,.59,.11],np.float32)
        s=cv2.GaussianBlur(C,(0,0),2.2);iron=np.clip((s[...,0]-s[...,2]-.015)/.05,0,1);g=np.clip((1.06-d)/.10,0,1)*(1-iron)*np.clip((L-.06)/.10,0,1)
        q0=dict(FA=(.40,1.13),FP=(.48,1.2),SA=(.55,1.28)).get(v,(.62,1.34));L=np.where(L>.5,.5+(L-.5)*q0[0],L);hi=np.clip((L-.56)/.22,0,1);k=q0[1]-.24*np.clip(d,0,1)**2;jd=np.stack([L*.56,L*1.15+.01,L*1.01+.015],-1);jd=jd*(1-hi[...,None])+np.stack([L*.70,L*1.13,L*1.03],-1)*hi[...,None];q=np.clip(C*.34+jd*.66,0,1)*k[...,None];C=C*(1-g[...,None])+np.clip(q,0,1)*g[...,None];im[...,:3]=C*255;p['im']=im;D[n]=p
    return D
def bar(D):
    """옆모습 손잡이: 손에 가려 원화에 없는 윗대를 아랫대에서 옮겨 그린다(머리 위로 들 때 고리가 끊겨 보이지 않게)"""
    if 'cage_S' not in D:return D
    p=dict(D['cage_S']);im=p['im'].astype(np.float32).copy();x0,y0=p['x0'],p['y0'];a=SG.art('S');H,W=im.shape[:2];lay=np.zeros((H,W,4),np.float32)
    def put(box,to,rot,z=1.):
        X0,Y0,X1,Y1=box;t=a[Y0:Y1,X0:X1].copy();m=np.zeros(t.shape[:2],np.float32);cv2.rectangle(m,(3,3),(t.shape[1]-4,t.shape[0]-4),1,-1);m=cv2.GaussianBlur(m,(0,0),1.2);t[...,3]=m*255
        c=((X1-X0)/2,(Y1-Y0)/2);M=cv2.getRotationMatrix2D(c,rot,z);M[:,2]+=[to[0]-x0-c[0],to[1]-y0-c[1]];w=cv2.warpAffine(t,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT);k=w[...,3:]/255;lay[...,:3]=lay[...,:3]*(1-k)+w[...,:3]*k;lay[...,3]=np.maximum(lay[...,3],w[...,3])
    put((628,858,684,878),(627,800),-3);put((628,858,684,878),(655,797),-3)         # 윗대(아랫대에서)
    put((668,800,684,862),(607,829),2,1.0)                                             # 왼쪽 세로대(오른쪽 대에서)
    e=cv2.dilate((lay[...,3]>120).astype(np.uint8),np.ones((5,5),np.uint8))>0;rim=e&(lay[...,3]<=120);lay[rim,:3]=INK;lay[rim,3]=255;k=im[...,3:]/255;im[...,:3]=im[...,:3]*k+lay[...,:3]*(1-k);im[...,3]=np.maximum(im[...,3],lay[...,3]);p['im']=im;D['cage_S']=p;return D
def thigh(D):
    """옆 원화(S)에는 허벅지가 치마에 다 가려 있다: 채운 치마 판의 천결로 가는 허벅지를 떠서 치마 속에 넣는다(걸을 때 정강이만 떠 보이지 않게)"""
    if 'shinL_S' not in D:return D
    a=SG.art('S2');Y,X=np.mgrid[0:1280,0:1280]
    for q,P,w in(('R',[(600,800),(612,938),(600,985)],[46,38,34]),('L',[(645,800),(706,935),(692,985)],[46,35,30])):
        m=poly(dense(EDL(P,w)),(1280,1280))>.5;D['thigh'+q+'_S']=make(a,m,PX=PX['S'],name='thigh'+q+'_S',R=44,D=.05)
    return D
EDL=lambda P,w:[tuple(x) for x in limb(P,w)]
def burr(D,k=9):
    """팔·손 조각 가장자리에 남은 실오라기(엄지 끝 고리선, 손목 가시)를 걷어 낸다"""
    K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
    for n in list(D):
        if n.split('_')[0] not in('handR','handL','foreR','foreL','armR','armL','shinR','shinL'):continue
        if n.startswith('shin'):K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17));k=17
        else:K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9));k=9
        p=dict(D[n]);im=p['im'].astype(np.float32).copy();a=np.pad((im[...,3]>110).astype(np.uint8),k);o=cv2.dilate(cv2.morphologyEx(a,cv2.MORPH_OPEN,K),np.ones((3,3),np.uint8))&a;N,L,T,_=cv2.connectedComponentsWithStats(o,connectivity=4)
        if N>2:o=(L==1+int(np.argmax(T[1:,4]))).astype(np.uint8)
        cutp=(a>0)&(o==0)
        if cutp.sum()<4:continue
        rim=(cv2.dilate(cutp.astype(np.uint8),np.ones((5,5),np.uint8))>0)&(o>0);cutp,rim=(q[k:-k,k:-k] for q in(cutp,rim));soft=cv2.GaussianBlur(o.astype(np.float32),(0,0),.8)[k:-k,k:-k];im[rim,:3]=im[rim,:3]*.35+np.array(INK,np.float32)*.65;z=cv2.dilate(cutp.astype(np.uint8),np.ones((3,3),np.uint8))>0;im[...,3]=np.where(z,np.minimum(im[...,3],soft*255),im[...,3]);p['im']=im;D[n]=p
    return D
def rimcut(im,b,g):
    """남길 자리 b 에서 g 칸 밖은 걷어 내고 그 가장자리를 먹선으로 두른다"""
    k=np.clip(cv2.GaussianBlur(cv2.dilate(b.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*g+1,2*g+1))).astype(np.float32),(0,0),1.)*1.15,0,1);rim=np.clip((1-k)*1.6,0,1)*(im[...,3]>8);im[...,:3]=im[...,:3]*(1-rim[...,None])+np.array(INK,np.float32)*rim[...,None];im[...,3]=np.minimum(im[...,3],k*255);return im
EL_=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
def chain(D):
    """사슬: 옷과 맞닿았던 어두운 세모와 실오라기를 걷어 내 고리만 남긴다(흔들릴 때 검은 조각이 따라 나오지 않게)"""
    for n in list(D):
        if not n.startswith('chn_'):continue
        p=dict(D[n]);im=p['im'].astype(np.float32).copy();a=im[...,3]>110;l=im[...,:3].max(-1);q=24;o=np.pad(((l>92)&a).astype(np.uint8),q)
        for k in range(13,46,4):      # 고리가 한 줄로 이어질 때까지 조금씩 넓게 메운다
            b=cv2.morphologyEx(cv2.morphologyEx(o,cv2.MORPH_CLOSE,EL_(k)),cv2.MORPH_OPEN,EL_(7));N,L,T,_=cv2.connectedComponentsWithStats(b,connectivity=8);g=[i for i in range(1,N) if T[i,4]>150]
            if len(g)<2:break
        b=(np.isin(L,g)[q:-q,q:-q]&cv2.dilate(a.astype(np.uint8),EL_(3)).astype(bool)).astype(np.uint8);p['im']=rimcut(im,b,3);D[n]=p
    return D
def slim(D,ns=('foreR_SP','foreR_SA')):
    """팔 조각 둘레에 두껍게 붙은 검은 그늘(옷과 살 사이의 먹)을 가는 먹선으로 다듬는다. 테두리는 눅여서 울퉁불퉁하지 않게"""
    for n in ns:
        if n not in D:continue
        p=dict(D[n]);im=p['im'].astype(np.float32).copy();a=im[...,3]>110;h=np.pad(a.astype(np.uint8),9);h=(cv2.morphologyEx(h,cv2.MORPH_CLOSE,EL_(7))[9:-9,9:-9]>0)&~a
        if h.any():im[...,:3]=cv2.inpaint(im[...,:3].clip(0,255).astype(np.uint8),cv2.dilate(h.astype(np.uint8),np.ones((3,3),np.uint8)),3,cv2.INPAINT_TELEA);im[h,3]=255;a=a|h
        l=im[...,:3].max(-1);q=24;o=np.pad(((l>66)&a).astype(np.uint8),q);b=cv2.morphologyEx(cv2.morphologyEx(o,cv2.MORPH_OPEN,EL_(3)),cv2.MORPH_CLOSE,EL_(23));b=cv2.morphologyEx(b,cv2.MORPH_OPEN,EL_(21));b=(cv2.GaussianBlur(b.astype(np.float32),(0,0),6)>.5).astype(np.uint8);N,L,T,_=cv2.connectedComponentsWithStats(b,connectivity=8)
        b=(L==1+int(np.argmax(T[1:,4])))[q:-q,q:-q]&a;p['im']=rimcut(im,b,2);D[n]=p
    return D
TRIM={'s1_F2':[[(410,800),(446,800),(440,846),(453,852),(444,898),(458,908),(449,948),(466,956),(459,992),(478,1002),(470,1030),(410,1030)],[(870,790),(818,790),(822,838),(809,846),(816,892),(802,900),(811,944),(796,954),(803,986),(785,996),(790,1030),(870,1030)]],'s0_B':[[(506,1000),(520,975),(536,1000),(552,968),(570,992),(584,955),(610,975),(610,1062),(506,1062)]],'s2_B':[[(636,880),(652,868),(664,896),(680,872),(694,905),(708,880),(722,912),(748,896),(748,975),(636,975)]],
 'footL_FP':[[(685,1005),(728,1005),(737,1056),(685,1056)],[(803,1010),(838,1010),(838,1056),(806,1050)]],'footL_FA':[[(700,996),(730,996),(730,1028),(700,1028)]],'shinR_SP':[[(565,1020),(603,1020),(599,1056),(565,1064)]],'shinR_S':[[(508,1032),(549,1032),(549,1045),(531,1054),(508,1062)]],'footR_FA':[[(497,1046),(534,1046),(534,1096),(499,1096)]],'foreR_FA':[[(450,632),(492,616),(492,704),(447,704),(446,662)]],'handL_FA':[[(780,722),(808,722),(811,738),(832,762),(780,762)]],'shinR_FA':[[(396,1038),(418,1043),(424,1060),(420,1077),(396,1077)],[(479,1058),(502,1058),(502,1094),(474,1092)]],'shinR_FP':[[(553,1060),(572,1060),(572,1102),(545,1100),(549,1082)],[(470,1044),(489,1048),(489,1066),(470,1066)]],
 'armR_FA':[[(480,634),(508,630),(508,674),(480,674)]],'armL_FA':[[(847,598),(864,598),(864,618),(852,618)]],
 's2_SA':[[(664,628),(730,628),(730,705),(674,694)]],'torso_SA':[[(667,640),(676,628),(705,642),(705,680),(684,672),(668,657)]]}
def trim(D):
    """저절로 이어 메운 자락 가운데 덮은 조각 밖으로 삐져나오는 끝을 오려 낸다"""
    for n,L in TRIM.items():
        if n not in D:continue
        p=dict(D[n]);im=p['im'].astype(np.float32).copy();b=im[...,3]>110
        for P in L:b=b&(poly([(x-p['x0'],y-p['y0']) for x,y in P],b.shape)<.5)
        N,Lb,T,_=cv2.connectedComponentsWithStats(b.astype(np.uint8),connectivity=4);b=Lb==1+int(np.argmax(T[1:,4]));p['im']=rimcut(im,b,1);D[n]=p
    return D
import tex
def shade(D):
    """치마 그늘: 정강이는 무릎 쪽으로, 허벅지는 엉덩이 쪽으로 갈수록 어둡게(걸을 때 치마 밑에서 밝은 속살 조각이 튀어 보이지 않게)"""
    for v,j in JV.items():
        for q in 'RL':
            for n,a,b,lo,t0,t1 in((f'shin{q}_{v}','kn','an',.62,.12,.72),(f'thigh{q}_{v}','hp','kn',.72,.25,.95)):
                if n not in D:continue
                p=dict(D[n]);im=p['im'].astype(np.float32).copy();H,W=im.shape[:2];A,B=np.array(j[a+q],float),np.array(j[b+q],float);d=B-A;Y,X=np.mgrid[0:H,0:W].astype(np.float32);t=((X+p['x0']-A[0])*d[0]+(Y+p['y0']-A[1])*d[1])/(d@d);u=np.clip((t-t0)/(t1-t0),0,1);im[...,:3]*=(lo+(1-lo)*u*u*(3-2*u))[...,None];p['im']=im;D[n]=p
    return D
BK=dict(handR=.24,handL=.24,foreR=.17,foreL=.17,rag=.06,rgL=.06,torso=.05,s0=.06,s1=.06,s2=.06)      # 쇠창살·사슬은 갈색 그대로 둔다(옥빛과 맞서야 또렷하다)
def bounce(D):
    """코어 둘레에 번지는 옅은 옥빛: 손과 옷이 구슬 가까이에서만 조금 물든다(구슬만 따로 붙인 듯 보이지 않게)"""
    for n in list(D):
        q,v=n.rsplit('_',1);v0=v.rstrip('2')
        if q not in BK or v0 not in BALL:continue
        c,r=BALL[v0];p=dict(D[n]);im=p['im'].astype(np.float32).copy();H,W=im.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);d=np.hypot((X+p['x0']-c[0])/r[0],(Y+p['y0']-c[1])/r[1]);w=BK[q]*(.5 if v in('S2','F2','S','F') and q[:4] not in('hand','fore') else 1)*np.exp(-np.maximum(d-1,0)/.46)      # 선 자세의 옷은 코어를 치켜들 때도 쓰여 더 옅게
        w*=np.clip((d-.45)/.5,0,1)      # 구슬에 가려 있던 자리는 물들이지 않는다(코어를 치켜들면 드러난다)
        C=im[...,:3]/255;L=C@np.array([.30,.59,.11],np.float32)
        im[...,:3]=np.clip(C*(1-w[...,None])+np.stack([L*.62,L*1.42,L*1.26],-1)*w[...,None],0,1)*255;p['im']=im;D[n]=p
    return D
def under(D):
    """앞모습 가운데 폭: 코어 바로 밑에 원화처럼 옅은 그늘을 둔다(채운 판이 고르게 밝아 코어가 치마에서 떠 보인다)"""
    n='s1_F2'
    if n in D:p=dict(D[n]);im=p['im'].astype(np.float32).copy();H,W=im.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);y,x=Y+p['y0'],X+p['x0'];c=866-26*((x-645)/110)**2;im[...,:3]*=(1-.30*np.exp(-((y-c)/19)**2)*np.clip((132-np.abs(x-645))/40,0,1))[...,None];p['im']=im;D[n]=p
    return D
RIM=dict(B=((645,700),(205,190)),BP=((672,742),(150,120)),BA=((666,745),(150,120)));RK=dict(foreR=.62,foreL=.62,handR=.62,handL=.62,hdR=.5,hdL=.5,armR=.4,armL=.4,s0=.5,s1=.5,s2=.5)
def leak(D):
    """뒷모습: 코어는 몸에 가려 안 보이지만 그 빛은 옷자락 가장자리와 팔 안쪽 테두리로 새어 나온다(원화 그대로 두면 뒤에서는 코어를 들었는지 알 수 없다)"""
    for v,(c,r) in RIM.items():
        a=SG.art(v)[...,3]>110;e,(iy,ix)=edt(np.pad(a,1),return_indices=True);e=e[1:-1,1:-1];iy=iy[1:-1,1:-1]-1;ix=ix[1:-1,1:-1]-1;Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]];d=np.hypot((X-c[0])/r[0],(Y-c[1])/r[1]);u=((ix-X)*(c[0]-X)+(iy-Y)*(c[1]-Y))/np.maximum(np.hypot(ix-X,iy-Y)*np.hypot(c[0]-X,c[1]-Y),1e-3)
        w=np.exp(-(np.maximum(e-1,0)/11.)**1.25)*np.exp(-np.maximum(d-1,0)/.34);wi=w*np.clip(u*1.6+.35,0,1)
        for q,k in RK.items():
            n=q+'_'+v
            if n not in D:continue
            p=dict(D[n]);im=p['im'].astype(np.float32).copy();H,W=im.shape[:2];x0,y0=int(p['x0']),int(p['y0']);g=np.zeros((H,W),np.float32);h,w9=min(H,a.shape[0]-y0),min(W,a.shape[1]-x0);sy,sx=max(0,-y0),max(0,-x0);g[sy:h,sx:w9]=(w if q[0]=='s' else wi)[y0+sy:y0+h,x0+sx:x0+w9]*k
            g=cv2.GaussianBlur(g,(0,0),1.)[...,None];C=im[...,:3]/255;L=(C@np.array([.30,.59,.11],np.float32))[...,None];J=np.array([.40,.94,.82],np.float32);im[...,:3]=np.clip(C*(1-.45*g)+J*g*(.13+1.45*L),0,1)*255;p['im']=im;D[n]=p
    return D
def glint(D):
    """뒷모습 손잡이의 흰 반짝임을 눅인다: 치맛자락에 거의 가려진 순간 이빨처럼 흰 점만 남는다"""
    for n in('hdR_B','hdL_B'):
        if n not in D:continue
        p=dict(D[n]);im=p['im'].astype(np.float32).copy();L=im[...,:3]@np.array([.30,.59,.11],np.float32)/255;k=np.where(L>.46,(.46+(L-.46)*.34)/np.maximum(L,1e-3),1.);im[...,:3]*=k[...,None];p['im']=im;D[n]=p
    return D
def veil(D):
    """치마 폭이 이웃 폭 밑으로 이어진 속자락의 밝기를 고른다: 뒷모습은 밝은 무늬 조각이 튀지 않게 누르고, 채운 판(…2)과 옆 원화는 속이 검게 메워져 있어 둘레 천만큼 띄운다(흔들려 비어져 나올 때 검은 구멍으로 보인다)"""
    for n in list(D):
        q,v=n.rsplit('_',1)
        if q not in('s0','s1','s2'):continue
        own=X.own(v,q);p=dict(D[n]);im=p['im'].astype(np.float32).copy();H,W=im.shape[:2];x0,y0=int(p['x0']),int(p['y0']);o=np.zeros((H,W),bool);h,w=min(H,own.shape[0]-y0),min(W,own.shape[1]-x0);o[:h,:w]=own[y0:y0+h,x0:x0+w];e=edt(~o);u=np.clip((e-3)/12,0,1);u=u*u*(3-2*u)
        if v[-1]=='2' or v[0]=='S':
            a=(im[...,3]>110).astype(np.float32);B=lambda z:cv2.GaussianBlur(z,(0,0),15);L=im[...,:3]@np.array([.30,.59,.11],np.float32);m=B(L*a)/np.maximum(B(a),1e-3);k=1+u*(np.clip(LV/np.maximum(m,1),.86,1.8)-1)
        else:k=1-.32*u
        im[...,:3]=np.clip(im[...,:3]*k[...,None],0,255);p['im']=im;D[n]=p
    return D
LV=41.      # 속자락이 가질 밝기(둘레 천 45~50 보다 한 단 어둡게)
fix=lambda D:burr(trim(slim(chain(under(leak(bounce(glint(veil(shade(tex.dressall(X,SG,thigh(jade(bar(D))))))))))))))
if __name__=='__main__':
    t=time.time();vs=sys.argv[2].split(',') if len(sys.argv)>2 else None;D=fix(X.all(vs));sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .45);print(round(time.time()-t,1),'초',len(D))
