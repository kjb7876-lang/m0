import os
# stage5: skeleton (game bones untouched + ankles, hands, cloak), skin weights, export raw glb
import bpy,math,numpy as np,sys
from mathutils import Vector as V
from mathutils.kdtree import KDTree
bpy.ops.wm.open_mainfile(filepath='/tmp/w/s4.blend');sc=bpy.context.scene;B=bpy.data.objects['Hwando_Body']
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath='/tmp/w/old.glb');new=[o for o in bpy.data.objects if o not in old]
rig=[o for o in new if o.type=='ARMATURE'][0]
for o in new:
    if o.type=='MESH' and not (o.parent_type=='BONE' or o.parent and o.parent.name.startswith('Hwando_Weapon')) and any(m.type=='ARMATURE' for m in o.modifiers): bpy.data.objects.remove(o)
rig.data.pose_position='REST'
bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT');eb=rig.data.edit_bones
def bone(n,h,t,p): b=eb.new(n);b.head=h;b.tail=t;b.parent=eb[p];b.use_connect=False;return b
print({b.name:(tuple(round(x,3) for x in b.head),tuple(round(x,3) for x in b.tail)) for b in eb})
for s,k in((1,'L'),(-1,'R')):
    bone('Sole_'+k,(s*.112,.012,.100),(s*.118,-.115,.030),'Shin_'+k)
    h=(.337,-.050,.856) if s>0 else (-.336,-.088,.860);t=(.322,-.066,.750) if s>0 else (-.314,-.123,.780);bone('Weapon_SocketHand_'+k,h,t,'Forearm_'+k)
ND=8
for i in range(ND):
    a=2*math.pi*(i+.5)/ND;x,y=math.sin(a),-math.cos(a);bone(f'Cloak_{i}',(x*.17,y*.15,.97),(x*.27,y*.25,.50),'Pelvis')
bpy.ops.object.mode_set(mode='OBJECT')
me=B.data;n=len(me.vertices);P=np.empty(n*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3).astype(float)
pid=np.empty(n,np.float32);me.attributes['pid'].data.foreach_get('value',pid);pid=np.round(pid).astype(int);names=B['parts'].split(',')
info=np.empty(n*4,np.float32);me.color_attributes['info'].data.foreach_get('color',info);U=info.reshape(-1,4)[:,0]
d=np.load('/tmp/w/anat.npz');ap=d['pos'];aw=d['W'];vg=list(d['vg']);
BN=['Pelvis','Spine_Chest','Head_Hood','Arm_L','Forearm_L','Weapon_SocketHand_L','Arm_R','Forearm_R','Weapon_SocketHand_R','Thigh_L','Shin_L','Sole_L','Thigh_R','Shin_R','Sole_R']+[f'Cloak_{i}' for i in range(ND)];ix={b:i for i,b in enumerate(BN)}
MP={'Pelvis':'Pelvis','Spine':'Spine_Chest','Head':'Head_Hood'}
for k in'LR': MP.update({'Clav'+k:'Spine_Chest','Arm'+k:'Arm_'+k,'Fore'+k:'Forearm_'+k,'Hand'+k:'Weapon_SocketHand_'+k,'Thigh'+k:'Thigh_'+k,'Shin'+k:'Shin_'+k,'Foot'+k:'Sole_'+k})
A=np.zeros((len(ap),len(BN)))
for j,g in enumerate(vg):
    if g in MP: A[:,ix[MP[g]]]+=aw[:,j]
A/=A.sum(1)[:,None]+1e-9
def knn(mask,sel,k):
    ids=np.where(mask)[0];t=KDTree(len(ids))
    for q,i in enumerate(ids): t.insert(ap[i],q)
    t.balance();out=np.zeros((len(sel),len(BN)))
    for r_,i in enumerate(sel):
        h=t.find_n(V(P[i]),k);w=np.array([1/(x[2]+.004)**2 for x in h]);out[r_]=(A[ids[[x[1] for x in h]]]*w[:,None]).sum(0)/w.sum()
    return out
