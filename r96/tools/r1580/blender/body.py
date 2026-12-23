# stage1: CC0 realistic male -> scaled, rig joints detected, posed to the game's rest joints -> /tmp/w/s1.blend
import bpy,sys,math
from mathutils import Vector,Matrix
bpy.ops.wm.open_mainfile(filepath='/tmp/w/hb/human_base_meshes_bundle.blend')
b=bpy.data.objects['GEO-body_male_realistic']
for o in list(bpy.data.objects):
    if o is not b: bpy.data.objects.remove(o,do_unlink=True)
sc=bpy.context.scene
if b.name not in sc.collection.objects: sc.collection.objects.link(b)
bpy.context.view_layer.objects.active=b;b.select_set(True)
for m in list(b.modifiers):
    m.levels=0;m.render_levels=0;m.sculpt_levels=0;b.modifiers.remove(m)
H=1.70
vs=[b.matrix_world@v.co for v in b.data.vertices];z0=min(v.z for v in vs);z1=max(v.z for v in vs);cx=sum(v.x for v in vs)/len(vs);k=H/(z1-z0)
for v,w in zip(b.data.vertices,vs): v.co=Vector(((w.x-cx)*k,w.y*k,(w.z-z0)*k))
b.matrix_world=Matrix.Identity(4);b.name='body'
V=[v.co.copy() for v in b.data.vertices]
def cen(f,side=0,xmax=9,xmin=0):
    p=[v for v in V if abs(v.z/H-f)<.01 and (not side or v.x*side>0) and xmin<=abs(v.x)<=xmax];return sum(p,Vector())/max(1,len(p))
for f in (.045,.1,.2,.28,.3,.4,.47,.51,.6,.7,.8,.84,.9): print('H',f,round(f*H,3),[round(c,3) for c in cen(f,1,.2)])
tip=max(V,key=lambda v:v.x);print('tip',tip[:])
import numpy as np
A=np.array(V)
for t in np.arange(0,1.01,.1):
    p=np.array([.18,0,1.40])*(1-t)+np.array(tip)*t; q=A[np.linalg.norm(A-p,axis=1)<.055]
    d=(np.array(tip)-np.array([.18,0,1.40]));d/=np.linalg.norm(d);q=q[np.abs((q-p)@d)<.012]
    print('arm',round(t,1),np.round(p,3),np.round(q.mean(0),3) if len(q) else None,len(q),np.round(q.std(0),3) if len(q) else '')
bpy.ops.wm.save_as_mainfile(filepath='/tmp/w/s0.blend')
