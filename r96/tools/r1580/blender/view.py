# usage: view.py -- in(.glb|.blend) out.jpg [w h] [mode] ; renders 4 views (front,left,back,right)+ 3/4
import bpy,sys,math
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];src,out=a[0],a[1];W=int(a[2]) if len(a)>2 else 420;H=int(a[3]) if len(a)>3 else 760;views=a[4] if len(a)>4 else 'FLBR';cz=float(a[5]) if len(a)>5 else .9;sc=float(a[6]) if len(a)>6 else 2.0;frame=a[7] if len(a)>7 else ''
if src.endswith('.blend'): bpy.ops.wm.open_mainfile(filepath=src)
else:
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
S=bpy.context.scene
for o in S.objects:
    if o.type in('LIGHT','CAMERA'): o.hide_render=True
    if o.animation_data and not frame: 
        o.animation_data.action=None
        for t in o.animation_data.nla_tracks: t.mute=True
    if o.type=='ARMATURE' and not frame: o.data.pose_position='REST'
if frame:
    act,f=frame.split(':')
    for o in S.objects:
        if o.type=='ARMATURE':
            o.animation_data_create()
            for t in o.animation_data.nla_tracks: t.mute=True
            o.animation_data.action=bpy.data.actions[act]
    S.frame_set(int(float(f)))
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=24;S.cycles.use_denoising=True;S.cycles.max_bounces=3
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.32,.33,.36,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.0
def L(loc,e,s):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,1))-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
S.view_settings.view_transform='Standard'
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=sc;co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
S.render.film_transparent=False;S.render.resolution_x=W;S.render.resolution_y=H;S.render.image_settings.file_format='PNG'
ang={'F':0,'L':90,'B':180,'R':270,'Q':35,'q':-35,'T':145,'t':215}
ims=[]
rig=[L((-2.2,-2.6,3.4),120,1.6),L((2.6,-1.6,1.6),35,2),L((.5,3,2.6),70,1.5)]
import numpy as np
from mathutils import Matrix
base=[l.matrix_world.copy() for l in rig]; bpy.context.view_layer.update(); base=[l.matrix_world.copy() for l in rig]
for i,v in enumerate(views):
    t=math.radians(ang[v]);el=math.radians(8)
    # L = character's left side seen
    d=Vector((math.sin(t)*math.cos(el),-math.cos(t)*math.cos(el),math.sin(el)))
    co.location=Vector((0,0,cz))+d*6;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    for l,b in zip(rig,base): l.matrix_world=Matrix.Rotation(t,4,'Z')@b
    p=f'/tmp/w/_v{i}_{abs(hash(out))%9999}.png';S.render.filepath=p;bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(p);n=np.empty(W*H*4,np.float32);im.pixels.foreach_get(n);ims.append(n.reshape(H,W,4));bpy.data.images.remove(im)
A=np.concatenate(ims,1);im=bpy.data.images.new('o',A.shape[1],H);im.pixels.foreach_set(A.ravel());im.filepath_raw=out;im.file_format='JPEG' if out.endswith('jpg') else 'PNG';im.save()
