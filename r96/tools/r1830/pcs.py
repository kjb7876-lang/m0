"""대수문장 01 조각. ① 앞을 가리는 것(창·팔·사슬)을 걷어 낸 잎만의 그림을 만들고 ② 잎 한 겹씩 떼며 뿌리를 위 겹 밑으로 늘인다. ③ 머리·뿔·고리·창은 콘셉트 그림의 것을 한 벌만 떠서 모든 보기에 쓴다."""
from paths30 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
import seg as SG
from piece import *
cv2.setNumThreads(1)
from joints import V as JV,SEG
import os,math,functools,hashlib,pickle
from scipy.ndimage import binary_fill_holes,binary_closing,gaussian_filter1d,binary_dilation
VS=['S','SR','SA','F','FA','B','BA'];LEAF=['b0','b0b','b1','k0','k1','k2','k3','k4','k5','w0','w1','torso'];MAN=['m0','m1'];ARM=['armR','foreR','handR','armL','foreL','handL'];CN=['c0','c1','c2'];OFF=['xw','rib','xh','antL','antR','ant','rg','head','wpn']
PIC={};LAB={}
def defog(a,v):
    """잎 사이에 갇힌 바탕 안개를 걷어 내고, 희게 번진 가장자리는 안쪽 빛깔로 고친다"""
    a=a.copy();z=np.load(OUT9+f'/{v}_lab.npz');n=[str(x) for x in z['n']];l=z['l'];on=a[...,3]>90;d=edt(on);mn=a[...,:3].min(-1);mx=a[...,:3].max(-1);R=np.isin(l,[n.index(q) for q in ('b0','b1','k0','k1','k2','k3','k4','k5') if q in n and not (v=='S' and q=='k0')])
    f=cv2.blur(mn,(3,3));g=on&R&(d<26);p=g&(f>99)&(mx>146)&(mx-mn<.42*mx);p=cv2.morphologyEx(p.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0
    for _ in range(3):p=binary_dilation(p)&g&(mn>84)&(mx-mn<.47*mx)|p
    q,k=cc(p);s=np.bincount(q.ravel());s[0]=0;p=np.isin(q,np.where(s>=10)[0]);a[p,3]=0
    m=a[...,3]>90;q,k=cc(m,np.ones((3,3)));s=np.bincount(q.ravel());s[0]=0;a[...,3]*=np.isin(q,np.where(s>=90)[0]);on=a[...,3]>90;d=edt(on);e=on&(d<=2.7)&((a[...,3]<243)|(mn>104));i=edt(d<3.6,return_distances=False,return_indices=True);t=a[i[0],i[1],:3];a[e,:3]=t[e]*.94;return a
def pic(v):
    if v not in PIC:a=SG.art(v);PIC[v]=defog(a,v) if v in('S','SR','SA') else a
    return PIC[v]
disk=lambda r:np.hypot(*np.mgrid[-int(r)-1:int(r)+2,-int(r)-1:int(r)+2])<=r+.3
WLOW=dict(F=[(333,528),(326,570),(332,598),(322,610),(304,627),(305,640),(319,660),(317,676),(307,690),(294,715),(297,737),(314,771),(328,807),(333,814),(337,807),(356,771),(379,737),(381,715),(372,692),(370,676),(368,660),(384,645),(386,630),(370,612),(367,593),(376,570),(370,528)],
 FA=[(295,556),(277,585),(275,619),(241,641),(239,663),(253,685),(263,692),(250,710),(219,741),(216,766),(232,798),(250,841),(262,883),(269,883),(296,841),(330,791),(338,760),(333,732),(328,710),(327,692),(343,676),(349,654),(339,635),(330,619),(332,585),(327,552)])
BALL=dict(S=[(449,758,13),(562,817,13),(494,856,13)],SR=[(450,841,13),(647,672,13),(565,848,13)],SA=[(257,859,13),(470,702,11)],F=[(490,779,15),(658,720,15),(566,870,14)],FA=[(465,795,16),(673,732,17),(670,870,15)],B=[(382,659,13),(467,805,14),(588,720,14)],BA=[(300,759,16),(721,759,16),(517,743,17)])
def labs(v):
    """번호 그림. 사슬은 가는 띠와 구슬만 남기고 나머지는 옆 잎에 돌려준다"""
    if v in LAB:return LAB[v]
    z=np.load(OUT9+f'/{v}_lab.npz');a=[str(x) for x in z['n']];l=z['l'].copy()
    if v in('S','SR','SA'):l[pic(v)[...,3]<60]=-1
    if v!='C':
        m=np.zeros(l.shape,bool);w=dict(FA=6.5,F=6.).get(v,5.2)
        for n in CN:
            if n in SG.ALL[v]:
                for L,r in SG.ALL[v][n]:
                    if len(L)>1:m|=capsule(l.shape,L,w)
                x,y=JV[v][n][-1];X,Y=JV[v][n][-2];m|=capsule(l.shape,[(x,y),(X,Y)],4.5)
        for x,y,r in BALL[v]:m|=capsule(l.shape,[(x,y)],r)
        ci=[a.index(n) for n in CN if n in a];c=np.isin(l,ci);bad=c&~m;ok=(l>=0)&~c
        if bad.any():i=edt(~ok,return_distances=False,return_indices=True);l[bad]=l[i[0],i[1]][bad]
        if v=='S':   # 고리 하나에 옆 잎이 딸려 온 자리
            pass
    if v=='FA':   # 앞으로 겨눈 창의 아래쪽 자루가 잎으로 나뉜 자리를 창에 돌려준다
        m=(poly(WLOW['FA'],l.shape)>.5)&(l>=0);l[m]=a.index('wpn')
    if v=='F':m=(poly(WLOW['F'],l.shape)>.5)&(l>=0);l[m]=a.index('wpn')
    if v in('F','FA'):   # 팔 조각에 묻은 붉은 잎을 옆 잎에 돌려준다(나무껍질은 잿빛 갈색)
        c=cv2.cvtColor(np.clip(pic(v)[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);A_=cv2.GaussianBlur(c[...,1],(0,0),1.6);ai=[a.index(n) for n in ARM if n in a];arm=np.isin(l,ai);red=arm&(A_>146.5)&(c[...,0]<150)
        red=cv2.morphologyEx(red.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))>0;leaf=np.isin(l,[a.index(n) for n in LEAF+MAN if n in a]);i=edt(~leaf,return_distances=False,return_indices=True);l[red]=l[i[0],i[1]][red]
        for n in ai:
            q,k=cc(l==n);z=np.bincount(q.ravel());z[0]=0
            if k>1:b=(l==n)&(q!=z.argmax());l[b]=l[i[0],i[1]][b]
    LAB[v]=(a,l);return LAB[v]
def lab(v,*N):
    a,l=labs(v);return np.isin(l,[a.index(n) for n in N if n in a])
RC=dict(S=20,SR=20,SA=17,F=20,FA=34,B=15,BA=16)
@functools.lru_cache(None)
def bare(v):
    """창·팔·사슬을 걷어 낸 잎만의 그림과 번호(가렸던 자리는 가까운 잎의 결로 기운다)"""
    k=hashlib.md5(repr(('b5' if v in('F','FA') else 'b7' if v in('S','SR','SA') else 'b4',v,SG.ALL[v],RC[v],JV[v]['c0'],BALL[v])).encode()+open(HERE9+'/../r1592/piece.py','rb').read()).hexdigest()[:12];f=OUT9+f'/cache/bare_{v}_{k}.npz'
    if os.path.exists(f):z=np.load(f);return z['a'],z['l']
    a=pic(v);n,l=labs(v);base=lab(v,*LEAF);man=lab(v,*MAN);fr=(l>=0)&~base&~man;s=base|man;ch=lab(v,*CN);cl=lambda r:binary_closing(np.pad(s,40),disk(r))[40:-40,40:-40];full=binary_fill_holes(s);H=((cl(RC[v])&~ch)|(cl(8)&ch)|full)&~s;H&=(fr|(a[...,3]<60));H&=~(edt(~fr)>14)
    i=edt(~base,return_distances=False,return_indices=True);l2=np.where(base|man,l,-1);l2[H]=l[i[0],i[1]][H];ok=binary_erosion(s&(a[...,3]>200)&(edt(~fr)>3.2),iterations=1);z=H|(s&~ok&(edt(~fr)<=4.5));b=a.copy();cb,nc=cc(cv2.dilate(z.astype(np.uint8),np.ones((9,9)))>0)
    for j in range(1,nc+1):   # 자리마다 둘레 100칸 안의 결로만 기운다
        Z=z&(cb==j)
        if not Z.any():continue
        ys,xs=np.where(Z);w=(slice(max(ys.min()-100,0),ys.max()+101),slice(max(xs.min()-100,0),xs.max()+101));q=quilt(a[w][...,:3],ok[w],Z[w],b=24,step=11,src=s[w])
        if q is not None:t=b[w];t[Z[w],:3]=q[Z[w]]
    b[...,3]=np.where(H,255,np.where(s,a[...,3],0));b[z,3]=255;np.savez(f,a=b,l=l2);return b,l2
bare0=bare
# 허공에 드리운 사슬·구슬 자리(번져 나온 메움을 지운다), 그리고 메운 결이 어긋난 자리
BK=dict(S=[[(436,372),(560,352),(578,430),(566,520),(470,520),(436,470)]],SR=[[(405,352),(590,352),(604,430),(590,520),(470,530),(410,450)]],SA=[[(300,402),(470,398),(540,430),(520,500),(400,530),(300,540),(250,486)]])
NOF=dict(S=[(449,766,25),(562,822,24),(494,804,11),(494,826,17),(494,856,22),(494,872,20)],SR=[(450,846,25),(565,852,24),(558,790,12),(562,820,15)],SA=[(257,862,22),(470,706,17)],F=[(566,846,15),(566,870,22)],FA=[(670,850,13),(670,872,22)])
@functools.lru_cache(None)
def bare(v):
    a,l=bare0(v);a=a.copy();l=l.copy()
    if v in NOF:
        o=lab(v,*LEAF,*MAN);m=np.zeros(l.shape,bool)
        for x,y,r in NOF[v]:m|=capsule(l.shape,[(x,y)],r)
        m&=(l>=0)&~o;l[m]=-1;a[m,3]=0
    if v=='S':      # 팔이 지나던 허리: 바로 위 덩굴 결을 되접어 잇는다
        y0,y1=421,480;r=slice(536,612);k=np.clip((np.arange(y0,y1)-y0)/4.,0,1)[:,None,None];s=a[2*y0-y1:y0,r,:3][::-1];a[y0:y1,r,:3]=a[y0:y1,r,:3]*(1-k)+s*k*.92
    if v=='B':      # 창 자루가 비치던 잎: 원화 그대로 두고 금빛 자국만 지운다
        q=pic('B');R=(poly([(622,652),(664,652),(668,700),(660,740),(626,738),(618,700)],l.shape)>.5)&(q[...,3]>200)&(l>=0);g=capsule(l.shape,[(651,684),(650,724)],10)|capsule(l.shape,[(626,669),(638,683)],6);t=cv2.inpaint(np.clip(q[...,:3],0,255).astype(np.uint8),g.astype(np.uint8),6,cv2.INPAINT_TELEA).astype(np.float32);t=t*(1-.30*gaussian_filter(binary_dilation(g,iterations=3).astype(np.float32),3.)[...,None]);w=gaussian_filter(R.astype(np.float32),1.2)[...,None]*R[...,None];a[...,:3]=a[...,:3]*(1-w)+t*w
    return a,l
def quad(p,q,w0,w1):
    p,q=np.array(p,float),np.array(q,float);d=q-p;d/=max(np.linalg.norm(d),1e-6);n=np.array([-d[1],d[0]]);return [tuple(p-n*w0),tuple(p+n*w0),tuple(q+n*w1),tuple(q-n*w1)]
def rag(P,amp=4.,step=7.5,seed=0):
    """메울 자리의 둘레를 찢어진 잎 끝처럼 제각각으로"""
    Q=dense(P,1.);Q=np.stack([gaussian_filter1d(Q[:,j],2.5,mode='wrap') for j in(0,1)],1);rs=np.random.RandomState(seed*7+3);c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([Q,Q[:1]]),axis=0),axis=1))];A=np.sum(Q[:,0]*np.roll(Q[:,1],-1)-np.roll(Q[:,0],-1)*Q[:,1]);o=[];s=0.;i=0
    while s<c[-1]-step*.6:
        j=int(np.searchsorted(c,s,'right')-1)%len(Q);d=Q[(j+4)%len(Q)]-Q[j-4];d=d/max(np.hypot(*d),1e-6);n=np.array([d[1],-d[0]])*(1 if A>0 else -1);h=amp*(.10+.95*rs.rand()**1.6) if i%2 else -amp*(.15+1.35*rs.rand()**2.2);o.append(tuple(np.round(Q[j]+n*h+d*amp*.9*(rs.rand()-.5),1)));s+=step*((.35+.75*rs.rand()) if i%2 else (.55+2.0*rs.rand()**1.7));i+=1
    return o
