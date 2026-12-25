"""상아빛 몸 + 웃는 가면 + 환도 → 그늘 굽기 → GLB(동작은 motion91)"""
import sys,os,io;sys.path[:0]=['/tmp/s91','/tmp/s98','/tmp/h3','/tmp/kn4']
from body91 import *
from voxao import vox_ao
import paint91,hashlib
AW,AH=2560,2048
def atlas():
    """왼쪽 2048 칸 = 몸, 오른쪽 512 칸 = 칼(위)과 가면(아래)"""
    k='/tmp/s91/atlas.npy'
    if os.path.exists(k) and not os.environ.get('REPAINT'):return np.load(k)
    im=np.asarray(TEX);N0=kit.normals(V,F);m=bake(V,F,UV[F],N0,2048,'/tmp/s91/map.npz');a=paint91.paint(m,im,fc)
    A=np.zeros((AH,AW,3),np.uint8);A[:]=(90,84,78);A[:,:2048]=a;sw=Image.open('/tmp/s91/sword/0_tex.webp').convert('RGB').resize((512,512),Image.LANCZOS);A[:512,2048:]=np.asarray(sw);A[520:520+640,2048:2560]=np.asarray(Image.fromarray(paint91.mask(512,640)));np.save(k,A);return A
png=atlas()
uvb=UV*np.array([2048/AW,1.])
# ---------- 칼 ----------
def sword():
    d='/tmp/s91/sword/';g=lambda n,k,t=np.float32:np.fromfile(d+n+'.bin',t).reshape(-1,k);P=g('0_POSITION',3).astype(float);N=nz(g('0_NORMAL',3).astype(float));U=g('0_TEXCOORD_0',2).astype(float);f=np.fromfile(d+'0_idx.bin',np.uint32).reshape(-1,3).astype(int);P=(P*1.1)@Ry90.T;N=N@Ry90.T;P=P+R.J['sp'];U=np.stack([(2048+U[:,0]*512)/AW,U[:,1]*512/AH],1);return P,N,U,f
# ---------- 가면: 얼굴 앞을 덮는 얇은 달걀 껍질(앞면·뒷면·테두리) ----------
def maskmesh(nu=20,nv=22):
    c=MC;W0,H0=.073,.106;u=np.linspace(-1,1,nu+1);v=np.linspace(0,1,nv+1);P=[];U=[];Q=[]
    def pt(a,b,off=0.):
        y=(.5-b)*2 if b>.5 else (.5-b)*2*.90;w=W0*math.sqrt(max(1-(abs(y)**2.6)*.80,0.05))*(1-.16*smooth((b-.55)/.45))*(1-.20*smooth((.46-b)/.30));x=a*w;q=abs(a);z=.030-.050*q**2.2-.020*abs(y)**2.4
        z+=.016*math.exp(-((x/.0105)**2))*math.exp(-(((b-.55)/.10)**2))*(1 if b<.62 else math.exp(-((b-.62)/.03)**2))      # 콧날
        z+=.006*math.exp(-((q-.42)/.20)**2-((b-.60)/.09)**2)-.005*math.exp(-((q-.36)/.17)**2-((b-.46)/.05)**2)+.004*math.exp(-((x/.03)**2)-((b-.765)/.04)**2)+.006*math.exp(-((x/.025)**2)-((b-.90)/.06)**2)
        return c+np.array([x,y*H0,z-off])
    for off in (0.,.007):
        for b in v:
            for a in u:P.append(pt(a,b,off));U.append(((2048+6+(a+1)/2*500)/AW,(520+4+b*632)/AH) if off==0 else ((2048+20)/AW,(520+600)/AH))
    P=np.array(P);U=np.array(U);n1=(nu+1)*(nv+1);f=kit.quads(nv+1,nu+1);N=kit.normals(P[:n1],f)
    if N[:,2].mean()<0:f=f[:,[0,2,1]];N=-N
    F2=np.vstack([f,f[:,[0,2,1]]+n1]);rim=[i for i in range(nu+1)]+[i*(nu+1)+nu for i in range(1,nv+1)]+[nv*(nu+1)+i for i in range(nu-1,-1,-1)]+[i*(nu+1) for i in range(nv-1,-1,-1)];e=[]
    for a,b in zip(rim[:-1],rim[1:]):e+=[[a,b,b+n1],[a,b+n1,a+n1]]
    e=np.array(e);cn=np.cross(P[e[:,1]]-P[e[:,0]],P[e[:,2]]-P[e[:,0]]);md=P[e].mean(1)-c;
    if (cn*md*np.array([1,1,0])).sum()<0:e=e[:,[0,2,1]]
    # 테두리는 제 꼭짓점으로 나눠 그늘이 번지지 않게
    pe=P[e].reshape(-1,3);ue=np.tile([(2048+20)/AW,(520+300)/AH],(len(pe),1));ne=np.repeat(nz(np.cross(pe[1::3]-pe[0::3],pe[2::3]-pe[0::3])),3,0);k=len(P);Pn=np.vstack([P,pe]);Nn=np.vstack([N,-N,ne]);Un=np.vstack([U,ue]);Fn=np.vstack([F2,np.arange(len(pe)).reshape(-1,3)+k]);return Pn,Nn,Un,Fn
