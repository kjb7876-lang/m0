"""2부 보스 공용 틀 — 원화 한 장을 '겹치는 것만' 잘라 통째로 뼈대에 단다.
앞선 보스들은 팔다리를 마디마다 잘라 이음매가 깎였다. 여기서는 몸은 한 장으로 두고 뼈마다 무게를 부드럽게 섞어 휘게 하며, 몸 위를 지나가는 팔·칼·다리만 떼고 그 밑은 같은 원화 결로 메운다.
보스마다 conf.py 하나: ART(원화 → 자·관절·씨앗·조각), RIG(뼈), CH(사슬), 동작은 mo.py."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/kn4','/tmp/b2/lib']
from card import *
from piece import *
import os,io,json,time,hashlib,pickle,importlib.util,inspect
cv2.setNumThreads(1)
def conf(n):
    s=importlib.util.spec_from_file_location(f'conf{n}',f'/tmp/b2/{n}/conf.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m);m.N=n;m.DIR=f'/tmp/b2/{n}';os.makedirs(m.DIR+'/cache',exist_ok=True);return m
def h5(*a):return hashlib.md5(repr(a).encode()).hexdigest()[:12]
_pic={}
def pic(c,v):
    k=(c.N,v)
    if k not in _pic:
        f=c.ART[v].get('img',v);_pic[k]=load(f'{c.DIR}/art/{f}.png')
    return _pic[k]
def imgkey(c,v):f=f"{c.DIR}/art/{c.ART[v].get('img',v)}.png";return hashlib.md5(open(f,'rb').read()).hexdigest()[:10]
def seeds(c,v):
    """손으로 적은 씨앗 + 관절을 따라 저절로 그은 씨앗(AUTO 에 적은 부위만)"""
    A=c.ART[v];S={k:list(q) for k,q in A.get('SEG',{}).items()};J=A['J'];q=A['PX']/400
    for part,spec in A.get('AUTO',{}).items():
        for (a,b,r) in spec:   # 관절 이름 둘(또는 자리)과 반지름(PX 400 기준)
            P=lambda x:np.array(J[x] if isinstance(x,str) else x,float);p0,p1=P(a),P(b);S.setdefault(part,[]).append(([tuple(p0+(p1-p0)*.12),tuple(p0+(p1-p0)*.88)],max(2,r*q)))
    return S
def lab(c,v):
    S=seeds(c,v);f=f"{c.DIR}/cache/lab_{v}_{h5(imgkey(c,v),sorted(S.items()))}.npz"
    if not os.path.exists(f):n,l=split(pic(c,v),S);l=tidy(l,len(n));np.savez(f,n=n,l=l)
    z=np.load(f);n,l=[str(x) for x in z['n']],z['l'].astype(np.int32)
    xm=c.xmask(v) if hasattr(c,'xmask') else None      # 정확히 아는 군더더기 자리(되풀이되는 장식)는 가림막으로 떼고 'x' 로 둔다
    if xm is not None:
        if 'x' not in n:n.append('x')
        l=l.copy();l[xm&(l>=0)]=n.index('x')
    return n,l
def part(L,names):
    n,l=L;m=np.zeros(l.shape,bool)
    for x in names:
        if x in n:m|=l==n.index(x)
    return m
def ell(e):return cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1))
def closing(m,e):return cv2.morphologyEx(np.pad(m,e*2).astype(np.uint8),cv2.MORPH_CLOSE,ell(e))[2*e:-2*e,2*e:-2*e]>0
CODE=open('/tmp/pup/piece.py','rb').read()+open('/tmp/pup/gcut.py','rb').read()
def big(m,k=.02,lo=300):
    """큰 덩어리만(떨어진 부스러기 버리기)"""
    l,n=cc(m,np.ones((3,3)))
    if n<2:return m
    z=np.bincount(l.ravel());z[0]=0;return np.isin(l,np.where(z>=max(lo,z.max()*k))[0])
def one(q):
    n,v,k=q;c=conf(n);A=c.ART[v];name,own_,W,z,o=(*A['PC'][k],{})[:5] if len(A['PC'][k])<5 else A['PC'][k];o=dict(o)
    L=lab(c,v);key=h5(CODE,'v6',name,own_,sorted((a,b) for a,b in o.items() if a not in PLATE),A['PX'],imgkey(c,v),hashlib.md5(L[1].tobytes()).hexdigest());f=f'{c.DIR}/cache/pc_{name}_{v}_{key}.pkl'
    if os.path.exists(f):return f'{name}_{v}',pickle.load(open(f,'rb'))
    for a in PLATE:o.pop(a,None)
    r=A['PX']/400;own=part(L,own_);fb=o.pop('fillby',None);e=int(o.pop('e',34)*r);bs=o.pop('base',None);er=o.pop('erode',0)
    if er:own=cv2.erode(own.astype(np.uint8),ell(int(er)))>0
    H_=np.zeros(own.shape,bool)
    for P in o.pop('hull',()):H_|=poly(P,own.shape)>.5      # 가려진 자리를 직접 정한 다각형(이은 뒤의 덩어리로 부스러기를 가린다)
    for P in o.get('drop',()):own=own&(poly(P,own.shape)<.5)
    for P in o.pop('keepin',()):own=own&(poly(P,own.shape)>.5)      # 이 다각형 안만(한 부위에서 손만 떼어 다른 원화에 빌려줄 때)
    op=o.pop('open',0)
    if op:   # 실처럼 가는 부스러기(고리의 끈, 삐침)를 떼되 가늘어지는 끝은 남긴다
        w_=own|H_;q_=cv2.morphologyEx(w_.astype(np.uint8),cv2.MORPH_OPEN,ell(op))>0;q_=big(q_,.004,120);own=own&(edt(~q_)<=op*.8+1.6)
    if o.pop('big',1):own=own&big(own|H_)
    o['keep']=[*o.get('keep',()),[(-9,-9),(9999,-9),(9999,9999),(-9,9999)]]
    m=dict(PX=A['PX'],R=o.pop('R',60)*r,D=o.pop('D',.08),dark=o.pop('dark',.62),fade=26*r+6,q=1,sat0=1.,desat=.06,inner=1)
    if fb:
        F=part(L,fb);w=(edt(~F)<=2.5*r+1) if o.pop('clear',1) else F;own=own&~w if o.pop('cut',1) else own;own_s=own if bs is None else own|part(L,bs);m['hole']=closing(own_s,e)&w
    if H_.any():m['hole']=(m['hole'] if 'hole' in m else np.zeros(own.shape,bool))|(H_&~own)
    m.update(o);p=make(pic(c,v),own,name=f'{name}_{v}',**m);pickle.dump(p,open(f,'wb'));return f'{name}_{v}',p
PLATE=('gs','p','eps','rel','rad','fz','tint','zs','lift','off','scale','kh','slot','bones2')
def pieces(c,vs=None):
    from multiprocessing import Pool
    for v in (vs or c.ART):lab(c,v)
    Q=[(c.N,v,k) for v in (vs or c.ART) for k in range(len(c.ART[v]['PC']))]
    with Pool(int(os.environ.get('NP','4'))) as p:return dict(p.imap_unordered(one,Q,chunksize=1))
def segview(c,vs,out,z=1.,H=900):
    """나눈 결과를 눈으로 보기"""
    T=[]
    for v in vs:
        n,l=lab(c,v);a=pic(c,v).copy();ys,xs=np.where(a[...,3]>40);b=(max(0,xs.min()-8),max(0,ys.min()-8),min(1024,xs.max()+9),min(1024,ys.max()+9));f=f'/tmp/b2/look/_s{sys.argv[1] if len(sys.argv)>1 else 0}{v}.jpg';paint(a,l,f,n,z=H/(b[3]-b[1]),parts={**{q:[([(8,8)],1)] for q in n},**seeds(c,v)},crop=b,k=.38);T.append(Image.open(f).convert('RGB'))
    o=Image.new('RGB',(sum(t.width+4 for t in T),max(t.height for t in T)));x=0
    for t in T:o.paste(t,(x,0));x+=t.width+4
    o.save(out,quality=88);print(o.size)
# ================= 뼈대 =================
HUM=[('hips','root','hip','waist'),('spine','hips','waist','belly'),('chest','spine','belly','chest'),('neck','chest','chest','neck'),('head','neck','neck','top'),
 ('armR','chest','shR','elR'),('foreR','armR','elR','wrR'),('handR','foreR','wrR','tpR'),('armL','chest','shL','elL'),('foreL','armL','elL','wrL'),('handL','foreL','wrL','tpL')]
LEG=[('thR','hips','hpR','knR'),('shR','thR','knR','anR'),('ftR','shR','anR','toR'),('thL','hips','hpL','knL'),('shL','thL','knL','anL'),('ftL','shL','anL','toL')]
WPN=[('wpn','handR','gr','tip')]
class Build:
    def __init__(s,c):
        s.c=c;s.t0=time.time();A=c.ART;s.J=J=A['S']['J'];s.VW={v:View(a['PX'],a['cx'],a['gy']) for v,a in A.items()};s.at=Atlas(2048,getattr(c,'ATH',2048),3);s.C=C=Card(s.VW,s.at);R=C.R
        R.add('root',np.zeros(3),np.array([0,.2,0.]));C.pt['S']['root']=(np.zeros(2),np.array([0,.2]))
        for n,p,a,b in c.RIG:C.bone(n,J[a],J[b],p)
        if any(p=='sk' for p,_ in c.CH.values()):C.bone('sk',J['hip'],(J['hip'][0],J['hip'][1]+50),'hips')
        for n,(p,k) in c.CH.items():C.chain(n,J[n],p,seg=k)
        for v in A:
            if v!='S':s.pose(v)
        s.slot={v:a.get('slot',i+1) for i,(v,a) in enumerate(A.items())}
    def pose(s,v):
        c=s.c;j=c.ART[v]['J'];C=s.C;C.pt[v]['root']=(np.zeros(2),np.array([0,.2]));o={n:(j[a],j[b]) for n,p,a,b in c.RIG if a in j and b in j}
        if 'sk' in C.R.J:h=np.array(j['hip'],float);d=h-np.array(j['waist'],float);d/=np.linalg.norm(d);o['sk']=(tuple(h),tuple(h+d*50*c.ART[v]['PX']/400))
        for n in c.CH:
            if n in j:o[n]=j[n]
        C.paint(v,**o)
    def W(s,L):
        if isinstance(L,dict):return L
        o=[]
        for n in L:o+=s.C.pc.get(n,[n])
        return o
    def art(s,D,scale,lift=None,sat=1.):
        C=s.C;C.put(D,scale);s.at.pack();H=int(math.ceil((s.at.used+4)/64)*64);s.at.im=s.at.im[:H];s.at.H=H
        if lift:s.at.im=lifted(s.at.im,*lift)
        if sat!=1:g=(s.at.im[...,:3].astype(np.float32)@np.array([.30,.59,.11],np.float32))[...,None];s.at.im[...,:3]=np.clip(g+(s.at.im[...,:3]-g)*sat,0,255).astype(np.uint8)
        print('그림판',s.at.W,s.at.H,round(time.time()-s.t0,1),'초')
    def chip(s,n,v,P,h,rot=0):
        """떨어지는 조각(나무껍질, 유리, 종이…): 원화 v 의 다각형 P 를 떠 그림판에 넣는다. h 는 게임 속 길이(m)"""
        a=pic(s.c,v);m=poly(P,a.shape[:2])*a[...,3]/255;ys,xs=np.where(m>.05);y0,y1,x0,x1=max(ys.min()-3,0),ys.max()+4,max(xs.min()-3,0),xs.max()+4;r=a[y0:y1,x0:x1,:3];m=m[y0:y1,x0:x1]
        if rot:k=int(rot//90)%4;r=np.rot90(r,k);m=np.rot90(m,k)
        s.at.put(n,np.clip(r,0,255).astype(np.uint8),m);s.FE=getattr(s,'FE',{});s.FE[n]=(m.shape,h)
    def feathers(s):return [[*r4([*s.at.uv(n,0.,0.),*s.at.uv(n,1.,1.)]),round(m[1]/m[0],3),round(h/.52,3)] for n,(m,h) in getattr(s,'FE',{}).items()]
    def suits(s,skip=()):
        for v,a in s.c.ART.items():
            for n,src,pt,z,o in a.get('BOR',()):      # 다른 원화의 조각을 빌려 단다: (조각 이름, 그 원화, {뼈:(그 원화에서의 두 점)}, 깊이, 값)
                w=f'{v}<{n}_{src}';b=s.c.ART[src];s.VW[w]=View(b['PX']*o.get('k',1.),b['cx'],b['gy']);C=s.C;C.V[w]=s.VW[w];C.pt[w]={};C.paint(w,**pt);s.C.plate(f'{n}_{src}',w,o.get('slot',s.slot[v]),z,s.W(list(pt)) if len(pt)>1 else {list(pt)[0]:1},**{**dict(rel=4,p=4,eps=9,gs=24),**{x:y for x,y in o.items() if x in PLATE and x!='slot'}})
            for q in a['PC']:
                n,_,W,z=q[:4];o=dict(q[4]) if len(q)>4 else {}
                if n in skip or n[0]=='!':continue
                k={x:o[x] for x in PLATE if x in o and x not in('scale','slot')};k.setdefault('gs',22*a['PX']/400+2);s.C.plate(f'{n}_{v}',v,o.get('slot',s.slot[v]),z,s.W(W),**{**dict(rel=4,p=4,eps=9),**k})
def lifted(im,g=.90,top=1.4):
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.05)/.08,0,1);o=im.copy();o[...,:3]=np.clip(c*k[...,None]*255+.5,0,255).astype(im.dtype);return o
r4=lambda a:[round(float(x),4) for x in a]
def save(b,clips,meta,chains,X,shade=.72):
    """chains: {사슬 이름: 물리 값}. X: 게임에 넘길 정보에 더할 것"""
    C=b.C;R=C.R;c=b.c;P9,N,U,T,W,F=C.M.arrays()
    for ti in C.M.TI:ti[:,:3]=np.clip(ti[:,:3]*shade,0,1)
    C.M.SET=np.concatenate(C.M.slot);C.M.GLOW=np.zeros(len(P9));CH=[dict(b=C.pc[n],**q) for n,q in chains.items()];ix={n:i for i,n in enumerate(chains)}
    RS={v:C.rests(v,CH) for v in c.ART};rings=X.pop('rings',[]);card=X.pop('card',{})
    for cl in meta.values():
        if 'bend' in cl:cl['bend']={str(ix[k]):v for k,v in cl['bend'].items()}
    Y=dict(clips=meta,chains=CH,tails={n:r4(R.T[n]-R.J[n]) for q in CH for n in q['b']},rings=[dict(c=[ix[n] for n in q.pop('c')],**q) for q in [dict(x) for x in rings]],cols=[],card=dict(rest=RS,**card),paint=dict(puppet=1,card=1),**X)
    if getattr(b,'FE',None):Y.setdefault('feathers',b.feathers())
    Y.setdefault('reach',{n:r4(R.T[n]-R.J[n]) for n in ('handR','handL','wpn') if n in R.J})
    q=io.BytesIO();Image.fromarray(b.at.im).save(q,'PNG',compress_level=1);Image.fromarray(b.at.im).save(c.DIR+'/atlas.png',compress_level=1);os.makedirs(c.DIR+'/out',exist_ok=True);json.dump(C.M.tag,open(c.DIR+'/tags.json','w'));print(glb(c.DIR+'/out/root.glb',R,C.M,q.getvalue(),clips,Y),'꼭짓점·면·뼈',round(time.time()-b.t0,1),'초')