EX=dict(k=30,w=24,b=26,m=16)
def root_under(v,n,own):
    """잎 뿌리를 위 겹 밑으로 늘인다: 뿌리에서 잰 잎 폭만큼"""
    q='b0' if n=='b0b' else n
    if q not in JV[v]:return []
    L=np.array(JV[v][q],float);k=JV[v]['PX']/300;p,d=L[0],L[1]-L[0];l=np.linalg.norm(d);d=d/l;e=np.array([-d[1],d[0]]);w=[]
    for s in np.arange(6,min(l,60)*k,4):
        x=p+d*s;t=np.arange(-60,61);X=np.round(x+e*t[:,None]).astype(int);X=np.clip(X,0,1023);on=own[X[:,1],X[:,0]]
        if on[45:76].any():w.append(on.sum()/2)
    h=float(np.clip(np.median(w) if w else 16,12,34))*k;ex=EX[n[0]]*k;return [rag(quad(p-d*ex,p+d*24*k,h*.72,h*.92),3.6*k,7.*k,hash(n)%97 if False else sum(map(ord,n+v)))]
UN={('S','torso'):[quad((566,318),(552,520),22,26)],('SR','torso'):[quad((590,345),(566,560),22,26)],('SA','torso'):[quad((556,350),(498,560),20,26)],('F','torso'):[quad((600,322),(602,436),20,22)],('FA','torso'):[quad((586,372),(590,580),24,28)],('B','torso'):[quad((536,300),(539,385),20,20)],('BA','torso'):[quad((516,300),(516,470),16,20)],
 ('S','armR'):[quad((512,358),(498,448),17,16)],('S','foreR'):[quad((492,438),(520,446),17,17)],('SR','armR'):[quad((540,372),(402,398),16,15)],('SR','foreR'):[quad((396,402),(424,420),16,16)],('SA','armR'):[quad((530,392),(640,418),17,14)],('SA','foreR'):[quad((625,415),(700,433),13,11)],
 ('F','armR'):[quad((492,398),(425,448),20,18)],('F','foreR'):[quad((436,446),(376,476),17,15)],('F','armL'):[quad((640,410),(710,474),17,14)],('F','foreL'):[quad((700,466),(762,522),13,11)],('FA','armR'):[quad((492,404),(400,464),26,24)],('FA','foreR'):[quad((412,456),(345,508),24,22)],('FA','armL'):[quad((640,460),(748,490),24,17)],('FA','foreL'):[quad((732,484),(812,516),18,13)],
 ('B','armL'):[quad((424,398),(366,466),15,12)],('B','foreL'):[quad((374,454),(338,510),12,9)],('B','armR'):[quad((612,392),(662,448),18,15)],('BA','armR'):[quad((600,408),(668,408),18,16)],('BA','handR'):[quad((680,398),(680,372),13,12)],('SA','armL'):[quad((505,515),(540,592),11,9)],('SR','foreL'):[quad((630,440),(684,500),12,9)]}
