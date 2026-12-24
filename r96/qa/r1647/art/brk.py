# 부서짐 도구: 만들어 둔 물건을 조각으로 가르고, 조각마다 던져 떨어지고 구르게 한다. t 는 부서진 뒤의 시간(칸/16)
from kit import *
import bmesh
def scoop(objs):
    """물건들(부모째)을 지금 놓인 자리 그대로 굳혀 [(메시, 재질)…]으로 돌려주고, 원래 물건은 지운다"""
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); out=[]; seen=set()
    def walk(o):
        if o is None or o.name in seen: return
        seen.add(o.name)
        for c in list(o.children): walk(c)
        if o.type=='MESH' and len(o.data.vertices):
            me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); out.append((me,o.data.materials[0] if o.data.materials else None,[p.use_smooth for p in o.data.polygons[:1]] or [True]))
    for o in objs: walk(o)
    for n in seen:
        o=bpy.data.objects.get(n)
        if o: bpy.data.objects.remove(o,do_unlink=True)
    return out
def seeds(me,n,seed,c=None,near=.0):
    """조각 씨앗: 물건 겉점들에서 고르되 c 가까이는 촘촘히"""
    r=random.Random(seed); P=[v.co.copy() for m,_,_ in me for v in m.vertices]; r.shuffle(P); S=[P[0]]
    lo=Vector([min(p[i] for p in P) for i in range(3)]); hi=Vector([max(p[i] for p in P) for i in range(3)])
    cand=[Vector([r.uniform(lo[i],hi[i]) for i in range(3)]) if k%3 else P[k%len(P)] for k in range(max(60,n*14))]
    def far(q): d=min((q-s).length for s in S); return d*(1.0 if c is None else (.35+(q-Vector(c)).length)**near)
    # 물건에서 너무 먼 씨앗은 빈 조각이 되므로 겉점 가까이만
    from mathutils.kdtree import KDTree
    kd=KDTree(len(P)); [kd.insert(p,i) for i,p in enumerate(P)]; kd.balance(); cand=[q for q in cand if kd.find(q)[2]<.16*(hi-lo).length]
    while len(S)<n and cand: q=max(cand,key=far); S.append(q); cand.remove(q)
    return S
def cut(objs,n=12,seed=1,inner=None,c=None,near=.0,jag=.0):
    """objs 를 n 조각으로 가른다 → [(조각 물건 묶음(원점=무게중심), 무게중심, 크기)]. inner = 갈라진 속의 재질"""
    me=scoop(objs); S=seeds(me,n,seed,c,near); r=random.Random(seed+7); out=[]
    N_=[[(q-p).normalized() for q in S] if 0 else None for p in S]
    for i,p in enumerate(S):
        L=[]; near_=sorted((j for j in range(len(S)) if j!=i),key=lambda j:(S[j]-p).length)[:14]
        for m,mat,sm in me:
            bm=bmesh.new(); bm.from_mesh(m); dead=False
            for j in near_:
                q=S[j]; no=(q-p).normalized(); k=random.Random(min(i,j)*97+max(i,j)*31+seed); tw=Vector((k.uniform(-1,1),k.uniform(-1,1),k.uniform(-1,1)))*jag*(1 if i<j else -1); no=(no+tw).normalized(); co=(p+q)/2
                if all((v.co-co).dot(no)<=0 for v in bm.verts): continue
                g=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,clear_outer=True)
                if not bm.verts: dead=True; break
                e=[x for x in g['geom_cut'] if isinstance(x,bmesh.types.BMEdge) and x.is_valid]
                if e:
                    try:
                        h=bmesh.ops.holes_fill(bm,edges=e,sides=0)
                        for x in h['faces']: x.material_index=1; x.smooth=False
                    except Exception: pass
            if not dead and len(bm.verts)>3:
                q=bpy.data.meshes.new('pc'); bm.to_mesh(q); q.materials.append(mat); q.materials.append(getattr(inner,"m",inner) or mat); L.append(q)
            bm.free()
        if not L: continue
        V=[v.co for q in L for v in q.vertices]; ce=sum(V,Vector())/len(V); lo=Vector([min(v[k] for v in V) for k in range(3)]); hi=Vector([max(v[k] for v in V) for k in range(3)]); e=bpy.data.objects.new('pv',None); bpy.context.scene.collection.objects.link(e)
        for q in L: o=bpy.data.objects.new('pc',q); bpy.context.scene.collection.objects.link(o); o.parent=e; o.location=-ce
        e.location=ce; out.append((e,ce,hi-lo))
    return out
