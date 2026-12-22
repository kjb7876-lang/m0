# stage2: pose + base anatomy parts (boots, trousers+shin wraps, tunic, gloves, sleeves, head) -> /tmp/w/s2.blend
import bpy,math,bmesh,numpy as np
from mathutils import Vector as V,Matrix,Quaternion,noise
bpy.ops.wm.open_mainfile(filepath='/tmp/w/s1src.blend')
sc=bpy.context.scene;b=bpy.data.objects['body'];a=bpy.data.objects['src']
P=a.pose.bones
def act(o): bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
# --- pose: put chains onto the game's rest joints
def aim(n,head,tail):
    pb=P[n];bpy.context.view_layer.update();cur=pb.matrix.copy();d0=(cur.to_3x3()@V((0,1,0))).normalized();d1=(V(tail)-V(head)).normalized()
    q=d0.rotation_difference(d1);m=q.to_matrix().to_4x4()@cur.to_3x3().to_4x4();m.translation=V(head);pb.matrix=m;bpy.context.view_layer.update()
for s,k in((1,'L'),(-1,'R')):
    m=lambda x,y,z:V((x*s,y,z))
    sh=m(.222,0,1.372);el=m(.300,-.02 if s>0 else -.034,1.088)
    d=(m(.044,-.026,-.27) if s>0 else m(.042,-.062,-.262)).normalized();wr=el+d*.228
    aim('Clav'+k,m(.03,-.01,1.385),sh);aim('Arm'+k,sh,el);aim('Fore'+k,el,wr);aim('Hand'+k,wr,wr+(d+m(0,-.02,0)).normalized()*.09)
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(b.evaluated_get(dg));vg=[g.name for g in b.vertex_groups]
src=np.array([v.co for v in b.data.vertices]);pos=np.array([v.co for v in me.vertices]);n=len(pos)
W=np.zeros((n,len(vg)))
for v in b.data.vertices:
    for g in v.groups: W[v.index,g.group]=g.weight
W/=W.sum(1,keepdims=True);gi={g:i for i,g in enumerate(vg)}
handM={k:(a.matrix_world@P['Hand'+k].matrix)@(a.data.bones['Hand'+k].matrix_local.inverted()) for k in 'LR'}
# legs: z remap for the knee, hips
def remap(z): return np.interp(z,[0,.085,.476,.88,1.0,1.8],[0,.085,.440,.862,.995,1.8])
arm=W[:,[gi[x] for x in('ArmL','ForeL','HandL','ArmR','ForeR','HandR')]].sum(1)
pos[:,2]=pos[:,2]*arm+remap(pos[:,2])*(1-arm)
# head: eyes to landmark height
hd=W[:,gi['Head']];pos[:,2]+=.012*hd;pos[:,0]*=1+.10*hd
# --- fingers: curl in source space (left-hand coords mirrored for right)
def fingers(side,curl,thumb):
    s=1 if side=='L' else -1
    q=src.copy();q[:,0]*=s
    sel=np.where((W[:,gi['Hand'+side]]>.3))[0]
    p=q[sel].copy();out=p.copy()
    ys=[-.041,-.067,-.0985,-.1225];xs=[.393,.402,.405,.402]
    isth=(p[:,1]<-.108)&(p[:,2]>.8325)|((p[:,1]<-.136))
    fi=np.argmin(np.abs(p[:,1][:,None]-np.array(ys)[None]),1)
    for f in range(4):
        L=(p[:,2].min()) if 0 else {0:.766,1:.748,2:.748,3:.762}[f]
        k0=.838;Ltot=k0-L;j=[k0,k0-.46*Ltot,k0-.75*Ltot]
        m=(~isth)&(fi==f)&(p[:,2]<k0+.012)
        if not m.any(): continue
        pts=p[m].copy();acc=np.zeros((3,3));R=np.eye(3);T=np.zeros(3)
        cur=pts.copy();org=pts.copy()
        for ji,(jz,ang) in enumerate(zip(j,curl)):
            w=np.clip((jz+.007-org[:,2])/.014,0,1)[:,None]
            # joint pivot carried through previous rotations
            pv=np.array([xs[f]-.0045,ys[f],jz]);pv2=R@pv+T
            t=ang*w[:,0];ax=R@np.array([0,1.,0]);ax/=np.linalg.norm(ax)
            c,si=np.cos(t)[:,None],np.sin(t)[:,None];r=cur-pv2
            rot=r*c+np.cross(ax,r)*si+ax*(r@ax)[:,None]*(1-c);cur=pv2+rot
            c,si=math.cos(ang),math.sin(ang);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);Rn=np.eye(3)+si*K+(1-c)*K@K
            T=pv2-Rn@pv2+Rn@T;R=Rn@R
        out[np.where(m)[0]]=cur
    # thumb: swing across the palm (towards -x) and forward/down
    m=isth;pv=np.array([.392,-.098,.868]);w=np.clip((pv[1]-p[m][:,1]+.006)/.02,0,1)
    r=p[m]-pv
    for ax,ang in thumb:
        ax=np.array(ax,float);ax/=np.linalg.norm(ax);t=ang*w;c,si=np.cos(t)[:,None],np.sin(t)[:,None];r=r*c+np.cross(ax,r)*si+ax*(r@ax)[:,None]*(1-c)
    out[np.where(m)[0]]=pv+r
    out[:,0]*=s
    M=np.array(handM[side]);wh=W[sel,gi['Hand'+side]][:,None]
    pos[sel]=np.where(wh>.6,(out@M[:3,:3].T)+M[:3,3],pos[sel])
fingers('L',[.35,.5,.35],[((0,0,1),.25),((0,1,0),.25)])
fingers('R',[1.15,1.45,1.0],[((0,0,1),.75),((1,0,0),.55),((0,1,0),.35)])
for v,p in zip(me.vertices,pos): v.co=p
body=bpy.data.objects.new('anat',me);sc.collection.objects.link(body);body.vertex_groups.clear()
np.savez('/tmp/w/anat.npz',pos=pos,W=W,vg=np.array(vg))
bpy.data.objects.remove(b);bpy.data.objects.remove(a)
for x in ('L','R'): print('hand',x,np.round(pos[W[:,gi['Hand'+x]]>.9].mean(0),3))
bpy.ops.wm.save_as_mainfile(filepath='/tmp/w/s2.blend')