LINK={('S','c1'):[quad((590,664),(576,700),3,3),quad((576,698),(562,760),3,3)],('SA','c0'):[quad((318,722),(300,765),3.5,3.5)]}
EDIT={(v,n):dict(under=[]) for v in('F','FA') for n in('m0','m1')}
if os.path.exists(HERE9+'/edit.py'):exec(open(HERE9+'/edit.py').read())
def table(v):
    n=[q for q in SG.ALL[v] if q not in OFF];return [q for q in LEAF+MAN+ARM+CN if q in n]+['skB']+(['core'] if v in('F','FA') else [])
BD=dict(S=(300,790),SR=(320,800),SA=(330,800),F=(330,800),FA=(380,820),B=(320,790),BA=(310,800))
GLO={'F':(603,353,14,24),'FA':(586,417,17,33)};DIM=dict(GLO,S=(570,337,17,29),SR=(597,367,17,29))
def soft(a,cap,m=None):
    """속 겹이 겉 잎보다 밝아 보이지 않게 밝은 띠를 누른다"""
    L=a[...,:3]@np.array([.30,.59,.11],np.float32);k=np.minimum(1.,cap/np.maximum(cv2.GaussianBlur(L,(0,0),2.2),1.));k=k if m is None else 1-(1-k)*m;b=a.copy();b[...,:3]=b[...,:3]*k[...,None];return b
