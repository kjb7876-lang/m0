"""보스 공방(R1881~) — 원화 열 장 안팎의 관절 자리만 적으면 카드 인형 하나가 나온다.
 선 자세 셋(S 비스듬한 옆, F 앞, B 뒤)은 팔·다리를 떼어 움직이고, 공격 자세 원화(SP 준비, SA 닿는 순간, SR 거둠 …)는 온몸 한 장을 뼈에 부드럽게 물려 쓴다.
 동작은 원화들의 자세 사이를 잇는다: 어느 순간의 자세 = 원화 자세들의 섞음 + 덧값. 원화를 바꿔 끼우는 순간 앞 그림과 뒤 그림이 같은 자세라 튀지 않는다."""
import sys,os,math,time,io,json,pickle,hashlib,importlib
T_=os.environ.get('BK_TOOLS','/home/user/m0/r96/tools');HERE=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[HERE,*[f'{T_}/{q}' for q in ('r1592','r1590')]]
os.environ.setdefault('R1592_OUT','/tmp/bk/tmp')
import numpy as np,cv2
cv2.setNumThreads(1)
from PIL import Image
from scipy import ndimage as nd
from card import *
from kit import normals
from cmo import *
import piece as PC,gcut as GC,prep
S_,C_=math.sin,math.cos;PI2=2*math.pi;deg=math.degrees;rad=math.radians
VSET=('S','SP','SA','SR','F','FP','FA','B','BP','BA','K','H','D','E','G','F2','B2')   # K H D E G 는 덤 그림(옆모습 묶음), F2 B2 는 앞·뒤 묶음의 덤 그림(J 에 slot 을 적는다). 게임 그림 칸은 16개까지
SLOT={v:i+1 for i,v in enumerate(VSET)}
REST=('S','F','B');GRP=lambda v:'S' if v in('K','H','D','E','G') else v[0]
BODYB=['hips','spine','chest','neck','head']
def mid(p,q,t=.5):return (p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t)
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def disc(c,r,n=28):return [(c[0]+r*math.cos(t),c[1]+r*math.sin(t)) for t in np.linspace(0,PI2,n,endpoint=False)]
class Boss:
    """spec 모듈: N 원화 번호, H 모델 키(m), ART {그림: (종류, 칸)}, J {그림: 관절 표}, CUT {그림: [뗄 조각]}, 그 밖 설정"""
    def __init__(s,spec):
        s.m=m=importlib.import_module('spec.'+spec);s.id=spec;s.out=f'/tmp/bk/out/{spec}';os.makedirs(s.out+'/cache',exist_ok=True);s.pic={};s.lab={};s.V=[v for v in VSET if v in m.J];s.J={v:dict(m.J[v]) for v in s.V};s.scale_views()
        s.o=lambda k,d=None:getattr(m,k,d)
    def art(s,v):
        if v not in s.pic:
            a=s.m.ART[v];im=prep.cell(a[2] if len(a)>2 else s.m.N,a[0],a[1]).astype(np.float32)
            fx=getattr(s.m,'FIX',{}).get(v)
            if fx:im=fx(im)
            for P in s.m.J.get(v,{}).get('wipe',()):im[...,3]*=PC.poly(P,im.shape[:2])<.5   # 원화에 남은 배경 찌꺼기(네모·다각형)를 지운다
            q=getattr(s.m,'SPECK',0)   # 몸에서 떨어진 작은 부스러기(이 넓이 아래)를 지운다
            if q:
                l9,n9=nd.label(im[...,3]>40,np.ones((3,3)));w9=np.r_[1e9,nd.sum(np.ones_like(l9),l9,range(1,n9+1))]<q
                if w9.any():im[...,3]*=~nd.binary_dilation(w9[l9],iterations=3)|(l9>0)&~w9[l9]
            s.pic[v]=GC.bleed(im)
        return s.pic[v]
    def scale_views(s):
        """PX: 1 m 의 칸 수. 선 자세 S 의 보이는 키 = H. 다른 원화는 같은 자(같은 그림판이라 크기가 같다), 다르면 표에 k 로 적는다. gy 바닥, cx 몸 가운데"""
        m=s.m;a=s.art('S');ys=np.where((a[...,3]>60).any(1))[0];px=(ys.max()-ys.min())/(m.H*math.cos(EL));s.px=px
        for v in s.V:
            j=s.J[v];j.setdefault('k',1.);j.setdefault('PX',px*j['k']);r=GRP(v)
            if 'gy' not in j:ys=np.where((s.art(r if r in s.J else 'S')[...,3]>60).any(1))[0];j['gy']=float(ys.max()) if v==r or v in('SR',) or True else 0.
            j.setdefault('cx',s.J[r]['hip'][0] if v==r else s.J[r].get('cx',s.J[r]['hip'][0]))
    # ---- 관절 → 뼈
    def bones(s,v):
        j=s.J[v];o={};h,w,c,n,t=[np.array(j[k],float) for k in('hip','waist','chest','neck','top')];b=np.array(j.get('belly',(w+c)/2),float)
        o.update(hips=(h,w),spine=(w,b),chest=(b,c),neck=(c,n),head=(n,t))
        for q,(a,e,d) in dict(R=('armR','foreR','handR'),L=('armL','foreL','handL')).items():
            if q in j:
                p=[np.array(x,float) for x in j[q]];p+= [p[-1]+(p[-1]-p[-2])*.35] if len(p)==3 else [];o[a]=(p[0],p[1]);o[e]=(p[1],p[2]);o[d]=(p[2],p[3])
        for q in ('W','W2'):
            if q in j:o['wpn' if q=='W' else 'wpn2']=(np.array(j[q][0],float),np.array(j[q][1],float))
        for q,(a,e,d) in dict(LR=('thR','shR','ftR'),LL=('thL','shL','ftL')).items():
            if q in j:p=[np.array(x,float) for x in j[q]];o[a]=(p[0],p[1]);o[e]=(p[1],p[2]);o[d]=(p[2],p[3])
        for n9,q in j.get('xb',{}).items():o[n9]=(np.array(q[0],float),np.array(q[1],float))
        d=h-w;d/=max(np.linalg.norm(d),1e-6);o['sk']=(h,h+d*.12*j['PX']);return o
    def chains(s,v):
        """c0… 치맛자락, p0… 뒤로 날리는 천. 한 점만 적으면 골반에서 곧게 내린다"""
        j=s.J[v];o={};n=len(j.get('hem',()));h=np.array(j['hip'],float)
        for i,q in enumerate(j.get('hem',())):
            if q is None:continue
            q=[q] if np.ndim(q)==1 else list(q)
            if len(q)==1:w=j.get('hw',.16)*j['PX'];q=[(h[0]+(i/(max(n-1,1))-.5)*2*w,h[1]+.03*j['PX']),q[0]]
            o[f'c{i}']=[tuple(map(float,p)) for p in q]
        for i,q in enumerate(j.get('cp',())):
            if q is not None:o[f'p{i}']=[tuple(map(float,p)) for p in q]
        return o
    PAR=dict(hips='root',spine='hips',chest='spine',neck='chest',head='neck',armR='chest',foreR='armR',handR='foreR',wpn='handR',wpn2='handL',armL='chest',foreL='armL',handL='foreL',thR='hips',shR='thR',ftR='shR',thL='hips',shL='thL',ftL='shL',sk='hips')
    # ---- 나누기
    def seeds(s,v):
        j=s.J[v];k=j['PX']/400;b=s.bones(v);P={};cut=s.cut(v);L=lambda *q:[tuple(map(float,x)) for x in q];body=[(L(b['hips'][0],b['hips'][1],b['chest'][0],b['chest'][1],b['neck'][1]),20*k),(L(b['neck'][1],mid(b['head'][0],b['head'][1],.8)),24*k)]
        for n,c in s.chains(v).items():
            q=np.array(c,float);body.append((L(*q[0:1],*q[1:-1],mid(q[-2],q[-1],.93)),4*k))
        lim=lambda a,e,d,x,r:[(L(mid(b[a][0],b[a][1],x),b[a][1],b[e][1]),r*k),(L(b[d][0],mid(b[d][0],b[d][1],.6)),r*.8*k)]
        if 'armR' in cut:
            P['armR']=lim('armR','foreR','handR',.35,13)
            if 'W' in j and 'wpn' not in cut:P['armR'].append((L(*([j['Wb']] if 'Wb' in j and 'armR' not in j.get('geo',{}) else []),*j['W']),4*k))
        elif 'R' in j:body+=lim('armR','foreR','handR',0,10)
        if 'wpn' in cut:P['wpn']=[(L(*([j['Wb']] if 'Wb' in j and 'wpn' not in j.get('geo',{}) else []),*j['W']),4*k)]
        elif 'W' in j and 'armR' not in cut:body.append((L(*j['W']),4*k))
        if 'armL' in cut:
            P['armL']=[] if 'armL' in j.get('noauto',()) else lim('armL','foreL','handL',.35,13)   # noauto: 가려진 팔은 보이는 곳만 seed 로 직접 적는다
            if 'W2' in j:P['armL'].append((L(*j['W2']),4*k))
        elif 'L' in j:body+=lim('armL','foreL','handL',0,10)
        for q,(a,e,d) in dict(LR=('thR','shR','ftR'),LL=('thL','shL','ftL')).items():
            n='leg'+q[1]
            if n in cut:P[n]=[(L(mid(b[a][0],b[a][1],j.get('lt',.75)),b[a][1],mid(b[e][0],b[e][1],.95)),12*k),(L(b[d][0],mid(b[d][0],b[d][1],.8)),10*k)]
            elif q in j:body.append((L(b[a][0],b[a][1],b[e][1],b[d][1]),10*k))
        P['body']=body
        for n,L9 in j.get('seed',{}).items():P.setdefault(n,[]);P[n]=P[n]+[([tuple(map(float,x)) for x in q[0]],q[1]*k) for q in L9]
        return P
    def cut(s,v):
        c=s.o('CUT',{}).get(v)
        if c is None:
            j=s.J[v];c=[]
            if v in REST:c=[n for n,k in (('armR','R'),('legR','LR'),('legL','LL')) if k in j]
        return c+[n for n in s.J[v].get('seed',{}) if n not in c and n!='body']
    def isl(s,v,m):
        """떨어진 몸 조각 m 을 그대로 둘까: isl=1 이면 모두, 다각형 목록이면 반 넘게 그 안에 든 것만"""
        q=s.J[v].get('isl')
        return bool(q) and (q==1 or (np.any([PC.poly(P,m.shape)>.5 for P in q],0)&m).sum()>.5*m.sum())
    def split(s,v):
        if v in s.lab:return s.lab[v]
        cut=s.cut(v);a=s.art(v)
        if not cut:s.lab[v]=(['all'],np.where(a[...,3]>8,0,-1));return s.lab[v]
        P=s.seeds(v);key=hashlib.md5(repr((v,s.m.ART[v],P,s.J[v].get('geo'),s.J[v].get('gc'),s.J[v].get('keep'),s.J[v].get('poly'),s.J[v].get('only'),s.J[v].get('wipe'),s.J[v].get('isl'),s.J[v].get('bw'),s.o('SLIVER',1),'g5')+((('peel2',s.J[v]['peel']),) if s.J[v].get('peel') else ())).encode()+(a.tobytes() if getattr(s.m,'FIX',{}).get(v) else b'')).hexdigest()[:12];f=f'{s.out}/cache/lab_{v}_{key}.npz'
        if os.path.exists(f):z=np.load(f);s.lab[v]=([str(x) for x in z['n']],z['l']);return s.lab[v]
        if s.J[v].get('only'):n=['body']+[q for q in P if q!='body'];l=np.where(a[...,3]>8,0,-1)   # 조각만 빌려 쓰는 원화: 다각형으로 적은 곳만 떼고 나머지는 버린다
        else:n,l=GC.split(a,P,**s.J[v].get('gc',{}));l=GC.tidy(l,len(n))
        n=list(n)+[q for q in s.J[v].get('poly',{}) if q not in n]   # 다각형으로만 적은 조각(띠, 주먹)도 이름을 얻는다
        for q,L9 in s.J[v].get('geo',{}).items():   # 곧은 자루처럼 자리를 아는 것은 선 굵기로 바로 정한다: {조각: [(길, 반폭)]}
            for path,w in L9:
                m=np.zeros(l.shape,np.uint8);cv2.polylines(m,[np.round(np.array(path,float)*8).astype(np.int32)],False,255,int(round(2*w)),cv2.LINE_AA,3);l[(m>127)&(l>=0)]=n.index(q)
        for q,L9 in s.J[v].get('poly',{}).items():   # 각진 갑옷판처럼 테두리가 또렷한 것은 다각형으로 바로 정한다(적은 순서대로 덮음)
            for P9 in L9:l[(PC.poly(P9,l.shape)>.5)&(l>=0)]=n.index(q)
        # 외딴 조각 정리: 다리·팔에서 떨어진 작은 덩어리(치마 속 무릎 자리, 손 옆 부스러기)는 몸으로 돌린다
        for i,q in enumerate(n):
            if q in('body','all'):continue
            c9,L9,st9,_=cv2.connectedComponentsWithStats((l==i).astype(np.uint8),connectivity=8)
            if c9<=2:continue
            big=st9[1:,4].max();k9=s.J[v].get('keep',.30 if q.startswith('leg') else .10)
            for u in range(1,c9):
                if st9[u,4]<big*k9:l[L9==u]=n.index('body')
        # 몸 조각 가운데 몸통에 닿지 않는 부스러기는 곁에 가장 많이 닿은 조각으로 넘긴다(무기 끝 테두리 같은 것)
        if 'body' in n:
            c9,L9,st9,_=cv2.connectedComponentsWithStats((l==n.index('body')).astype(np.uint8),connectivity=8);big=st9[1:,4].max() if c9>1 else 0
            for u in range(1,c9):
                if st9[u,4]<big*.02 and not s.isl(v,L9==u):   # isl: 자루가 가로지른 치맛자락처럼 떨어져 보여도 몸인 조각을 그대로 둔다
                    x0,y0,w0,h0=st9[u,:4];q9=(slice(max(y0-3,0),y0+h0+3),slice(max(x0-3,0),x0+w0+3));m=(L9[q9]==u).astype(np.uint8);r=cv2.dilate(m,np.ones((5,5),np.uint8))-m;t=l[q9][(r>0)&(l[q9]>=0)]
                    if len(t):l[q9][m>0]=np.bincount(t).argmax()
        pl=s.J[v].get('peel')
        if pl and 'body' in n:   # 다각형으로 뗀 조각 둘레에 몸 쪽으로 남은 가는 테두리(굵기 2*peel 안쪽)는 닿은 조각에 돌려준다. 먹선이 제 조각에 붙어 다닌다
            i=n.index('body');m=(l==i).astype(np.uint8);z9=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*pl+1,2*pl+1));t=m&(1-cv2.dilate(cv2.morphologyEx(m,cv2.MORPH_OPEN,z9),np.ones((3,3),np.uint8)));c9,L9,st9,_=cv2.connectedComponentsWithStats(t,connectivity=8)
            for u in range(1,c9):
                x0,y0,w0,h0=st9[u,:4];q9=(slice(max(y0-3,0),y0+h0+3),slice(max(x0-3,0),x0+w0+3));m9=(L9[q9]==u).astype(np.uint8);e9=l[q9][(cv2.dilate(m9,np.ones((5,5),np.uint8))-m9)>0];o9=e9[(e9>=0)&(e9!=i)]
                if len(o9)>=4:l[q9][m9>0]=np.bincount(o9).argmax()
            c9,L9,st9,_=cv2.connectedComponentsWithStats((l==i).astype(np.uint8),connectivity=8);bg=st9[1:,4].max() if c9>1 else 0
            for u in range(1,c9):   # 떨어져 남은 작은 덩어리도 닿은 조각으로
                if st9[u,4]<bg*.03:
                    x0,y0,w0,h0=st9[u,:4];q9=(slice(max(y0-3,0),y0+h0+3),slice(max(x0-3,0),x0+w0+3));m9=(L9[q9]==u).astype(np.uint8);e9=l[q9][(cv2.dilate(m9,np.ones((5,5),np.uint8))-m9)>0];o9=e9[(e9>=0)&(e9!=i)]
                    if len(o9):l[q9][m9>0]=np.bincount(o9).argmax()
        # 가는 부스러기: 굵기 8 이 안 되면서 다른 조각에 길게 붙은 몸·팔·다리의 실오라기는 붙어 있는 조각으로 넘긴다(손 둘레에 남은 치마 색 같은 것)
        if s.o('SLIVER',1) and not s.J[v].get('only'):
            z9=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))
            for i,q in enumerate(n):
                if q[:3]=='wpn':continue
                m=(l==i).astype(np.uint8);t=m&(1-cv2.dilate(cv2.morphologyEx(m,cv2.MORPH_OPEN,z9),np.ones((3,3),np.uint8)));c9,L9,st9,_=cv2.connectedComponentsWithStats(t,connectivity=8)
                for u in range(1,c9):
                    x0,y0,w0,h0,A9=st9[u]
                    if A9<4 or A9>900:continue
                    q9=(slice(max(y0-2,0),y0+h0+2),slice(max(x0-2,0),x0+w0+2));m9=(L9[q9]==u).astype(np.uint8);r=(cv2.dilate(m9,np.ones((3,3),np.uint8))-m9)>0;e9=l[q9][r];o9=e9[(e9>=0)&(e9!=i)];s9=(e9==i).sum()
                    if len(o9)>max(2*s9,.25*len(e9)):l[q9][m9>0]=np.bincount(o9).argmax()
        for P9 in s.J[v].get('bw',()):l[(PC.poly(P9,l.shape)>.5)&(l==n.index('body'))]=-1   # bw: 몸 조각에서만 지울 자리(무기·소매를 떼고 남은 부스러기)
        np.savez_compressed(f,n=np.array(n),l=l);s.lab[v]=(n,l);return s.lab[v]
    def show(s,v,out,z=.75):
        """나눈 모습과 관절을 겹쳐 본 그림"""
        n,l=s.split(v);a=s.art(v);im=np.array(prep.grid(a.astype(np.uint8),f'{v} '+' '.join(n)))
        if len(n)>1:
            m=l>=0;c=GC.PAL[l[m]%len(GC.PAL)];im[m]=(im[m]*.62+c*.38).astype(np.uint8);e=np.zeros(l.shape,bool);e[:-1]|=l[:-1]!=l[1:];e[:,:-1]|=l[:,:-1]!=l[:,1:];im[e&m]=255
        for b,(p,q) in s.bones(v).items():
            if b=='sk':continue
            cv2.line(im,tuple(int(x) for x in p),tuple(int(x) for x in q),(255,60,60),3,cv2.LINE_AA);cv2.circle(im,tuple(int(x) for x in p),6,(255,230,0),-1,cv2.LINE_AA)
        for b,q in s.chains(v).items():cv2.polylines(im,[np.array(q,np.int32)],False,(60,255,120),2,cv2.LINE_AA);cv2.putText(im,b,tuple(int(x) for x in q[-1]),cv2.FONT_HERSHEY_SIMPLEX,.6,(60,255,120),2,cv2.LINE_AA)
        im=Image.fromarray(im);im=im.resize((int(im.width*z),int(im.height*z)),Image.LANCZOS)
        if out:im.save(out,quality=88)
        return im
    # ---- 조각
    def pieces(s,v):
        """이 원화의 조각들. body: 팔·다리가 가린 자리를 제 결로 메운다"""
        n,l=s.split(v);a=s.art(v);j=s.J[v];PX=j['PX'];k=PX/400;b=s.bones(v);T={};op=s.o('PIECE',{});R9=lambda r:r*k;H_,W_=l.shape
        base=lambda **o:dict(dict(PX=PX,open=0,q=1,dark=.62,fade=26*k+6,inner=1,sat0=1.,desat=.06),**o)
        for i,p in enumerate(n):
            own=l==i;o=None
            if p in('all','body'):
                o=base(R=R9(80),D=.14);over=np.isin(l,[i9 for i9,x in enumerate(n) if x not in('all','body') and x not in j.get('nofill',())])
                if over.any():
                    r=int(j.get('close',46)*k);z=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));q=r+4;c=cv2.morphologyEx(np.pad(own,q).astype(np.uint8),cv2.MORPH_CLOSE,z)[q:-q,q:-q]>0;hole=c&over
                    for P in j.get('fill',()):hole|=(PC.poly(P,l.shape)>.5)&(over|(a[...,3]<60))
                    for P in j.get('bw',()):hole&=PC.poly(P,l.shape)<.5
                    if hole.any():o['hole']=hole
            elif p[:3]=='leg':
                x=p[3];h9,kn,an=b['th'+x][0],b['sh'+x][0],b['ft'+x][0];w=j.get('lw',(30,26));o=base(R=R9(34),D=.08,under=[quad(mid(h9,kn,j.get('lup',-.05)),mid(h9,kn,.98),R9(w[0]),R9(w[1])),quad(mid(kn,an,-.04),mid(kn,an,.5),R9(w[1]),R9(w[1]*.8))],dark=.55)
            elif p in('armR','armL'):
                x=p[3];sh,el=b['arm'+x][0],b['arm'+x][1];o=base(R=R9(34),D=.07)
                wr=b['fore'+x][1] if 'fore'+x in b else el
                if j.get('far'+x) or v[0]=='B' and j.get('beh'+x):o['under']=[quad(mid(sh,el,-.1),mid(sh,el,1.02),R9(21),R9(19)),quad(mid(el,wr,-.05),mid(el,wr,.9),R9(19),R9(17))];o['dark']=j.get('fardark',.8)
            elif p in('wpn','wpn2'):
                q9='W' if p=='wpn' else 'W2';g9,t9=j[q9];w9=j.get('hw9',9);o=base(R=R9(26),D=.05,under=[quad(j.get(q9+'b',mid(g9,t9,-.12)),mid(g9,t9,.35),R9(w9),R9(w9))],dark=.9)
            else:o=base(R=R9(26),D=.05)
            for P in j.get('holes',{}).get(p,()):   # 무기나 팔이 가린 자리: 적어 준 테두리 안의 빈 곳을 그 조각의 결로 메운다
                hh=(PC.poly(P,l.shape)>.5)&~own;o['hole']=o.get('hole',np.zeros(l.shape,bool))|hh
            if own.sum()<40:continue   # 빌려 쓰기만 하는 조각(가려진 팔): 이 원화에는 제 그림이 없다
            e=op.get((v,p),{});e=e(s,v,p,own,o) if callable(e) else e
            if e:o.update({q:x for q,x in e.items() if q!='own'});own=e.get('own',own)
            T[p]=(own,o)
        return T
    def one(s,v):
        a=s.art(v);o={}
        for p,(own,k) in s.pieces(v).items():
            h=hashlib.md5(repr((v,p,s.m.ART[v],[(q,x if not isinstance(x,np.ndarray) else hashlib.md5(x.tobytes()).hexdigest()) for q,x in sorted(k.items()) if not callable(x)],'p2')).encode()+np.packbits(own).tobytes()+(a.tobytes() if getattr(s.m,'FIX',{}).get(v) else b'')).hexdigest()[:14];f=f'{s.out}/cache/{v}_{p}_{h}.pkl'
            if os.path.exists(f):o[f'{p}_{v}']=pickle.load(open(f,'rb'));continue
            k=dict(k);q=PC.make(k.pop('art',a),own,name=f'{p}_{v}',**k);pickle.dump(q,open(f,'wb'));o[f'{p}_{v}']=q
        return o
