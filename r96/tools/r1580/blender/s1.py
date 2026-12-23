# stage1b: rig source body with matching joints, pose to game rest joints, relaxed/grip hands, save numpy-friendly mesh + weights
import bpy,math
from mathutils import Vector as V,Matrix,Quaternion
bpy.ops.wm.open_mainfile(filepath='/tmp/w/s0.blend')
b=bpy.data.objects['body'];sc=bpy.context.scene
# hands info
import numpy as np
A=np.array([v.co for v in b.data.vertices]);h=A[(A[:,0]>.36)&(A[:,2]<.93)]
print('hand n',len(h),h.min(0),h.max(0))
# finger islands: slice along the arm direction near the tips
J=dict(ShL=(.18,-.012,1.395),ElL=(.302,-.022,1.128),WrL=(.388,-.045,.915),HaL=(.408,-.075,.83))
ad=bpy.data.armatures.new('src');a=bpy.data.objects.new('src',ad);sc.collection.objects.link(a);bpy.context.view_layer.objects.active=a;bpy.ops.object.mode_set(mode='EDIT')
E=ad.edit_bones
def B(n,h,t,p=None):
    e=E.new(n);e.head=h;e.tail=t
    if p:e.parent=E[p]
B('Pelvis',(0,0,.90),(0,0,1.02));B('Spine',(0,0,1.05),(0,0,1.40),'Pelvis');B('Head',(0,0,1.44),(0,-.02,1.7),'Spine')
for s,k in((1,'L'),(-1,'R')):
    m=lambda p:(p[0]*s,p[1],p[2])
    B('Clav'+k,m((.03,-.01,1.39)),m(J['ShL']),'Spine');B('Arm'+k,m(J['ShL']),m(J['ElL']),'Clav'+k);B('Fore'+k,m(J['ElL']),m(J['WrL']),'Arm'+k);B('Hand'+k,m(J['WrL']),m(J['HaL']),'Fore'+k)
    B('Thigh'+k,m((.10,-.008,.88)),m((.106,-.004,.476)),'Pelvis');B('Shin'+k,m((.106,-.004,.476)),m((.120,.012,.085)),'Thigh'+k);B('Foot'+k,m((.120,.012,.085)),m((.14,-.12,.02)),'Shin'+k)
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT');b.select_set(True);a.select_set(True);bpy.context.view_layer.objects.active=a;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
un=sum(1 for v in b.data.vertices if not v.groups);print('unweighted',un)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/w/s1src.blend')
