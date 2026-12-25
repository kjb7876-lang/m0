"""호텔 부매니저 · 레비아탄 동작. 사람은 늘 꼿꼿한 직원의 예의를 지키고, 허리의 뱀은 그와 다른 박자로 따로 살아 움직인다.
① 뱀 물기: 직원이 고리를 누르며 버티는 동안 뱀이 등 뒤에서 높이 솟았다가 채찍처럼 뻗어 문다  ② 손바닥 내밀기: 낮게 웅크렸다가 크게 내디디며 손바닥으로 민다(뱀은 뒤로 쏠린다)  ③ 등 뒤로 솟은 뱀: 깊이 허리 숙여 인사하다가 두 팔을 벌리면 뱀이 등 뒤로 높이 솟아 입을 벌린다
자세는 rig.py 가 온몸의 자리·각도로 바꿔 이어 그린다."""
import sys;sys.path[:0]=['/tmp/b2/lib','/tmp/b2/20']
exec(open('/tmp/b2/20/rig.py').read())
from eng import PLATE
LIFT=(1.06,1.4);SAT=1.12;SHADE=.79;TI=6.;TW=1.4
def scale(n):
    p,v=n.rsplit('_',1);return 1. if p in('neck','ring','!tail','!tailB','!pm') else .92 if p in('body','armR','armL','!pa','!axR','!axL','!wL','hL') else .72
# ================= 뱀의 자세 =================
# 목: [p1x,p1y,p2x,p2y,p3x,p3y, 코끝x, 코끝y, 머리 각, 입, 크기, 물결]
def NP(p1,p2,p3,tip,a,m=0.,k=1.,w=0.):return np.array([*p1,*p2,*p3,*tip,a,m,k,w],float)
HK=dict(S=NP((.16,1.53),(.345,1.64),(.425,1.80),(.165,1.85),204,0,1.,.012),F=NP((.27,1.67),(.385,1.80),(.35,1.95),(.115,1.89),209,0,1.,.012),B=NP((-.27,1.63),(-.385,1.78),(-.35,1.94),(-.10,1.90),-29,0,1.,.012))
CN=dict(S=(.02,1.716),F=(.005,1.682),B=(.01,1.70));HN=dict(S=(0.,1.125),F=(0.,1.065),B=(0.,1.078))      # 가만히 선 때의 가슴·골반 자리
# 꼬리: [q1x,q1y,…,q4x,q4y, 물결]
TA=dict(S=np.array([-.30,.80,-.46,.56,-.48,.32,-.30,.17,.02]),F=np.array([-.32,.80,-.21,.60,.12,.56,.34,.37,.015]),B=np.array([-.25,.79,-.10,.65,.17,.565,.32,.38,.015]));TR0=dict(S=-.075,F=-.10,B=-.17)
FOL=np.array([1.,1.,.9,.9,.8,.8,.7,.7])
def chestpos(st):h=st['hips'];a=h[2];b=a+st['spine'][0];return h[:2]+rot(a,st['spine'][1:3])+rot(b,st['chest'][1:3])+rot(b+st['chest'][0],CHV)      # 가슴 위(목 밑) 자리
def snake(q,st,N,T,fn=1.,ft=1.,ph=0.,pt=0.):
    """세상 자리로: fn/ft 만큼 가슴·골반을 따라간다"""
    d=(chestpos(st)-np.array(CN[q]))*fn;n=N.copy();n[:8]+=np.tile(d,4)*FOL;st['neck']=np.r_[n,ph];e=(st['hips'][:2]-np.array(HN[q]))*ft;t=T.copy();t[:8]+=np.tile(e,4)*np.repeat([1.,.8,.55,.35],2);st['tail']=np.r_[t,pt,TR0[q]];return st
SW9={'NC':10,'NCm':11,'NO':12,'NOm':13}
def mix(segs,sn,ex=()):
    """몸 원화 [(시작, 원화)] 와 뱀 원화 [(시작, 원화)] 를 한 줄로"""
    T=sorted({t for t,_ in segs}|{t for t,_ in sn}|{t for e in ex for t in e[:2]});o=[]
    for t in T:
        v=[a for x,a in segs if x<=t+1e-6][-1];a=[a for x,a in sn if x<=t+1e-6][-1];vis=[SLOT[v],SLOT[a]]+([SLOT['TF']] if v[0]=='B' else [])+[SLOT[e[2]] for e in ex if e[0]-1e-6<=t<e[1]-1e-6];o.append((t,v,vis,a))
    return o
def fin(R,x,T,G,fps):
    """크기 표: 고리·목은 자세에서, 나머지는 켜고 끄기"""
    g=x.setdefault('grow',{})
    for n,L in G.items():
        q=[];
        for i,(t,k) in enumerate(L):
            if q and abs(q[-1][1]-k)<.0015 and i<len(L)-1 and abs(L[i+1][1]-k)<.0015:continue
            q.append([round(t,3),round(float(k),3)])
        g[n]=q
    return x
