# skeleton description (glTF space, metres, model centred on x=0). L side is given, R side is mirrored.
import numpy as np
v=lambda *a:np.array(a,float)
def unit(a):return a/(np.linalg.norm(a)+1e-15)
def frame(y,x):
    y=unit(y);x=unit(x-y*(x@y));z=np.cross(x,y);return np.stack([x,y,z],1)   # columns = local axes in model space
def build(J,cfg):
    """J: dict of joint positions for the L side/centre. returns ordered bones: name,parent,pos,rot(3x3),tail"""
    B=[]
    def add(n,p,h,t,x=None,R=None):
        B.append(dict(name=n,parent=p,pos=np.array(h,float),tail=np.array(t,float),R=np.eye(3) if R is None and x is None else (R if R is not None else frame(np.array(t,float)-h,np.array(x,float)))))
    I=np.eye(3);add('Root',None,v(0,0,0),v(0,.1,0),R=I)
    add('Pelvis','Root',J['pelvis'],J['spine1'],R=I);add('Spine_Low','Pelvis',J['spine1'],J['chest'],R=I);add('Spine_Chest','Spine_Low',J['chest'],J['neck'],R=I);add('Neck','Spine_Chest',J['neck'],J['head'],R=I);add('Head','Neck',J['head'],J['headtop'],R=I)
    for s,k in((1,'L'),(-1,'R')):
        m=v(s,1,1);q=lambda n:J[n]*m;X=v(-1,0,0)
        # hinge axes: +angle about local X bends the elbow forward/up, the knee backwards, the hip forward, the ankle toes-up
        add('Clavicle_'+k,'Spine_Chest',q('clav'),q('shoulder'),x=v(0,0,1))
        add('Arm_'+k,'Clavicle_'+k,q('shoulder'),q('elbow'),x=np.cross(q('elbow')-q('shoulder'),v(0,0,1)))
        add('Forearm_'+k,'Arm_'+k,q('elbow'),q('wrist'),x=np.cross(q('wrist')-q('elbow'),v(0,0,1)))
        # hand: local Y towards the knuckles, local X = thumb side of the knuckle row
        add('Weapon_Socket_'+k,'Forearm_'+k,q('wrist'),q('knuckle'),x=q('thumbdir'))
        if 'pauldron' in J: add('Pauldron_'+k,'Clavicle_'+k,q('pauldron'),q('pauldron')+v(s*.1,-.02,0),R=I)
        for f in('Index','Middle','Ring','Pinky'):
            if f+'1' in J:
                hx=np.cross(q(f+'2')-q(f+'1'),q('palmdir'))
                add(f'{f}1_{k}','Weapon_Socket_'+k,q(f+'1'),q(f+'2'),x=hx);add(f'{f}2_{k}',f'{f}1_{k}',q(f+'2'),q(f+'3'),x=np.cross(q(f+'3')-q(f+'2'),q('palmdir')+v(0,.8,0)))
        if 'Thumb1' in J:
            hx=np.cross(q('Thumb3')-q('Thumb1'),q('palmdir'));add('Thumb1_'+k,'Weapon_Socket_'+k,q('Thumb1'),q('Thumb2'),x=hx);add('Thumb2_'+k,'Thumb1_'+k,q('Thumb2'),q('Thumb3'),x=hx)
        add('Thigh_'+k,'Pelvis',q('hip'),q('knee'),x=v(-1,0,0));add('Shin_'+k,'Thigh_'+k,q('knee'),q('ankle'),x=v(-1,0,0))
        add('Foot_'+k,'Shin_'+k,q('ankle'),q('ball'),x=v(-1,0,0));add('Toe_'+k,'Foot_'+k,q('ball'),q('toe'),x=v(-1,0,0))
        # half-angle helpers keep volume at elbow and knee
        add('Elbow_'+k,'Arm_'+k,q('elbow'),q('wrist'),R=[b for b in B if b['name']=='Forearm_'+k][0]['R']);add('Knee_'+k,'Thigh_'+k,q('knee'),q('ankle'),R=[b for b in B if b['name']=='Shin_'+k][0]['R'])
    for n,p,h,t in cfg.get('extra',[]): add(n,p,h,t,R=I)
    ix={b['name']:i for i,b in enumerate(B)}
    for b in B:b['pi']=ix[b['parent']] if b['parent'] else -1
    return B,ix
