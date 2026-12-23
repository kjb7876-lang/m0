# R1740 조형물 공방: 등록(@art) → 묶음 렌더 → 손그림 마감 → 점검판. 좌표는 kit 과 같다(+x 화면 오른쪽 아래, +y 왼쪽 아래, 1.0 = 게임 1칸)
import sys,os,hashlib,inspect,time,json,math
sys.path.insert(0,'/tmp/w/bl');sys.path.insert(0,'/tmp/w/r17')
from kit import *
import paint
OUT='/tmp/w/bl/out';FIN='/tmp/w/bl/fin';REG={}
def art(name,k=2,samples=32,foot=None,fin=None,light=None,slc=None,solid=None,anim=None,lamp=None):
    """slc=(축,[자를 자리…],가로 자리) · solid=막힘(기본: 발밑이 있고 넓으면) · anim=(장수,초당 장수): fn(t 0..1) · lamp=(dx,dy,종류,[r,g,b])"""
    def d(fn): REG[name]=dict(fn=fn,k=k,samples=samples,foot=foot,fin=fin or {},light=light or {},slc=slc,solid=solid,anim=anim,lamp=lamp);return fn
    return d
def meta17(name):
    r=REG[name];json.dump({'foot':r['foot'],'solid':r['solid'],'anim':r['anim'],'lamp':r['lamp'],'slc':bool(r['slc'])},open(f'{FIN}/{name}.m17','w'))
def sig(name):
    r=REG[name];s=inspect.getsource(r['fn'])+repr({k:v for k,v in r.items() if k!='fn'});return hashlib.sha1(s.encode()).hexdigest()[:12]
def render(name,force=False,q=False):
    r=REG[name];h=sig(name);mk=f'{FIN}/{name}.sig';meta17(name)
    if not force and os.path.exists(mk) and open(mk).read()==h:return False
    t=time.time()
    if r['anim']:
        import cv2;n=r['anim'][0];F=[]
        for i in range(n):
            random.seed(7);np.random.seed(7);reset();light(**r['light']);r['fn'](i/n);shoot(name,k=r['k'],ss=2,samples=8 if q else min(r['samples'],int(os.environ.get('S17',12))));im,me,_=paint.finish(name,save=False,**r['fin']);F.append((im[me['cy0']:me['cy1'],me['cx0']:me['cx1']] if 'cy0' in me else im,me))
        L=max(m['ox'] for _,m in F);T_=max(m['oy'] for _,m in F);R=max(im.shape[1]-m['ox'] for im,m in F);B=max(im.shape[0]-m['oy'] for im,m in F);w,hh=int(math.ceil(L+R))+2,int(math.ceil(T_+B))+2;S=np.zeros((hh,w*n,4),np.uint8)
        for i,(im,m) in enumerate(F):
            x=int(round(L-m['ox']))+1;y=int(round(T_-m['oy']))+1;S[y:y+im.shape[0],i*w+x:i*w+x+im.shape[1]]=im
        ys=np.where((S[...,3]>8).any(1))[0];y0,y1=ys.min(),ys.max()+1;S=S[y0:y1];cv2.imwrite(f'{FIN}/{name}.png',S);json.dump({'name':name,'k':r['k'],'w':w*n,'h':int(y1-y0),'ox':L+1,'oy':T_+1-int(y0),'lo':F[0][1]['lo'],'hi':F[0][1]['hi'],'anim':n},open(f'{FIN}/{name}.json','w'))
        if not q:open(mk,'w').write(h)
        print('ANIM %-22s %dx%d x%d %.1fs'%(name,w,y1-y0,n,time.time()-t),flush=True);return True
    random.seed(7);np.random.seed(7);reset();light(**r['light']);r['fn']();a=time.time()-t
    m=shoot(name,k=r['k'],ss=2,samples=8 if q else min(r['samples'],int(os.environ.get('S17',12))))
    if r['slc']:
        import slc;ax,ed,cross=r['slc'];slc.slices(name,ax,ed,cross,**r['fin'])
        json.dump([n for n in range(len(ed)-1)],open(f'{FIN}/{name}.slc','w'))
    img,me,_=paint.finish(name,**r['fin'])
    if not q:open(mk,'w').write(h)
    try:os.remove(f'{OUT}/{name}.exr')
    except OSError:pass
    print('ART %-22s %4dx%-4d model %.1fs render %.1fs'%(name,me['w'],me['h'],a,m['sec']),flush=True);return True
