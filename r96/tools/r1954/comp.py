"""스토리텔러에만 필요한 덧그림: 펼친 두루마리, 원고지 뒷면, 뒤에서 본 발꿈치 책, 흩날리는 책장. 새로 칠하지 않고 원화의 결을 옮겨 쓴다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from piece import *
from paths54 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
import seg as SG
_C={}
SCR=[(642,772),(668,742),(700,718),(724,709),(760,718),(800,737),(850,731),(900,723),(950,718),(988,701),(1020,671),(1050,639),(1088,615),(1130,612),(1183,621),(1160,652),(1140,690),(1122,740),(1112,800),(1122,850),(1140,890),(1160,927),(1120,914),(1080,914),(1040,929),(1000,944),(950,949),(900,939),(850,940),(800,955),(750,980),(700,996),(712,930),(690,840),(660,800)]
def scroll():
    """두 손에 펼친 원고 두루마리: 손에 가린 데는 같은 종이 결로 메운다"""
    a=load(ART+'/SC.png');H,W=a.shape[:2];m=poly(dense(SCR,4),(H,W))>.5;L=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);l=cv2.GaussianBlur(L[...,0],(0,0),1.5)
    book=np.zeros((H,W),bool)
    for P in ([(600,770),(660,755),(748,800),(748,850),(728,870),(728,975),(690,1000),(600,1000)],[(1090,690),(1110,690),(1180,650),(1300,650),(1300,980),(1150,980),(1125,880),(1100,865),(1088,820),(1100,760)]):book|=poly(P,(H,W))>.5
    curl=poly([(708,722),(724,716),(752,722),(778,742),(784,776),(772,782),(752,768),(728,762),(710,742)],(H,W))>.5;own=m&~book&((l>118)|curl);k=cv2.morphologyEx(own.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));own=(k>0)&m&~book;return a,own,m
def canvas(v):
    if v not in _C:
        if v=='R':
            a,own,m=scroll();b=a.copy();b[...,3]=np.where(own,255,0);l=np.where(own,0,-1).astype(np.int16);_C[v]=(bleed(b),l)
    return _C[v]
def ident(v):return open(HERE+'/comp.py','rb').read()
def table(put):pass
def desat(c,k=.35):
    L=c.mean(-1,keepdims=True);return L+(c-L)*(1-k)
def pageback():
    """원고지 뒷면: 좌우로 뒤집고 글씨를 걷어 낸 뒤, 앞의 먹이 아주 옅게 비치게"""
    import pcs as P;a,l=P.canvas('O');own=l==P.NM.index('page');ys,xs=np.where(own);y0,y1,x0,x1=max(0,ys.min()-6),ys.max()+7,xs.min()-6,xs.max()+7;c=a[y0:y1,x0:x1,:3].copy();m=own[y0:y1,x0:x1];L=c.mean(-1);bg=cv2.morphologyEx(np.where(m,L,255).astype(np.float32),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)));ink=np.clip((bg-L-10)/45.,0,1)*m;ink=cv2.dilate(ink.astype(np.float32),np.ones((5,5)));d=edt(m);ink*=np.clip((d-5)/6,0,1);w=m*(1-ink)
    f=lambda s:cv2.GaussianBlur(c*w[...,None].astype(np.float32),(0,0),s)/np.maximum(cv2.GaussianBlur(w.astype(np.float32),(0,0),s)[...,None],.02);z=f(9.);g=cv2.cvtColor(np.clip(c,0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32);rs=np.random.RandomState(3);n=gaussian_filter(rs.randn(*m.shape),1.2)*5+gaussian_filter(rs.randn(*m.shape),5)*22;k=np.clip(ink*1.6,0,1)[...,None];o=c*(1-k)+(z+n[...,None])*k;gh=gaussian_filter(ink,1.6)[...,None];o=o*(1-.13*gh)*np.array([.93,.90,.86],np.float32)
    b=np.dstack([o,np.where(m,255.,0)]).astype(np.float32);p=make(bleed(b),m,name='pageB',PX=540.,R=30,D=.03);p['x0']+=x0;p['y0']+=y0;return p
def leaf():
    """흩날리는 책장: 머리 원고지에서 글씨가 또렷한 자리를 찢긴 종이꼴로 오린다"""
    import pcs as P;a,l=P.canvas('O');T=[[(600,120),(706,86),(728,192),(620,230)],[(614,228),(716,196),(702,296),(632,318)],[(630,64),(738,30),(730,118),(652,142)]];o=[]
    for P9 in T:      # 곧은 변에 찢긴 자국만 조금
        r=np.random.RandomState(len(o)+5);Q=[]
        for i in range(4):
            p,q=np.array(P9[i],float),np.array(P9[(i+1)%4],float);n=int(np.linalg.norm(q-p)/9);d=(q-p)/np.linalg.norm(q-p);w=np.array([-d[1],d[0]]);Q+=[p+(q-p)*k/n+w*(r.randn()*1.5+(3.2 if r.rand()<.12 else 0)) for k in range(n)]
        m=(poly(Q,l.shape)>.5)&(l==P.NM.index('page'));o.append((a,m))
    return o