E=np.empty(len(me.edges)*2,int);me.edges.foreach_get('vertices',E);E=E.reshape(-1,2)
W=np.zeros((n,len(BN)))
def smooth(sel,it,w):
    m=np.full(n,-1);m[sel]=np.arange(len(sel));e=m[E];e=e[(e>=0).all(1)]
    for _ in range(it):
        a=np.zeros_like(w);c=np.zeros(len(sel));np.add.at(a,e[:,0],w[e[:,1]]);np.add.at(a,e[:,1],w[e[:,0]]);np.add.at(c,e[:,0],1);np.add.at(c,e[:,1],1);w=.5*w+.5*a/np.maximum(c,1)[:,None]
    return w
arm=A[:,[ix[b] for b in BN if 'Arm' in b or 'Fore' in b or 'Hand' in b]].sum(1);leg=A[:,[ix[b] for b in BN if b[:4] in('Thig','Shin','Sole')]].sum(1);X=ap[:,0]
def one(sel,b): w=np.zeros((len(sel),len(BN)));w[:,ix[b]]=1;return w
def blend(sel,b0,b1,f): w=np.zeros((len(sel),len(BN)));w[:,ix[b0]]=1-f;w[:,ix[b1]]+=f;return w
for q,nm in enumerate(names):
    sel=np.where(pid==q)[0]
    if not len(sel): print('EMPTY',nm);continue
    p=P[sel];z=p[:,2];side=nm[-1] if nm[-1] in'LR' else ''
    if side: sm=(X>0) if side=='L' else (X<0)
    if nm in('hood','lining'): w=blend(sel,'Spine_Chest','Head_Hood',.35+.65*ss(1.44,1.54,z))
    elif nm=='head': w=blend(sel,'Spine_Chest','Head_Hood',ss(1.41,1.49,z))
    elif nm=='cowl': w=blend(sel,'Spine_Chest','Head_Hood',.40*ss(1.42,1.50,z)); 
    elif nm in('pouch','flap','scabbard','belt','belt2') or nm.startswith('buckle'): w=one(sel,'Pelvis')
    elif nm.startswith('strap'):   # rides on the cloth right under it, so it never sinks in when the chest turns
        ids=np.where(np.isin(pid,[names.index(x) for x in('cape1','cape2','mid1','belt')]))[0];t_=KDTree(len(ids))
        for a_,i_ in enumerate(ids): t_.insert(P[i_],a_)
        t_.balance();w=np.stack([W[ids[[h[1] for h in t_.find_n(V(P[i_]),12)]]].mean(0) for i_ in sel])
        for b_ in BN:
            if b_ not in('Pelvis','Spine_Chest'): w[:,ix['Spine_Chest' if 'Arm' in b_ or 'Fore' in b_ else 'Pelvis']]+=w[:,ix[b_]];w[:,ix[b_]]=0
        w=smooth(sel,14,w)
    elif nm=='sash': w=blend(sel,'Pelvis','Spine_Chest',.5*ss(1.0,1.07,z))
    elif nm.startswith('sole'): w=one(sel,'Sole_'+side)
    elif nm.startswith('boot'): w=blend(sel,'Shin_'+side,'Sole_'+side,ss(.165,.095,z))
    elif nm.startswith('shinwrap'): w=blend(sel,'Shin_'+side,'Thigh_'+side,.5*ss(.385,.46,z))
    elif nm.startswith(('sleeve','armwrap','glove','cuff')): 
        w=smooth(sel,{'s':8,'a':4,'g':2,'c':2}[nm[0]],knn(sm&(arm>.05),sel,10))
        if nm.startswith('sleeve'):
            sg=1 if side=='L' else -1;h=np.array([sg*.215,0,1.375]);dr=np.array([sg*.300,-.027,1.088])-h;t=((p-h)@dr)/np.linalg.norm(dr);q=(1-ss(-.01,.105,t))[:,None];w=w*(1-q)+one(sel,'Spine_Chest')*q
        if nm.startswith('cuff'): w[:]=w.mean(0)
    elif nm=='trousers': w=smooth(sel,8,knn((arm<.05)&(ap[:,2]<1.1),sel,10))
    elif nm=='tunic':
        w=smooth(sel,10,knn(leg<.6,sel,10));lo=ss(1.06,.96,z)[:,None];w=w*(1-lo)+one(sel,'Pelvis')*lo
    elif nm.startswith('cape'):
        w=smooth(sel,26,knn(leg<.3,sel,14));f=[ix[b] for b in BN if 'Fore' in b or 'Hand' in b]
        for k in'LR': w[:,ix['Arm_'+k]]+=w[:,ix['Forearm_'+k]]+w[:,ix['Weapon_SocketHand_'+k]]
        q=np.maximum(ss(.195,.265,np.abs(p[:,0])),ss(1.30,1.36,z))[:,None]   # cloth hanging between arm and ribs stays with the ribs
        q=q*(1-.62*ss(.05,-.06,p[:,1])*ss(.31,.19,np.abs(p[:,0])))[:,None]   # chest panels stay on the chest when the arm crosses the body
        for k in'LR': w[:,ix['Spine_Chest']]+=(w[:,[ix['Arm_'+k]]]*(1-q*.76))[:,0];w[:,[ix['Arm_'+k]]]*=q*.76
        w[:,f]=0;w=smooth(sel,16,w);w[:,ix['Spine_Chest']]+=w[:,ix['Pelvis']]+w[:,ix['Head_Hood']];w[:,ix['Pelvis']]=w[:,ix['Head_Hood']]=0
        lo=1-ss(.95,1.22,z);w[:,ix['Pelvis']]+=w[:,ix['Spine_Chest']]*lo;w[:,ix['Spine_Chest']]*=1-lo   # same waist-to-chest twist as the layer below
    elif nm in('skirt1','skirt2','mid1'):
        w=np.zeros((len(sel),len(BN)));th=np.arctan2(p[:,0],-p[:,1])%(2*np.pi)/(2*np.pi)*ND-.5;i0=np.floor(th).astype(int);f=th-i0;f=ss(0,1,f)
        if nm=='mid1': sp=ss(.95,1.22,z);T=.42*ss(.98,.72,z);C=.55*ss(1.05,.75,z)
        else: sp=0*z;T=.80*ss(.93,.60,z);C=.75*ss(.97,.62,z)
        L=ss(-.115,.115,p[:,0]);w[:,ix['Thigh_L']]=T*L;w[:,ix['Thigh_R']]=T*(1-L);r_=(1-T)
        for k_,g in((i0,1-f),(i0+1,f)): np.add.at(w,(np.arange(len(sel)),[ix[f'Cloak_{a%ND}'] for a in k_]),r_*C*g)
        w[:,0]+=r_*(1-C)*(1-sp);w[:,1]+=r_*(1-C)*sp
    else: print('NO RULE',nm);w=one(sel,'Spine_Chest')
    W[sel]=w
