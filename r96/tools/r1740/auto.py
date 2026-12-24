# auto.py — 본편 지역 배치 도우미. 방(노드 둘레의 네모)과 뒷벽을 찾아 '묶음'(motif)을 벽에 붙여 놓는다.
#  지키는 것: 문·입구·집결·보스·길목·싸움 자리·상자·NPC 둘레는 비운다. 막히는 물건을 놓을 때마다 폭 2.6칸 길이 모두 이어져 있는지 잰다.
import json,re,math,random,os
import numpy as np,cv2
from dress import *
CHEST=json.load(open('/tmp/w/geo/chest.json')) if os.path.exists('/tmp/w/geo/chest.json') else {}
S=json.load(open('/tmp/w/geo/S.json'));LIVE=json.load(open('/tmp/w/geo/L.json')) if os.path.exists('/tmp/w/geo/L.json') else {}
Q=4
class Wall:
    """뒷벽 한 토막. top = 화면 오른쪽 위 벽(y=n, x 가 a0→), left = 왼쪽 위 벽(x=n, y 가 a0→). u = 벽을 따라, v = 벽에서 앞으로"""
    def __init__(w,side,n,a0,a1,depth): w.side,w.n,w.a0,w.a1,w.depth=side,n,a0,a1,depth;w.L=a1-a0
    def xy(w,u,v): return (w.a0+u,w.n+v) if w.side=='top' else (w.n+v,w.a0+u)
