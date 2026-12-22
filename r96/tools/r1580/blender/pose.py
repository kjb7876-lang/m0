# contact sheet of poses: pose.py -- in.blend out.jpg "act:frame:view:cz,..." w h scale
import bpy,sys,math,numpy as np
from mathutils import Vector,Matrix,Euler
a=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.open_mainfile(filepath=a[0]);S=bpy.context.scene;W,H=int(a[3]),int(a[4]);sc=float(a[5])
for o in S.objects:
    if o.type in('LIGHT','CAMERA'): o.hide_render=True
rig=[o for o in S.objects if o.type=='ARMATURE'][0];rig.animation_data_create()
for t in rig.animation_data.nla_tracks: t.mute=True
S.render.engine='CYCLES';S.cycles.samples=10;S.cycles.use_denoising=True;S.cycles.max_bounces=2;S.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.32,.33,.36,1)
def L(loc,e,s):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,1))-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=sc;co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co;S.render.film_transparent=False;S.render.resolution_x=W;S.render.resolution_y=H
rl=[L((-2.2,-2.6,3.4),120,1.6),L((2.6,-1.6,1.6),35,2),L((.5,3,2.6),70,1.5)];bpy.context.view_layer.update();base=[l.matrix_world.copy() for l in rl]
ang={'F':0,'L':90,'B':180,'R':270,'Q':35,'q':-35,'T':145,'t':215};P=dict(
 crouch={'Thigh_L':(-85,0,0),'Shin_L':(100,0,0),'Thigh_R':(-60,0,0),'Shin_R':(90,0,0)},
 arms={'Arm_L':(0,-85,0),'Arm_R':(0,85,0)},guard={'Arm_L':(-70,0,0),'Forearm_L':(-90,0,0),'Arm_R':(-100,0,0),'Forearm_R':(-60,0,0)},
 twist={'Spine_Chest':(15,0,45),'Head_Hood':(0,0,40),'Arm_R':(-120,30,0),'Forearm_R':(-50,0,0)},stride={'Thigh_L':(-45,0,0),'Shin_L':(20,0,0),'Thigh_R':(35,0,0),'Shin_R':(35,0,0),'Sole_R':(-30,0,0)})
ims=[]
for i,it in enumerate(a[2].split(',')):
    act,fr,v,cz=it.split(':')
    if act in P:
        rig.animation_data.action=None
        for b in rig.pose.bones: b.matrix_basis=Matrix()
        for b in rig.pose.bones:  # world-axis rotation about each joint, parents first
            if b.name in P[act]:
                R=Euler([math.radians(x) for x in P[act][b.name]]).to_matrix();r=b.bone.matrix_local.to_3x3();b.matrix_basis=(r.inverted()@R@r).to_4x4()
    else:
        rig.animation_data.action=[x for x in bpy.data.actions if x.name.startswith(act)][0];S.frame_set(int(fr))
    t=math.radians(ang[v]);el=math.radians(12);d=Vector((math.sin(t)*math.cos(el),-math.cos(t)*math.cos(el),math.sin(el)));co.location=Vector((0,0,float(cz)))+d*6;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    for l,b in zip(rl,base): l.matrix_world=Matrix.Rotation(t,4,'Z')@b
    p=f'/tmp/w/_p{i}.png';S.render.filepath=p;bpy.ops.render.render(write_still=True);im=bpy.data.images.load(p);n=np.empty(W*H*4,np.float32);im.pixels.foreach_get(n);ims.append(n.reshape(H,W,4))
k=(len(ims)+1)//2 if len(ims)>5 else len(ims)
while len(ims)%k: ims.append(ims[0]*0)
rows=[np.concatenate(ims[i:i+k],1) for i in range(0,len(ims),k)];A=np.concatenate(rows[::-1],0);im=bpy.data.images.new('o',A.shape[1],A.shape[0]);im.pixels.foreach_set(A.ravel());im.filepath_raw=a[1];im.file_format='JPEG';im.save()