def main(own,U):
    """가장 큰 덩어리와 이어진 것만(떠 있는 부스러기는 버린다)"""
    t=own.copy()
    for P in U:t|=poly(P,own.shape)>.5
    q,k=cc(t,np.ones((3,3)));s=np.bincount(q.ravel());s[0]=0;return own&np.isin(q,np.where(s>=.33*s.max())[0])
def dim(a,x,y,rx,ry,k=.17):
    """불빛이 꺼진 뒤의 자리: 식은 숯빛으로 눌러 둔다(그 위에 빛 조각을 덮는다)"""
    H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W];r=np.hypot((X-x)/rx,(Y-y)/ry);w=np.clip((1.0-r)/.30,0,1)[...,None];b=a.copy();L=b[...,:3].mean(-1,keepdims=True);b[...,:3]=b[...,:3]*(1-w)+w*(L*k*np.array([1.25,.80,.62])+np.array([10,5,4]));return b
def get(v,n):
    k=JV[v]['PX']/300.;r=lambda x:x*k;o=dict(PX=JV[v]['PX'],open=1,q=1,dark=.62,fade=24*k,inner=1,sat0=1.,desat=.06)
    if n in LEAF+MAN+['skB','core']:a,l=bare(v)
    if n=='skB':   # 속자락: 잎 겹 전체를 안쪽으로 줄여 어둡게 깐다. 잎이 벌어져도 빈 곳이 아니라 뒤 잎이 보인다
        m=np.isin(l,[labs(v)[0].index(q) for q in LEAF if q in labs(v)[0]]);y0,y1=BD[v];m=binary_closing(np.pad(m,30),disk(12*k))[30:-30,30:-30];m=binary_fill_holes(m);e=edt(m);y=np.arange(1024)[:,None];m=(e>15*k+np.clip((y-y1+60)/60,0,1)*60)&(y>y0+22)&(y<y1);m=gaussian_filter(m.astype(np.float32),4)>.5;b=a.copy();b[...,3]=np.where(m,255,0);nn=edt(~(a[...,3]>200),return_distances=False,return_indices=True);sm=np.stack([gaussian_filter(np.where(l>=0,a[...,j],a[nn[0],nn[1],j]),5.) for j in range(3)],-1);g=np.clip(edt(l<0)/4,0,1)[...,None];b[...,:3]=a[nn[0],nn[1],:3]*(1-g)+sm*.72*g;b=soft(b,82.);Z=np.zeros(m.shape,bool)
        for P in BK.get(v,[]):Z|=poly(P,m.shape)>.5
        Z&=~m
        if Z.any():      # 팔에 가려 원화에 없는 옆구리: 둘레 잎결로 기워 팔을 들어도 구멍이 나지 않게
            ys,xs=np.where(Z);w=(slice(max(ys.min()-70,0),ys.max()+71),slice(max(xs.min()-70,0),xs.max()+71));q9=quilt(b[w][...,:3],binary_erosion((l>=0)&(a[...,3]>200),iterations=2)[w],Z[w],b=24,step=11,src=(l>=0)[w])
            if q9 is not None:t=b[w];t[Z[w],:3]=q9[Z[w]]*.92
            m=m|Z;b[...,3]=np.where(m,255,0);b=soft(b,82.)
        return make(b,m,name=f'{n}_{v}',**{**o,'R':r(80),'D':.05,'open':0,'q':0,'ink':.4})
    if n=='core':
        x,y,rx,ry=GLO[v];Y,X=np.mgrid[0:1024,0:1024];m=(np.abs((X-x)/rx)**1.5+np.abs((Y-y)/ry)**1.5)<1;b=pic(v).copy();b[...,3]=np.where(m,255,0);return make(b,m,name=f'{n}_{v}',**{**o,'R':r(30),'D':.02,'open':0,'q':0,'ink':0.,'grow':.8})
    if n in LEAF+MAN:own=l==labs(v)[0].index(n)
    else:a=pic(v);own=lab(v,n)
    if n=='torso':
        if v in DIM:a=dim(a,*DIM[v])
        y=np.arange(1024)[:,None];t0=dict(S=392,SR=425,SA=430,F=470,FA=500,B=300,BA=300)[v];a=soft(a,64.,np.clip((y-t0)/40.,0,1)*np.ones((1,1024)))
    U=list(UN.get((v,n),[]));e=dict(EDIT.get((v,n),{}))
    if n[0] in 'kwbm':U+=root_under(v,n,own);o.update(R=r(38),D=.05,open=0,dark=.62)
    elif n=='torso':U=[rag(P,3.6*k,7*k,3) for P in U];o.update(R=r(70),D=.07,dark=.6)
    elif n[:3] in('arm','for'):o.update(R=r(22),D=.05,dark=.6,q=0)
    elif n[:4]=='hand':o.update(R=r(20),D=.045,q=0,dark=.6)
    elif n in CN:o.update(R=r(9),D=.018,q=0,open=0,grow=1.4,ink=.35)
    if n in MAN:o.update(R=r(44),D=.07,open=1)
    if (v,n) in LINK:U+=LINK[(v,n)]
    U=e.pop('under',U);U+=list(e.pop('uadd',[]));o.update(e)
    if n in LEAF[:-1]+MAN:own=main(own,U)
    return make(a,own,under=U,name=f'{n}_{v}',**o)
