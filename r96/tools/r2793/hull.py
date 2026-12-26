"""앞·옆·뒤 원화 세 장에서 입체 몸을 깎아 낸다: 높이마다 앞그림 폭과 옆그림 깊이로 둥근 단면을 세워 이어 붙이고, 겉면은 면이 보는 쪽의 원화를 이어 칠한다."""
from lib import *
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf,map_coordinates as mc,label
AS=ROOT+'/r96/runtime-text/assets/';KG=200.
JO=.01;DK=0.;ER=2.2   # 먹선·흰 테가 두꺼운 원화는 이만큼 안쪽 색으로 가장자리를 다시 채운다
def art(folder,sheet,i=0):
    a=np.asarray(Image.open(AS+folder+'/'+sheet+'.webp').convert('RGBA'));h=a.shape[0];a=a[:,h*i:h*(i+1)]
    if h!=512:a=np.asarray(Image.fromarray(a).resize((512,512),3))
    m=a[...,3]>150;L,n=label(m);z=np.bincount(L.ravel());z[0]=0;m=np.isin(L,np.where(z>60)[0]);m[492:]=False
    e=edt(m)>np.minimum(ER,np.maximum(2.2,gf(thick0(m),2)*.6)) if ER>2.2 else edt(m)>2.2;e=e&~((rgb0(a)<DK)&(edt(m)<11)) if DK else e;ix=edt(~e,return_distances=False,return_indices=True);rgb=a[...,:3][ix[0],ix[1]].astype(np.float32);far=edt(~e)>3
    s=np.stack([cv2.GaussianBlur(rgb[...,c],(0,0),2.5) for c in range(3)],-1);rgb=np.where(far[...,None],s,rgb);return m,rgb
def rgb0(a):return a[...,:3].astype(np.float32)@np.array([.3,.59,.11],np.float32)
def thick0(m):
    e=edt(m).astype(np.float32);from_=cv2.dilate(e,np.ones((15,15),np.uint8));return from_*m
def segs(r):
    d=np.diff(np.r_[0,r.astype(int),0]);a=np.where(d==1)[0];b=np.where(d==-1)[0];return [(x,y) for x,y in zip(a,b) if y-x>=3]
def thick(m):
    """화소마다 그 자리에 들어가는 가장 큰 원의 반지름: 가는 곁가지(주둥이, 팔, 뿔)를 몸통과 가른다"""
    e=edt(m);T=np.zeros(m.shape,np.float32)
    for R in np.r_[np.arange(3,20,2),np.arange(20,e.max(),5)]:
        c=e>=R
        if not c.any():break
        T[(edt(~c)<=R)&m]=R
    return gf(T,2.5)/np.maximum(gf(m.astype(np.float32),2.5),.2)*m,e.max()
def room(T,mx,k,a=.42,b=.62):
    """곁가지면 반지름의 k 배까지만, 몸통이면 막지 않는다"""
    q=np.clip((T/mx-a)/(b-a),0,1);return T*k*(1-q)+q*400