def slim(target):
    import subprocess;d='/tmp/s91/slim';os.makedirs(d,exist_ok=True);u,inv=np.unique(F,return_inverse=True);f=inv.reshape(-1,3);P=V[u];n=kit.normals(V,F)[u];c=cv[u];lock=np.isin(c,[0,121,FACE,HOOD,CAPE]).astype(np.uint8)
    P.astype(np.float32).tofile(d+'/pos.bin');np.concatenate([n,uvb[u]*4.],1).astype(np.float32).tofile(d+'/att.bin');f.astype(np.uint32).tofile(d+'/idx.bin');lock.tofile(d+'/lock.bin');print(subprocess.run(['node','/tmp/gt/slim98.mjs',d,str(target)],capture_output=True,text=True,cwd='/tmp/gt'));G=np.fromfile(d+'/idx2.bin',np.uint32).reshape(-1,3).astype(int);w,inv=np.unique(G,return_inverse=True);return u[w],inv.reshape(-1,3),n[w]
F=F[~np.isin(cv[F[:,0]],(SKIRT,80,6))]   # 새 자락 밑에 묻힌 옛 치마는 뺀다: 꿇을 때 새 자락과 따로 처져 바닥을 뚫던 조각
def sink():
    """옛 옷(윗옷·앞섶·띠·주머니)이 새 자락 틈으로 조각처럼 비치지 않게 자락 안쪽으로 물린다. 팔·칼집·망토는 그대로"""
    T=np.isin(cv,(7,8,10,11,43,44,46,56,65,70,71,73));y=V[:,1]
    lo=(np.interp(y,[.20,.40,.70,.96],[.300,.280,.236,.172]),np.interp(y,[.20,.40,.70,.96],[.262,.246,.206,.142]));up=(np.interp(y,[.80,.92,1.04,1.20,1.32],[.262,.258,.248,.236,.205]),np.interp(y,[.80,.92,1.04,1.20,1.32],[.238,.224,.196,.172,.142]))
    g=smooth((y-.58)/.10)*smooth((np.where(np.isin(cv,(43,46,71)),1.43,1.32)-y)/.05);h=smooth((y-.90)/.06);n=0
    ex=(lo[0]-.045)*(1-h)+(np.minimum(lo[0]*0+up[0],.20)-.06)*h;ez=(lo[1]-.045)*(1-h)+(up[1]-.062)*h;z=V[:,2]+.02*h;r=np.hypot(V[:,0]/ex,z/ez);k=np.where((r>1)&T,1/np.maximum(r,1e-6),1.);k=1-(1-k)*g
    V[:,0]*=k;V[:,2]=z*k-.02*h;print('물린 점',int((k<.999).sum()))
sink()
sel,Fn,Nn=slim(int(os.environ.get('TRIS','27000')))
top=np.argsort(-WM[sel],1)[:,:4];W=[]
for i,v in enumerate(sel):
    w=WM[v,top[i]];w=w/w.sum();W.append({R.order[top[i][k]]:float(w[k]) for k in range(4) if w[k]>.004})
P=V[sel];uv=uvb[sel];lb=cv[sel].copy()
for (p,n,u,f),b,t in ((sword(),'sp',200),(maskmesh(),'msk',201)):
    Fn=np.vstack([Fn,f+len(P)]);P=np.vstack([P,p]);Nn=np.vstack([Nn,n]);uv=np.vstack([uv,u]);W+=[{b:1.}]*len(p);lb=np.r_[lb,np.full(len(p),t)]
if not os.environ.get('NORAG'):
    import parts91;p2,n2,u2,w2,f2=parts91.build(R);png=parts91.tex(png);Fn=np.vstack([Fn,f2+len(P)]);P=np.vstack([P,p2]);Nn=np.vstack([Nn,n2]);uv=np.vstack([uv,u2]);W+=w2;lb=np.r_[lb,np.full(len(p2),202)]
def ao(P,N,F,cache):
    key=hashlib.sha1(np.round(P,4).tobytes()).hexdigest()
    if os.path.exists(cache) and str(np.load(cache)['k'])==key:return np.load(cache)['q']
    q=vox_ao(P,N,F,h=.011,far=.26);np.savez(cache,q=q,k=key);return q
q=ao(P,Nn,Fn,'/tmp/s91/ao.npz');s=np.clip(.26+.80*q,0,1.02);s=np.where(lb==201,np.maximum(s*1.12,1.12),s);s=np.where(lb==LINE,s*.45,s);s=np.where(lb==FACE,np.maximum(s,.55),s);s=np.where(lb==200,np.maximum(s,.80),s);s=np.where((lb==0)|(lb==128),np.maximum(s,.72),s)
TI=np.concatenate([np.repeat(np.clip(np.where(lb==200,1.04,.72)*s,0,1)[:,None],3,1),np.where(lb==200,.5,np.where(lb==201,.12,.0))[:,None]],1)
class Mx:SET=None
def out(path,clips,X):
    M=Mx();M.arrays=lambda:(P,Nn,uv,TI,W,Fn);b=io.BytesIO();Image.fromarray(png).save(b,'PNG',compress_level=1);return kit.glb(path,R,M,b.getvalue(),clips,X)
if __name__=='__main__':
    if os.environ.get('STILL'):print(out('/tmp/gt/s91/root.glb',{'idle':([0,1.],{'root':(None,np.tile([0,0,0,1.],(2,1)))})},dict(clips=dict(idle=dict(loop=1)),chains=[],tails={},cols=[],kick={},reach={})))
    else:
        import motion91;only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None;clips,X,_=motion91.build(R,only=only);print(out('/tmp/gt/s91/root.glb',clips,X))
