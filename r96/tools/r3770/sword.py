# 칼 무덤 시트: 게임 카메라와 같은 눈높이(30도)에서 구운 모형
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, noise
what=sys.argv[-2]; S=int(sys.argv[-1]); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=48; sc.cycles.use_denoising=False; sc.render.threads_mode='FIXED'; sc.render.threads=2
sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=S; sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
def mat(n,c,r=.6,m=0.,bump=0.,sc_=6.,dark=None,rust=None,emit=None):
    M=bpy.data.materials.new(n); M.use_nodes=True; t=M.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    tc=t.nodes.new('ShaderNodeTexCoord'); no=t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=sc_; no.inputs['Detail'].default_value=9; no.inputs['Roughness'].default_value=.68; t.links.new(tc.outputs['Object'],no.inputs['Vector'])
    ra=t.nodes.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position=.34; ra.color_ramp.elements[1].position=.66; ra.color_ramp.elements[0].color=(*(dark or [v*.35 for v in c]),1); ra.color_ramp.elements[1].color=(*c,1); t.links.new(no.outputs['Fac'],ra.inputs['Fac'])
    if rust: e=ra.color_ramp.elements.new(.5); e.color=(*rust,1)
    ao=t.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.22; ao.samples=8; t.links.new(ra.outputs['Color'],ao.inputs['Color']); t.links.new(ao.outputs['Color'],b.inputs['Base Color'])
    if bump: bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.05; t.links.new(no.outputs['Fac'],bp.inputs['Height']); t.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    if emit: b.inputs['Emission Color'].default_value=(*emit[:3],1); b.inputs['Emission Strength'].default_value=emit[3]
    return M
STEEL=mat('steel',(.50,.54,.60),.36,.72,.12,5,(.13,.14,.17),(.30,.31,.35)); HELM=mat('helm',(.30,.32,.36),.52,.6,.35,7,(.05,.05,.06),(.14,.12,.11)); GOLD=mat('brass',(.36,.27,.14),.42,.9,.3,12,(.05,.035,.02)); LEATHER=mat('grip',(.10,.055,.04),.8,0,.8,22); CLOTH=mat('cloth',(.13,.15,.24),.95,0,.5,14,(.02,.022,.04)); DIRT=mat('dirt',(.10,.085,.08),.95,0,1.,7,(.018,.016,.018)); ROCK=mat('rock',(.25,.26,.29),.85,0,1.,5,(.05,.05,.06)); SKIN=mat('skin',(.30,.33,.32),.62,0,.7,16,(.07,.075,.09)); NAIL=mat('nail',(.07,.06,.06),.4); RUNE=mat('rune',(.2,.5,.8),.5,emit=(.25,.65,1.,3.2))
def obj(n,vs,fs,m,smooth=False,bev=0,sub=0):
    me=bpy.data.meshes.new(n); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); o.data.materials.append(m)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    if smooth: [setattr(p,'use_smooth',True) for p in me.polygons]
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def rock(p,r,seed,m=ROCK,flat=1.):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=r,location=p); o=bpy.context.object; o.data.materials.append(m); off=Vector((seed*3.1,seed*1.7,seed))
    planes=[(Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(),random.uniform(.55,.85)) for _ in range(11)]
    for v in o.data.vertices:
        n=v.co.normalized(); d=1
        for q,h in planes:
            k=n.dot(q)
            if k>.05: d=min(d,h/k)
        d+=noise.noise(n*3+off)*.08+noise.noise(n*9+off)*.03; v.co=n*r*d; v.co.z*=flat
    o.rotation_euler=(random.uniform(-.4,.4),random.uniform(-.4,.4),random.uniform(0,6)); return o
def mound(R,H,seed=0,m=DIRT):
    n=72; vs=[];fs=[]
    for j in range(n+1):
        for i in range(n+1):
            x=(i/n*2-1)*R; y=(j/n*2-1)*R; d=math.hypot(x,y)/R; a=math.atan2(y,x); e=1+.20*noise.noise(Vector((math.cos(a)*1.3+seed,math.sin(a)*1.3,seed)))+.10*noise.noise(Vector((math.cos(a)*4,math.sin(a)*4,seed)))
            q=max(0,1-(d/.86*e)**2); z=H*q**1.15+(noise.fractal(Vector((x*5,y*5,seed)),1.,2.,5)*.05+noise.noise(Vector((x*17,y*17,seed)))*.018)*min(1,q*4)-(.035 if q<=0 else 0); vs.append((x,y,z))
    for j in range(n):
        for i in range(n):
            f=[j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i]
            if max(vs[k][2] for k in f)>.004: fs.append(f)
    return obj('mound',vs,fs,m,True)
