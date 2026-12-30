# R3615 다시 굽기: 옛 모형(@art)을 새 겉면·빛으로 굽는다. 뒤집어 쓰는 물건은 모형을 뒤집어 한 장 더 굽고(빛은 늘 왼쪽 위), 바닥에 눕는 그림자도 모형에서 굽는다.
#  python r3615.py MODULE[,MODULE…] OUT_DIR [이름…]   (환경 N/OF 로 나눠 돌리기)
import sys,os,json,math,time,importlib,random
sys.path[:0]=['/tmp/w/bl','/tmp/w/r17','/tmp/w/new3d']
import numpy as np,cv2
MODS,OUTD=sys.argv[1].split(','),sys.argv[2];NAMES=sys.argv[3:]
import lib17
from lib17 import *
for m in MODS:importlib.import_module(m)
try:import remodel   # R3615 새로 지은 모형(같은 이름이면 이것이 이긴다)
except ModuleNotFoundError:remodel=None
import iso,paint
if remodel is None:print('no remodel')
from mathutils import Matrix,Vector
os.makedirs(OUTD,exist_ok=True)
GROW=json.load(open('/tmp/w/grow.json')) if os.path.exists('/tmp/w/grow.json') else {}
FLIP=set(json.load(open('/tmp/w/flip.json')))
PK=json.load(open('/tmp/packs.json'));FEET={k.split('/')[1] for p in PK for k,a in p['art'].items() if a[7]}|{'h_counter'}   # h_counter 는 나중에 잘라 놓는다
SPX_=24            # 그림자 그림: 1칸 = 24화소(부드러워 이만하면 된다)
KEY=Vector((-.55,-.80,1.05))
def mirror():
    M=Matrix(((0,-1,0,0),(-1,0,0,0),(0,0,1,0),(0,0,0,1)))   # 게임 x↔y
    bpy.context.view_layer.update()   # 방금 놓은 글씨 따위는 아직 자리가 계산되지 않았다
    for o in iso.objs():
        w=o.matrix_world.copy()
        if o.type=='FONT':cx=sum(c[0] for c in o.bound_box)/8;w=w@Matrix.Translation((cx,0,0))@Matrix.Scale(-1,4,(1,0,0))@Matrix.Translation((-cx,0,0))   # 글씨는 뒤집어도 바로 읽히게
        o.matrix_world=M@w
    bpy.context.view_layer.update()
def cast(tag):
    s=bpy.context.scene;O=iso.objs();lo,hi,_,_=iso.bounds(O);h=max(0,hi[2]);sx,sy=-KEY.x/KEY.z*h,-KEY.y/KEY.z*h
    x0,x1=min(lo[0],lo[0]+sx)-.25,max(hi[0],hi[0]+sx)+.25;y0,y1=min(lo[1],lo[1]+sy)-.25,max(hi[1],hi[1]+sy)+.25
    me=bpy.data.meshes.new('fl');me.from_pydata([(x0,y0,0),(x1,y0,0),(x1,y1,0),(x0,y1,0)],[],[(0,1,2,3)]);f=bpy.data.objects.new('fl',me);s.collection.objects.link(f);f.is_shadow_catcher=True
    for o in O:o.visible_camera=False;o.visible_diffuse=False;o.visible_glossy=False
    suns=[o for o in bpy.data.objects if o.type=='LIGHT'];suns.sort(key=lambda o:-o.data.energy)
    for o in suns[1:]:o.hide_render=True
    suns[0].data.angle=math.radians(9);suns[0].data.energy=3
    s.world.node_tree.nodes['Background'].inputs[1].default_value=0
    W,H=max(4,math.ceil((x1-x0)*SPX_)),max(4,math.ceil((y1-y0)*SPX_));cam=bpy.data.cameras.new('t');cam.type='ORTHO';cam.ortho_scale=max(W,H)/SPX_;c=bpy.data.objects.new('t',cam);s.collection.objects.link(c);cx,cy=(x0+x1)/2,(y0+y1)/2;c.location=(cx,cy,50);c.rotation_euler=(0,0,0);cam.clip_end=200;s.camera=c
    s.render.resolution_x=W;s.render.resolution_y=H;s.cycles.samples=24;s.cycles.use_denoising=False;st=s.render.image_settings
    try:st.media_type='IMAGE'
    except Exception:pass
    st.file_format='PNG';st.color_mode='RGBA';st.color_depth='8';p=f'{OUTD}/{tag}.cast.png';s.render.filepath=p;bpy.ops.render.render(write_still=True)
    a=cv2.imread(p,-1)[...,3];a=cv2.GaussianBlur(a,(0,0),.8);cv2.imwrite(p,a);w,hh=W/SPX_,H/SPX_
    json.dump([round(cx-w/2,3),round(-(cy+hh/2),3),round(cx+w/2,3),round(-(cy-hh/2),3)],open(f'{OUTD}/{tag}.cast.json','w'))   # 게임 좌표 네모(그림의 왼쪽 위 = x0,y0)
def one(name,mir):
    r=REG[name];tag=name+('~' if mir else '');mk=f'{OUTD}/{tag}.png'
    t=time.time();k=max(2,min(r['k'],2.4))*GROW.get(name,1);random.seed(7);np.random.seed(7);reset();light(**r['light']);r['fn']()
    if mir:mirror()
    iso.shoot(tag,k=k,ss=2,samples=int(os.environ.get('S17',24)),out=OUTD);a=time.time()
    if r['foot'] or name in FEET:cast(tag)
    fin=dict(r['fin']);[fin.pop(q,None) for q in('ink','line','sat','con','edge','brush')]
    img,me,_=paint.finish(tag,src=OUTD,dst=OUTD,**fin);os.remove(f'{OUTD}/{tag}.exr');print('NEW %-20s %dx%d %.1fs'%(tag,me['w'],me['h'],time.time()-t),flush=True)
if __name__=='__main__':
    L=[(n,m) for n in(NAMES or REG) for m in([0,1] if n in FLIP else [0]) if n in REG and not REG[n]['anim'] and (not REG[n]['slc'] or n in(NAMES or []))];i,n=int(os.environ.get('I',0)),int(os.environ.get('OF',1))
    for j,(nm,m) in enumerate(L):
        if j%n!=i or os.path.exists(f"{OUTD}/{nm}{'~' if m else ''}.png") and not os.environ.get('F'):continue
        try:one(nm,m)
        except Exception as e:
            import traceback;print('FAIL',nm);traceback.print_exc()
