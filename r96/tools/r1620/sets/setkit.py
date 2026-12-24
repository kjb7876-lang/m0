# 구역 꾸밈 자료 만들기: Zone(id) 에 put·solid·line·decal·shade 로 적고 dump() 로 JS 자료를 만든다
import json,sys,math,random
sys.path.insert(0,'/tmp/w/bl')
GEO=json.load(open('/tmp/w/geo/all.json'))
class Zone:
    def __init__(s,id,look=None,cap=None,keep=(),plain=True):
        s.id=id;s.g=GEO[id];s.d={'props':[],'solid':[],'line':[],'decal':[],'shade':[],'wire':[],'lamp':[],'vig':[],'glow':[],'ribbon':[],'hand':[],'keep':list(keep),'plain':plain};s.look=look
        if cap is not None:s.d['cap']=cap
        s.cells={tuple(c) for c in s.g['cells']};s.R=s.g['rooms']
    def put(s,art,x,y,up=0,flip=False,sort=0,f=None,alt=None,seq=None):
        o={}
        if up:o['up']=round(up,1)
        if flip:o['flip']=1
        if sort:o['s']=round(sort,2)
        if f:o['f']=f
        if alt:o['alt']=alt
        if seq:o['seq']=list(seq)
        s.d['props'].append([art,round(x,2),round(y,2)]+([o] if o else []));return s
    def lamp(s,art,x,y,r=3,c=(1,.70,.40),**k):
        """등 + 바닥 빛. art=None 이면 빛만"""
        if art:s.put(art,x,y,**k)
        s.d['lamp'].append([round(x,2),round(y,2),r,list(c)]);return s
    def hang(s,art,side,at,z,face=None):
        """벽에 건다: side n(북쪽 벽, at = x)·w(서쪽 벽, at = y), z = 아래 끝 높이(칸), face = 벽 면 좌표(없으면 첫 방)"""
        f=face if face is not None else s.R[0]['y' if side=='n' else 'x']+.12;x,y=(at,f) if side=='n' else (f,at);s.d['props'].append([art,round(x,2),round(y,2),{'up':round(z*41.64,1),'w':side}]);return s
    def solid(s,x0,y0,x1,y1): s.d['solid'].append([round(v,2) for v in(x0,y0,x1,y1)]);return s
    def edge(s,w,a): s.d['edge']=[w,a];return s
    def line(s,color,w,a,pts,tip=0,n=6): s.d['line'].append([int(color[1:],16) if isinstance(color,str) else color,round(w,3),a,[round(v,2) for p in cr(pts,n) for v in p]]+([tip] if tip else []));return s
    def wire(s,x,y,color,w,a,L): s.d['wire'].append([round(x,2),round(y,2),color,w,a,[[round(v,2) for v in q] for q in L]]);return s
    def decal(s,path,x0,y0,x1,y1,**o): s.d['decal'].append([path,round(x0,2),round(y0,2),round(x1,2),round(y1,2)]+([o] if o else []));return s
    def block(s,side,top,x,y,w=3,h=3.78,m=.16):
        """벽 조각 넷으로 선 속 빈 기둥(왼쪽 위 칸 x,y · 바깥 너비 w)을 옆면·윗면이 있는 상자로 감싼다. 바닥에 닿는 그늘도 같이"""
        q=[round(v,2) for v in(x-m,y-m,x+w+m,y+w+m)];s.d.setdefault('block',[]).append(['assets/r1620/decal/%s.webp'%side,'assets/r1620/decal/%s.webp'%top,*q,h]);s.shade(*q);return s
    def shade(s,x0,y0,x1,y1,a=1): s.d['shade'].append([round(v,2) for v in(x0,y0,x1,y1)]+([a] if a!=1 else []));return s
    def vig(s,w=4.5,a=.62,rooms=None,**k):
        """방마다 벽 쪽 바닥을 어둡게. w = 번지는 너비(짧은 변의 45% 까지), k = {방 번호: (w, a)}"""
        for i,r in enumerate(s.R):
            if rooms is not None and i not in rooms: continue
            ww,aa=k.get('r%d'%i,(w,a));m=min(r['w'],r['h']);s.d['vig'].append([r['x'],r['y'],r['x']+r['w'],r['y']+r['h'],round(min(ww,m*.45),2),aa])
        return s
    def glow(s,x,y,rx,ry=None,c='#ffb070',a=.25): s.d['glow'].append([round(x,2),round(y,2),rx,ry or rx,c,a]);return s
    def ribbon(s,a,b,w=.08,tw=1.0,sag=.08,seed=None,dim=1,fade=0):
        """납작한 비단 띠. dim = 진하기(물러난 끈은 낮게), fade = 이 비율까지 가는 동안 어둠에 묻힌다(0 = 끝까지)"""
        s.d['ribbon'].append([round(v,2) for v in(*a,*b)]+[w,round(tw,2),sag,seed if seed is not None else len(s.d['ribbon'])]+([dim]+([fade] if fade else []) if dim!=1 or fade else []));return s
    def hand(s,x,y,z,r,side='n'): s.d['hand'].append([round(x,2),round(y,3),round(z,3),r]+(['w'] if side=='w' else []));return s
    def out(s): return {k:v for k,v in s.d.items() if v not in([],None)}
