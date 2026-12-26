"""R2990 보물함: 검은 옻칠에 자개를 박은 함. 블렌더(bpy)로 직접 짓고 여는 동작 열 칸을 찍는다. 외부 그림·모델 없음.
   쓰기: python3 chest.py <나올 폴더> [칸 번호…]   → 칸마다 png, 묶기는 sheets.py"""
import bpy,sys,math,random
from mathutils import Vector
out=sys.argv[1];only=[int(v) for v in sys.argv[2:]]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;D=bpy.data
def mat(name,col,metal=0.,rough=.3,emit=None,power=0.,coat=0.,bump=0.,scale=40.):
    m=D.materials.new(name);m.use_nodes=True;N=m.node_tree;b=N.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if emit:b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=power
    if bump:
        t=N.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=6;u=N.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;N.links.new(t.outputs[0],u.inputs['Height']);N.links.new(u.outputs[0],b.inputs['Normal'])
    return m
lac=mat('lacquer',(.022,.010,.012),0,.26,coat=1.,bump=.06,scale=14);red=mat('inner',(.20,.012,.016),0,.5,bump=.1)
brass=mat('brass',(.62,.36,.10),1.,.32,bump=.22,scale=26);dark=mat('iron',(.05,.04,.035),1.,.5,bump=.3)
# 자개: 자리마다 청록·분홍·흰빛이 도는 조각
nac=mat('nacre',(.5,.9,.85),.35,.18,coat=1.);N=nac.node_tree;b=N.nodes['Principled BSDF'];t=N.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=8;t.inputs['Detail'].default_value=2;r=N.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[0].color=(.02,.42,.44,1);r.color_ramp.elements[1].position=.70;r.color_ramp.elements[1].color=(.75,.20,.42,1);e=r.color_ramp.elements.new(.5);e.color=(.35,.85,.72,1);N.links.new(t.outputs[0],r.inputs[0]);N.links.new(r.outputs[0],b.inputs['Base Color']);N.links.new(r.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.18
lid=D.objects.new('lid',None);S.collection.objects.link(lid);X,Y,H,TH=1.0,.64,.62,.05  # 반너비·반깊이·몸통 높이
lid.location=(0,Y,H)
def put(o,m,par=None,bev=.0,seg=3):
    o.data.materials.append(m)
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=seg;q.limit_method='ANGLE'
    for p in o.data.polygons:p.use_smooth=True
    q=o.modifiers.new('w','WEIGHTED_NORMAL')
    if par:o.parent=par;o.matrix_parent_inverse=par.matrix_basis.inverted()
    return o
def box(x,y,z,sx,sy,sz,m,par=None,bev=.015):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return put(o,m,par,bev)
def ball(x,y,z,r,m,par=None,sq=1.):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=20,ring_count=12);o=bpy.context.object;o.scale=(1,sq,1);return put(o,m,par)
def plate(pts,origin,u,v,nrm,m,par=None,th=.012):
    """얇은 판(자개 조각): 평면 좌표 pts 를 origin+u*a+v*b 에"""
    o_,u,v,nrm=map(Vector,(origin,u,v,nrm));k=len(pts);V=[o_+u*a+v*b_ for a,b_ in pts]+[o_+u*a+v*b_+nrm*th for a,b_ in pts];F=[tuple(range(k-1,-1,-1)),tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]
    me=D.meshes.new('p');me.from_pydata(V,[],F);me.update();o=D.objects.new('p',me);S.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    o.data.materials.append(m)
    if par:o.parent=par;o.matrix_parent_inverse=par.matrix_basis.inverted()
    return o
