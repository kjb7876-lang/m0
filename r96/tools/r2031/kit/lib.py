"""R1806 — 격자 조각마다 제 자리 그림을 따로 갖는 작은 모델 공방.
조각 = (줄 nv × 칸 nu) 격자. 그림 = 원화 재질 × 가장자리 빛 × 그늘(BVH) × 위쪽 빛 을 조각 그림에 바로 굽는다. 투명 칸은 쓰지 않는다(윤곽은 모두 면)."""
import sys,os,math,json,struct,io
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from PIL import Image
from kit import nz,smooth,cat,Rig,weights4
V=lambda *a:np.array(a,float)
X,Y,Z=V(1,0,0),V(0,1,0),V(0,0,1)
def mix(*a):
    o={}
    for w,q in a:
        for b,v in q.items():
            if w*v>1e-3:o[b]=o.get(b,0)+w*v
    return o
def ramp(x,pts):
    if x<=pts[0][0]:return {pts[0][1]:1.}
    for (a,p),(b,q) in zip(pts,pts[1:]):
        if x<=b:t=float(smooth((x-a)/(b-a)));return mix((1-t,{p:1.}),(t,{q:1.}))
    return {pts[-1][1]:1.}
class Model:
    def __init__(s,seed=7):s.parts=[];s.rs=np.random.RandomState(seed)
    def add(s,P,W,paint,out,wrap=False,dens=1.,tag='',cap=None,nb=0.,split=0):
        """P (nv,nu,3), W (nv,nu) dict 목록 또는 fn(p,i,j), out 바깥 방향 (nv,nu,3)"""
        P=np.asarray(P,float);nv,nu=P.shape[:2]
        if isinstance(W,dict):Wl=[[W]*nu for _ in range(nv)]
        elif getattr(W,'pos',0):Wl=[[W(P[i,j]) for j in range(nu)] for i in range(nv)]
        elif callable(W):Wl=[[W(P[i,j],i,j) for j in range(nu)] for i in range(nv)]
        else:Wl=W
        du=np.gradient(P,axis=1);dv=np.gradient(P,axis=0)
        if wrap:du[:,0]=du[:,-1]=(P[:,1]-P[:,-2])/2
        N=np.cross(du,dv);
        bad=np.linalg.norm(N,axis=2)<1e-12;out=np.broadcast_to(np.asarray(out,float),P.shape);sg=np.sign((N*out).sum());flip=sg<0
        if flip:N=-N
        N=np.where(bad[...,None],out,N);N=nz(N)
        if nb:N=nz(N*(1-nb)+nz(out)*nb)
        s.parts.append(dict(P=P,N=N,W=Wl,paint=paint,flip=flip,dens=dens,tag=tag,wrap=wrap));return len(s.parts)-1
    def tris(s):return sum((p['P'].shape[0]-1)*(p['P'].shape[1]-1)*2 for p in s.parts)
    def mesh(s):
        Ps=[];Ns=[];Fs=[];o=0
        for p in s.parts:
            nv,nu=p['P'].shape[:2];i=np.arange(nv*nu).reshape(nv,nu);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel()
            # du × dv 가 바깥이면 (a,b,c)
            f=np.vstack([np.stack([a,b,c],1),np.stack([b,d,c],1)])
            if p['flip']:f=f[:,[0,2,1]]
            Ps.append(p['P'].reshape(-1,3));Ns.append(p['N'].reshape(-1,3));q=Ps[-1][f];ar=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1);f=f[ar>1e-9];p['F']=f+o;Fs.append(f+o);p['o']=o;o+=nv*nu
        return np.vstack(Ps),np.vstack(Ns),np.vstack(Fs)
# ---------- 조각 모양 ----------
def frames(path,up=None):
    T=nz(np.gradient(path,axis=0));u=up if up is not None else (Y if abs(T[0]@Y)<.9 else X);A=[];U=[]
    for t in T:a=nz(np.cross(t,u));u=np.cross(a,t);A.append(a);U.append(u)
    return T,np.array(A),np.array(U)