def _one(q):return Boss(q[0]).one(q[1])
def all_pieces(B,np_=4):
    from multiprocessing import Pool
    with Pool(np_) as p:R=p.map(_one,[(B.id,v) for v in B.V],chunksize=1)
    return {k:x for r in R for k,x in r.items()}
def mirror(src,ax=None,dy=None):
    """PIECE 값으로 쓴다: 무기나 팔에 많이 가려진 다리(팔)를 반대쪽 온전한 조각 src 를 좌우로 뒤집어 대신한다. 자리는 두 발목(손목) 관절의 가운데로 맞춘다"""
    def f(B,v,p,own,o):
        n,l=B.split(v);b=B.bones(v);t=lambda q:('ft' if q[:3]=='leg' else 'fore')+q[3];u=lambda q:('th' if q[:3]=='leg' else 'arm')+q[3];c,d=np.array(b[t(src)][0],float),np.array(b[t(p)][0],float);e,g=np.array(b[u(src)][0],float),np.array(b[u(p)][0],float)
        x=(c[0]+d[0]) if ax is None else 2*ax;y=(d[1]-c[1]) if dy is None else dy;k=((e[0]+g[0])-x)/max(c[1]-e[1],1e-6)*(-1);M=np.array([[-1,0,x],[0,1,y]],np.float32);A=B.art(v).astype(np.float32);h,w=l.shape
        return dict(art=cv2.warpAffine(A,M,(w,h),flags=cv2.INTER_LINEAR),own=cv2.warpAffine((l==n.index(src)).astype(np.uint8),M,(w,h),flags=cv2.INTER_NEAREST)>0,hole=None)
    return f