def onoff(L,T):      # [(시각,값)] 계단 → 표
    o=[]
    for t,k in L:
        if o:o.append([round(max(t-.002,o[-1][0]+.0005),4),o[-1][1]])
        o.append([round(t,4),k])
    return o+[[T+1,o[-1][1]]]
LAG=dict(spine=.012,chest=.026,head=.06)
def play(R,q,T,segs,L,sn,N,Tl,fn=None,fps=30,lag=1.,ex=(),post=None,kR=None,on={},**m):
    """segs 몸 원화, L [(시각, 원화, '자세 글')], sn 뱀 원화 [(시각, 원화)], N [(시각, 목 자세, 따라가기)] — 뱀 원화가 바뀌는 자리에는 같은 시각을 두 번 적는다, Tl [(시각, 꼬리, 따라가기)]"""
    r9=lambda t:round(t*fps)/fps;segs=[(r9(t),v) for t,v in segs];sn=[(r9(t),v) for t,v in sn];ex=[(r9(a),r9(b),v) for a,b,v in ex];S9=mix(segs,sn,ex);G=[]
    for t,v,p in L:
        if v[0]=='!':G.append([]);v=v[1:]
        elif not G:G.append([])
        G[-1].append((t,R.state(v,ps(p))))
    for g in G:
        for (_,a),(_,b) in zip(g,g[1:]):
            for k,j in(('hR',2),('hL',2),('fR',2),('fL',2),('spine',0),('chest',0),('hips',2)):b[k]=b[k].copy();b[k][j]=a[k][j]+wrap(b[k][j]-a[k][j])
    tr=[{k:[(t,d[k]) for t,d in g] for k in g[0][1]} for g in G];br=[t for t,v,_ in L if v[0]=='!'][1 if L[0][1][0]=='!' else 0:]
    NS=[[]];ts=[t for t,_ in sn[1:]]
    for a in N:
        if NS[-1] and abs(a[0]-NS[-1][-1][0])<1e-6:NS.append([])
        NS[-1].append(a)
    qn=[]
    def st9(t,i):
        j=sum(1 for x in br if t>=r9(x)-1e-6);g=tr[j];st={k:track(z,max(z[0][0],t-LAG.get(k,0.)*lag)).copy() for k,z in g.items()};a=S9[i][3];k=max([z for z,x in enumerate(NS) if t>=r9(x[0][0])-1e-6] or [0]);z=NS[k];qq=S9[i][1][0]
        nv=track([(x[0],np.r_[x[1],x[2] if len(x)>2 else 1.]) for x in z],t);tv=track([(x[0],np.r_[x[1],x[2] if len(x)>2 else 1.]) for x in Tl],t)
        if fn:fn(t,st,nv,tv,S9[i][1])
        snake(qq,st,nv[:-1],tv[:-1],nv[-1],tv[-1],PI2*t*.8+1.,PI2*t*.6)
        if post:post(t,st,S9[i][1])
        return st
    c,x=bake(R.K,T,[z[:3] for z in S9],lambda t,i:R.realize(S9[i][1],st9(t,i),S9[i][3]),fps=fps,lag=False);x.update(m);gc=[];gn=[];i0=-1
    for k in range(int(round(T*fps))+1):
        t=k/fps;i=max(j for j,z in enumerate(S9) if t>=z[0]-1e-6);s=st9(t,i)
        if gc and i!=i0 and (abs(gc[-1][1]-s['coil'][3])>.01 or abs(gn[-1][1]-s['neck'][10])>.01):gc.append((t-.002,gc[-1][1]));gn.append((t-.002,gn[-1][1]))
        gc.append((t,s['coil'][3]));gn.append((t,s['neck'][10]));i0=i
    fin(R,x,T,dict(coil=gc,n0=gn),fps);D=dict(fh=[(0,1)],xaL=[(0,0)],armL=onS(S9),**({'xhR':kR} if kR else {}));D.update(on)
    for n,z in D.items():x['grow'][n]=onoff(z,T) if n!='xhR' else [[round(a,3),b] for a,b in z]
    return c,x
def onS(S9):      # 먼 팔(armL): 옆 서기 그림(S)에서는 숨기고 다른 원화에서는 켠다
    return [(z[0],0 if z[1]=='S' else 1) for z in S9]
def loop(R,q,T,segs,sn,f,fps=30,on={},**m):
    S9=mix(segs,sn);fs=lambda t,i:f(t,S9[i][1])
    c,x=bake(R.K,T,[z[:3] for z in S9],lambda t,i:R.realize(S9[i][1],fs(t,i),S9[i][3]),loop=True,fps=fps,lag=False);x.update(m);x['loop']=True;x.pop('cut',None);gc=[];gn=[]
    for k in range(int(round(T*fps))+1):t=k/fps;i=max(j for j,z in enumerate(S9) if t>=z[0]-1e-6);s=fs(t,i);gc.append((t,s['coil'][3]));gn.append((t,s['neck'][10]))
    fin(R,x,T,dict(coil=gc,n0=gn),fps);D=dict(fh=[(0,1)],xaL=[(0,0)],armL=onS(S9));D.update(on)
    for n,z in D.items():x['grow'][n]=onoff(z,T)
    return c,x