def tube(M,ctrl,rad,W,paint,nu=6,nv=12,up=None,flat=1.,tag='tube',dens=1.,bump=None,tip=None):
    """ctrl 조종점, rad 반지름 목록, W(t)→무게, tip: 끝을 둥글게 닫는다"""
    t=np.linspace(0,len(ctrl)-1,nv);path=cat(np.asarray(ctrl,float),t);r=np.interp(np.linspace(0,1,nv),np.linspace(0,1,len(rad)),rad)
    if tip:  # 뭉툭한 끝
        d=nz(path[-1]-path[-2]);R=r[-1];k=3;path=np.vstack([path]+[path[-1]+d*R*math.sin(a)*tip for a in (.7,1.2,1.5708)]);r=np.r_[r,R*math.cos(.7),R*math.cos(1.2),R*.02];nv+=k
    T,A,U=frames(path,up);th=np.linspace(0,2*np.pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i in range(nv):
        d=np.outer(np.cos(th),A[i])+np.outer(np.sin(th),U[i])*flat;k=1. if bump is None else bump(th,i/(nv-1));P[i]=path[i]+d*(r[i]*k)[:,None] if np.ndim(k) else path[i]+d*r[i]*k;O[i]=d
    P[:,-1]=P[:,0];Wl=[[W(min(1.,i/(nv-1)))]*(nu+1) for i in range(nv)]
    return M.add(P,Wl,paint,O,True,dens,tag)
def loft(M,rings,W,paint,nu=12,nv=None,arc=None,disp=None,tag='loft',dens=1.,axes=None):
    """rings [(중심,가로반폭,앞뒤반폭,가로축,앞축)] 위→아래, 각 0 = 앞"""
    n=len(rings);nv=nv or n*2-1;t=np.linspace(0,n-1,nv);C=cat([r[0] for r in rings],t);R=np.maximum(cat([[r[1],r[2]] for r in rings],t),.001);AX=nz(cat([r[3] for r in rings],t));AY=nz(cat([r[4] for r in rings],t))
    lo,hi=arc or (-np.pi,np.pi);th=np.linspace(lo,hi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i in range(nv):
        k=1. if disp is None else disp(th,i/(nv-1));o=np.outer(np.sin(th)*R[i,0]*k,AX[i])+np.outer(np.cos(th)*R[i,1]*k,AY[i]);P[i]=C[i]+o;O[i]=o
    if arc is None:P[:,-1]=P[:,0]
    Wl=[[W(i/(nv-1)) if callable(W) else W]*(nu+1) for i in range(nv)]
    return M.add(P,Wl,paint,O,arc is None,dens,tag)
def sheet(M,C,Xd,Nn,hl,hr,W,paint,nc=3,bulge=.12,tag='sheet',dens=1.,nb=.0):
    """얇은 판: 가운데 줄 C[k], 가로 Xd[k], 바깥 Nn[k], 왼/오른 반폭"""
    k=len(C);C=np.asarray(C,float);Xd=nz(np.broadcast_to(Xd,(k,3)));Nn=nz(np.broadcast_to(Nn,(k,3)));u=np.linspace(-1,1,nc);P=np.zeros((k,nc,3))
    for i in range(k):
        w=np.where(u<0,-u*-hl[i],u*hr[i]);P[i]=C[i]+np.outer(w,Xd[i])-np.outer(bulge*(hl[i]+hr[i])*u*u,Nn[i])
    Wl=[[W(i/(k-1)) if callable(W) else W]*nc for i in range(k)]
    return M.add(P,Wl,paint,np.repeat(Nn[:,None],nc,1),False,dens,tag,nb=nb)
# ---------- 물감 ----------
class Paint:
    """name 재질, len_ 재질 한 장이 덮는 길이(m), wid 한 장이 덮는 폭. around: 둘레를 거울로 감는다. rim: 아래(끝)·옆 가장자리 빛"""
    def __init__(s,names,len_=.3,wid=.1,around=0,rim=0.,rimw=.012,side=0.,gain=1.,sat=1.,tint=(1,1,1),grain=.12,line=0.,crack=0.,cell=.05,dirt=0.,ao=1.,fn=None,vdark=None,top=1.):
        s.__dict__.update(locals());s.names=names if isinstance(names,(list,tuple)) else [names]
    def make(s,H,W,hm,wm,SW,rs):
        """H×W 화소, hm×wm 미터"""
        c=SW[s.names[rs.randint(len(s.names))]].astype(np.float32);h,w=c.shape[:2]
        v=(np.arange(H)+.5)/H*hm/s.len_+rs.rand()*(2 if hm<s.len_*1.3 else 1);u=(np.arange(W)+.5)/W
        u=(1-np.abs(((u*2*s.around)%2)-1)) if s.around else u*wm/s.wid+rs.rand()*2
        if not s.around and wm<=s.wid*1.02:u=(np.arange(W)+.5)/W*min(1.,wm/s.wid)+rs.rand()*max(0,1-wm/s.wid)
        tri=lambda a:1-np.abs((a%2)-1)
        mx=np.tile((tri(u)*(w-1))[None],(H,1)).astype(np.float32);my=np.tile((tri(v)*(h-1))[:,None],(1,W)).astype(np.float32)
        mx+=cv2.GaussianBlur(rs.normal(size=(H,W)).astype(np.float32),(0,0),9)*w*.35
        sc=(h*hm/s.len_)/H
        if sc>1.3:c=cv2.GaussianBlur(c,(0,0),sc*.45)
        o=cv2.remap(c,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
        if s.grain:
            n=cv2.GaussianBlur(rs.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=.7,sigmaY=5);n/=n.std()+1e-6;o=o*(1+s.grain*n[...,None])
        if s.line:
            q=np.zeros((H,W),np.float32)
            for sx,sy,k in ((1.3,14,1.),(2.6,26,.8)):
                n=cv2.GaussianBlur(rs.normal(size=(H,W*1)).astype(np.float32),(0,0),sigmaX=sx,sigmaY=sy);n/=n.std()+1e-6;wv=(cv2.GaussianBlur(rs.normal(size=(H,1)).astype(np.float32),(0,0),sigmaX=.01,sigmaY=18));wv=wv/(np.abs(wv).max()+1e-6)*sx*3
                n=cv2.remap(n,(np.arange(W)[None]+wv).astype(np.float32),np.repeat(np.arange(H,dtype=np.float32)[:,None],W,1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);q+=k*(np.exp(-(n/.34)**2)*-1.+.42*np.clip(n-.6,0,1.4))
            o=o*(1+s.line*q[...,None])
        if s.crack:   # 갈라진 쇠: 칸마다 밝기가 조금 다르고 금 아래쪽 모서리가 빛난다
            k=max(3,int(hm*wm/s.cell**2*1.3)+2);q=np.stack([rs.rand(k)*(wm*1.2)-wm*.1,rs.rand(k)*(hm*1.2)-hm*.1],1);yy_,xx_=np.mgrid[0:H,0:W].astype(np.float32);wb=cv2.GaussianBlur(rs.normal(size=(H,W,2)).astype(np.float32),(0,0),3)*.045
            px=(xx_+.5)/W*wm+wb[...,0];py=(yy_+.5)/H*hm+wb[...,1];d=np.sqrt((px[...,None]-q[:,0])**2+(py[...,None]-q[:,1])**2);ii=np.argsort(d,-1)[...,:2];d=np.take_along_axis(d,ii,-1);e=(d[...,1]-d[...,0]);pxm=hm/H;ln=np.exp(-(e/(pxm*1.5))**2);ln=ln*(rs.rand(k)[ii[...,0]]*rs.rand(k)[ii[...,1]]>.12);hi=np.roll(ln,(-1,-1),(0,1))-ln
            tone=(rs.rand(k)*.26-.13)[ii[...,0]]+(py-q[ii[...,0],1])/s.cell*-.10;o=o*(1+s.crack*(tone-.62*ln+.42*np.clip(hi,0,1)))[...,None]
        l=(o@np.array([.3,.59,.11],np.float32))[...,None];o=(l+(o-l)*s.sat)*s.gain*np.array(s.tint,np.float32)
        yy=(H-1-np.arange(H)+.5)/H*hm;xx=np.minimum(np.arange(W)+.5,W-np.arange(W)-.5)/W*wm
        if s.rim:
            j=cv2.GaussianBlur(rs.normal(size=(1,W)).astype(np.float32),(0,0),3)[0];d=np.repeat(yy[:,None],W,1)
            if s.side:d=np.minimum(d,xx[None]/s.side)
            d=d*(1+.5*j/(np.abs(j).max()+1e-6));k=np.exp(-(d/s.rimw)**2);dk=np.exp(-((d-s.rimw*2.3)/(s.rimw*.9))**2);o=o*(1-.30*s.rim*dk[...,None]);o=o+(np.array([205,196,188.],np.float32)-o)*(k*s.rim)[...,None]
        if s.vdark is not None:o=o*np.interp(np.linspace(0,1,H),np.linspace(0,1,len(s.vdark)),s.vdark)[:,None,None]
        if s.fn:o=s.fn(o,H,W,hm,wm,rs)
        return np.clip(o,0,255)
def ao_bake(P,N,F,rays=44,far=.34,seed=3):
    import bpy;from mathutils.bvhtree import BVHTree;from mathutils import Vector
    B=BVHTree.FromPolygons([tuple(p) for p in P],[tuple(int(i) for i in f) for f in F]);rs=np.random.RandomState(seed);D=nz(rs.normal(size=(rays*2,3)));Dv=[Vector(d) for d in D];o=np.ones(len(P))
    w=np.clip(D@nz(V(-.15,.95,.35)),-.3,1)*.5+.6
    for i in range(len(P)):
        n=N[i];g=D@n;q=Vector(P[i]+n*.007);a=b=0.
        for j in np.where(g>.1)[0]:
            ww=w[j]*g[j];b+=ww;h=B.ray_cast(q,Dv[j],far)[3];a+=ww if h is None else ww*min(1,h/far)**.7*.8
        o[i]=a/(b+1e-9)
    return o
def build_atlas(M,SW,size=(1024,1024),pad=3,aok=(.40,1.18,1.10),seed=11,key=nz(V(-.35,.80,.50)),ao=None,gain=1.):
    """조각을 채우고 굽는다 → 그림, 조각별 uv"""
    W,H=size;ms=[]
    for p in M.parts:
        P=p['P'];hm=np.linalg.norm(np.diff(P,axis=0),axis=2).sum(0).mean();wm=np.linalg.norm(np.diff(P,axis=1),axis=2).sum(1);wm=max(wm.max()*.85,wm.mean());ms.append((hm,wm))
    def layout(D):
        it=sorted(((max(6,int(round(hm*D*p['dens']))),max(6,int(round(wm*D*p['dens']))),i) for i,((hm,wm),p) in enumerate(zip(ms,M.parts))),key=lambda t:-t[0]);x=y=sh=0;box={}
        for h,w,i in it:
            r=False
            if h>H-2*pad:return None
            if x+w+2*pad>W:x=0;y+=sh;sh=0
            if y+h+2*pad>H or w+2*pad>W:return None
            box[i]=(x+pad,y+pad,w,h);x+=w+2*pad;sh=max(sh,h+2*pad)
        return box
    lo,hi=50.,900.
    for _ in range(20):
        m=(lo+hi)/2
        if layout(m):lo=m
        else:hi=m
    box=layout(lo);im=np.zeros((H,W,3),np.uint8);rs=np.random.RandomState(seed)
    for i,p in enumerate(M.parts):
        x,y,w,h=box[i];hm,wm=ms[i];pt=p['paint'];c=pt.make(h,w,hm,wm,SW,rs);nv,nu=p['P'].shape[:2]
        a=ao[p['o']:p['o']+nv*nu].reshape(nv,nu);l=.90+.30*np.clip(p['N']@key,-.6,1)
        sh=aok[0]+(1-aok[0])*np.clip(a*aok[1],0,1)**aok[2];sh=1-(1-sh)*pt.ao
        g=(sh*(1+(l-1)*pt.top)).astype(np.float32)
        yy=((np.arange(h)+.5)/h*(nv-1)).astype(np.float32);xx=((np.arange(w)+.5)/w*(nu-1)).astype(np.float32);G=cv2.remap(g,np.tile(xx[None],(h,1)),np.tile(yy[:,None],(1,w)),cv2.INTER_LINEAR)
        c=np.clip(c*G[...,None]*gain,0,255).astype(np.uint8);im[y-pad:y+h+pad,x-pad:x+w+pad]=np.pad(c,((pad,pad),(pad,pad),(0,0)),mode='edge')
        s,t=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv));e=.35;p['UV']=np.stack([(x+e+s*(w-2*e))/W,(y+e+t*(h-2*e))/H],-1)
    return im,lo,box
def untone(im,light=(1.30,1.21,1.10),ct=1.22,br=1.2,sat=.9):
    """칠한 색이 게임 색조(R1410: 채도 .9 → ×1.2 → 대비 1.22)와 빛을 거친 뒤 그대로 보이도록 거꾸로 푼다"""
    f=im.astype(np.float32)/255;f=((f-.5)/ct+.5)/br;l=(f@np.array([.2126,.7152,.0722],np.float32))[...,None];f=np.clip(l+(f-l)/sat,0,1);lin=np.where(f<=.04045,f/12.92,((f+.055)/1.055)**2.4)/np.array(light,np.float32);f=np.where(lin<=.0031308,lin*12.92,1.055*np.maximum(lin,1e-9)**(1/2.4)-.055);return (np.clip(f,0,1)*255+.5).astype(np.uint8)
def write_glb(path,rig,M,P,N,F,img,clips=None,name='body',shift=0.,emi=None):
    ix=rig.idx();Wt=[w for p in M.parts for r in p['W'] for w in r];j,w=weights4(Wt,ix);UV=np.vstack([p['UV'].reshape(-1,2) for p in M.parts]);bv=[];acc=[];blob=bytearray()
    def buf(b,t=None):
        while len(blob)%4:blob.append(0)
        o=len(blob);blob.extend(b);v={'buffer':0,'byteOffset':o,'byteLength':len(b)}
        if t:v['target']=t
        bv.append(v);return len(bv)-1
    def ac(a,ct,ty,t=None,mm=False):
        d={'bufferView':buf(a.tobytes(),t),'componentType':ct,'count':len(a),'type':ty}
        if mm:d['min']=np.atleast_1d(a.min(0)).tolist();d['max']=np.atleast_1d(a.max(0)).tolist()
        acc.append(d);return len(acc)-1
    at={'POSITION':ac(P.astype(np.float32),5126,'VEC3',34962,True),'NORMAL':ac(N.astype(np.float32),5126,'VEC3',34962),'TEXCOORD_0':ac(UV.astype(np.float32),5126,'VEC2',34962),'JOINTS_0':ac(j,5121,'VEC4',34962),'WEIGHTS_0':ac(w.astype(np.float32),5126,'VEC4',34962)}
    big=len(P)>65535;idx=ac(F.astype(np.uint32 if big else np.uint16).ravel(),5125 if big else 5123,'SCALAR',34963);nodes=[];kids={n:[] for n in rig.order}
    for n in rig.order:
        if rig.P[n]:kids[rig.P[n]].append(ix[n])
    for n in rig.order:
        p=rig.J[n]-(rig.J[rig.P[n]] if rig.P[n] else 0);p=p if rig.P[n] else p+V(0,0,shift);d={'name':n,'translation':[float(x) for x in p]}   # shift = 서 있는 자리를 몸의 어디에 둘지(앞뒤)
        if kids[n]:d['children']=kids[n]
        nodes.append(d)
    ibm=np.zeros((len(ix),4,4),np.float32)
    for n,i in ix.items():ibm[i]=np.eye(4);ibm[i][3,:3]=-rig.J[n]
    sk={'joints':list(range(len(ix))),'inverseBindMatrices':ac(ibm.reshape(-1,16),5126,'MAT4'),'skeleton':0};nodes.append({'name':name,'mesh':0,'skin':0})
    b=io.BytesIO();Image.fromarray(img).save(b,'PNG',compress_level=6)
    g={'asset':{'version':'2.0','generator':'StoryWorld R1806'},'scene':0,'scenes':[{'nodes':[ix[n] for n in rig.order if rig.P[n] is None]+[len(ix)]}],'nodes':nodes,'skins':[sk],'meshes':[{'name':name,'primitives':[{'attributes':at,'indices':idx,'material':0}]}],
       'materials':[{'name':'paint','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.88}}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':buf(b.getvalue()),'mimeType':'image/png'}]}
    if emi is not None:   # 스스로 빛나는 조각이 있는 몹: 그림 전체의 빛 세기 지도
        b=io.BytesIO();Image.fromarray(emi).save(b,'PNG',compress_level=6);g['images'].append({'bufferView':buf(b.getvalue()),'mimeType':'image/png'});g['textures'].append({'source':1,'sampler':0});g['materials'][0].update(emissiveTexture={'index':1},emissiveFactor=[1,1,1])
    if clips:
        g['animations']=[]
        for nm,(tt,tr) in clips.items():
            ch=[];sm=[];ti=ac(np.asarray(tt,np.float32),5126,'SCALAR',mm=True)
            for bn,(T,Q) in tr.items():
                if Q is not None:sm.append({'input':ti,'output':ac(np.asarray(Q,np.float32),5126,'VEC4'),'interpolation':'LINEAR'});ch.append({'sampler':len(sm)-1,'target':{'node':ix[bn],'path':'rotation'}})
                if T is not None:sm.append({'input':ti,'output':ac(np.asarray(T,np.float32),5126,'VEC3'),'interpolation':'LINEAR'});ch.append({'sampler':len(sm)-1,'target':{'node':ix[bn],'path':'translation'}})
            g['animations'].append({'name':nm,'channels':ch,'samplers':sm})
    g['bufferViews']=bv;g['accessors']=acc
    while len(blob)%4:blob.append(0)
    g['buffers']=[{'byteLength':len(blob)}];js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    with open(path,'wb') as f:f.write(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+bytes(blob))
    return len(P),len(F),len(ix)