class Hull:
    def __init__(s,folder,sheets=('walk_down4','walk_side6','walk_up4'),step=3,p=2.3,thin=1.5,cells=(0,0,0),blur=.75,fx=0,sx=0,limb=1.15,part=(.42,.62),crumb=.004,fat=1.5,one=0.,bridge=0.,zcap=None,zback=None,dz=0.,th=0.,lean=0.,bk=0,bm=0):
        s.bk=bk;s.bm=bm   # bm: 뒷그림의 좌우 끝을 줄마다 앞그림에 맞춘다(자세가 조금 다른 몹)
        s.fat=fat;s.dz=dz;s.th=th   # dz: 옆그림이 거의 앞모습인 몹은 앞그림을 감아 칠하고 깊이는 앞 폭의 dz 배. th: 옆그림이 그 각도(도)에서 본 비스듬한 그림
        F,S,B=[art(folder,q,i) for q,i in zip(sheets,cells)];s.F,s.S,s.B=F,S,B;mf,ms=F[0],S[0]
        xf=np.where(mf.any(0))[0];xs=np.where(ms.any(0))[0];s.cf=fx or (xf[0]+xf[-1])/2;xb=np.where(B[0].any(0))[0];s.cb=(xb[0]+xb[-1])/2;s.cs=sx or 256.
        yf=np.where(mf.any(1))[0];ys=np.where(ms.any(1))[0];yb=np.where(B[0].any(1))[0];s.y=(yf,ys,yb);H=step
        # 높이 맞추기: 옆그림과 뒷그림의 위아래 끝을 앞그림에 맞춘다
        fit=lambda q:lambda y:q[0]+(y-yf[0])*(q[-1]-q[0])/max(1,yf[-1]-yf[0]);s.ys,s.yb=fit(ys),fit(yb)
        x0=int((xf[0]-s.cf)//H)-3;x1=int((xf[-1]-s.cf)//H)+4;z0=int((xs[0]-s.cs)//H)-3;z1=int((xs[-1]-s.cs)//H)+4;gx=np.arange(x0,x1+1)*H;gz=np.arange(z0,z1+1)*H;gy=np.arange(yf[0]-3*H,yf[-1]+4*H,H)
        Lf,Ls=room(*thick(mf),limb,*part),room(*thick(ms),limb,*part);ax=np.clip(np.round(gx+s.cf),0,511).astype(int);az=np.clip(np.round(gz+s.cs),0,511).astype(int)
        V_=np.full((len(gy),len(gx),len(gz)),-6.,np.float32);X,Zz=np.meshgrid(gx,gz,indexing='ij')
        keep={}   # one: 두 다리가 겹친 옆그림에서 들린 뒷발을 뺀다(바닥을 딛는 쪽만 따라 올라간다)
        if one:
            c=None
            for y in range(int(ys[-1]),int(ys[-1]-one*(ys[-1]-ys[0])),-1):
                q=segs(ms[y])
                if not q:continue
                q=max(q,key=lambda t:t[1]-t[0]) if c is None else min(q,key=lambda t:max(t[0]-c,c-t[1],0));c=(q[0]+q[1])/2 if c is None else c*.7+.3*(q[0]+q[1])/2;keep[y]=[q]
        WD=gf(np.array([max([q[1]-q[0] for q in segs(r)] or [0]) for r in mf],float),6 if dz else 2)
        s.WD=WD;ex=lambda m:[gf(np.interp(np.arange(512),q,[f(np.where(m[y])[0]) for y in q]),5) for q in [np.where(m.any(1))[0]] for f in (np.min,np.max)];s.XF,s.XB=ex(mf),ex(B[0])
        for k,y in enumerate(gy):
            if not(yf[0]<=y<=yf[-1]):continue
            a=segs(mf[int(round(y))]);ky=int(np.clip(round(s.ys(y)),0,511));b=keep.get(ky) or segs(ms[ky])
            if not a or not b:continue
            if dz or th:
                if dz:hzz=dz*WD[y]/2;czz=lean*(yf[-1]-y)
                else:
                    q0,q1=min(q[0] for q in b),max(q[1] for q in b);hs=(q1-q0)/2;c_,s_=np.cos(np.radians(th)),np.sin(np.radians(th));hf=WD[y]/2;hzz=np.sqrt(max(hs*hs-(hf*c_)**2,(.4*hf*s_)**2))/s_;hzz=float(np.clip(hzz,.4*hf,1.15*hf));czz=float(np.clip(((q0+q1)/2-s.cs)/s_,-.45*hf,.6*hf))
                b=[(czz+s.cs-hzz,czz+s.cs+hzz)]
            wide=max(q[1]-q[0] for q in a)
            low=one and (yf[-1]-y)/(yf[-1]-yf[0])<.44   # 다리 자리에서는 갈라진 조각이 저마다 제 가운데를 가진다
            for (p0,p1) in a:
                cx,hx=(p0+p1)/2-s.cf,max((p1-p0)/2,s.fat*H)
                for (q0,q1) in b:
                    cz,hz=(q0+q1)/2-s.cs,max((q1-q0)/2,s.fat*H);hz2=min(hz,max(thin*hx,6.)) if hx*2<wide*.7 else hz;hx2=min(hx,max(thin*2.2*hz,6.));f=1-(np.abs((X-cx)/hx2)**p+np.abs((Zz-cz)/hz2)**p);q=f*min(hx2,hz2)/2;q=np.minimum(q,Lf[y,ax][:,None]-np.abs(Zz-cz));q=q if dz or th else np.minimum(q,Ls[int(np.clip(round(s.ys(y)),0,511)),az][None,:]-np.abs(X-(cx if len(a)<2 or low else 0)));V_[k]=np.maximum(V_[k],np.clip(q/H,-6,6))
        if zback:   # (높이 비율, 뒤쪽 한도 m): 그 높이 위에서 등 뒤로 뻗은 자루를 뺀다
            fr=(yf[-1]-gy)/(yf[-1]-yf[0]);V_=np.where((fr>zback[0])[:,None,None],np.minimum(V_,(gz+zback[1]*KG)[None,None,:]/H),V_)
        if zcap:   # (높이 비율, 앞쪽 한도 m): 옆그림에서 앞으로 뻗은 팔이 다리와 배까지 앞으로 끌어내는 것을 막는다
            fr=(yf[-1]-gy)/(yf[-1]-yf[0]);V_=np.where((fr<zcap[0])[:,None,None],np.minimum(V_,(zcap[1]*KG-gz)[None,None,:]/H),V_)
        V_=gf(V_,(blur*1.15,blur,blur))
        if bridge:V_=s.join(V_,crumb)
        L,n=label(V_>-.12);z=np.bincount(L.ravel());z[0]=0;V_=np.where((L>0)&(z[L]<max(40,z.sum()*crumb)),-.5,V_);s.V,s.gx,s.gy,s.gz,s.H=V_,gx,gy,gz,H;s.G=np.stack(np.gradient(V_),-1)
        s.P,s.Fc=s.net(V_+.12)
    def join(s,V_,crumb):
        """가는 자루가 사라져 떨어진 큰 덩어리(망치 머리)를 본몸 가장 가까운 곳에 막대로 잇는다"""
        L,n=label(V_>-.12);z=np.bincount(L.ravel());z[0]=0;m=z.argmax();far=edt(L!=m,return_indices=True);I=np.stack(np.meshgrid(*[np.arange(q) for q in V_.shape],indexing='ij'),-1).astype(np.float32)
        for c in np.where(z>max(24,z.sum()*crumb))[0]:
            if c==m:continue
            q=np.argwhere(L==c);d=far[0][tuple(q.T)];a=q[d.argmin()].astype(np.float32);b=far[1][:,*q[d.argmin()]].astype(np.float32);ce=q.mean(0);a=a*.5+ce*.5;u=b-a;b=b+u/(np.linalg.norm(u)+1e-6)*3;u=b-a;t=np.clip(((I-a)@u)/(u@u),0,1);V_=np.maximum(V_,2.0-np.linalg.norm(I-a-t[...,None]*u,axis=-1))
        return V_
    def net(s,V_):
        """겉면 뜨기(surface nets)"""
        a=V_>0;n=V_.shape;c=np.zeros((n[0]-1,n[1]-1,n[2]-1,3));w=np.zeros(c.shape[:3])
        O=[(i,j,k) for i in (0,1) for j in (0,1) for k in (0,1)];sl=lambda o:V_[o[0]:n[0]-1+o[0],o[1]:n[1]-1+o[1],o[2]:n[2]-1+o[2]]
        for i,p in enumerate(O):
            for q in O[i+1:]:
                if sum(abs(x-y) for x,y in zip(p,q))!=1:continue
                u,v=sl(p),sl(q);m=(u>0)!=(v>0);t=np.where(m,u/np.where(m,u-v,1),0)
                for ax in range(3):c[...,ax]+=np.where(m,p[ax]+t*(q[ax]-p[ax]),0)
                w+=m
        ok=w>0;idx=np.full(ok.shape,-1);idx[ok]=np.arange(ok.sum());g=np.stack(np.meshgrid(*[np.arange(q) for q in ok.shape],indexing='ij'),-1);P=(g[ok]+c[ok]/w[ok][:,None]);F=[]
        for ax in range(3):
            o=[slice(1,-1)]*3;A=np.moveaxis(a,ax,0);m=A[:-1]!=A[1:];I=np.moveaxis(idx,ax,0);u=A[:-1];m=m[:,1:-1,1:-1];q=np.stack([I[:,:-1,:-1],I[:,1:,:-1],I[:,1:,1:],I[:,:-1,1:]],-1)[m];fl=u[:,1:-1,1:-1][m];q=np.where((fl if ax!=1 else ~fl)[:,None],q,q[:,::-1]);F.append(q)
        return P,np.vstack(F)
    def world(s,P):
        """격자 → 몸 자리(m)"""
        return np.stack([(s.gx[0]+P[:,1]*s.H)/KG,(488-(s.gy[0]+P[:,0]*s.H))/KG,(s.gz[0]+P[:,2]*s.H)/KG],1)
    def split(s,cuts):
        """몸을 조각으로 가른다: cuts = [(이름, 함수(X,Y m) → 안쪽이면 + 인 거리 m)…]. 조각마다 닫힌 겉면이 따로 생겨 팔을 들어도 옷과 늘어붙지 않는다"""
        yy=(488-s.gy)/KG;xx=s.gx/KG;YY,XX=np.meshgrid(yy,xx,indexing='ij');s.parts=[]
        for n,f in cuts:
            V_=np.minimum(s.V+.12,np.clip(f(XX,YY)*KG/s.H,-6,6)[:,:,None]);L,k=label(V_>0);z=np.bincount(L.ravel());z[0]=0
            if k>1 and n!='tr':V_=s.join(V_-.12,JO if n in('aL','aR') else .01)+.12;L,k=label(V_>0);z=np.bincount(L.ravel());z[0]=0   # 가는 발목과 손목에서 끊긴 발·손을 잇는다
            if k:V_=np.where((L>0)&(z[L]<z.max()*.06),-.5,V_)
            P,F=s.net(V_)
            if len(F)>60:s.parts.append((n,P,F))
        return s
    def reduce(s,tri=11000):
        if not getattr(s,'parts',None):s.tag=None;return s.deci(s.P,s.Fc,tri)
        t=sum(len(F) for _,_,F in s.parts);A=[];B=[];s.tag=[];b=0
        for n,P,F in s.parts:
            p,f=s.deci(P,F,max(500,int(tri*len(F)/t)));A.append(p);B.append(f+b);b+=len(p);s.tag+=[n]*len(p)
        s.tag=np.array(s.tag);return np.vstack(A),np.vstack(B)
    def deci(s,P,Fc,tri):
        import bpy
        m=bpy.data.meshes.new('h');P=s.world(P);m.from_pydata(P.tolist(),[],Fc.tolist());m.validate();o=bpy.data.objects.new('h',m);bpy.context.collection.objects.link(o)
        sm=o.modifiers.new('s','SMOOTH');sm.factor=.5;sm.iterations=2;t=o.modifiers.new('t','TRIANGULATE');d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,tri/(2*len(Fc)))
        e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();P=np.array([v.co[:] for v in e.vertices]);F=np.array([p.vertices[:] for p in e.polygons]);bpy.data.objects.remove(o);return P,F
    def grid(s,P):return np.stack([(488-P[:,1]*KG-s.gy[0])/s.H,(P[:,0]*KG-s.gx[0])/s.H,(P[:,2]*KG-s.gz[0])/s.H])
    def normal(s,P):
        g=s.grid(P);n=np.stack([mc(gf(s.G[...,i],1.),g,order=1,mode='nearest') for i in (1,0,2)],1);n[:,0]*=-1;n[:,2]*=-1;return nz(n)   # 바깥 = 값이 줄어드는 쪽, 높이는 격자가 거꾸로
    def paint(s,P,N,sharp=8.,up=0.):
        """면 방향에 따라 앞·옆·뒤 원화를 이어 칠한다"""
        X,Y_,Zz=P.T;y=488-Y_*KG;S=lambda A,u,v:np.stack([mc(A[1][...,c],[v,u],order=1,mode='nearest') for c in range(3)],1)
        if s.dz or s.th:
            Nu_=N[:,1];M_=N[:,[0,2]]/(np.hypot(N[:,0],N[:,2])[:,None]+1e-3);az=np.degrees(np.arctan2(np.abs(M_[:,0]),M_[:,1]));up_=lambda q,a,b:np.clip((q-a)/(b-a),0,1)[:,None]
            y=y-16*np.clip((-Nu_-.25)/.5,0,1)   # 밑면은 먹선 대신 조금 위의 결을 쓴다
            iy=np.clip(np.round(y),0,511).astype(int);hw=np.maximum(s.WD[iy]/2,8.);hz_=(s.dz or .8)*hw;z=Zz*KG
            def arc(x,zf,top):   # 옆구리로 돌아가면 그림을 늘이지 않고 감긴 길이만큼 이어 읽다가 가장자리에서 되짚는다
                e=np.maximum(0,.72*hz_-zf)*.8*np.clip((top-38)/27,0,1);r=np.abs(x)+e;E=np.maximum(hw*getattr(s,'edge',.95),np.abs(x));r=np.where(r>E,2*E-r,r);return np.sign(x)*np.where(e>0,np.maximum(r,np.minimum(np.abs(x),hw*.2)),np.abs(x))
            bx=s.cb-arc(X*KG,-z,180-az)
            if s.bm:jy=np.clip(np.round(s.yb(y)),0,511).astype(int);l,q_=s.XF[0][iy],s.XF[1][iy];u=np.clip((arc(X*KG,-z,180-az)+s.cf-l)/np.maximum(8,q_-l),0,1);bx=s.XB[1][jy]-u*(s.XB[1][jy]-s.XB[0][jy])
            b=S(s.F if s.bk else s.B,X*KG+s.cf if s.bk else bx,y if s.bk else s.yb(y));b=b*(.72 if s.bk else 1.);k=up_(-z/hz_,-.05,.12) if s.dz else up_(az,98,112)
            f=S(s.F,(arc(X*KG,z,az) if s.dz else X*KG)+s.cf,y)
            if s.th:c_,s_=np.cos(np.radians(s.th)),np.sin(np.radians(s.th));d=S(s.S,(-np.abs(X)*np.sign(X*M_[:,0]+1e-9)*c_+Zz*s_)*KG+s.cs,s.ys(y));q=up_(az,s.th*.42,s.th*.42+12);f=f*(1-q)+d*q
            return f*(1-k)+b*k
        f=S(s.F,X*KG+s.cf,y);b=S(s.B,s.cb-X*KG,s.yb(y));d=S(s.S,Zz*KG+s.cs,s.ys(y));Nu=N[:,1].copy();N=N/(np.hypot(N[:,0],N[:,2])[:,None]+1e-3);wf=np.clip(N[:,2],0,1)**sharp;wb=np.clip(-N[:,2],0,1)**sharp;wd=(np.abs(N[:,0])*.92)**sharp;t=wf+wb+wd+1e-6;o=f*(wf/t)[:,None]+b*(wb/t)[:,None]+d*(wd/t)[:,None]
        if up:q=np.clip((Nu-.74)/.2,0,1)[:,None];o=o*(1-q)+q*S(s.S,Zz*KG+s.cs,s.ys(y)+np.abs(X)*KG*up)
        return o
    def build(s,tri=11000,K=2,size=(2048,1024),up=0.):
        P,F=s.reduce(tri);N=s.normal(P)
        if s.tag is not None:   # 가른 면은 제 모양에서 바깥쪽을 셈한다
            g=nz(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]));o=1 if (g*N[F].mean(1)).sum(1).mean()>0 else -1;q=np.zeros_like(P);[np.add.at(q,F[:,i],np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])*o) for i in range(3)];N=nz(q+1e-12)
        fn=nz(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]));flip=(fn*N[F].mean(1)).sum(1).mean()<0
        if flip:F=F[:,::-1];fn=-fn
        nn=nz(fn+N[F].mean(1));ch=np.argmax(np.stack([nn[:,2]*1.15,-nn[:,2]*1.15,nn[:,0],-nn[:,0]]+([nn[:,1]*.95] if up else []),1),1)
        lo,hi=P.min(0),P.max(0);pad=6;hh=int((hi[1]-lo[1])*KG*K)+2*pad;wx=int((hi[0]-lo[0])*KG*K)+2*pad;wz=int((hi[2]-lo[2])*KG*K)+2*pad;tot=2*wx+(3 if up else 2)*wz;q=min(1.,(size[0]-10*pad-8)/(tot-10*pad) if up else (size[0]-8*pad-8)/(tot-8*pad),(size[1]-2*pad-2)/((max(hh,wx) if up else hh)-2*pad));K*=q;im=np.zeros((size[1],size[0],3),np.float32)
        hh=int((hi[1]-lo[1])*KG*K)+2*pad;wx=int((hi[0]-lo[0])*KG*K)+2*pad;wz=int((hi[2]-lo[2])*KG*K)+2*pad;off=[0,wx,2*wx,2*wx+wz,2*wx+2*wz];op=[];on=[];ouv=[];of=[];base=0
        for c in range(5 if up else 4):
            if c==4:   # 윗면 칸: 가로 = 앞뒤, 세로 = 좌우
                u,v=np.meshgrid(np.arange(wz),np.arange(wx));A=np.zeros((wz*wx,3));A[:,2]=(lo[2]+(u-pad)/(KG*K)).ravel();A[:,0]=(lo[0]+(v-pad)/(KG*K)).ravel();hit=np.full(len(A),np.nan)
                for r in np.linspace(hi[1],lo[1],64):
                    A[:,1]=r;m=np.isnan(hit)
                    if not m.any():break
                    g=mc(s.V,s.grid(A[m]),order=1,mode='nearest')>-.1;hit[np.where(m)[0][g]]=r
                hm=hit.reshape(wx,wz);ix=edt(np.isnan(hm),return_distances=False,return_indices=True);A[:,1]=hm[ix[0],ix[1]].ravel();im[:wx,off[4]:off[4]+wz]=s.paint(A,s.normal(A),up=up).reshape(wx,wz,3)
                t=F[ch==4];vs,inv=np.unique(t,return_inverse=True);q=P[vs];op.append(q);on.append(N[vs]);ouv.append(np.stack([(off[4]+pad+(q[:,2]-lo[2])*KG*K+.5)/size[0],(pad+(q[:,0]-lo[0])*KG*K+.5)/size[1]],1));of.append(inv.reshape(-1,3)+base);base+=len(vs);continue
            ax=2 if c<2 else 0;sg=1 if c in (0,2) else -1;w=wx if c<2 else wz;L=hi if sg>0 else lo;u,v=np.meshgrid(np.arange(w),np.arange(hh));o=0 if c<2 else 2
            a=lo[o]+(u-pad)/(KG*K);yy=hi[1]-(v-pad)/(KG*K);A=np.zeros((w*hh,3));A[:,o]=a.ravel();A[:,1]=yy.ravel()
            # 그쪽에서 처음 만나는 겉면
            R=np.linspace(hi[ax],lo[ax],64) if sg>0 else np.linspace(lo[ax],hi[ax],64);hit=np.full(len(A),np.nan)
            for r in R:
                A[:,ax]=r;m=np.isnan(hit)
                if not m.any():break
                g=mc(s.V,s.grid(A[m]),order=1,mode='nearest')>-.1;ii=np.where(m)[0][g];hit[ii]=r
            hm=hit.reshape(hh,w);bad=np.isnan(hm);ix=edt(bad,return_distances=False,return_indices=True);hm=hm[ix[0],ix[1]];A[:,ax]=hm.ravel();Nn=s.normal(A);im[:hh,off[c]:off[c]+w]=s.paint(A,Nn,up=up).reshape(hh,w,3)
            t=F[ch==c];vs,inv=np.unique(t,return_inverse=True);q=P[vs];op.append(q);on.append(N[vs]);ouv.append(np.stack([(off[c]+pad+(q[:,o]-lo[o])*KG*K+.5)/size[0],(pad+(hi[1]-q[:,1])*KG*K+.5)/size[1]],1));of.append(inv.reshape(-1,3)+base);base+=len(vs)
        s.otag=None if s.tag is None else np.concatenate([s.tag[np.unique(F[ch==c])] for c in range(4)]);s.out=(np.vstack(op),np.vstack(on),np.vstack(of),np.clip(im,0,255).astype(np.uint8),np.vstack(ouv));return s.out
def tone(img,SAT=1.,CON=1.,GAIN=1.,CR=0.):
    g=img.astype(np.float32)*GAIN
    if CR:   # 게임에서는 몸이 100화소 남짓이라 결이 뭉개진다 → 잔결과 덩어리 명암을 미리 세운다
        # CR<0: 잔결은 문질러 지우고 큰 덩어리 명암만 남긴다(주름·글씨가 많아 게임에서 지저분해 보이는 몹)
        for r,k in (((2.2,.7),(9,.8)) if CR>0 else ((3.2,1.),(12,-.6))):q=g@np.array([.3,.59,.11],np.float32);d=q-cv2.GaussianBlur(q,(0,0),r);g=g*np.clip((q+d*k*CR)/(q+1.),.25,2.2)[...,None]
    l=(g@np.array([.3,.59,.11],np.float32))[...,None];g=l+(g-l)*SAT;l=g.mean(2,keepdims=True);g=g*((np.clip((l-88)*CON+88,3,250))/(l+1e-3));return untone(np.clip(g,0,255).astype(np.uint8))