def sheet(names,out,bg=(58,56,60),cols=6,cell=None,scale=1.0):
    """점검판: 실제 비율, 바닥 원점 표시, 1.6칸 키 막대"""
    import cv2;I=[]
    for n in names:
        p=f'{FIN}/{n}.png'
        if not os.path.exists(p):continue
        im=cv2.imread(p,-1);m=json.load(open(f'{FIN}/{n}.json'));im=im[:,:im.shape[1]//m['anim']] if m.get('anim') else im;I.append((n,im,m))
    rows=[];row=[];w=0;W=1900
    for it in I:
        ww=it[1].shape[1]+24
        if row and w+ww>W:rows.append(row);row=[];w=0
        row.append(it);w+=ww
    if row:rows.append(row)
    H=sum(max(t[1].shape[0] for t in r)+30 for r in rows);C=np.zeros((H,W,3),np.uint8);C[:]=bg;y=0
    for r in rows:
        h=max(t[1].shape[0] for t in r);x=6
        for n,im,m in r:
            hh,ww=im.shape[:2];yy=y+h-hh+18;a=im[...,3:].astype(np.float32)/255;C[yy:yy+hh,x:x+ww]=(C[yy:yy+hh,x:x+ww]*(1-a)+im[...,:3]*a).astype(np.uint8);cv2.putText(C,n,(x,y+13),cv2.FONT_HERSHEY_SIMPLEX,.42,(150,230,255),1,cv2.LINE_AA)
            hb=int(1.6*41.64*m['k']);cv2.line(C,(x+ww+6,yy+hh),(x+ww+6,yy+hh-hb),(90,90,200),1);x+=ww+24
        y+=h+30
    cv2.imwrite(out,C,[cv2.IMWRITE_JPEG_QUALITY,88]);print(out,C.shape)
def main():
    a=sys.argv[1:];force='-f' in a;q='-q' in a;pat=[x for x in a if not x.startswith('-') and not x.endswith('.jpg')];out=next((x for x in a if x.endswith('.jpg')),None);import re
    names=[n for n in REG if not pat or any(re.search(p,n) for p in pat)];t=time.time();done=0
    for n in names:
        try:done+=bool(render(n,force,q))
        except Exception as e:
            import traceback;print('FAIL',n);traceback.print_exc()
    print('rendered',done,'of',len(names),'%.0fs'%(time.time()-t))
    if out:sheet(names,out)
# ---- 자주 쓰는 재질(부를 때마다 새 장면이라 매번 만든다) ------------------------------------------
def M(name,c,rough=.6,metal=0,noise=.25,ns=6,grime=.5,edge=.25,**k): return mat(name,color=c,rough=rough,metal=metal,noise=noise,nscale=ns,grime=grime,edge=edge,**k)
def steel(c=(.42,.44,.47),r=.34): return M('steel',c,r,.75,.25,9,.5,.35)
def white(c=(.74,.74,.71),r=.55): return M('white',c,r,0,.14,4,.45,.12)
def glow(name,c,e=2.0): return mat(name,color=c,rough=.5,emit=(*c,e))
def cloth(name,c,**k): return M(name,c,.95,0,k.pop('noise',.28),k.pop('ns',7),k.pop('grime',.55),0,**k)
def drape(x0,x1,y0,y1,z,m,hang=(0,0,0,0),amp=.012,nu=26,nv=20,seed=1,thick=.016,name='sheet',sag=None):
    """이불·천: 네모 윗면 + 네 변에서 늘어지는 치마. hang=(x0쪽,x1쪽,y0쪽,y1쪽) 길이"""
    rs=np.random.RandomState(seed);ph=rs.uniform(0,6.28,8);X=[x0-1e-3-hang[0]*t for t in np.linspace(1,0,6)][:-1] if hang[0] else [];hx0,hx1,hy0,hy1=hang
    us=([-1+i/6 for i in range(6)] if hx0 else [])+list(np.linspace(0,1,nu))+([1+(i+1)/6 for i in range(6)] if hx1 else []);vs=([-1+i/6 for i in range(6)] if hy0 else [])+list(np.linspace(0,1,nv))+([1+(i+1)/6 for i in range(6)] if hy1 else [])
    V=[]
    for v in vs:
        for u in us:
            x=x0+(x1-x0)*min(1,max(0,u));y=y0+(y1-y0)*min(1,max(0,v));zz=z;w=amp*(math.sin(7*u+3*v+ph[0])+.6*math.sin(13*u-9*v+ph[1])+.5*math.sin(17*v+4*u+ph[2]))
            if sag:zz+=sag(x,y)
            zz+=w*.6
            if u<0:zz-=hx0*(-u);x-=.012+.03*(-u)*(1+.8*math.sin(23*v+ph[3]))
            if u>1:zz-=hx1*(u-1);x+=.012+.03*(u-1)*(1+.8*math.sin(23*v+ph[4]))
            if v<0:zz-=hy0*(-v);y-=.012+.03*(-v)*(1+.8*math.sin(23*u+ph[5]))
            if v>1:zz-=hy1*(v-1);y+=.012+.03*(v-1)*(1+.8*math.sin(23*u+ph[6]))
            V.append((x,y,zz))
    n=len(us);F_=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(len(vs)-1) for i in range(n-1)];o=_mesh(name,V,F_,m,True)
    mm=o.modifiers.new('s','SOLIDIFY');mm.thickness=thick;mm.offset=1;return o
from kit import _mesh
def caster(x,y,m,r=.045): cyl(r,.03,(x-.015,y,r),m,14,axis='x')
def frame(w,h,t,d,at,m,rot=0,axis='y'):
    """네모 틀: 폭 w, 높이 h, 살 두께 t, 깊이 d. axis 'y' = 벽이 x 를 따라감"""
    with group() as g:
        box(w,d,t,(0,0,0),m,.006);box(w,d,t,(0,0,h-t),m,.006);box(t-.002,d-.004,h-2*t+.02,(-w/2+t/2,0,t-.01),m,.006);box(t-.002,d-.004,h-2*t+.02,(w/2-t/2,0,t-.01),m,.006)
    return move(g.objs,at,rot if axis=='y' else rot+90)