# ================= 뼈대에 달기 =================
Z0=dict(S=dict(body=0.,all=0.,cape=-.05,armR=.16,wpn=.13,armL=-.07,legL=-.13,legR=-.08),F=dict(body=0.,all=0.,cape=-.08,armR=.16,armL=.15,wpn=.13,legL=-.10,legR=-.10),B=dict(body=0.,all=0.,cape=.08,armR=.10,armL=.10,wpn=.07,legL=-.10,legR=-.10))
def lift(im,g=.88,top=1.5,sat=1.):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);c=c*k[...,None]
    if sat!=1:l=(c@np.array([.30,.59,.11],np.float32))[...,None];c=l+(c-l)*sat
    o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
def gild(im,dk=.52,gs=.95,sat=1.9,lo=.18):
    """게임 속 2D 판이 먹빛과 금빛 두 색으로 칠해진 보스: 따뜻하고 밝은 곳은 금빛으로 옮기고 나머지는 가라앉힌다(게임의 채도 거르개를 지나면 2D 와 같은 색으로 읽힌다). dk 어두운 천의 밝기, gs 금빛 세기, sat 나머지 색의 채도, lo 금빛으로 볼 채도의 시작"""
    e=np.array([.30,.59,.11],np.float32);c=im[...,:3].astype(np.float32)/255;L=c@e;mx=c.max(-1);S=(mx-c.min(-1))/np.maximum(mx,.04)
    w=np.clip((S-lo)/.20,0,1)*np.clip((L-.20)/.20,0,1);w=(w*w*(3-2*w)*gs)[...,None];ks=[0,.2,.4,.6,.8,1.]
    g=np.stack([np.interp(L,ks,v) for v in ([0,.22,.56,.84,1.,1.],[0,.13,.37,.60,.82,.97],[0,0,0,.03,.16,.62])],-1)
    d=c*np.interp(L,[0,.10,.25,.45,.65,.85,1.],[.7,dk,dk,dk+.12,.82,1.,1.])[...,None];l=(d@e)[...,None];d=np.clip(l+(d-l)*sat,0,1)
    o=im.copy();o[...,:3]=np.clip((d*(1-w)+g*w)*255+.5,0,255).astype(im.dtype);return o