def tube(pts,rad,m,seg=8):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=3; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for q,p,r in zip(sp.points,pts,rad): q.co=(*p,1); q.radius=r
    o=bpy.data.objects.new('t',cu); sc.collection.objects.link(o); cu.materials.append(m); return o
TH=.024
def sword(L=1.75,W=.115,parent=None):
    P=bpy.data.objects.new('sw',None); sc.collection.objects.link(P); T=TH; N=26; vs=[];fs=[]   # 날은 아래로(-z), 손잡이는 위
    for k in range(N+1):
        t=k/N; z=-L*t; w=W*(1-.28*t)*(1 if t<.86 else max(0,(1-t)/.14)**.8); nk=1-.20*max(0,noise.noise(Vector((t*31,2.3,0))))-(.32 if k in(7,15) else 0)
        nl=1-.22*max(0,noise.noise(Vector((t*27,9.1,0))))-(.30 if k in(11,) else 0); vs+=[(-w*nl,0,z),(-w*.34,T,z),(0,T*.45,z),(w*.34,T,z),(w*nk,0,z),(w*.34,-T,z),(0,-T*.45,z),(-w*.34,-T,z)]
    for k in range(N):
        for i in range(8): a=k*8+i;b=k*8+(i+1)%8; fs.append((a,b,b+8,a+8))
    o=[obj('blade',vs,fs,STEEL)]
    g=[]
    for k in range(13):
        t=k/12*2-1; g.append((t*.36,0,.03+.05*t*t-.02))
    o.append(tube(g,[.030+.016*abs(k/6-1)**2.5 for k in range(13)],GOLD)); o.append(rock((0,0,.03),.055,3,GOLD))
    o.append(tube([(0,0,.05+.36*k/16) for k in range(17)],[.027+.006*(k%2) for k in range(17)],LEATHER)); bpy.ops.mesh.primitive_uv_sphere_add(radius=.062,location=(0,0,.46)); q=bpy.context.object; q.data.materials.append(GOLD); o.append(q)
    for q in o: q.parent=P
    return P
def cloth(P,w=.30,h=.85,seed=1,x0=-.30):
    nx,nz=44,60; vs=[];fs=[]
    for j in range(nz+1):
        t=j/nz
        for i in range(nx+1):
            s=i/nx; x=x0+w*(s-.0)*(1+.35*t)+.05*t*math.sin(s*5+seed); y=-.05-.075*math.sin(s*13+t*2.4+seed)*(.25+t)-.05*math.sin(s*6+3*t)-.05*t; z=.0-h*t*(1+.10*math.sin(s*9)); vs.append((x,y,z))
    for j in range(nz):
        t=j/nz
        for i in range(nx):
            s=i/nx; rag=.62+.30*noise.noise(Vector((s*4.2,seed,0)))+.18*noise.noise(Vector((s*15,seed,3))); hole=noise.noise(Vector((s*6+seed*3,t*7,1.7)))
            if t<rag+.12 and not(hole>.42 and t>.22): fs.append((j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i))
    o=obj('cloth',vs,fs,CLOTH,True); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.008; o.parent=P; return o
def helmet(P,at,rot):
    n=48;m=30;vs=[];fs=[]
    for j in range(m+1):
        v=j/m; ph=v*math.pi*.66
        for i in range(n):
            a=i/n*2*math.pi; r=(.165*math.sin(min(ph,1.45))**.75-.05*max(0,ph-1.45)) if ph>0 else 0; z=.23*math.cos(ph)+.03-.10*max(0,ph-1.3); ridge=1+.16*max(0,math.cos(a))**10; vs.append((r*math.cos(a)*1.08*ridge,r*math.sin(a),z))
    for j in range(m):
        for i in range(n):
            a=(i+.5)/n*2*math.pi; v=(j+.5)/m; face=abs((a+math.pi)%(2*math.pi)-math.pi)
            if .50<v<.575 and .10<face<1.05: continue
            if v>.66 and .22<face<.80 and (j%4<2) and int(face*14)%3==0: continue
            k=j*n+i; q=j*n+(i+1)%n; fs.append((k,q,q+n,k+n))
    o=obj('helm',vs,fs,HELM,True); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.014; o.parent=P; o.location=at; o.rotation_euler=rot; return o