def cr(P,n):
    """캣멀-롬으로 부드럽게"""
    if len(P)<3 or n<=1:return P
    Q=[tuple(2*a-b for a,b in zip(P[0],P[1]))]+list(P)+[tuple(2*a-b for a,b in zip(P[-1],P[-2]))];o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b_+(c_-a_)*t+(2*a_-5*b_+4*c_-d_)*t*t+(3*b_-a_-3*c_+d_)*t**3) for a_,b_,c_,d_ in zip(a,b,c,d)))
    o.append(P[-1]);return o
def dump(zones,packs,looks,path,shade=None,filt=None,base=True,known=None,chest=None,clue=None):
    """base=True 면 첫 자료(엔진이 바로 읽는 것), 아니면 꾸러미로 덧붙인다"""
    D={'rev':'R1620-2','atlas':{},'art':{},'look':looks,'zone':{}}
    if shade:D['shade']=shade
    if filt:D['filter']=filt
    for p in packs:D['atlas'].update(p['atlas']);D['art'].update(p['art'])
    if chest:D['chest']=chest
    used={k for z in zones for q in z.d['props'] for k in(q[0],*([q[3]['alt']] if len(q)>3 and 'alt' in q[3] else []),*(q[3].get('seq',[]) if len(q)>3 else []))};miss=used-set(D['art'])-set(known or {});assert not miss,miss
    D['art']={k:v for k,v in D['art'].items() if k in used}
    # 천장에서 내려온 것은 바닥 점이 그림 밖 한참 아래다 → 기준점을 그림 바닥에 두고 그만큼 띄운다(up). 자리마다 준 up 은 그대로 더한다
    for k,v in D['art'].items():
        if v[6]>v[4]+1:
            r=D['atlas'][v[0]][3];lift=(v[6]-v[4])/r;v=D['art'][k]=[*v[:6],v[4],*v[7:]]
            for z in zones:
                for q in z.d['props']:
                    if q[0]==k:
                        if len(q)<4:q.append({})
                        q[3]['up']=round(q[3].get('up',0)+lift,1)
    # 다른 꾸러미에서 빌린 천장 물건도 같은 만큼 띄운다(그 꾸러미의 기준점은 이미 옮겨졌다)
    for z in zones:
        for q in z.d['props']:
            if q[0] not in D['art'] and q[0] in (known or {}):
                p=known[q[0]];v=p['art'][q[0]]
                if v[6]>v[4]+1:
                    if len(q)<4:q.append({})
                    q[3]['up']=round(q[3].get('up',0)+(v[6]-v[4])/p['atlas'][v[0]][3],1)
    for z in zones:D['zone'][z.id]=z.out()|({'look':z.look} if z.look else {})
    J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    note='// R1620 사몽·사몽역행 방 꾸밈 자료(자동 생성: r96/tools/r1620/sets/build.py). atlas = [경로, 가로, 세로, 게임 1px 당 그림 px], art = [묶음, x, y, 폭, 높이, 원점x, 원점y, 바닥 자리들], zone = 구역마다 놓는 것.'
    head='window.__STORYWORLD_SAMONG_SET_DATA_R1620__={rev:%s,shade:%s,filter:%s,chest:%s,'%(J(D['rev']),J(D.get('shade')),J(D.get('filter')),J(D.get('chest'))) if base else '(window.__STORYWORLD_SET_PACKS_R1620__=window.__STORYWORLD_SET_PACKS_R1620__||[]).push({'+('clue:'+J(clue)+',' if clue else '')
    L=[note,head,'atlas:{'+','.join(J(k)+':'+J(v) for k,v in D['atlas'].items())+'},','art:{']+[J(k)+':'+J(v)+',' for k,v in D['art'].items()]+['},','look:{']+[J(k)+':'+J(v)+',' for k,v in D['look'].items()]+['},','zone:{']+[J(k)+':'+J(v)+',' for k,v in D['zone'].items()]+['}};' if base else '}});','']
    open(path,'w').write('\n'.join(L));print(path.rsplit('/',1)[1],len('\n'.join(L))//1024,'KB','art',len(D['art']),'zones',len(D['zone']))
# ---- 크기를 알고 놓기 ------------------------------------------------------------------------------
_M={}
def meta(art):
    """조형물의 바닥 크기와 높이: (x0, x1, y0, y1, h) — 게임 좌표, 원점 기준"""
    if art not in _M:
        m=json.load(open(f'/tmp/w/bl/fin/{art}.json'));a,b=m['lo'],m['hi'];_M[art]=(a[0],b[0],-b[1],-a[1],b[2])
    return _M[art]
def obj(z,art,x,y,solid=True,pad=-.04,**k):
    """바닥에 놓고, 크기만큼 막는다"""
    z.put(art,x,y,**k)
    if solid: a,b,c,d,_=meta(art);z.solid(x+a-pad,y+c-pad,x+b+pad,y+d+pad)
    return z
class Slots:
    """북쪽·서쪽 벽면의 빈 구간 찾기: 가까운 자리에 벽과 나란히 물건을 놓는다. keep = [(x, y, 반지름)] 은 비워 둔다"""
    def __init__(s,z,keep=()):
        s.z=z;C=z.cells;s.run=[];s.keep=list(keep)
        for side in 'nw':
            ed={(x,y) for x,y in C if ((x,y-1) if side=='n' else (x-1,y)) not in C}
            for x,y in sorted(ed,key=lambda p:(p[1],p[0]) if side=='n' else p):
                t,f=(x,y) if side=='n' else (y,x);r=s.run[-1] if s.run else None
                if r and r[0]==side and r[3]==f and r[2]==t: r[2]=t+1
                else: s.run.append([side,t,t+1,f])
    def free(s,side,w):
        for r in s.run:
            if r[0]==side and r[2]-r[1]>=w: yield r
    def wall(s,art,near,side=None,maxd=6.5,gap=.12,solid=True,hang=None,lamp=None,mid=False,clear=0,room=None):
        """art = 이름 앞부분(_n/_w 를 붙인다). hang = 벽에 거는 높이. mid = 구간 가운데에. clear = 앞에 남길 바닥 칸 수"""
        best=None
        for sd in ([side] if side else ['n','w']):
            k=art+'_'+sd;a,b,c,d,h=meta(k);t0,t1=(a,b) if sd=='n' else (c,d);dp=(-c,d) if sd=='n' else (-a,b);w=t1-t0
            off=.12 if hang is not None else .12+max(dp[0]+.03,.3062*h+.05)
            for r in s.free(sd,w+2*gap):
                if room:   # 그 방 안의 벽면만
                    q0,q1,qf=(room[0],room[0]+room[2],room[1]) if sd=='n' else (room[1],room[1]+room[3],room[0])
                    if not -.1<=r[3]-qf<=2.1 or min(r[2],q1)-max(r[1],q0)<w+2*gap: continue
                    r_=r;r=[r[0],max(r[1],q0),min(r[2],q1),r[3]]
                else: r_=r
                lo,hi=r[1]+gap-t0,r[2]-gap-t1;want=near[0] if sd=='n' else near[1];t=(lo+hi)/2 if mid else min(max(want,lo),hi);p=(t,r[3]+off) if sd=='n' else (r[3]+off,t)
                q=math.hypot(p[0]-near[0],p[1]-near[1])
                if q>maxd or (best and q>=best[0]): continue
                bx=(p[0]+a,p[1]+c,p[0]+b,p[1]+d)
                if any(bx[0]-R<X<bx[2]+R and bx[1]-R<Y<bx[3]+R for X,Y,R in s.keep): continue
                if clear:
                    fx=[(int(math.floor(bx[0]+.3)),int(math.floor(bx[3]+j))) for j in range(1,clear+1)] if sd=='n' else [(int(math.floor(bx[2]+j)),int(math.floor(bx[1]+.3))) for j in range(1,clear+1)]
                    if any(c_ not in s.z.cells for c_ in fx): continue
                best=(q,k,p,r_,t+t0-gap,t+t1+gap,bx)
        if not best: return None
        _,k,p,r,u0,u1,bx=best;s.run.remove(r)
        for x0,x1 in((r[1],u0),(u1,r[2])):
            if x1-x0>.4:s.run.append([r[0],x0,x1,r[3]])
        if hang is not None: s.z.hang(k,k[-1],p[0] if k[-1]=='n' else p[1],hang,face=r[3]+.12)
        else:
            s.z.put(k,*p)
            if solid:s.z.solid(bx[0],bx[1]-.4 if k[-1]=='n' else bx[1],bx[2],bx[3]) if k[-1]=='n' else s.z.solid(bx[0]-.4,bx[1],bx[2],bx[3])
        if lamp:s.z.lamp(None,p[0]+(0 if k[-1]=='n' else 1.0),p[1]+(1.0 if k[-1]=='n' else 0),*lamp)
        return p
def tint(file,L=64,hue=(1,1,1),wall=None):
    """바닥 그림의 밝기를 재서 목표 밝기가 되도록 물들임 값을 정한다"""
    from PIL import Image,ImageStat
    m=ImageStat.Stat(Image.open(f'/tmp/w/bl/tiles/{file}.webp').convert('L').crop((0,0,1024,1024))).mean[0];k=L/m;c=[min(255,round(255*k*h)) for h in hue];fl=(c[0]<<16)|(c[1]<<8)|c[2]
    w=wall or (225,226,228);return (file,fl,(w[0]<<16)|(w[1]<<8)|w[2])