CHAINS={'hr':dict(w=9,c=4.4,g=0,wind=.8,gm=.3,max=12,up=.5,taper=.93)}
def rig(b):      # 흩날리는 조각: 비늘 둘, 양복 천 조각
    b.chip('scA','NC',[(690,190),(712,178),(728,192),(722,214),(704,222),(690,208)],.11);b.chip('scB','RG',[(400,588),(430,586),(446,600),(434,618),(406,618),(392,602)],.10);b.chip('clo','F',[(470,470),(500,462),(512,490),(500,520),(474,512)],.10)
def X(b):
    import swapname;swapname.mark(b,META9)      # 뱀 머리만 바뀌는 순간에도 앞 그림의 잔상을 두 장 깐다
    R=b.C.R;r=lambda n:[round(float(x),4) for x in R.T[n]-R.J[n]];A=[0,1];tl=[f'n{NB-1}','n6','t4'];
    return dict(kick={n:[0,s,0,w,z] for n,s,w,z in(('spine',.10,13,.36),('chest',.15,14,.34),('head',-.22,16,.26),('n3',.10,11,.24),('n5',-.12,13,.24),('t3',.12,9,.24))},reach={n:r(n) for n in('handR','handL',f'n{NB-1}','n5','n4',f't{TB-1}','t3','ftR','ftL','cl0','cl4','xhR','xhL')},
        card=dict(keep='^$',aim=.22,wind=dict(idle=.6,walk=1.,death=.1,burst=1.8),grow=['root','coil','n0','fh','xaL','xaR','xhR','armL','armR']),
        shed=dict(atk1=[[.87,8,[f'n{NB-1}'],-1,1.2,A]],atk2=[[.87,6,['handL','handR'],-1,1.1,[2,0]]],cast=[[.98,12,['n7','n4','cl1','cl3'],0,1.5,A],[1.12,6,['n8','cl2'],0,1.2,A]],hit=[[.03,3,['chest','cl2'],-1,.8,A]],death=[[.06,4,['chest','cl2'],-1,.9,A],[1.30,8,['cl1','cl3','n4','t3'],0,1.1,[0,1,2]]]))
exec(open('/tmp/b2/20/act.py').read())
def plates(b):
    """꼬리는 원화마다 한 벌씩: 옆·앞 보기는 다리 뒤, 뒤 보기는 다리 앞(고리 밑에서 나온다)"""
    for (n,_,W,z,o),L in zip(b.c.ART['TL']['PC'],(('S','SR','SA','F','FR','FA'),('TF',))):
        k={x:o[x] for x in PLATE if x in o and x not in('scale','slot')}
        for v in L:b.C.plate(f'{n}_TL','TL',SLOT[v],-.17 if n=='!tail' else .05,b.W(W),name=f'tail_{v}',**{**dict(rel=4,p=4,eps=9),**k})
def stills(out,meta):
    """검수 시트 '재질 확대' 자세(pack/rest.py 가 부를 때만): 실제 동작의 한순간을 그대로 세운다. 이름의 원화 칸(PX 400) 자리로 카메라를 맞춘다"""
    for v,(n,t) in dict(S=('idleS',.4),W=('idleS',.4),F=('idleF',.4),B=('idleB',.4),AX=('atk1S',.80),SA=('atk2S',.95),FA=('atk2F',.95)).items():
        (T,tr),x=out[n],meta[n];i=int(np.argmin(abs(T-t)));z=lambda a:None if a is None else np.repeat(a[i:i+1],7,0);vs=[q for q in x['vis'] if q[0]<=T[i]+1e-6][-1]
        out[f'rest_{v}_S']=(np.arange(7)/30,{k:(z(p),z(q)) for k,(p,q) in tr.items()});meta[f'rest_{v}_S']=dict(cut=[],vis=[[0,vs[1],vs[2]]],grow={k:[[0,round(float(np.interp(T[i]+1e-4,[a for a,_ in q],[b for _,b in q])),3)]]*1+[[1,round(float(np.interp(T[i]+1e-4,[a for a,_ in q],[b for _,b in q])),3)]] for k,q in (x.get('grow') or {}).items()})
def clips(K,H):
    R=Rg(K);out={};meta={}
    for q in 'SFB':
        for n,g in dict(idle=idle,walk=walk,atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():out[n+q],meta[n+q]=g(R,q)
    import os
    if os.path.basename(sys.argv[0])=='rest.py':stills(out,meta)
    if os.environ.get('DBG'):
        for q in 'SFB':
            N=[v for v in SLOT if v[0]==q and SLOT[v]<10];out['rest'+q],meta['rest'+q]=play(R,q,.2*len(N),[(.2*i,v) for i,v in enumerate(N)],[(.2*i,'!'+v if i else v,'') for i,v in enumerate(N)],[(0,dict(S='NC',F='NC',B='NCm')[q])],[(0,HK[q])],[(0,TA[q])])
    global META9;META9=meta
    return out,meta