G0=22.0 # 조각이 공중에 오래 걸려 있지 않게: 이보다 느린 낙하는 솟는 높이의 .72 만 남기고 낙하를 이만큼 빠르게 한다
def heavy(g): return (g,1.0) if g>=19 else (G0,.85*math.sqrt(G0/g))
def throw(parts,t,seed=1,c=(0,0,.5),out=1.4,up=(1.0,2.6),spin=5.0,g=9.0,floor=.03,delay=None,hold=.55,slide=.25,shrink=None,keep=()):
    """조각을 c 에서 바깥으로 던진다. delay(무게중심)->늦게 떨어질 시간. 바닥에 닿으면 조금 미끄러지고 눕는다. t<=0 이면 그대로 서 있다"""
    r=random.Random(seed); C=Vector(c); g,kv=heavy(g); up=tuple(u*(kv if u>0 else 1) for u in up)
    for i,(e,ce,sz) in enumerate(parts):
        d=Vector((ce.x-C.x,(ce.y-C.y)*1.0,0)); d=d.normalized() if d.length>1e-3 else Vector((r.uniform(-1,1),r.uniform(-1,1),0)).normalized(); d=(d+Vector((r.uniform(-.35,.35),r.uniform(-.35,.35),0))); v=out*r.uniform(.55,1.15)*(.55+.45*min(1,abs(ce.x-C.x)+abs(ce.z-C.z))); vz=r.uniform(*up); sp=Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-1,1)))*spin; u=t-(delay(ce) if delay else 0)
        if u<=0 or i in keep: continue
        z0=ce.z; rest=max(.02,min(sz)*.5*.8)+floor; dz=z0-rest; tl=(vz+math.sqrt(max(0,vz*vz+2*g*max(0,dz))))/g if dz>0 or vz>0 else 0; q=min(u,tl); z=z0+vz*q-.5*g*q*q; x=ce.x+d.x*v*q; y=ce.y+d.y*v*q; a=sp*q
        if u>tl:
            w=u-tl; k=1-math.exp(-w*7); x+=d.x*v*slide*k; y+=d.y*v*slide*k; b=abs(math.sin(min(math.pi,w*14)))*min(.12,.03*abs(vz-g*tl)*.4)*(w*14<math.pi); z=max(rest,rest+b); a=a+sp*.10*k; z=rest+b
        e.location=(x,y,max(z,rest*.6)); e.rotation_euler=Euler((a.x,a.y,a.z))
        if shrink is not None: s=max(.001,shrink); e.scale=(s,s,s)
    return parts
def topple(objs,axis,ang,at): # at 을 축으로 넘어뜨린다(axis='x'|'y')
    from s3 import piv
    g=piv(objs,at); return put(g,at,(ang if axis=='x' else 0,ang if axis=='y' else 0,0),1)
def made(fn,f,quiet=True):
    """옛 물건 함수 fn 을 f 칸 모습으로 만들고, 새로 생긴 (부모 없는) 물건들을 돌려준다. quiet 면 튀는 부스러기는 뺀다"""
    m=sys.modules[fn.__module__]; old=getattr(m,'chunks',None)
    if quiet and old: m.chunks=lambda *a,**k:None
    b=set(o.name for o in bpy.data.objects)
    try: fn(f)
    finally:
        if old: m.chunks=old
    return [o for o in bpy.data.objects if o.name not in b and o.parent is None]
def dimall(k): # 빛나는 재질을 k 배로(식는다)
    for m in bpy.data.materials:
        if m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type=='BSDF_PRINCIPLED':
                    s=n.inputs['Emission Strength']
                    if not s.is_linked: s.default_value*=k
def T(f,f0): return (f-f0)/16
def halves(objs,co,no,inner=None):
    """평면(co,no) 하나로 두 동강 낸다 → [(위쪽 묶음,무게중심,크기),(아래쪽 …)]"""
    me=scoop(objs); out=[]; co=Vector(co); no=Vector(no).normalized()
    for sg in (1,-1):
        L=[]
        for m,mat,sm in me:
            bm=bmesh.new(); bm.from_mesh(m); g=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no*-sg,clear_outer=True); e=[x for x in g['geom_cut'] if isinstance(x,bmesh.types.BMEdge) and x.is_valid]
            if e:
                try:
                    h=bmesh.ops.holes_fill(bm,edges=e,sides=0)
                    for x in h['faces']: x.material_index=1; x.smooth=False
                except Exception: pass
            if len(bm.verts)>3: q=bpy.data.meshes.new('hf'); bm.to_mesh(q); q.materials.append(mat); q.materials.append(getattr(inner,'m',inner) or mat); L.append(q)
            bm.free()
        if not L: out.append(None); continue
        out.append(wrap(L))
    return out
def wrap(L):
    V=[v.co for q in L for v in q.vertices]; ce=sum(V,Vector())/len(V); lo=Vector([min(v[k] for v in V) for k in range(3)]); hi=Vector([max(v[k] for v in V) for k in range(3)]); e=bpy.data.objects.new('pv',None); bpy.context.scene.collection.objects.link(e)
    for q in L: o=bpy.data.objects.new('pc',q); bpy.context.scene.collection.objects.link(o); o.parent=e; o.location=-ce
    e.location=ce; return (e,ce,hi-lo)
def whole(objs): # 통째로 한 덩어리
    return wrap([_keep(m,mat) for m,mat,_ in scoop(objs)])
def _keep(m,mat):
    if not m.materials: m.materials.append(mat)
    return m
def fly(p,t,v,w=(0,0,0),g=11.0,rest=None,lay=None,bounce=.22):
    """한 덩어리를 속도 v, 회전 w 로 던진다. rest 높이에 닿으면 한 번 튀고, lay 각도로 눕는다"""
    e,ce,sz=p; 
    if t<=0: return
    g,kv=heavy(g); r=(min(sz)*.45+.02) if rest is None else rest; v=Vector(v); w=Vector(w); v.z*=kv if v.z>0 else 1; dz=ce.z-r; tl=(v.z+math.sqrt(max(0,v.z*v.z+2*g*max(0,dz))))/g; q=min(t,tl); x=ce.x+v.x*q; y=ce.y+v.y*q; z=ce.z+v.z*q-.5*g*q*q; a=w*q
    if t>tl:
        u=t-tl; vb=abs(v.z-g*tl)*bounce; tb=2*vb/g; k=1-math.exp(-u*6); x+=v.x*.16*k; y+=v.y*.16*k; z=r+max(0,vb*u-.5*g*u*u if u<tb else 0)
        if lay is not None: m=min(1,u/.10); L=Vector(lay); a=a.lerp(L,m*m*(3-2*m))
    e.location=(x,y,max(z,r*.8)); e.rotation_euler=Euler((a.x,a.y,a.z))
