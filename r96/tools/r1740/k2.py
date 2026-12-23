# R1740 공방 도구 2: 자주 쓰는 덩어리(다듬은 돌·성벽 토막·돌무더기·뿌리·문틀·기억 문)
from lib17 import *
from kit import _mesh
def rough(o,amt=.03,scale=.35,lv=3,seed=0,mid=.5):
    """겉면을 돌처럼 울퉁불퉁하게"""
    m=o.modifiers.new('sub','SUBSURF');m.subdivision_type='SIMPLE';m.levels=m.render_levels=lv
    t=bpy.data.textures.new('cl%d'%(seed%7),'CLOUDS');t.noise_scale=scale;t.noise_depth=2
    d=o.modifiers.new('dp','DISPLACE');d.texture=t;d.strength=amt;d.mid_level=mid;d.texture_coords='GLOBAL'
    for p in o.data.polygons:p.use_smooth=True
    return o
def castle(n='cs',c=(.36,.40,.46),s=.55,tid='medieval_blocks_05',**k): return tm(n,tid,s,color=c,rough=.92,bump=.5,noise=.35,nscale=2.4,grime=.65,edge=.42,**k)
def plainstone(n='ps',c=(.44,.43,.41),s=.8,tid='rock_wall_10',**k): return tm(n,tid,s,color=c,rough=.93,bump=.35,noise=.32,nscale=3,grime=.6,edge=.45,**k)
def block(w,d,h,at,mat,rot=0,tilt=None,seed=0,amt=.022): return rough(box(w,d,h,at,mat,.03,rot,tilt),amt,.28,2,seed)
def wallmass(L,H,D=.62,cw=.62,ch=.34,mats=None,seed=1,top=None,merlon=False,x0=0,y0=0,z0=0,gap=.012,skew=0):
    """돌을 한 단씩 엇갈려 쌓은 성벽 토막. top(x)=그 자리의 높이(부서진 윗선)"""
    rs=random.Random(seed);nz=int(H/ch);mats=mats or [castle('c0'),castle('c1',(.31,.345,.40)),castle('c2',(.42,.455,.50))]
    for j in range(nz):
        x=-L/2-(cw/2 if j%2 else 0)
        while x<L/2-1e-3:
            w=cw*rs.uniform(.85,1.2);a=max(x,-L/2);b=min(x+w,L/2);x+=w
            if b-a<.12:continue
            mid=(a+b)/2;lim=top(mid) if top else H
            if (j+.6)*ch>lim:continue
            block(b-a-gap,D*rs.uniform(.92,1.04),ch-gap,(x0+mid,y0+rs.uniform(-.02,.02),z0+j*ch),rs.choice(mats),rs.uniform(-1.5,1.5)+skew,seed=rs.randrange(99))
def rubble(P,mats,seed=1,size=(.10,.30),z=0,flat=.7):
    """P=[(x,y,반지름,개수)…] 돌무더기: 큰 돌은 가운데, 잔돌은 가장자리"""
    rs=random.Random(seed)
    for cx,cy,r,n in P:
        for i in range(n):
            t=math.sqrt(rs.random());a=rs.uniform(0,6.28);s=size[0]+(size[1]-size[0])*(1-t)**1.2*rs.uniform(.7,1.2);hz=max(0,(1-t)*r*.55)
            block(s*rs.uniform(.9,1.5),s*rs.uniform(.8,1.2),s*rs.uniform(.6,.95)*flat*1.3,(cx+r*t*math.cos(a),cy+r*t*math.sin(a)*.8,z+hz*rs.uniform(.2,1)),rs.choice(mats),rs.uniform(0,90),(rs.uniform(-22,22),rs.uniform(-22,22)),seed=i,amt=.03)
def rootset(P,mat,r=.09,seed=1,n=6,fork=2):
    """검은 뿌리: P=[[점…]…] 굵은 줄기마다 가는 가지"""
    rs=random.Random(seed)
    for pts in P:
        tube(pts,r*rs.uniform(.85,1.15),mat,9,n,r_end=r*.16);B=bez(pts,4)
        for k in range(fork):
            b=B[int(len(B)*rs.uniform(.3,.8))];a=rs.uniform(0,6.28);l=rs.uniform(.35,.8)
            tube([tuple(b),(b[0]+l*.5*math.cos(a),b[1]+l*.5*math.sin(a),max(.02,b[2]+rs.uniform(-.1,.2))),(b[0]+l*math.cos(a+.5),b[1]+l*math.sin(a+.5),.015)],r*.42,mat,7,5,r_end=r*.06)
def pic(name,path,e=1.6,w=1,h=1,at=(0,0,0),flip=False):
    """빛나는 그림 한 장(문 너머 풍경). x–z 면에 세운다"""
    im=bpy.data.images.load(path,check_existing=True);m=bpy.data.materials.new(name);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links
    for q in list(N):N.remove(q)
    t=N.new('ShaderNodeTexImage');t.image=im;t.extension='EXTEND';em=N.new('ShaderNodeEmission');em.inputs[1].default_value=e;o=N.new('ShaderNodeOutputMaterial');L.new(t.outputs[0],em.inputs[0]);L.new(em.outputs[0],o.inputs[0])
    v=[(at[0]-w/2,at[1],at[2]),(at[0]+w/2,at[1],at[2]),(at[0]+w/2,at[1],at[2]+h),(at[0]-w/2,at[1],at[2]+h)];ob=_mesh(name,v,[(0,1,2,3)],m,False);uv=ob.data.uv_layers.new(name='UVMap')
    for lp in ob.data.loops:
        co=ob.data.vertices[lp.vertex_index].co;uv.data[lp.index].uv=((co.x-(at[0]-w/2))/w,(co.z-at[2])/h)
    return ob
def frame(w,h,t=.12,d=.16,mat=None,z=0,b=.012,y=0):
    """문틀: 안쪽 폭 w, 높이 h"""
    for s in(-1,1):box(t,d,h+.02,(s*(w/2+t/2),y,z),mat,b)     # 기둥 윗면이 인방 윗면과 겹치면 검은 구멍이 생긴다
    box(w+2*t+.06,d+.03,t,(0,y,z+h),mat,b)
def leaf(w,h,mat,at=(0,0,0),rot=0,style='panel',knob=None,t=.05,pm=None):
    """문짝(왼쪽 끝이 경첩). style: panel(양판문) plank(널문) flat(민문) glass"""
    with group() as g:
        box(w,t,h,(w/2,0,0),mat,.006)
        if style=='panel':
            for z0,z1 in((.10,.42),(.50,.93)):
                for i in range(2):x=w*(.27 if i==0 else .73);box(w*.36,.022,h*(z1-z0),(x,t/2+.004,h*z0),pm or mat,.012)
        if style=='plank':
            for i in range(5):box(w/5-.012,.02,h-.02,(w*(i+.5)/5,t/2+.006,.01),pm or mat,.006)
            for z in(.18,.80):box(w-.02,.03,.09,(w/2,t/2+.02,h*z),M('iron',(.16,.16,.17),.5,.7),.005)
        k=knob or M('knob',(.62,.54,.36),.3,.8);cyl(.028,.06,(w*.88,t/2+.03,h*.48),k,12,axis='y')
    return move(g.objs,at,rot)