def hand(P,rot,s=1.,seed=0,reach=1.,curl=.6):
    H=bpy.data.objects.new('H',None); sc.collection.objects.link(H); H.location=P; H.rotation_euler=rot; H.scale=(s,)*3; o=[]
    mb=bpy.data.metaballs.new('mb%d'%seed); mb.resolution=.016; mb.render_resolution=.011; mb.threshold=.12; mo=bpy.data.objects.new('hand%d'%seed,mb); sc.collection.objects.link(mo); mb.materials.append(SKIN)
    def bone(a,b,ra,rb):
        a,b=Vector(a),Vector(b); n=max(2,int((b-a).length/(min(ra,rb)*.55)))
        for i in range(n+1): t=i/n; e=mb.elements.new(); e.co=a.lerp(b,t); e.radius=(ra+(rb-ra)*t)*1.75; e.stiffness=2
    L=.85*reach; bone((0,0,-.25),(.02,0,L*.5),.072,.052); bone((.02,0,L*.5),(0,0,L),.052,.046); bone((.022,.03,.1),(.02,.03,L),.022,.016)
    W=L+.02; r=random.Random(seed)
    for f,(px,ln,sp) in enumerate(((-.088,.27,-.36),(-.032,.33,-.11),(.028,.34,.10),(.082,.28,.33))):
        k=Vector((px,0,W+.185-.02*abs(f-1.5))); bone((px*.35,0,W-.01),k,.030,.026); a=sp+r.uniform(-.08,.08); c=curl*r.uniform(.6,1.25); d=Vector((math.sin(a),0,math.cos(a))); y=0; p=k
        for j,(fr,rad) in enumerate(((.46,.0215),(.32,.0180),(.26,.0150))):
            y+=c*(.35 if j==0 else .62); q=p+Vector((d.x*math.cos(y),-math.sin(y),d.z*math.cos(y)))*ln*fr; bone(p,q,rad*1.18 if j else rad*1.1,rad*.85); e=mb.elements.new(); e.co=p; e.radius=rad*2.15; e.stiffness=2; p0,p=p,q
        dd=(p-p0).normalized(); o.append(tube([p-dd*.012,p+dd*.018,p+dd*.052],[.0125,.010,.001],NAIL))
    bone((-.03,0,W+.02),(-.125,-.045,W+.10),.034,.025); bone((-.125,-.045,W+.10),(-.165,-.115,W+.19),.022,.016); o.append(tube([(-.163,-.112,W+.185),(-.172,-.13,W+.215),(-.176,-.145,W+.235)],[.011,.009,.001],NAIL))
    for q in o+[mo]: q.parent=H
    return H
def cuff(P,rot,s,seed): 
    n=30;vs=[];fs=[]
    for j in range(13):
        t=j/12
        for i in range(n): a=i/n*2*math.pi; r=(.12+.05*t)*(1+.13*math.sin(a*4+seed+t*2)); vs.append((r*math.cos(a),r*math.sin(a),.50-.62*t+.05*math.sin(a*3+seed)*(1-t)))
    for j in range(12):
        for i in range(n):
            if j<3 and noise.noise(Vector((i*.45,seed,j*.3)))>.12: continue
            k=j*n+i;q=j*n+(i+1)%n; fs.append((k,q,q+n,k+n))
    o=obj('cuff',vs,fs,CLOTH,True); o.modifiers.new('s','SOLIDIFY').thickness=.01; o.location=P; o.rotation_euler=rot; o.scale=(s,)*3
def blades_of_grass(n,R,seed):
    r=random.Random(seed)
    for _ in range(n): a=r.uniform(0,6.28); d=R*r.uniform(.35,.8); x,y=math.cos(a)*d,math.sin(a)*d; h=r.uniform(.08,.2); l=r.uniform(-.1,.1); tube([(x,y,0),(x+l*.4,y,h*.6),(x+l,y+.02,h)],[.006,.004,.0008],LEATHER)
