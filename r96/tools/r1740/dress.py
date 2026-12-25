# R1740 구역 꾸밈 도구: Zone(id, cells, …) 에 놓고 → preview(게임 각도 미리보기) → dump(자료 js). 좌표는 게임 칸.
import json,sys,math,random,os,glob,re
import numpy as np,cv2
sys.path.insert(0,'/tmp/w/bl');sys.path.insert(0,'/tmp/w/r17')
FIN='/tmp/w/bl/fin';TILES='/tmp/w/bl/tiles';DEC='/tmp/w/bl/decal'
def cr(P,n):
    if len(P)<3 or n<=1:return P
    Q=[tuple(2*a-b for a,b in zip(P[0],P[1]))]+list(P)+[tuple(2*a-b for a,b in zip(P[-1],P[-2]))];o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b_+(c_-a_)*t+(2*a_-5*b_+4*c_-d_)*t*t+(3*b_-a_-3*c_+d_)*t**3) for a_,b_,c_,d_ in zip(a,b,c,d)))
    o.append(P[-1]);return o
_M={}
def meta(k):
    if k not in _M:
        m=json.load(open(f'{FIN}/{k}.json'));b=re.sub(r'_\d+$','',k);p=f'{FIN}/{k}.m17' if os.path.exists(f'{FIN}/{k}.m17') else f'{FIN}/{b}.m17';x=json.load(open(p)) if os.path.exists(p) else {}
        if x.get('slc') and p.endswith(b+'.m17') and b!=k:x=dict(x,foot=None)
        m['x']=x;_M[k]=m
    return _M[k]
def footof(k):
    m=meta(k);f=m['x'].get('foot')
    if f is None and 'at' in m:   # 잘린 조각: 가로 자리는 조각의 것, 깊이는 원래 물건의 것
        P=meta(k.rsplit('_',1)[0]);lo,hi=P['lo'],P['hi']
        if abs(m['lo'][1]+.95)<1e-6 and abs(m['hi'][1]-.95)<1e-6:return[[round(m['lo'][0],2),round(-hi[1],2),round(m['hi'][0],2),round(-lo[1],2)]]
        return[[round(lo[0],2),round(m['lo'][1],2),round(hi[0],2),round(m['hi'][1],2)]]
    if f is None:f=[[round(m['lo'][0],2),round(-m['hi'][1],2) if 'at' not in m else round(m['lo'][1],2),round(m['hi'][0],2),round(-m['lo'][1],2) if 'at' not in m else round(m['hi'][1],2)]]
    return f
def solidof(k):
    m=meta(k);s=m['x'].get('solid')
    if s is not None:return bool(s)
    f=footof(k);return any(min(b[2]-b[0],b[3]-b[1])>=.34 for b in f)