def scrap(p,a,b,w,L=110):
    """조각 p 의 a→b 를 세로로 편 천 조각 한 장(떨어지는 부스러기)"""
    h_,w_=p['im'].shape[:2];a=np.array(a,float)-[p['x0'],p['y0']];b=np.array(b,float)-[p['x0'],p['y0']];d=b-a;l=np.linalg.norm(d);d/=l;e=np.array([-d[1],d[0]]);W_=int(round(w*2*L/l));y,x=np.mgrid[0:L,0:W_].astype(np.float32);P_=a+d*((y+.5)/L*l)[...,None]+e*((x+.5-W_/2)*l/L)[...,None]
    c=cv2.remap(p['im'].astype(np.float32),P_[...,0].astype(np.float32),P_[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);rs=np.random.RandomState(int(a[0])+L);v=(y+.5)/L;u=(x+.5)/W_*2-1;n=np.interp(np.arange(L),np.linspace(0,L,9),rs.uniform(-.16,.16,9))[:,None];r=np.interp(v,[0,.08,.3,.6,.85,1.],[.2,.62,.92,.84,.5,.04]);m=np.clip((r-np.abs(u+n))*W_*.5+.5,0,1);k=1-.6*np.clip(1-(r-np.abs(u+n))*W_*.5/2.6,0,1)[...,None];return np.clip(c[...,:3]*k,0,255),m
def sane(w,ang,lo=.82):
    """꼭짓점 무게 고르기: 원화에서 서로 크게 다른 쪽으로 돈 뼈끼리 섞이면(무기와 머리처럼) 되돌린 자리가 터져 나간다. 가장 무거운 뼈와 비슷한 쪽으로 돈 것만 남긴다"""
    for i,x in enumerate(w):
        if len(x)<2:continue
        if abs(sum(k*np.exp(1j*ang[b]) for b,k in x.items()))>=lo:continue
        for lim in (1.3,.9,.6,0.):
            t=max(x,key=x.get);y={b:k for b,k in x.items() if abs(wrap(ang[b]-ang[t]))<=lim+1e-9};z=sum(y.values());y={b:k/z for b,k in y.items()}
            if abs(sum(k*np.exp(1j*ang[b]) for b,k in y.items()))>=lo:break
        w[i]=y
    return w
class Card9(Card):
    """card.Card 와 같되, 무게를 고르고(sane) 원화의 자리마다 물릴 뼈를 정해 줄 수 있다(zone)"""
    def plate(s,n,v,slot,z,W,gs=15,p=4.,eps=7.,kh=1.,rel=0,tint=1.,off=(0,0),name=None,rad=None,zs=None,flip=False,fz=0.,lift=True,zone=(),flat=0.):
        q=s.D[n];Q,h,F,uv=grid(q,gs);w_=q['im'].shape[1]
        if flip is True:Q=Q.copy();Q[:,0]=w_-Q[:,0]
        X=Q+np.array([q['x0'],q['y0']])+np.array(off,float)
        if flip and flip is not True:X[:,0]=2*flip-X[:,0]   # flip 이 수이면 그 가로 자리(원화 눈금)를 축으로 뒤집는다
        P=s.V[v](X);z_=z+h*kh+(0 if zs is None else zs(X));sm=lambda a:cv2.remap(a,np.clip(Q[:,0],0,w_-1).astype(np.float32)[None],np.clip(Q[:,1],0,q['im'].shape[0]-1).astype(np.float32)[None],cv2.INTER_LINEAR)[0]
        if fz:z_=z_-fz*sm(cv2.GaussianBlur(q['u'],(0,0),3.))
        if isinstance(W,dict):w=[W]*len(P)
        elif callable(W):w=[{b:k for b,k in W(float(x),float(y)).items() if k>1e-3} for x,y in X]   # 원화 자리 → {뼈: 몫}. 뚜껑과 몸 사이에 걸린 줄처럼 두 뼈 사이를 고르게 이어야 하는 조각
        else:
            L=list(W);px=s.V[v].PX;D=np.stack([segd(P,*(lambda a,o:(o,o+R2(a)@(s.R.T[b][:2]-s.R.J[b][:2])))(*s.mat(v,b))) for b in L]);k=np.array([(rad or {}).get(b,1.) for b in L])[:,None];w9=1/(D/k+eps/px)**p
            for poly,only in zone:   # 다각형 안은 정한 뼈만(only 가 '!' 로 시작하면 그 뼈만 빼고)
                if only==('=',):continue   # 아래에서 한꺼번에
                m=cv2.GaussianBlur(PC.poly(poly,(1200,1200)).astype(np.float32),(0,0),6.);m=cv2.remap(m,X[:,0].astype(np.float32)[None],X[:,1].astype(np.float32)[None],cv2.INTER_LINEAR)[0];no=[x[1:] for x in only if x[0]=='!'];ok=np.array([(x not in no) if no else (x in only) for x in L])[:,None];w9=w9*np.where(ok,1.,1-.9999*m)
            w9/=w9.sum(0)
            if rel:
                e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.unique(np.vstack([e,e[:,::-1]]),axis=0);dg=np.maximum(np.bincount(e[:,0],minlength=len(P)),1)
                for _ in range(rel):S=np.zeros_like(w9.T);np.add.at(S,e[:,0],w9.T[e[:,1]]);w9=(.45*w9.T+.55*S/dg[:,None]).T
                for poly,only in zone:   # ('=',): 다각형 안을 한 무게로 고르게 한다. 회중시계처럼 둥근 것이 천을 따라 찌그러지지 않게
                    if only!=('=',):continue
                    m=cv2.GaussianBlur(PC.poly(poly,(1200,1200)).astype(np.float32),(0,0),4.);m=cv2.remap(m,X[:,0].astype(np.float32)[None],X[:,1].astype(np.float32)[None],cv2.INTER_LINEAR)[0];c9=m>.5
                    if c9.any():m=np.clip(m*1.6,0,1);e9=w9[:,c9].mean(1);w9=w9*(1-m)+e9[:,None]*m
                z0=w9
                for poly,only in zone:   # 고르게 편 뒤에도 무기 머리와 자루는 무기 뼈에만 물린다(손·머리 뼈가 섞이면 크게 돌 때 망치 머리가 휜다)
                    m=cv2.GaussianBlur(PC.poly(poly,(1200,1200)).astype(np.float32),(0,0),6.);m=cv2.remap(m,X[:,0].astype(np.float32)[None],X[:,1].astype(np.float32)[None],cv2.INTER_LINEAR)[0];m=np.clip(m*1.6,0,1)
                    w9=w9*(1-m)+(np.array([[1. if x==only[0] else 0.] for x in L])*np.ones((1,len(P))) if len(only)==1 and only[0] in('wpn','wpn2') else z0)*m
            if len(L)>4:lim=np.sort(w9,0)[-4];w9=np.where(w9>=lim,w9,0)
            w9=np.where(w9<.01,0,w9);w9/=w9.sum(0);w=[{L[j]:float(c[j]) for j in np.nonzero(c)[0]} for c in w9.T];w=sane(w,{b:s.mat(v,b)[0] for b in L})
            if os.environ.get('WDBG')==(name or n):pickle.dump((X,w,F),open('/tmp/bk/out/wdbg.pkl','wb'))   # 무게 살피기용
        m={b:s.mat(v,b) for b in {k for x in w for k in x}};O=np.zeros_like(P);P=P+np.c_[np.zeros(len(P)),(z_ if lift or zs is None else z_-zs(X))*math.tan(EL)]
        N=normals(np.c_[P,z_],F)
        for i,x in enumerate(w):
            A=np.zeros((2,2));t=np.zeros(2)
            for b,k in x.items():a,o=m[b];r=R2(a);A+=k*r;t+=k*(o-r@s.R.J[b][:2])
            O[i]=np.linalg.solve(A,P[i]-t);N[i,:2]=np.linalg.solve(A,N[i,:2]);N[i]/=max(np.linalg.norm(N[i]),1e-9)
        P3=np.c_[O,z_]
        if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
        s.M.add(P3,F,s.at.uv(n,uv[:,0],uv[:,1]),w,N,(tint,)*3,0.,name or n,slot=slot)
class Model:
    def __init__(s,B,fast=False):
        t0=time.time();s.B=B;m=B.m;D=all_pieces(B);s.D=D;V={v:View(j['PX'],j['cx'],j['gy']) for v,j in B.J.items()};drop=set(B.o('DROP',()));bor=B.o('BORROW',{})
        base=dict(S=.86,F=.78,B=.78,K=.62);ex=B.o('SCALE',{});g=B.o('ATLAS',1.);need={n for n in D if n not in drop and n not in bor}|{x for x in bor.values()}
        while True:
            at=Atlas(2048,2048,3);s.C=C=Card9(V,at)
            for n,(c,a9,h) in s.bits(B,D).items():at.put(n,c.astype(np.uint8),a9)
            C.put({n:p for n,p in D.items() if n in need},lambda n:min(1.,g*ex.get(n,ex.get(n.rsplit('_',1)[1],base.get(n.rsplit('_',1)[1],.64)))))
            try:at.pack();break
            except AssertionError:g*=.95
        H_=int(math.ceil((at.used+4)/64)*64);at.im=at.im[:H_];at.H=H_;at.im=lift(at.im,**B.o('LIFT',{}));at.im=B.o('TONE',lambda x:x)(at.im);s.at=at;s.g=g
        # 뼈
        R=C.R;R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]));b=B.bones('S');P={**B.PAR,**B.o('XB',{})};zb=B.o('ZB',{});done={'root'}
        have=set().union(*[set(B.bones(v)) for v in B.V]);miss=have-set(b)
        for n in miss:   # 비스듬한 앞에 없는 뼈는 처음 나오는 원화의 자리를 빌린다
            for v in B.V:
                if n in B.bones(v):q=B.bones(v)[n];b[n]=tuple(np.array(V['S'].cx+(np.array(x)[0]-V[v].cx)*V['S'].PX/V[v].PX) if False else np.array([V['S'].cx+(x[0]-V[v].cx)*V['S'].PX/V[v].PX,V['S'].gy+(x[1]-V[v].gy)*V['S'].PX/V[v].PX]) for x in q);break
        while len(done)<len(b)+1:
            k=len(done)
            for n in b:
                if n not in done and P[n] in done:C.bone(n,b[n][0],b[n][1],P[n],zb.get(n,0.));done.add(n)
            assert len(done)>k,(set(b)-done)
        CP=B.o('CPAR',{});SEG=B.o('CSEG',{});chS=B.chains('S');s.chn=sorted(set().union(*[set(B.chains(v)) for v in B.V]),key=lambda n:(n[0]!='c',n))
        for n in s.chn:
            q=chS.get(n)
            if q is None:
                v=next(v for v in B.V if n in B.chains(v));q=[(V['S'].cx+(x-V[v].cx)*V['S'].PX/V[v].PX,V['S'].gy+(y-V[v].gy)*V['S'].PX/V[v].PX) for x,y in B.chains(v)[n]]
            C.chain(n,q,CP.get(n,'sk' if n[0]=='c' else 'chest'),seg=SEG.get(n,3 if n[0]=='c' else 3))
        for v in B.V:
            if v=='S':continue
            C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));bb=B.bones(v);C.paint(v,**{n:(tuple(q[0]),tuple(q[1])) for n,q in bb.items()},**B.chains(v))
        s.used=sorted({B.J[v].get('slot',SLOT[v]) for v in B.V});s.slots={v:B.J[v].get('slot',SLOT[v]) for v in B.V}
        s.comp={}
        for v in B.V:s.dress(v)
        print('그림판',at.W,at.H,'배율',round(g,2),'꼭짓점',C.M.n,'면',sum(len(f) for f in C.M.F),'뼈',len(R.order),round(time.time()-t0,1),'초')
    def bits(s,B,D):
        o={}
        for i,e in enumerate(B.o('BITS',())):
            if callable(e):o[f'bit{i}']=e();continue   # 제 그림을 만들어 주는 함수: (색 L×W×3, 알파 L×W 0~1, 길이 m). 지폐·종이처럼 네모난 것
            n,a,b,w,h=e
            if n in D:o[f'bit{i}']=(*scrap(D[n],a,b,w),h)
        s.bit=o;return o
    def dress(s,v):
        B,C=s.B,s.C;j=B.J[v];g=GRP(v);names=B.split(v)[0];z={**Z0[g],**B.o('Z',{}).get(g,{}),**B.o('Z',{}).get(v,{})};bb=B.bones(v);ch=B.chains(v);cb=[x for n in ch for x in C.pc[n]];wt=B.o('W',{});rd=dict(hips=1.8,spine=1.9,chest=2.1,neck=1.6,head=2.2,thR=.9,thL=.9,armR=.85,armL=.8,wpn=.6,wpn2=.6,**{n:.55 for n in cb});rd.update(B.o('RAD',{}))
        for p in names:
            n=f'{p}_{v}';q=B.o('BORROW',{}).get(n,n)
            if n in B.o('DROP',()) or q not in C.D:continue
            if (v,p) in wt or p in wt:W=wt.get((v,p),wt.get(p))
            elif p=='all':W=[x for x in (*BODYB,'armR','foreR','handR','wpn','armL','foreL','handL','wpn2','thR','shR','ftR','thL','shL','ftL') if x in bb]+cb
            elif p=='body' and 'cape' in names:cb=[x for n9 in ch if n9[0]!='p' for x in C.pc[n9]];W=BODYB+[x for x in ('armL','foreL','handL','wpn2') if x in bb and 'armL' not in names and x not in names]+[x for x in ('thR','thL') if x in bb]+[x+y for y in 'RL' if 'leg'+y not in names for x in ('sh','ft') if x+y in bb]+cb
            elif p=='body':W=BODYB+[x for x in ('armL','foreL','handL','wpn2') if x in bb and 'armL' not in names and x not in names]+[x for x in('armR','foreR','handR','wpn') if x in bb and 'armR' not in names and x not in names]+[x for x in ('thR','thL') if x in bb]+[x+y for y in 'RL' if 'leg'+y not in names for x in ('sh','ft') if x+y in bb]+cb
            elif p in('armR','armL'):W=['chest']+[x for x in((f'arm{p[3]}',f'fore{p[3]}',f'hand{p[3]}')+(('wpn',) if p[3]=='R' and 'wpn' not in names else ('wpn2',) if p[3]=='L' else ())) if x in bb]
            elif p[:3]=='leg':W=[f'th{p[3]}',f'sh{p[3]}',f'ft{p[3]}']
            elif p=='cape':W=['chest']+[x for n9 in ch if n9[0]=='p' for x in C.pc[n9]]
            elif p in s.C.R.J:W={p:1.}
            else:W={'chest':1.}
            if callable(W):C.plate(q,q.rsplit('_',1)[1] if q!=n else v,s.slots[v],z.get(p,.05),W,name=n,gs=12*j['PX']/400+2,fz=.02);continue
            if isinstance(W,(list,tuple)) and p=='body' and 'thR' in W:r9={**rd,**{'th'+y:.5 for y in 'RL' if 'leg'+y in names or 'sh'+y not in W}}
            elif p in('armR','armL'):r9={**rd,'chest':.7}
            else:r9=rd
            k=dict(gs=(20 if p in('all','body') else 17)*j['PX']/400+3,p=4.,eps=10.,rel=0 if isinstance(W,dict) else 5 if p in('all','body') else 3,fz=.05 if p=='body' else .03,rad=None if isinstance(W,dict) else {b:r9.get(b,1.) for b in W});
            zn=[]
            if not isinstance(W,dict):
                for q9,b9 in (('W','wpn'),('W2','wpn2')):   # 무기 자리의 점은 무기와 쥔 손만 따른다
                    if q9 in j and b9 in W:
                        g9=np.array(j[q9][0],float);t9=np.array(j[q9][1],float);h9='handR' if b9=='wpn' else 'handL';ww=j.get('ww',24);w0,w1=[x*j['PX']/400 for x in (ww if np.ndim(ww) else (ww,ww))];d9=(t9-g9)/max(np.linalg.norm(t9-g9),1e-6);zn.append((quad(j.get(q9+'b',tuple(g9)),tuple(t9+d9*30),w0,w1),(b9,)));wh=j.get(q9+'h')
                        if wh:zn.append((quad(mid(g9,t9,wh[0]),tuple(t9+d9*30),wh[1]*j['PX']/400,wh[1]*j['PX']/400),(b9,)))
                        f9=mid(g9,t9,.12);zn.append((quad(tuple(g9-d9*w0),f9,w0,w0),(b9,h9,h9.replace('hand','fore'))))   # ww: 자루 반폭, 또는 (손 쪽, 끝 쪽)
            if q!=n:zn+=[(P9,o9) for P9,o9 in B.J[q.rsplit('_',1)[1]].get('zone',())]
            k['zone']=[(P9,tuple(b9 for b9 in W if any(b9.startswith(x[:-1]) if x[-1]=='*' else b9==x for x in o9)) if any(x[-1]=='*' for x in o9) else o9) for P9,o9 in zn+list(j.get('zone',()))];k.update(B.o('PLATE',{}).get((v,p),{}));
            if B.o('COMP',0) and (isinstance(W,dict) and len(W)==1 or p in('foreR','foreL')) and next(iter(W)) in C.R.J and next(iter(W))[:3] in('arm','for','han','wpn'):b9=next(iter(W));k['flat']=s.comp.setdefault(v,{}).setdefault(b9,z.get(p,.05))   # COMP: 층 깊이 때문에 화면에서 내려앉는 만큼을 원화가 아니라 뼈의 자리로 올려 준다(팔을 크게 돌려도 주먹과 소매가 어긋나지 않게)
            far={'S':('armL','legL')}.get(g,())
            C.plate(q,q.rsplit('_',1)[1] if q!=n else v,s.slots[v],z.get(p,.05),W,tint=B.o('FAR',.86) if p in far else 1.,name=n,**k)
    def save(s,mo):
        from mo81 import Kin9
        t0=time.time();B,C=s.B,s.C;R=C.R;r4=lambda a:[round(float(x),4) for x in a];P9,N,U,T,W,F=C.M.arrays();SL=np.concatenate(C.M.slot)
        for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
        C.M.SET=SL;GW=np.zeros(len(P9))
        for t,a,b in C.M.tag:GW[a:b]=B.o('GLOW',{}).get(t,0.)
        C.M.GLOW=GW;json.dump(C.M.tag,open(B.out+'/tags.json','w'));K=Kin9(C);K.comp=s.comp;K.grip={}
        for v,(src,dx,dy) in B.o('GRIP',{}).items():   # GRIP {보기: (팔 그림을 떼어 온 보기, 가로, 세로)}: 팔과 무기의 각이 원화와 많이 달라지면 주먹을 원화 눈금으로 이만큼 옮겨 팔 보호대 끝에 잇는다
            ah,aw=C.mat(src,'handR')[0],C.mat(src,'wpn')[0];K.grip[v]=(R2(ah).T@np.array([dx,-dy],float)/C.V[src].PX,math.degrees(ah-aw))
        clips,meta=mo(B,C,K,s.slots);CH=[];ck=B.o('CLOTH',{});leg=any('LR' in j for j in B.J.values())
        hem=dict(w=10.,c=5.6,g=0,wind=.6,gm=.25,max=13 if leg else 15,up=.7,taper=.93,fl=.015);cp=dict(w=8.4,c=4.4,g=0,wind=.85,gm=.3,max=15,up=.75,taper=.95,fl=.02)
        for n in s.chn:CH.append(dict(b=C.pc[n],**{**(hem if n[0]=='c' else cp),**ck.get(n[0],{}),**ck.get(n,{})}))
        RS={v:C.rests(v,CH) for v in B.V}
        for (v,n),d in B.o('DROOP',{}).items():   # 원화보다 늘어뜨리거나 젖힐 사슬: 마디마다 더할 각도(도)
            i=s.chn.index(n)
            if i in RS[v]:RS[v][i]['a']=[round(a+rad(x),4) for a,x in zip(RS[v][i]['a'],list(d)+[0]*9)]
        hc=[i for i,n in enumerate(s.chn) if n[0]=='c']
        for k,m9 in meta.items():   # 동작이 적어 준 사슬의 굽힘(이름 → 번호)
            if 'bend' in m9:m9['bend']={str(s.chn.index(n)):v for n,v in m9['bend'].items() if n in s.chn}
        kick={n:[0,k,0,w,z] for n,k,w,z in (('spine',.12,15,.36),('chest',.18,15,.34),('neck',-.10,16,.30),('head',-.26,17,.28),('armR',.22,11,.26),('armL',.24,10,.26),('wpn',.10,10,.24)) if n in R.J};kick.update(B.o('KICK',{}))
        X=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for c in CH for n in c['b']},rings=[dict(c=hc,k=.45,max=1.25,min=.55,open=1)] if len(hc)>2 else [],cols=[],kick=kick,
            card=dict(rest=RS,keep='^(hips|th|sh|ft)' if leg else '^hips',aim=B.o('AIM',.42),wind=dict(idle=.6,walk=1.15,death=.15,burst=1.8)),paint=dict(puppet=1,card=1,**B.o('PAINT',{})),
            feathers=[[*r4([*s.at.uv(n,0.,0.),*s.at.uv(n,1.,1.)]),round(m.shape[1]/m.shape[0],3),round(h/.52,3)] for n,(c,m,h) in s.bit.items()])
        if leg:X['foot']=B.o('FOOT',dict(p=[.02,-.10,.02],y=.12,l=.15,w=.13));X['names']=dict(footL='ftL',footR='ftR')
        else:X['hover']=B.o('HOVER',dict(r=.42,a=.34,y=float(R.J['hips'][1])+.2))
        X['reach']={n:r4(R.T[n]-R.J[n]) for n in B.o('REACH',[x for x in('wpn','handR','handL','head') if x in R.J])}
        X['shed']=B.o('SHED',{}) if s.bit else {}
        X.update(B.o('EXTRA',{}))
        b=io.BytesIO();Image.fromarray(s.at.im).save(b,'PNG',compress_level=1);Image.fromarray(s.at.im).save(B.out+'/atlas.png',compress_level=1);f=B.out+'/k0.glb';r=glb(f,R,C.M,b.getvalue(),clips,X);print('저장',r,len(clips),'동작',round(time.time()-t0,1),'초');return f
def pack(B,q=90):
    import subprocess
    g='/tmp/gt/node_modules/.bin/gltf-transform';a,b,c=[f'{B.out}/k{i}.glb' for i in(0,1,2)];subprocess.run([g,'webp',a,b,'--quality',str(q)],check=True,capture_output=True);subprocess.run([g,'meshopt',b,c],check=True,capture_output=True);print('묶음',os.path.getsize(c));return c