size=2.3; aim=(0,0,.86) if what!='hand' else (0,0,.80)
if what=='sword':
    mound(.62,.17,1); P=sword(1.42); P.location=(.02,0,1.36); P.rotation_euler=(.06,.13,.42); cloth(P,.27,.95,2,-.31); helmet(P,(.02,-.03,.44),(.34,.10,-1.75)).scale=(1.18,1.18,1.18); [rock((math.cos(a)*d,math.sin(a)*d,.05),r,i+2,flat=.8) for i,(a,d,r) in enumerate(((3.6,.40,.105),(4.5,.44,.085),(5.5,.38,.12),(.4,.42,.09),(2.4,.40,.08),(4.05,.30,.07),(5.0,.28,.055)))]; blades_of_grass(16,.6,3)
elif what=='hand':
    mound(.72,.16,5); hand((-.05,.05,.12),(.10,-.10,.25),1.3,1,1.0,.30); hand((.36,-.02,.04),(-.05,.34,-.35),1.05,2,.80,.48); hand((-.42,-.10,.02),(.18,-.42,.7),.95,4,.70,.42); cuff((-.05,.05,.10),(.10,-.10,.25),1.25,1); cuff((.36,-.02,.02),(-.05,.34,-.35),1.,3); [rock((math.cos(a)*d,math.sin(a)*d,.05),r,i+12,flat=.8) for i,(a,d,r) in enumerate(((3.9,.52,.09),(4.9,.50,.11),(5.8,.55,.08),(4.4,.38,.05)))]; blades_of_grass(12,.65,8)
elif what=='grave':
    mound(.95,.13,9,DIRT)
    for i,(x,y,h,w,rx,ry) in enumerate(((-.45,.20,1.15,.30,-.10,-.13),(.08,.05,1.0,.30,.05,.07),(.55,-.12,.62,.27,-.05,.24))):
        n=26; pr=[]; broken=i==2
        for k in range(n+1):
            a=math.pi*k/n; px=w*math.cos(a); pz=h-w*.9+w*.9*math.sin(a)
            if broken: pz=min(pz,h*.80+.14*px/w+.06*noise.noise(Vector((k*.7,3,0))))
            pr.append((px,pz))
        pr=[(w,-.2)]+pr+[(-w,-.2)]; m=len(pr); vs=[(p[0],-.075,p[1]) for p in pr]+[(p[0],.075,p[1]) for p in pr]; fs=[tuple(range(m)),tuple(range(2*m-1,m-1,-1))]+[(k,(k+1)%m,(k+1)%m+m,k+m) for k in range(m)]
        o=obj('st',vs,fs,ROCK,False,.022); o.location=(x,y,0); o.rotation_euler=(rx,ry,.55); 
        if not broken:
            zz=h-w*.75; R=w*.52; T=[tube([(R*math.cos(a/20*6.2832),-.08,zz+R*math.sin(a/20*6.2832)) for a in range(21)],[.012]*21,NAIL),tube([(0,-.08,zz-R),(0,-.08,zz+R*.7)],[.013,.013],NAIL)]+[tube([(0,-.08,zz-R*.55+j*R*.42),(s*R*.62,-.08,zz-R*.05+j*R*.42)],[.011,.011],NAIL) for j in range(3) for s in(-1,1)]
            for t in T: t.parent=o
    [rock((math.cos(a)*d,math.sin(a)*d,.04),r,i+22,flat=.8) for i,(a,d,r) in enumerate(((4.2,.6,.12),(5.1,.62,.09),(5.7,.75,.13),(3.6,.72,.08)))]; blades_of_grass(22,.9,12); size=2.5; aim=(0,0,.68)
elif what=='blade': TH=.062; P=sword(1.75,.13); P.location=(0,0,.60); size=2.46; aim=(0,0,0)
elif what=='stone': rock((0,0,0),.8,5); size=2.2; aim=(0,0,0)
flat=what in('blade','stone'); el=math.radians(4 if flat else 30); az=math.radians(-90); d=Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=size; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=Vector(aim)+d*8; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); sc.camera=co
def area(p,e,c,s): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=s; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=Vector(aim)+Vector(p); o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((-2.6,-1.6,3.4),260,(.78,.88,1.),1.2); area((2.8,1.8,1.6),230,(.42,.66,1.),1.0); area((.6,-3.4,.6),26,(.8,.75,.95),2.5)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.18,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
sc.render.filepath='/tmp/r3770/r_%s.png'%what; bpy.ops.render.render(write_still=True)