# 몸통: 바닥 + 네 벽(속이 비어 있다)
box(0,0,TH/2+.10,2*X,2*Y,TH,lac);box(0,-Y+TH/2,.10+(H-.10)/2,2*X,TH,H-.10,lac);box(0,Y-TH/2,.10+(H-.10)/2,2*X,TH,H-.10,lac)
for s in(-1,1):box(s*(X-TH/2),0,.10+(H-.10)/2,TH,2*Y,H-.10,lac)
box(0,0,.155,2*X-2*TH,2*Y-2*TH,.01,red)
for s in(-1,1):
    box(s*(X-TH-.006),0,.38,.012,2*Y-2*TH,.42,red);box(0,s*(Y-TH-.006),.38,2*X-2*TH,.012,.42,red)
    for q in(-1,1):# 발·모서리 쇠
        ball(s*(X-.10),q*(Y-.10),.075,.085,brass)
        for z,h in((.17,.15),(H-.075,.13)):
            box(s*(X-.10),q*(Y+.004),z,.24,.022,h,brass,bev=.008);box(s*(X+.004),q*(Y-.10),z,.022,.24,h,brass,bev=.008)
box(0,-Y-.004,H-.018,2*X+.03,.024,.036,brass,bev=.008);box(X+.004,0,H-.018,.024,2*Y+.03,.036,brass,bev=.008);box(-X-.004,0,H-.018,.024,2*Y+.03,.036,brass,bev=.008)
# 뚜껑: 낮은 배 모양(단면 다각형을 밀어낸 것)
sec=[(-Y,0),(-Y,.13)]+[(-Y*math.cos(a),.13+.27*math.sin(a)) for a in [math.pi*i/14 for i in range(1,14)]]+[(Y,.13),(Y,0)]
def shell(pts,x0,x1,m,cap=True):
    k=len(pts);V=[(x0,y,H+z) for y,z in pts]+[(x1,y,H+z) for y,z in pts];F=[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]
    if cap:F+=[tuple(range(k-1,-1,-1)),tuple(range(k,2*k))]
    me=D.meshes.new('l');me.from_pydata(V,[],F);me.update();o=D.objects.new('l',me);S.collection.objects.link(o);bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');return put(o,m,lid,.012,2)
inn=[(y*.9,z*.86+.0) for y,z in sec]
ring=sec+[p for p in reversed(inn)]
shell(ring,-X+.04,X-.04,lac)
for s in(-1,1):shell(sec,min(s*X,s*(X-.045)),max(s*X,s*(X-.045)),lac)
shell([(y*.895,z*.855) for y,z in sec]+[(y*.88,z*.84) for y,z in reversed(sec)],-X+.05,X-.05,red)
for x in(-.62,.62):shell([(y*1.02,z*1.03+(.0 if z else 0)) for y,z in sec]+[(y*.99,z*.985) for y,z in reversed(sec)],x-.055,x+.055,brass)
for s in(-1,1):shell([(y*1.018,z*1.03) for y,z in sec]+[(y*.90,z*.84) for y,z in reversed(sec)],min(s*(X-.03),s*(X+.014)),max(s*(X-.03),s*(X+.014)),brass)
# 자물쇠(구름 모양 앞바탕 + 고리)
for x,z,r_ in((0,H-.02,.13),(-.10,H-.07,.085),(.10,H-.07,.085),(0,H-.14,.085)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r_,depth=.03,location=(x,-Y-.018,z),rotation=(math.pi/2,0,0),vertices=40);put(bpy.context.object,brass,None,.006)
box(0,-Y-.03,H+.05,.12,.03,.17,brass,lid,.02);ball(0,-Y-.05,H-.045,.04,dark);
# 자개 무늬: 피안화 한 송이(앞) + 덩굴(양옆) + 뚜껑 위 별조각. 큰 조각 몇 개로 작게 줄여도 읽히게
def petal(a,l,w,base=.05):
    c,s=math.cos(a),math.sin(a);P=[(base,0),(base+l*.35,w),(base+l*.8,w*.75),(base+l,0),(base+l*.8,-w*.55),(base+l*.35,-w*.6)];return [(c*x-s*y,s*x+c*y) for x,y in P]
def flower(o,u,v,n_,k,par=None):
    for i in range(9):
        a=math.pi*(.02+.96*i/8);plate([(x*k,y*k) for x,y in petal(a,.24 if i%2 else .30,.036)],o,u,v,n_,nac,par)
    plate([(-.012*k,-.02*k),(.012*k,-.02*k),(.02*k,-.26*k),(-.004*k,-.26*k)],o,u,v,n_,nac,par)