class Zone:
    def __init__(s,id,cells,look=None,cap=None,keep=(),hide=(),seed=1,**o):
        s.id=id;s.cells={tuple(c[:2]) for c in cells};s.d={'props':[],'solid':[],'line':[],'decal':[],'shade':[],'lights':[],'keep':list(keep),'hide':list(hide),**o};s.look=look;s.rs=random.Random(seed);s.marks=[]
        if cap is not None:s.d['cap']=cap
    has=lambda s,x,y:(math.floor(x),math.floor(y)) in s.cells
    def put(s,art,x,y,up=0,flip=False,sort=0,f=None,a=None,free=False,dark=False):
        o={}
        if up:o['up']=round(up,1)
        if flip:o['flip']=1
        if sort:o['s']=round(sort,2)
        if f:o['f']=f
        if a is not None:o['a']=a
        if free:o['free']=1
        if dark:o['dark']=1
        s.d['props'].append([art,round(x,2),round(y,2)]+([o] if o else []));return s
    def sliced(s,name,x,y,flip=False,**k):
        """slc 로 자른 긴 물건"""
        fs=sorted(glob.glob(f'{FIN}/{name}_[0-9]*.json'),key=lambda p:int(re.findall(r'_(\d+)\.json',p)[0]))
        for f in fs:
            m=json.load(open(f));ax,ay=m['at']
            if flip:ax,ay=ay,ax
            s.put(m['name'],x+ax,y+ay,flip=flip,**k)
        return s
    # 벽에 붙이기: 낮은 y 쪽 벽(화면 오른쪽 위 벽) = top, 낮은 x 쪽 벽(왼쪽 위 벽) = left. 벽 그림은 up 으로 건다
    def wall_y(s,x,y):
        x,y=math.floor(x),math.floor(y)
        while (x,y-1) in s.cells:y-=1
        return y
    def wall_x(s,x,y):
        x,y=math.floor(x),math.floor(y)
        while (x-1,y) in s.cells:x-=1
        return x
    def top(s,art,x,y,off=None,**k):
        w=s.wall_y(x,y);d=off if off is not None else .16-min(b[1] for b in footof(art) or [[0,0,0,0]]);return s.put(art,x,w+d,**k)
    def left(s,art,x,y,off=None,**k):
        w=s.wall_x(x,y);d=off if off is not None else .16-min(b[1] for b in footof(art) or [[0,0,0,0]]);return s.put(art,w+d,y,flip=True,**k)
    def hang(s,art,x,y,z,left=False,**k):
        """벽걸이: 벽 면에서 .14 앞, 높이 z 칸(그림 원점이 물건 밑이면 up = z*41.64)"""
        return s.put(art,x,s.wall_y(x,y)+.14,up=z*41.64,**k) if not left else s.put(art,s.wall_x(x,y)+.14,y,up=z*41.64,flip=True,**k)
    def solid(s,x0,y0,x1,y1): s.d['solid'].append([round(v,2) for v in(x0,y0,x1,y1)]);return s
    def line(s,color,w,a,pts,tip=0,n=6): s.d['line'].append([color,round(w,3),a,[round(v,2) for p in cr(pts,n) for v in p]]+([tip] if tip else []));return s
    def beam(s,color,w,a,pts,tip=0,n=6): s.d.setdefault('beam',[]).append([color,round(w,3),a,[round(v,2) for p in cr(pts,n) for v in p]]+([tip] if tip else []));return s
    def flow(s,path,color,w,a,pts,speed=.05,n=8,solid=0,fade=0,tip=0): s.d.setdefault('flow',[]).append([path,color,round(w,3),a,[round(v,2) for p in cr(pts,n) for v in p],speed]+([1 if solid else 0,fade,tip] if tip else [1 if solid else 0,fade] if fade else [1] if solid else []));return s
    def wall(s,path,x0,y0,x1,y1): s.d.setdefault('walls',[]).append([path,round(x0,2),round(y0,2),round(x1,2),round(y1,2)]);return s
    def decal(s,path,x0,y0,x1,y1,**o): s.d['decal'].append([path,round(x0,2),round(y0,2),round(x1,2),round(y1,2)]+([o] if o else []));return s
    def shade(s,x0,y0,x1,y1,a=1): s.d['shade'].append([round(v,2) for v in(x0,y0,x1,y1)]+([a] if a!=1 else []));return s
    def light(s,x,y,kind='lamp',c=(1,.78,.5)): s.d['lights'].append([round(x,2),round(y,2),kind,list(c)]);return s
    def boxes(s):
        B=[list(b) for b in s.d['solid']]
        for q in s.d['props']:
            o=q[3] if len(q)>3 else {}
            if o.get('free') or o.get('up') or not solidof(q[0]):continue
            for f in footof(q[0]):f=[f[1],f[0],f[3],f[2]] if o.get('flip') else f;B.append([q[1]+f[0],q[2]+f[1],q[1]+f[2],q[2]+f[3]])
        return B
    def out(s): return {k:v for k,v in s.d.items() if v not in([],None,())}
    def used(s): return {q[0] for q in s.d['props']}
def tile(path,half):
    from PIL import Image
    im=np.asarray(Image.open(path).convert('RGB'));w=im.shape[1]//2;t=im[:,w*half:w*half+w];t=cv2.resize(t,(512,512),interpolation=cv2.INTER_AREA);r=np.concatenate([t,t[:,::-1]],1);return np.concatenate([r,r[::-1]],0)   # 9칸 = 1024
