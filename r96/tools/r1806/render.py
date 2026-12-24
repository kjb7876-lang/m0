"""GLB 를 게임과 비슷한 카메라·색조로 찍는다. render.py glb out.png [--yaws 0,90] [--el 30] [--size 560] [--clip Walk --times 0,.2] [--ink 1] [--samples 20]"""
import bpy,sys,math,argparse,numpy as np
from mathutils import Vector,Matrix
from PIL import Image
a=argparse.ArgumentParser();a.add_argument('glb');a.add_argument('out');a.add_argument('--yaws',default='0,90,180,270');a.add_argument('--el',type=float,default=30);a.add_argument('--size',type=int,default=560);a.add_argument('--clip');a.add_argument('--times',default='0');a.add_argument('--ink',type=int,default=1);a.add_argument('--samples',type=int,default=20);a.add_argument('--span',type=float,default=2.1);a.add_argument('--cy',type=float,default=.88);a.add_argument('--cx',type=float,default=0.);a.add_argument('--cf',type=float,default=0.);a.add_argument('--tone',type=int,default=1);a.add_argument('--cols',type=int,default=4);a.add_argument('--bg',default='.30,.30,.32');a.add_argument('--alpha',type=int,default=0);a.add_argument('--self',type=float,default=.906);a.add_argument('--norm',type=float,default=0)
o=a.parse_args(sys.argv[1:])
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=o.glb);sc=bpy.context.scene
meshes=[m for m in bpy.data.objects if m.type=='MESH' and m.name!='Icosphere'];arm=next((x for x in bpy.data.objects if x.type=='ARMATURE'),None)
for ob in meshes:
    ca=ob.data.color_attributes
    if len(ca):
        src=ca[0];d=np.zeros(len(src.data)*4,np.float32);src.data.foreach_get('color',d);nw=ca.new('SWCOL','FLOAT_COLOR',src.domain);nw.data.foreach_set('color',d)
for m in bpy.data.materials:
    nt=m.node_tree
    if not nt:continue
    lk=next((l for l in nt.links if l.to_socket.name=='Base Color'),None)
    if lk and lk.from_node.type=='VERTEX_COLOR':lk.from_node.layer_name='SWCOL'
    tx=lk and lk.from_socket;out=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL')
    if not tx:continue
    d=nt.nodes.new('ShaderNodeBsdfDiffuse');e=nt.nodes.new('ShaderNodeEmission');s=nt.nodes.new('ShaderNodeAddShader');e.inputs['Strength'].default_value=o.self;nt.links.new(tx,d.inputs['Color']);nt.links.new(tx,e.inputs['Color']);nt.links.new(d.outputs[0],s.inputs[0]);nt.links.new(e.outputs[0],s.inputs[1]);nt.links.new(s.outputs[0],out.inputs['Surface'])
if o.ink:
    im=bpy.data.materials.new('ink');im.use_nodes=True;n=im.node_tree;n.nodes.clear();ou=n.nodes.new('ShaderNodeOutputMaterial');em=n.nodes.new('ShaderNodeEmission');em.inputs['Color'].default_value=(.004,.0012,.0018,1);tr=n.nodes.new('ShaderNodeBsdfTransparent');mx=n.nodes.new('ShaderNodeMixShader');g=n.nodes.new('ShaderNodeNewGeometry');lp=n.nodes.new('ShaderNodeLightPath');mm=n.nodes.new('ShaderNodeMath');mm.operation='MAXIMUM';inv=n.nodes.new('ShaderNodeMath');inv.operation='SUBTRACT';inv.inputs[0].default_value=1;n.links.new(lp.outputs['Is Camera Ray'],inv.inputs[1]);n.links.new(g.outputs['Backfacing'],mm.inputs[0]);n.links.new(inv.outputs[0],mm.inputs[1]);n.links.new(mm.outputs[0],mx.inputs[0]);n.links.new(em.outputs[0],mx.inputs[1]);n.links.new(tr.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],ou.inputs[0])
    for m in meshes:
        m.data.materials.append(im);md=m.modifiers.new('ink','SOLIDIFY');md.thickness=.008;md.offset=1;md.use_flip_normals=True;md.use_rim=False;md.material_offset=len(m.data.materials)-1;md.use_quality_normals=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=0.
def sun(e,v):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.angle=0;l.color=(1,.775,.509);l.use_shadow=False;q=bpy.data.objects.new('s',l);sc.collection.objects.link(q);q.rotation_mode='QUATERNION';return q,v
S,sv=sun(1.7,(-.5,.55,.8))
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=o.span;C=bpy.data.objects.new('c',cam);sc.collection.objects.link(C);sc.camera=C
r=sc.render;r.engine='CYCLES';sc.cycles.samples=o.samples;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0;sc.cycles.transparent_max_bounces=6;r.resolution_x=r.resolution_y=o.size;r.film_transparent=True;sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
if arm and arm.animation_data:
    for t in arm.animation_data.nla_tracks:t.mute=True
def setclip(n):
    act=next((x for x in bpy.data.actions if x.name.split('_Arm')[0]==n or x.name==n),None);assert act,(n,[x.name for x in bpy.data.actions]);arm.animation_data.action=act
    try:arm.animation_data.action_slot=act.slots[0]
    except Exception as e:pass
if o.clip:setclip(o.clip)
elif arm and arm.animation_data:arm.animation_data.action=None
import tempfile,os
tiles=[];fps=r.fps
bgc=np.array([float(x) for x in o.bg.split(',')])
for t in [float(x) for x in o.times.split(',')]:
    if o.clip:f=t*fps;sc.frame_set(int(f),subframe=f%1)
    for y in [float(x) for x in o.yaws.split(',')]:
        e=math.radians(o.el);ya=math.radians(-y)      # 보는 쪽이 앞(+Z → 블렌더 -Y)
        d=Vector((math.sin(ya)*math.cos(e),-math.cos(ya)*math.cos(e),math.sin(e)));ce=Vector((o.cx,-o.cf,o.cy));C.location=ce+d*10;C.rotation_mode='QUATERNION';C.rotation_quaternion=d.to_track_quat('Z','Y')
        la=ya+math.radians(-3);S.rotation_quaternion=Vector((math.sin(la)*math.cos(.872),-math.cos(la)*math.cos(.872),math.sin(.872))).to_track_quat('Z','Y')
        p=tempfile.mktemp('.png');r.filepath=p;bpy.ops.render.render(write_still=True);im=np.asarray(Image.open(p)).astype(float)/255;os.remove(p);c,al=im[...,:3],im[...,3:]
        if o.tone:l=(c@[.2126,.7152,.0722])[...,None];c=np.clip(((l+(c-l)*.9)*1.2-.5)*1.22+.5,0,1)
        tiles.append(np.dstack([c,al]) if o.alpha else c*al+bgc*(1-al))
k=o.cols;rows=[np.hstack(tiles[i:i+k]+[np.zeros_like(tiles[0])]*(k-len(tiles[i:i+k])) if len(tiles)>k else tiles[i:i+k]) for i in range(0,len(tiles),k)]
Image.fromarray((np.vstack(rows)*255).astype(np.uint8)).save(o.out)
