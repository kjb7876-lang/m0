# R4016 상담실의 미카엘라: 지금 영웅 모델(r1600)을 줄 당기는 자세로 구부린 그물(mk2.mjs)을 소품과 같은 빛으로 굽는다. mk40.py 첫칸 끝칸 표본수
import sys,json,math;sys.path[:0]=['/tmp/ws/bl']
import numpy as np,iso,paint,bpy
from iso import *
D='/tmp/mk';J=json.load(open(D+'/mesh.json'));ix=np.array(J['ix']).reshape(-1,3);uv=np.array(J['uv']).reshape(-1,2);H=1.78;N=int(sys.argv[4]) if len(sys.argv)>4 else 20
def pts(f):
    v=np.fromfile(f'{D}/f{f}.bin',np.float32).reshape(-1,3);S=H/1.70;c,s=math.cos(math.radians(45)),math.sin(math.radians(45));x,y,z=v[:,0]*S,-v[:,2]*S,v[:,1]*S;return np.stack([x*c-y*s,x*s+y*c,z],1)
AL=np.concatenate([pts(f) for f in range(N)]);U=AL@np.array(iso.RIGHT);V=AL@np.array(iso.UP);BB=(AL.min(0).tolist(),AL.max(0).tolist(),[float(U.min()),float(U.max())],[float(V.min()),float(V.max())]);print('ground',AL[:,2].min(),'top',AL[:,2].max());iso.bounds=lambda o:BB
def one(f,k,sm,ss=2):
    reset();light();P=pts(f);P[:,2]-=AL[:,2].min();me=bpy.data.meshes.new('mk');me.from_pydata(P.tolist(),[],ix.tolist());ul=me.uv_layers.new(name='uv');w=uv[ix.reshape(-1)].copy();w[:,1]=1-w[:,1];ul.data.foreach_set('uv',w.reshape(-1));me.polygons.foreach_set('use_smooth',[True]*len(ix));me.update()
    # 이음매에서 갈라진 점: 같은 자리 점의 법선을 모은다
    import collections
    q=np.round(P,4);u_,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.reshape(-1);e1=P[ix[:,1]]-P[ix[:,0]];e2=P[ix[:,2]]-P[ix[:,0]];fn=np.cross(e1,e2);n=np.zeros((len(u_),3));[np.add.at(n,inv[ix[:,i]],fn) for i in range(3)];n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);me.normals_split_custom_set_from_vertices(n[inv].tolist())
    o=bpy.data.objects.new('mk',me);bpy.context.scene.collection.objects.link(o)
    m=bpy.data.materials.new('mk');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+'/tex.png');nt.links.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.55;m.use_backface_culling=False;me.materials.append(m)
    iso.axes=lambda O:None;name=f'mk{f:02d}';iso.shoot(name,k=k,ss=ss,samples=sm,out='/tmp/ws/out40');img,me_,_=paint.finish(name,src='/tmp/ws/out40',dst='/tmp/ws/out40',line=.5,ink=.6,sat=.86,con=1.06,gamma=.9);print(name,me_['w'],me_['h'],me_['ox'],me_['oy'],flush=True)
if __name__=='__main__':
    import os;os.makedirs('/tmp/ws/out40',exist_ok=True)
    for f in range(int(sys.argv[1]),int(sys.argv[2])):
        if f%int(os.environ.get('OF',1))==int(os.environ.get('I',0)):one(f,float(os.environ.get('K',3)),int(sys.argv[3]))