def preview(z,out,lookfile=None,s=.55,box=None,tone=(.52,.36,.42),grid=False,wh=2.7,lights=True,qual=86,ppl=(),url=lambda p:p,wallm=False):
    """게임 각도 미리보기. s = 확대, box=(x0,y0,x1,y1) 자리만, tone = 바닥·오른쪽 위 벽·왼쪽 위 벽 밝기"""
    from PIL import Image
    C=z.cells;xs=[c[0] for c in C];ys=[c[1] for c in C];bx=box or (min(xs)-1,min(ys)-1,max(xs)+2,max(ys)+2);u=34*s;v=17*s;hz=41.64*s
    X0=(bx[0]-bx[3])*u;X1=(bx[2]-bx[1])*u;Y0=(bx[0]+bx[1])*v-wh*hz-10;Y1=(bx[2]+bx[3])*v+14;W,H=int(X1-X0),int(Y1-Y0);can=np.zeros((H,W,3),np.uint8);can[:]=(16,14,17)
    pr=lambda x,y,h=0:((x-y)*u-X0,(x+y)*v-h*hz-Y0)
    mx0,my0=min(xs)-2,min(ys)-2;mw,mh=max(xs)-mx0+3,max(ys)-my0+3;mask=np.zeros((mh,mw),np.uint8)
    for x,y in C:mask[y-my0,x-mx0]=1
    px=np.arange(W,dtype=np.float32)+X0;py=np.arange(H,dtype=np.float32)+Y0;A=px/u;B=py/v
    wx=(A[None,:]+B[:,None])/2;wy=(B[:,None]-A[None,:])/2;ix=np.clip(np.floor(wx).astype(np.int32)-mx0,0,mw-1);iy=np.clip(np.floor(wy).astype(np.int32)-my0,0,mh-1);on=mask[iy,ix]>0
    if lookfile:
        F=tile(lookfile,0);Q=tile(lookfile,1);k=1024/9;tx=(np.mod(wx,9)*k).astype(np.int32)&1023;ty=(np.mod(wy,9)*k).astype(np.int32)&1023;fl=F[ty,tx]
        if F.max()<8:fl=np.full_like(fl,120)
        if Q.max()<8:Q=np.full_like(Q,120)
    else:fl=np.full((H,W,3),130,np.uint8);Q=np.full((1024,1024,3),150,np.uint8)
    lum=np.full((mh*4,mw*4),1.0,np.float32)
    can[on]=(fl[on].astype(np.float32)*tone[0]).astype(np.uint8)
    # 깔개·띠
    def warp(im,dst,g=1,a=1):
        h,w=im.shape[:2];d=np.float32(dst);x0,y0=np.floor(d.min(0)).astype(int);x1,y1=np.ceil(d.max(0)).astype(int)+1;x0,y0,x1,y1=max(0,x0),max(0,y0),min(W,x1),min(H,y1)
        if x1<=x0 or y1<=y0:return
        M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),d-np.float32([x0,y0]));o=cv2.warpPerspective(im,M,(x1-x0,y1-y0),flags=cv2.INTER_AREA if h*w>4*(x1-x0)*(y1-y0) else cv2.INTER_LINEAR)
        al=(o[...,3:].astype(np.float32)/255*a) if im.shape[2]==4 else cv2.warpPerspective(np.full((h,w),255,np.uint8),M,(x1-x0,y1-y0))[...,None].astype(np.float32)/255*a;t=can[y0:y1,x0:x1];t[:]=(t*(1-al)+o[...,:3].astype(np.float32)*g*al).astype(np.uint8)
    for d in sorted(z.d['decal'],key=lambda d:(d[5] if len(d)>5 else {}).get('z',0)):
        o=d[5] if len(d)>5 else {};p=url(d[0]);p=p if os.path.exists(p) else f'{DEC}/{os.path.basename(d[0])}'
        im=np.asarray(Image.open(p).convert('RGBA'));c=o.get('color',0xffffff);c=c if isinstance(c,int) else 0xffffff;im=im.copy();im[...,:3]=(im[...,:3]*np.array([(c>>16)&255,(c>>8)&255,c&255])/255).astype(np.uint8);x0,y0,x1,y1=d[1:5]
        if o.get('rep'):im=np.tile(im,(max(1,int(round(o['rep'][1]))),max(1,int(round(o['rep'][0]))),1))
        q4=[pr(x0,y0),pr(x1,y0),pr(x1,y1),pr(x0,y1)]
        if o.get('turn'):q4=[q4[1],q4[2],q4[3],q4[0]] if False else [pr(x0,y1),pr(x0,y0),pr(x1,y0),pr(x1,y1)]
        warp(im,q4,tone[0],o.get('a',1))
    for c,w,a,P,*t in z.d['line']+z.d.get('beam',[]):
        col=((c>>16)&255,(c>>8)&255,c&255);pts=np.array([pr(P[i],P[i+1]) for i in range(0,len(P),2)]);ov=can.copy();cv2.polylines(ov,[np.round(pts*16).astype(np.int32)],False,tuple(int(q*tone[0]*1.1) for q in col),max(1,int(round(w*u*1.1))),cv2.LINE_AA,4);can[:]=cv2.addWeighted(ov,a,can,1-a,0)
    sh=np.zeros((H,W),np.float32)
    for f in z.d['shade']+[[q[1]+b[0],q[2]+b[1],q[1]+b[2],q[2]+b[3],*b[4:5]] for q in z.d['props'] if not (len(q)>3 and q[3].get('up')) for b in [([g[1],g[0],g[3],g[2],*g[4:5]] if len(q)>3 and q[3].get('flip') else g) for g in footof(q[0])]]:
        e=.10;cv2.fillPoly(sh,[np.round(np.float32([pr(f[0]-e,f[1]-e),pr(f[2]+e,f[1]-e),pr(f[2]+e,f[3]+e),pr(f[0]-e,f[3]+e)])).astype(np.int32)],float(f[4] if len(f)>4 and f[4] is not None else 1),cv2.LINE_AA)
    sh=cv2.GaussianBlur(sh,(0,0),max(.6,.12*u))*.5;can[:]=(can*(1-sh[...,None])).astype(np.uint8)
    # 벽 + 조형물 차례대로
    items=[]
    segs={}
    for x,y in C:
        if (x,y-1) not in C:segs.setdefault(('h',y),[]).append(x)
        if (x-1,y) not in C:segs.setdefault(('v',x),[]).append(y)
    for (ax,n),L in segs.items():
        L=sorted(L);i=0
        while i<len(L):
            a=L[i];b=a+1;i+=1
            while i<len(L) and L[i]==b and b-a<4:b+=1;i+=1
            items.append(((a+b)/2+n-.6,'w',ax,n,a,b))
    front=[]
    for x,y in C:
        if (x,y+1) not in C:front.append((x+y+1.6,'f','h',y+1,x,x+1))
        if (x+1,y) not in C:front.append((x+y+1.6,'f','v',x+1,y,y+1))
    for i,q in enumerate(z.d['props']):
        o=q[3] if len(q)>3 else {};m=meta(q[0]);items.append((q[1]+q[2]+o.get('s',0)+(m['h']-m['oy'])/m['k']/17*.5,'p',i))
    for p in ppl:items.append((p[0]+p[1],'h',p))
    items+=front
    wk=1024/9;Hw=int(wh*wk)
    for it in sorted(items,key=lambda t:t[0]):
        if it[1]=='w':
            _,_,ax,n,a,b=it;c0=int((a%9)*wk);w=int((b-a)*wk);t=np.take(Q,np.arange(c0,c0+w)%1024,axis=1)[512-Hw:512] if Hw<=512 else Q[:512]
            warp(t,[pr(a,n,wh),pr(b,n,wh),pr(b,n),pr(a,n)] if ax=='h' else [pr(n,a,wh),pr(n,b,wh),pr(n,b),pr(n,a)],tone[1] if ax=='h' else tone[2])
        elif it[1]=='f':
            _,_,ax,n,a,b=it;P=[pr(a,n),pr(b,n)] if ax=='h' else [pr(n,a),pr(n,b)];cv2.line(can,tuple(int(round(q)) for q in P[0]),tuple(int(round(q)) for q in P[1]),(52,48,54),2,cv2.LINE_AA)
        elif it[1]=='h':
            x,y=pr(*it[2][:2]);cv2.rectangle(can,(int(x-7*s),int(y-1.6*hz)),(int(x+7*s),int(y)),(205,190,170),-1)
        else:
            q=z.d['props'][it[2]];o=q[3] if len(q)>3 else {};m=meta(q[0]);im=cv2.imread(f'{FIN}/{q[0]}.png',-1);n=m.get('anim');im=im[:,:im.shape[1]//n] if n else im;im=cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA);r=s/m['k'];ox=m['ox']
            if o.get('flip'):im=im[:,::-1];ox=im.shape[1]-ox
            w,h=max(1,int(round(im.shape[1]*r))),max(1,int(round(im.shape[0]*r)));im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA);x,y=pr(q[1],q[2],o.get('up',0)/41.64);x0,y0=int(round(x-ox*r)),int(round(y-m['oy']*r));a0,b0=max(0,x0),max(0,y0);a1,b1=min(W,x0+w),min(H,y0+h)
            if a1<=a0 or b1<=b0:continue
            t=im[b0-y0:b1-y0,a0-x0:a1-x0];al=t[...,3:].astype(np.float32)/255*o.get('a',1);d=can[b0:b1,a0:a1];d[:]=(d*(1-al)+t[...,:3].astype(np.float32)*.86*al).astype(np.uint8)
    if grid:
        for x in range(bx[0]//5*5,bx[2],5):
            for y in range(bx[1]//5*5,bx[3],5):
                if (x,y) in C:p=pr(x,y);cv2.circle(can,(int(p[0]),int(p[1])),2,(255,220,90),-1);cv2.putText(can,f'{x},{y}',(int(p[0])+3,int(p[1])+3),cv2.FONT_HERSHEY_SIMPLEX,.32,(255,230,120),1,cv2.LINE_AA)
        for b in z.boxes():
            P=np.round(np.float32([pr(b[0],b[1]),pr(b[2],b[1]),pr(b[2],b[3]),pr(b[0],b[3])])).astype(np.int32);cv2.polylines(can,[P],True,(255,90,90),1,cv2.LINE_AA)
    Image.fromarray(can).save(out,quality=qual);print(out,can.shape[1],can.shape[0]);return can