o_=np.argsort(-W,1);
for r_ in range(4,len(BN)): W[np.arange(n),o_[:,r_]]=0
W[W<.012]=0;W/=W.sum(1)[:,None]
B.vertex_groups.clear()
for j,b in enumerate(BN):
    g=B.vertex_groups.new(name=b);i=np.where(W[:,j]>0)[0]
    # group equal-ish values to keep this quick
    wv=np.round(W[i,j],3)
    for val in np.unique(wv): g.add(i[wv==val].tolist(),float(val),'REPLACE')
B.parent=rig;B.matrix_parent_inverse.identity();m=B.modifiers.new('Armature','ARMATURE');m.object=rig
# base = hood drawn (face hidden), shape key 'open' = hood pushed back
dr=np.empty(n*3,np.float32);me.attributes['drawn'].data.foreach_get('vector',dr);dr=dr.reshape(-1,3)
# vertices of the other parts keep their place
hs=np.isin(pid,[names.index('hood'),names.index('lining')]);dr=np.where(hs[:,None],dr,P)
B.shape_key_add(name='Basis',from_mix=False);k=B.shape_key_add(name='open',from_mix=False);k.data.foreach_set('co',P.astype(np.float32).ravel());B.data.shape_keys.key_blocks['Basis'].data.foreach_set('co',dr.astype(np.float32).ravel());me.vertices.foreach_set('co',dr.astype(np.float32).ravel())
k.value=1.
np.savez('/tmp/w/skin.npz',P=P,W=W,pid=pid,names=np.array(names),BN=np.array(BN))
for a in list(me.attributes):
    if a.name in('pid','drawn','info'): me.attributes.remove(a)
rig.data.pose_position='POSE';bpy.ops.wm.save_as_mainfile(filepath='/tmp/w/s5.blend')
bpy.ops.export_scene.gltf(filepath='/tmp/w/new-raw.glb',export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_morph=True,export_morph_normal=True,export_image_format='AUTO',export_yup=True,export_def_bones=False,export_attributes=False)
print('ACT',[a.name for a in bpy.data.actions])
