import sys;sys.path.insert(0,'/tmp/w/bl');from iso import *
def michaela(rot=0,at=(0,0,0),H=1.62,pose=None):
    """공식 3D 영웅 모델(r1305 미카엘라)을 자세만 바꿔 쓴다. rot: 바라보는 방향(도)"""
    bpy.ops.import_scene.gltf(filepath='/tmp/w/gltf/michaela.glb');rig=next(o for o in bpy.data.objects if o.type=='ARMATURE')
    for n in('Icosphere','Mesh_1'):
        o=bpy.data.objects.get(n)
        if o:bpy.data.objects.remove(o,do_unlink=True)
    if rig.animation_data: rig.animation_data.action=None
    for tr in (rig.animation_data.nla_tracks if rig.animation_data else []): tr.mute=True
    for pb in rig.pose.bones: pb.rotation_mode='XYZ';pb.rotation_euler=(0,0,0);pb.location=(0,0,0)
    body=bpy.data.objects['Mesh_0'];bpy.context.view_layer.update()
    # 자세: 뼈를 월드 축 기준으로 돌린다 pose={'Arm_L':((축),도)…}
    for n,ops in (pose or {}).items():
        pb=rig.pose.bones[n]
        for ax,deg in ops:
            M=rig.matrix_world@pb.matrix;p=M.translation.copy();R=Matrix.Translation(p)@Matrix.Rotation(math.radians(deg),4,Vector(ax))@Matrix.Translation(-p);pb.matrix=rig.matrix_world.inverted()@R@M;bpy.context.view_layer.update()
    sc=H/1.662;root=bpy.data.objects.new('mk',None);bpy.context.scene.collection.objects.link(root);rig.parent=root;root.scale=(sc,)*3;root.rotation_euler=(0,0,math.radians(rot));root.location=at;bpy.context.view_layer.update();return rig,body
if __name__=='__main__':
    for i,rot in enumerate((0,45,90,-45)):
        s=reset();light();rig,b=michaela(rot,pose={'Arm_L':[((0,1,0),-70)],'Arm_R':[((0,1,0),70)]} if i>1 else {})
        if i==0:
            for pb in rig.pose.bones:print(pb.name,[round(v,2) for v in (rig.matrix_world@pb.head)],[round(v,2) for v in (rig.matrix_world@pb.tail)])
        shoot('mk%d'%i,k=4,ss=2,samples=20)