CODE=open(HERE9+'/../r1592/piece.py','rb').read()
def one(q):
    v,n=q;h=hashlib.md5(CODE+repr(('k9'+(' p3' if v=='B' and n in('k4','k5') else ' p2' if v in NOF or v=='B' else '')+(str(BK.get(v,'')) if n=='skB' else ''),v,n,SG.ALL[v],JV[v],UN.get((v,n)),EDIT.get((v,n)),RC[v],BD[v],GLO.get(v),EX,BALL[v])).encode()).hexdigest();f=OUT9+f'/cache/{n}_{v}_{h[:12]}.pkl'
    if os.path.exists(f):return f'{n}_{v}',pickle.load(open(f,'rb'))
    p=get(v,n);pickle.dump(p,open(f,'wb'));return f'{n}_{v}',p
def s_hash():
    t=open(HERE9+'/pcs.py').read();return t[t.index('def labs('):t.index('def quad(')]
def allp(vs=None):
    from multiprocessing import Pool
    os.makedirs(OUT9+'/cache',exist_ok=True);Q=[(v,n) for v in (vs or VS) for n in table(v)]
    with Pool(int(os.environ.get('NP','4'))) as p:
        p.map(bare,vs or VS,chunksize=1);D=dict(p.imap_unordered(one,Q,chunksize=1))
    o={f'{n}_{v}':D[f'{n}_{v}'] for v,n in Q};
    h=hashlib.md5(b''.join(open(f,'rb').read() for f in(HERE9+'/props.py',HERE9+'/seg.py',HERE9+'/../r1592/piece.py'))+s_hash().encode()).hexdigest()[:12];f=OUT9+f'/cache/props_{h}.pkl'
    if os.path.exists(f):o.update(pickle.load(open(f,'rb')))
    else:import props;q=props.pieces();pickle.dump(q,open(f,'wb'));o.update(q)
    return o
if __name__=='__main__':
    import time;t=time.time();D=allp(sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else None);sheet(list(D.items()),sys.argv[1],z=float(sys.argv[3]) if len(sys.argv)>3 else .7,W=2400);print(round(time.time()-t,1),'초',len(D),sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