for x in(-.62,.62):flower((x*.78,-Y-.001,.335),(1,0,0),(0,0,1),(0,-1,0),.72)
for s in(-1,1):flower((s*(X+.001),0,.32),(0,s,0),(0,0,1),(s,0,0),.86)
for i in range(13):# 뚜껑 앞면을 따라 자개 띠
    x=-.5+i/12.0
    if abs(x)<.07:continue
    y,z=sec[1];plate([(-.026,0),(0,.042),(.026,0),(0,-.042)],(x,-Y-.001,H+.075),(1,0,0),(0,0,1),(0,-1,0),nac,lid)
for j,x in enumerate((-.36,-.18,0,.18,.36)):
    a=math.pi*(.30 if j%2 else .42);y,z=-Y*math.cos(a),.13+.27*math.sin(a);tv=Vector((0,Y*math.sin(a),.27*math.cos(a))).normalized();nv=Vector((0,-tv.z,tv.y));k=.075 if j%2 else .105
    plate([(0,-k),(k*.28,-k*.28),(k,0),(k*.28,k*.28),(0,k),(-k*.28,k*.28),(-k,0),(-k*.28,-k*.28)],(x,y,H+z),(1,0,0),tuple(tv),tuple(nv),nac,lid)
# 안의 빛: 기억 조각 몇 개와 금빛
glow=mat('glow',(.42,.17,.03),.7,.45,(1,.30,.03),1.,bump=.6,scale=18);cry=mat('crystal',(.20,.80,.70),0,.12,(.10,.85,.68),1.)
random.seed(4);bed=box(0,0,.30,2*X-.16,2*Y-.16,.05,glow,None,.0)
for i in range(13):
    bpy.ops.mesh.primitive_cone_add(vertices=5,radius1=.11,radius2=0,depth=.42+.24*random.random(),location=(random.uniform(-.78,.78),random.uniform(-.42,.42),.40),rotation=(random.uniform(-.6,.6),random.uniform(-.6,.6),random.uniform(0,3)));o=bpy.context.object;o.data.materials.append(cry if i%3 else glow)
lamp=D.objects.new('in',D.lights.new('in','POINT'));lamp.data.color=(1,.62,.25);lamp.data.shadow_soft_size=.25;lamp.location=(0,0,.62);S.collection.objects.link(lamp)
# 조명: 왼쪽 위 찬 주광 + 오른쪽 뒤 따뜻한 테두리빛(게임 배우와 같은 방향)
def area(loc,power,col,size):
    l=D.lights.new('a','AREA');l.energy=power;l.color=col;l.size=size;o=D.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector((0,0,.4))-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
area((-3.2,-3.4,4.6),430,(.90,.95,1.),2.2);area((3.6,1.8,3.0),300,(1.,.70,.42),1.6);area((1.6,-4.2,1.6),90,(.75,.86,1.),3.)
w=D.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.11,.14,1);w.node_tree.nodes['Background'].inputs[1].default_value=.8
cam=D.objects.new('c',D.cameras.new('c'));cam.data.type='ORTHO';cam.data.ortho_scale=3.6;S.collection.objects.link(cam);S.camera=cam
az=math.radians(-62);el=math.radians(33);d=9;tgt=Vector((0,.10,.80));cam.location=tgt+Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))*d;cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler()
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=64;S.cycles.use_denoising=True;S.render.resolution_x=S.render.resolution_y=384;S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
# 열 칸: 0 닫힘(놓여 있음) · 1 눌림 · 2~6 왈칵 열림(살짝 넘침) · 7~9 열린 채 빛이 잦아듦
ANG=[0,-1.5,14,46,86,112,104,106,106,106];PW=[0,0,12,40,62,54,36,22,14,9];EM=[0,.1,.8,1.9,2.6,2.2,1.5,1.0,.7,.5];SQ=[1,.94,1.05,1.05,1.02,.99,1,1,1,1]
for f in range(10):
    if only and f not in only:continue
    lid.rotation_euler=(-math.radians(ANG[f]),0,0);lamp.data.energy=PW[f];glow.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=EM[f]*.42;cry.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=EM[f]*.8
    S.render.filepath=f'{out}/{f}.png';bpy.ops.render.render(write_still=True)