class Auto:
    WAY=1.36
    FRONT=0   # >0 이면 그만큼(칸) 키 큰 물건은 발밑이 보이는 자리에만: 화면 아래쪽 대각선 세 칸이 바닥이라야 앞벽 너머로 윗동만 솟지 않는다
    def __init__(s,id,look,seed=1,**o):
        g=s.g=S[id];s.id=id;s.most=o.pop('most',{});s.far=o.pop('far',{});s.z=Zone(id,g['cells'],look=look,seed=seed,**o);s.C=s.z.cells;s.rs=random.Random(seed);s.W=max(x for x,_ in s.C)+3;s.H=max(y for _,y in s.C)+3
        m=np.zeros((s.H,s.W),np.uint8)
        for x,y in s.C:m[y,x]=1
        s.cell=m;s.free=np.kron(m,np.ones((Q,Q),np.uint8));s.keep=[];s.hall=[];s.taken=[];s.wuse={};K=s.keep.append
        for n,x,y,w,ax in g['doors']:K((x,y,w/2+2.4))
        for k,r in(('entry',4.0),('gather',4.2),('boss',5.0)):
            if g.get(k):K((g[k]['x'],g[k]['y'],r))
        if g.get('obj'):K((*g['obj'],2.4))
        if g.get('rest'):K((17.4,14,2.2));K((15,13,2.0))  # 쉼터: 표식과 미카엘라가 서는 자리
        for x,y in g['spots']:K((x,y,1.7))
        for n in g['nodes']:K((n[1],n[2],1.7))  # 순찰 무리가 서는 자리(엔진이 노드 둘레 1.5칸에 세 마리를 세운다)
        s.pts=[(n[1],n[2]) for n in g['nodes']]+[tuple(p) for p in g['spots']]+[(d[1],d[2]+t) for d in g['doors'] for t in(-2,2)]+[(c[2],c[3]) for c in CHEST.get(id,[])]
        if g.get('entry'):s.pts.append((g['entry']['x'],g['entry']['y']))
        for p in LIVE.get(id,{}).get('keep',[]):K((p[2],p[3],1.5 if 'chest' in p[0] else 1.3))
        for _,_,x,y in CHEST.get(id,[]):K((x,y,2.05));K((x+1.6,y+1.6,1.7))  # 막다른 방의 보물상자(R1282)는 가구와 떨어져야 읽힌다
        for p in g['props']:
            if not p[5] and ':door-' not in p[0]:K((p[2],p[3],1.8 if 'npc' in p[0] else 1.4))
        s.rooms=s._rooms();s.walls=s._walls();s.base=s._lab(s.free);s.count=0;s.solos=[]
    # ── 땅 ──
    def apron(s,d0=.6,d1=5):
        """건물 지붕 판의 바깥 끝을 어둠으로 푼다(바닥 네모에서 d0~d1 칸)"""
        xs=[c[0] for c in s.C];ys=[c[1] for c in s.C];s.z.d['apron']=[min(xs),min(ys),max(xs)+1,max(ys)+1,d0,d1];return s
    def _rooms(s):
        R=[]
        for n in s.g['nodes']:
            x,y=int(n[1]),int(n[2])
            if not(0<=y<s.H and 0<=x<s.W) or not s.cell[y,x]:continue
            x0=x1=x;y0=y1=y;go=True;c=s.cell
            while go:
                go=False
                if x1-x0<24 and c[y0:y1+1,x1+1].all():x1+=1;go=True
                if x1-x0<24 and x0>0 and c[y0:y1+1,x0-1].all():x0-=1;go=True
                if y1-y0<24 and c[y1+1,x0:x1+1].all():y1+=1;go=True
                if y1-y0<24 and y0>0 and c[y0-1,x0:x1+1].all():y0-=1;go=True
            r=(x0,y0,x1+1,y1+1)
            ar=lambda q:(q[2]-q[0])*(q[3]-q[1]);ov=lambda p,q:max(0,min(p[2],q[2])-max(p[0],q[0]))*max(0,min(p[3],q[3])-max(p[1],q[1]))
            if any(ov(r,q[1:])>.35*min(ar(r),ar(q[1:])) for q in R):continue
            R.append((n[0],*r))
        return R
    def room(s,n): return next((r[1:] for r in s.rooms if r[0]==n),None)
    def _walls(s):
        o=[];c=s.cell
        def run(get,side,N,A):
            for n in range(N):
                a=0
                while a<A:
                    if not get(n,a):a+=1;continue
                    b=a
                    while b<A and get(n,b):b+=1
                    d=0
                    while all((c[n+d,t] if side=='top' else c[t,n+d]) for t in range(a,b)) and d<30:d+=1
                    o.append(Wall(side,n,a,b,d));a=b
        run(lambda n,a:c[n,a] and not(n and c[n-1,a]),'top',s.H,s.W);run(lambda n,a:c[a,n] and not(n and c[a,n-1]),'left',s.W,s.H);return [w for w in o if w.L>=2]
    def _lab(s,f):
        p=cv2.copyMakeBorder(f,1,1,1,1,cv2.BORDER_CONSTANT,value=0);d=cv2.distanceTransform(p,cv2.DIST_L2,5)[1:-1,1:-1]/Q;n,l=cv2.connectedComponents((d>=s.WAY).astype(np.uint8),connectivity=8);o=[]
        for x,y in s.pts:
            i,j=int(y*Q),int(x*Q);w=l[max(0,i-6):i+7,max(0,j-6):j+7];v=w[w>0];o.append(int(np.bincount(v).argmax()) if len(v) else 0)
        return o
    def _same(s,a,b):
        """원래 이어져 있던 자리들이 그대로 이어져 있는가"""
        m={}
        for p,q in zip(a,b):
            if not p:continue
            if not q or m.setdefault(p,q)!=q:return False
        return True
    # ── 놓기 ──
    def boxes(s,art,x,y,flip):
        return [[x+f[1],y+f[0],x+f[3],y+f[2]] if flip else [x+f[0],y+f[1],x+f[2],y+f[3]] for f in(footof(art) or [])]
    def okbox(s,b,far=0):
        x0,y0,x1,y1=b;i0,j0=int(math.floor(y0*Q+1e-6)),int(math.floor(x0*Q+1e-6));i1,j1=int(math.ceil(y1*Q-1e-6)),int(math.ceil(x1*Q-1e-6))
        if i0<0 or j0<0 or not s.free[i0:i1,j0:j1].all():return False
        for x,y,r in s.keep:
            dx=max(x0-x,0,x-x1);dy=max(y0-y,0,y-y1)
            if dx*dx+dy*dy<(r+far)**2:return False
        return all(x1+.12<=t[0] or x0-.12>=t[2] or y1+.12<=t[1] or y0-.12>=t[3] for t in s.taken)
    def commit(s,L):
        """L = [(art,x,y,opts)] 한 묶음. 모두 놓을 수 있을 때만 놓는다"""
        bs=[];sol=[]
        for a in {t[0] for t in L}:
            m=s.most.get(a,99);n=sum(1 for p in s.z.d['props'] if p[0]==a)+sum(1 for t in L if t[0]==a)
            if n>m:return False
        for i,t in enumerate(L):   # 같은 조형물끼리 떼어 놓기(석상이 한데 엉키지 않게)
            r=s.far.get(t[0])
            if r and any(math.hypot(p[1]-t[1],p[2]-t[2])<r for p in [q for q in s.z.d['props'] if q[0]==t[0]]+[q for q in L[:i] if q[0]==t[0]]):return False
        for art,x,y,o in L:
            if o.get('up'):continue
            if s.FRONT and not o.get('free'):
                m=meta(art)
                if m['h']/m['k']/41.64>=s.FRONT and not all(0<=int(y+d+e)<s.H and 0<=int(x+d+e)<s.W and s.cell[int(y+d+e),int(x+d+e)] for d in(0,1,2,3) for e in(-.02,.02)):return False
            q=s.boxes(art,x,y,o.get('flip',False))
            if o.get('_flat'):q=[]
            for b in q:
                if not s.okbox(b):return False
                bs.append(b)
                if solidof(art) and not o.get('free'):sol.append(b)
        if sol:
            f=s.free.copy()
            for b in sol:f[int(b[1]*Q):int(math.ceil(b[3]*Q)),int(b[0]*Q):int(math.ceil(b[2]*Q))]=0
            if not s._same(s.base,s._lab(f)):return False
            s.free=f
        s.taken+=bs
        for art,x,y,o in L:s.z.put(art,x,y,**{k:v for k,v in o.items() if k[0]!='_'});s.count+=1
        return True
    def item(s,w,art,u,v=None,**k):
        """벽 토막 w 의 u 자리에 세운다(벽 바로 앞)"""
        if v is None:v=.16-min([b[1] for b in footof(art)] or [0])
        x,y=w.xy(u,v);return (art,x,y,dict(k,flip=(w.side=='left')!=bool(k.get('flip'))))
    def hang(s,w,art,u,z,**k): x,y=w.xy(u,.14);return (art,x,y,dict(k,up=z*41.64,flip=(w.side=='left')!=bool(k.get('flip'))))
    def width(s,art):
        m=meta(art);f=footof(art);lo,hi=m['lo'][0],m['hi'][0]
        return (min([lo]+[b[0] for b in f]),max([hi]+[b[2] for b in f]))
    def usable(s,w,a,b):
        """벽 자리 [a,b](u) 가 비었나: 다른 묶음, 문·입구·상자 둘레"""
        for p,q in s.wuse.get((w.side,w.n),[]):
            if a+w.a0<q and b+w.a0>p:return False
        for x,y,r in s.keep:
            r2=min(r,3.4);u,v=((x-w.a0,y-w.n) if w.side=='top' else (y-w.a0,x-w.n))
            if -1.2<v<r2 and a-.2<u+math.sqrt(max(0,r2*r2-v*v))*.8 and b+.2>u-math.sqrt(max(0,r2*r2-v*v))*.8:return False
        return True
    def motif(s,w,u,m):
        """묶음 m = (이름, 길이, 필요한 깊이, f(put,hang)) 을 벽 w 의 u 부터 놓는다"""
        name,L,dep,fn=m[:4];out=[]
        if w.depth<dep or u+L>w.L-.1 or u<.1 or not s.usable(w,u,u+L):return False
        fn(lambda art,uu,v=None,**k:out.append(s.item(w,art,u+uu,v,**k)),lambda art,uu,z,**k:out.append(s.hang(w,art,u+uu,z,**k)))
        n=len(s.z.d['decal']);nl=len(s.z.d['line'])
        if not s.commit(out):return False
        s.wuse.setdefault((w.side,w.n),[]).append((w.a0+u-.5,w.a0+u+L+.5))
        for post in m[4:]:post(s,w,u)
        return True
    def runs(s,box=None):
        """방 box 에 닿은 뒷벽들(box 안으로 자른 자리와 함께)"""
        o=[]
        for w in s.walls:
            if box is None:o.append((w,0,w.L));continue
            x0,y0,x1,y1=box;n0,n1,a0,a1=(y0,y1,x0,x1) if w.side=='top' else (x0,x1,y0,y1)
            if n0<=w.n<n1:
                a,b=max(a0,w.a0),min(a1,w.a1)
                if b-a>=2:o.append((w,a-w.a0,b-w.a0))
        return o
    def mids(s,lo=8,hi=21): return [r[1:] for r in s.rooms if min(r[3]-r[1],r[4]-r[2])>=lo and max(r[3]-r[1],r[4]-r[2])<=hi]
    def fill(s,box,motifs,cover=.55,gap=(1.0,2.6),cap=99,avoid=2):
        """방 하나의 뒷벽을 묶음으로 채운다. cover = 벽 길이 중 채울 비율. 같은 묶음은 잇달아 놓지 않는다"""
        n=0;last=[];R=s.runs(box);s.rs.shuffle(R)
        for w,a,b in sorted(R,key=lambda t:-(t[2]-t[1])):
            u=a+s.rs.uniform(.4,1.4);used=0
            while u<b-1 and n<cap and used<(b-a)*cover:
                M=[m for m in motifs if m[0] not in last[-avoid:] and u+m[1]<=b-.2] or [m for m in motifs if u+m[1]<=b-.2]
                if not M:break
                s.rs.shuffle(M);hit=None
                for m in M:
                    if s.motif(w,u,m):hit=m;break
                if hit:n+=1;last.append(hit[0]);used+=hit[1];u+=hit[1]+s.rs.uniform(*gap)
                else:u+=.6
        return n
    def solo(s,box,groups,n=2,sep=3.2,lim=5.6):
        """뒷벽이 계단처럼 꺾인 자리: 뒤가 막힌 구석에 물건 하나(또는 묶음)를 세운다. groups = [[(art,dx,dy)…, post]…]"""
        x0,y0,x1,y1=box;c=s.cell;P=[]
        for y in np.arange(y0+.5,y1-.4,.5):
            for x in np.arange(x0+.5,x1-.4,.5):
                i,j=int(y),int(x)
                if not c[i,j]:continue
                bu=next((d for d in np.arange(.5,3,.5) if not c[int(y-d),j]),9);bl=next((d for d in np.arange(.5,3,.5) if not c[i,int(x-d)]),9);b=bu+bl if lim else (1 if min(bu,bl)<=1 else 99)
                if b<=(lim or 5):P.append((b*.35+s.rs.random()*2.2,x,y))
        P.sort();k=0;use=[]
        for _,x,y in P:
            if k>=n:break
            if any(math.hypot(x-a,y-b)<sep for a,b in s.solos):continue
            g=s.rs.choice([g for g in groups if g is not use[-1]] if use and len(groups)>1 else groups);L=[t for t in g if isinstance(t,tuple)]
            if s.commit([(t[0],x+t[1],y+t[2],t[3] if len(t)>3 else {}) for t in L]):
                k+=1;use.append(g);s.solos.append((x,y))
                for t in g:
                    if callable(t):t(s,x,y)
        return k
    def all(s): return (0,0,s.W-2,s.H-2)
    def island(s,box,groups,wall=2.4,n=1):
        """방 안쪽에 떨어져 선 한 무리. 벽에서 wall 칸, 싸움 자리는 비운다"""
        x0,y0,x1,y1=box;cx,cy=(x0+x1)/2,(y0+y1)/2;P=[(math.hypot(x-cx,y-cy)+s.rs.random()*1.5,x,y) for y in np.arange(y0+wall,y1-wall+.1,.5) for x in np.arange(x0+wall,x1-wall+.1,.5)];P.sort();k=0
        for _,x,y in P:
            if k>=n:break
            g=s.rs.choice(groups)
            if s.commit([(t[0],x+t[1],y+t[2],t[3] if len(t)>3 else {}) for t in g if isinstance(t,tuple)]):
                k+=1;s.solos.append((x,y))
                for t in g:
                    if callable(t):t(s,x,y)
        return k
    def tree(s,root,targets,color,w,a,lane=0,wig=.35,near=1.5,glow=None,n=3):
        """바닥을 따라 root 로 모여드는 줄기: 칸 길을 되짚어 이미 그린 줄에 닿으면 멈춘다. lane = 옆으로 비킨 칸"""
        import heapq
        rs=random.Random(7);d2=cv2.distanceTransform(cv2.copyMakeBorder(s.cell,1,1,1,1,cv2.BORDER_CONSTANT,value=0),cv2.DIST_L2,5)[1:-1,1:-1];cost=1+2.5*np.clip(near-d2,0,2)+np.array([[rs.random()*1.2 for _ in range(s.W)] for _ in range(s.H)])
        for b in s.taken:cost[int(b[1]):int(math.ceil(b[3])),int(b[0]):int(math.ceil(b[2]))]+=9
        R=(int(root[0]),int(root[1]));D={R:0};F={R:None};q=[(0,R)]
        while q:
            d,(x,y)=heapq.heappop(q)
            if d>D[(x,y)]:continue
            for dx,dy in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
                X,Y=x+dx,y+dy
                if not(0<=X<s.W and 0<=Y<s.H) or not s.cell[Y,X] or(dx and dy and not(s.cell[y,X] and s.cell[Y,x])):continue
                e=d+cost[Y,X]*(1.41 if dx and dy else 1)
                if e<D.get((X,Y),1e9):D[(X,Y)]=e;F[(X,Y)]=(x,y);heapq.heappush(q,(e,(X,Y)))
        done=set();out=0;KP=[]
        for t in sorted(targets,key=lambda t:-D.get((int(t[0]),int(t[1])),0)):
            p=(int(t[0]),int(t[1]))
            if p not in F:continue
            L=[t if isinstance(t[0],float) else (p[0]+.5,p[1]+.5)];p=F[p]
            while p and p not in done:done.add(p);L.append((p[0]+.5,p[1]+.5));p=F[p]
            if p:q=(p[0]+.5,p[1]+.5);L.append(min(KP,key=lambda k:math.hypot(k[0]-q[0],k[1]-q[1])) if KP else q)  # 먼저 그은 줄의 실제 점에 잇는다
            if len(L)<3:continue
            K=[L[0]]+[(x+rs.uniform(-wig,wig),y+rs.uniform(-wig,wig)) for x,y in L[2:-1:3]]+[L[-1]]
            if lane:
                Z=[]
                for i,(x,y) in enumerate(K):
                    a0,a1=K[max(0,i-1)],K[min(len(K)-1,i+1)];dx,dy=a1[0]-a0[0],a1[1]-a0[1];m=math.hypot(dx,dy) or 1;Z.append((x-dy/m*lane,y+dx/m*lane))
                K=Z
            K=[(round(x,1),round(y,1)) for x,y in K]
            s.z.line(color,w,a,K,n=n);out+=1
            KP+=[tuple(cr_) for cr_ in np.array(s.z.d['line'][-1][3]).reshape(-1,2).tolist()]
            if glow:s.z.beam(glow,w*.34,.55,K,n=n)
        return out
    def pits(s,r=2.6):
        """둘레가 바닥으로 막힌 구덩이(빈 자리)의 한가운데들, 넓은 것부터"""
        v=(1-s.cell).astype(np.uint8);n,l=cv2.connectedComponents(v,connectivity=4);o=[]
        d=cv2.distanceTransform(cv2.copyMakeBorder(v,1,1,1,1,cv2.BORDER_CONSTANT,value=1),cv2.DIST_L2,5)[1:-1,1:-1]
        for k in range(1,n):
            m=l==k
            if m[0].any() or m[:,0].any() or m[-1].any() or m[:,-1].any():continue
            e=d*m;q=np.unravel_index(e.argmax(),e.shape)
            if e.max()>=r:o.append((float(e.max()),q[1]+.5,q[0]+.5))
        return sorted(o,reverse=True)
    # ── 볼거리: 텅 빈 넓은 자리 ──
    def things(s):
        """놓은 물건의 발밑 + 바닥 그림(빛 번짐·방바닥 빼고)"""
        return [[p[1]-.4,p[2]-.4,p[1]+.4,p[2]+.4] for p in s.z.d['props'] if not(len(p)>3 and p[3].get('up'))]+[d[1:5] for d in s.z.d['decal'] if not(len(d)>5 and(d[5].get('glow') or 'rep' in d[5]))]
    def hole(s,skip=()):
        """아무것도 없는 가장 큰 둥근 자리 (반지름, x, y): 벽·물건·바닥 그림까지의 거리"""
        c=np.pad(s.cell,1);d=cv2.distanceTransform(c,cv2.DIST_L2,5)[1:-1,1:-1].astype(np.float32);yy,xx=np.mgrid[0:s.H,0:s.W].astype(np.float32);xx+=.5;yy+=.5
        for b in s.things():d=np.minimum(d,np.hypot(np.maximum(np.maximum(b[0]-xx,xx-b[2]),0),np.maximum(np.maximum(b[1]-yy,yy-b[3]),0)))
        for x,y in skip:d[np.hypot(xx-x,yy-y)<2.5]=0
        j,i=np.unravel_index(int(d.argmax()),d.shape);return float(d[j,i]),i+.5,j+.5
    def sights(s,pics,isles,limit=6.45,big=9.0,most=60,maxr=7.4,npic=3):
        """빈 자리를 넓은 것부터 메운다. pics=[(바닥 그림, 설정, 받치는 묶음 또는 None)] 아주 넓은 자리(지역에 npic 장까지), isles=[묶음] 나머지"""
        skip=[];n=[0,0];lost=0
        for _ in range(most):
            r,x,y=s.hole(skip)
            if r<=limit:break
            if r>=big and n[0]<npic:
                f,o,g=pics[n[0]%len(pics)];R=min(maxr,r*.86);s.z.decal(f,x-R,y-R,x+R,y+R,**dict(z=1,a=.95,**o));n[0]+=1
                if g:s.near(x,y,g,3.2)
                continue
            if any(s.near(x,y,isles[(n[1]+k)%len(isles)],min(4.5,r*.5)) for k in range(len(isles))):n[1]+=1
            else:skip.append((x,y));lost+=1
        print(s.id,'볼거리: 바닥 그림',n[0],'무리',n[1],'못 메운 자리',lost,'남은 빈 자리',tuple(round(float(v),1) for v in s.hole()));return n
    def near(s,x,y,g,rad=2.6):
        """(x,y) 둘레 rad 칸 안에서 막힘·길 규칙을 지키는 가장 가까운 자리에 묶음 g 를 놓는다"""
        P=sorted(((math.hypot(i,j),x+i,y+j) for i in np.arange(-rad,rad+.1,.5) for j in np.arange(-rad,rad+.1,.5)))
        for d,a,b in P:
            if d<=rad and s.commit([(t[0],a+t[1],b+t[2],t[3] if len(t)>3 else {}) for t in g if isinstance(t,tuple)]):
                s.solos.append((a,b))
                for t in g:
                    if callable(t):t(s,a,b)
                return (a,b)
        return None
    def anchor(s,b,kinds,pad=1.5):
        """방 b 안에서 줄기가 닿을 물건 자리. 없으면 None"""
        x0,y0,x1,y1=b;cx,cy=(x0+x1)/2,(y0+y1)/2;L=[(math.hypot(p[1]-cx,p[2]-cy),p[1],p[2]) for p in s.z.d['props'] if p[0] in kinds and x0-pad<=p[1]<=x1+pad and y0-pad<=p[2]<=y1+pad and s.cell[int(p[2]),int(p[1])]];return min(L)[1:] if L else None
    def ends(s,kinds):
        """줄기가 시작될 자리들: 방마다 물건 하나, 입구 방은 들어온 문"""
        o=[]
        for b in s.mids(8,40):
            q=s.anchor(b,kinds)
            if q:o.append((float(q[0]),float(q[1])))
        for n,x,y,w,ax in s.g['doors']:
            if n!='door-0':
                for dx,dy in((0,-1.5),(0,1.5),(-1.5,0),(1.5,0),(0,0)):
                    if s.cell[int(y+dy),int(x+dx)]:o.append((float(x+dx),float(y+dy)));break
        return o
    def gate(s,n='door-0'):
        d=next(d for d in s.g['doors'] if d[0]==n);return next((d[1]+dx,d[2]+dy) for dx,dy in((0,0),(0,1),(0,-1),(1,0),(-1,0),(0,2)) if s.cell[int(d[2]+dy),int(d[1]+dx)])
    def stand(s,art,x,y,**k): return s.commit([(art,x,y,k)])
    @staticmethod
    def lampart():
        """불빛이 있는 물건 이름 → 빛 우선순위(높이 솟은 등·눈에 띄는 핵심일수록 크게)"""
        import glob,json,os
        from lib17 import FIN
        return {os.path.basename(f)[:-4]:(json.load(open(f)).get('lamp') or [0,0])[1] for f in glob.glob(FIN+'/*.m17') if json.load(open(f)).get('lamp')}
    def thin(s,gap=4.4,most=56):
        """빛나는 물건이 몰리면 하나만 켠다: 가까운 등불끼리 gap 칸은 떨어지게, 모두 most 개까지"""
        A=s.lampart();L=[p for p in s.z.d['props'] if p[0] in A and not(len(p)>3 and p[3].get('dark'))];L.sort(key=lambda p:-A[p[0]])
        while True:
            on=[]
            for p in L:
                if all(math.hypot(p[1]-q[1],p[2]-q[2])>=gap for q in on):on.append(p)
            if len(on)<=most:break
            gap+=.4
        for p in L:
            if not any(p is q for q in on):
                if len(p)<4:p.append({})
                p[3]['dark']=1
        return len(on),round(gap,1)
    def report(s):
        print('등불',s.thin(),end=' ')
        P=s.z.d['props'];import collections;c=collections.Counter(p[0] for p in P);b=[p for p in P if not (len(p)>3 and p[3].get('up'))];print(s.id,s.g['title'],'물건',len(P),'벽걸이',len(P)-len(b),'종류',len(c),dict(c.most_common(30)));ok=s._same(s.base,s._lab(s.free));assert ok,'길이 막혔다';return s.z
