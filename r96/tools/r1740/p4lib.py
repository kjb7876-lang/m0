# 4부(타락천사의 추락) 공용 부품: 5부 공방 + 풀·가지·장미·가죽·짚
from p5lib import *
from lib17 import art,main
from kit import _mesh
def limb(P,r0,r1,m,seg=9): return tube(P,r0,m,seg,6,r_end=r1)
def bark(c=(.20,.155,.12),n='bkk'): return M(n,c,.95,0,.55,9,1.0,.7)
def moss(c=(.21,.28,.14),n='mos'): return M(n,c,.97,0,.55,14,.8,.4)
def gst(c=(.33,.34,.36),n='gs1'): return M(n,c,.94,0,.55,5,1.1,.8)
def leafm(c=(.24,.34,.15),n='lf'): return M(n,c,.85,0,.45,12,.6,.7)
def hide(c=(.42,.29,.18),n='hd'): return M(n,c,.92,0,.50,5,.9,.6)
def bone(c=(.72,.66,.52),n='bn'): return M(n,c,.80,0,.25,8,.7,.5)
def straw(c=(.62,.49,.22),n='sw'): return M(n,c,.95,0,.45,16,.7,.6)
def rope(c=(.46,.36,.20),n='rp'): return M(n,c,.95,0,.4,20,.7,.5)
def wood(c=(.33,.23,.15),n='wd'): return tm(n,'oak_veneer_01',.6,color=c,rough=.85,bump=.6,grime=.8,edge=.4)
def blade(x,y,az,l,h,w,m,bend=.6,n=5):
    """풀잎 한 가닥: 밑동에서 솟아 휘어지는 납작한 띠"""
    c,s=math.cos(az),math.sin(az);return tube([(x,y,0),(x+c*l*.25,y+s*l*.25,h*.62),(x+c*l*.62,y+s*l*.62,h*.98),(x+c*l,y+s*l,h*(1-bend*.35))],w,m,4,n,r_end=.002,flat=(w*1.5,w*.35))
def tussock(x,y,r,h,n,ms,seed=1,w=.018):
    rs=random.Random(seed)
    for i in range(n):
        a=2*math.pi*i/n+rs.uniform(-.3,.3);q=r*rs.uniform(0,.35);blade(x+q*math.cos(a),y+q*math.sin(a),a+rs.uniform(-.4,.4),r*rs.uniform(.55,1.1),h*rs.uniform(.55,1.05),w*rs.uniform(.8,1.2),rs.choice(ms))
def bough(z,az,l,w,m,drop=.25,x=0,y=0,n=9,up=.10):
    """침엽수 가지 한 장: 톱니처럼 갈라진 넓은 깃, 끝이 처진다"""
    c,s=math.cos(az),math.sin(az)
    def f(u,v):
        t=v;k=(math.sin(math.pi*min(1,t*.96+.03))**.55)*(.42+.58*(1-(t*n)%1))*w*(1-.35*t);q=(u-.5)*2;r=l*t+.03
        return(x+c*r-s*q*k,y+s*r+c*q*k,z+up*math.sin(math.pi*t*.7)-drop*t*t-.16*abs(q)*k-.05*abs(q)**2*w)
    return grid(f,5,n*4+1,m,.010)
def leaf(P,d,l,w,m,tw=0):
    """잎 한 장: P 에서 방향 d 로"""
    d=np.array(d,float);d/=np.linalg.norm(d);u=np.cross(d,(0,0,1.));u=u/max(1e-6,np.linalg.norm(u));v=np.cross(u,d);u=u*math.cos(tw)+v*math.sin(tw);P=np.array(P,float)
    L=[P,P+d*l*.35+u*w*.5,P+d*l*.7+u*w*.42,P+d*l-np.array((0,0,l*.12)),P+d*l*.7-u*w*.42,P+d*l*.35-u*w*.5];return _mesh('leaf',[tuple(q) for q in L],[(0,1,2,3),(0,3,4,5)],m,False)
def rose(C,r,m,seed=1,n=11):
    """장미 한 송이: 나선으로 감긴 꽃잎"""
    rs=random.Random(seed);C=np.array(C,float);ball(tuple(C),r*.46,m,max(.007,r*.16))
    for i in range(n):
        a=i*2.4;q=r*(.30+.70*i/n);z=r*(.30-.62*i/n);X=(C[0]+q*.62*math.cos(a),C[1]+q*.62*math.sin(a),C[2]+z);solid(ell(X,(r*.44,r*.44,r*.36)).cut(ell((C[0]+q*.30*math.cos(a),C[1]+q*.30*math.sin(a),C[2]+z+r*.22),(r*.40,r*.40,r*.40))),tuple(v-r*.5 for v in X),tuple(v+r*.5 for v in X),max(.007,r*.13),m)
def vine(P,r,m,th=None,seed=1,n=12,leafs=None,k=8,lw=.10):
    """가시덩굴: 굵은 줄기 + 가시 + 잎"""
    limb(P,r,r*.45,m,8);B=bez(P,8);rs=random.Random(seed);th=th or m
    for i in range(n):
        q=np.array(B[rs.randrange(1,len(B)-1)]);a=rs.uniform(0,6.28);b=rs.uniform(-.4,1);d=np.array((math.cos(a),math.sin(a),b));d/=np.linalg.norm(d);tube([tuple(q),tuple(q+d*r*3.0)],r*.42,th,4,r_end=.001)
    if leafs:
        for i in range(k):
            q=np.array(B[rs.randrange(1,len(B)-1)]);a=rs.uniform(0,6.28);d=(math.cos(a),math.sin(a),rs.uniform(-.3,.6));leaf(tuple(q+np.array(d)*r),d,lw*rs.uniform(.8,1.3),lw*.62,rs.choice(leafs),rs.uniform(-.8,.8))
def log(a,b,r0,r1,m,end=None,seed=1):
    o=tube([a,((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2+.01),b],r0,m,12,5,r_end=r1);end=end or M('lend',(.52,.40,.26),.9,0,.35,18,.6,.4)
    for p,q,r in((a,b,r0),(b,a,r1)):
        v=np.array(p,float);d=v-np.array(q,float);d/=np.linalg.norm(d);tube([tuple(v-d*.01),tuple(v+d*.012)],r*.93,end,14)
    return o
def sack(x,y,z,r,h,m,tie=None,lean=0):
    solid(ell((x,y,z+h*.42),(r,r*.86,h*.46)).u(cap((x,y,z+h*.70),(x+lean,y,z+h*.98),r*.40,r*.20),.08),(x-r-.12,y-r-.12,z-.03),(x+r+.12,y+r+.12,z+h*1.12),.018,m);ring((x+lean*.6,y,z+h*.86),r*.30,tie or rope(),.016,'z',16)
def patch(C,rx,ry,m,h=.05):
    """이끼 한 자락: 가장자리가 너덜너덜하고 결이 도톨하다"""
    q=C[0]*9+C[1]*7
    def f(p):
        a=np.arctan2((p[:,1]-C[1])/ry,(p[:,0]-C[0])/rx);k=1+.20*np.sin(3*a+q)+.13*np.sin(5*a+2*q)+.08*np.sin(11*a);r=np.hypot((p[:,0]-C[0])/rx,(p[:,1]-C[1])/ry)/k;return (np.sqrt(r**2+((p[:,2]-C[2])/h)**2)-1)*h*.8+.007*np.sin(31*p[:,0])*np.sin(29*p[:,1])
    return solid(F(f),(C[0]-rx*1.5,C[1]-ry*1.5,C[2]-h-.02),(C[0]+rx*1.5,C[1]+ry*1.5,C[2]+h+.03),.013,m)
def cross(x,y,z,h,m,w=None,t=.045): w=w or h*.62;box(t,t,h,(x,y,z),m,.006);box(w,t*.96,t,(x,y,z+h*.62),m,.006)      # 십자는 언제나 똑바로

def apic(name,path,P,at=(0,0,0),e=.95):
    """아치 모양으로 오린 빛나는 그림(문·창 너머). P = pointed() 테두리"""
    im=bpy.data.images.load(path,check_existing=True);m=bpy.data.materials.new(name);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links
    for q in list(N):N.remove(q)
    t=N.new('ShaderNodeTexImage');t.image=im;t.extension='EXTEND';em=N.new('ShaderNodeEmission');em.inputs[1].default_value=e;o=N.new('ShaderNodeOutputMaterial');L.new(t.outputs[0],em.inputs[0]);L.new(em.outputs[0],o.inputs[0])
    xs=[x for x,_ in P];zs=[z for _,z in P];w,h=max(xs)-min(xs),max(zs)-min(zs);v=[(at[0]+x,at[1],at[2]+z) for x,z in P];ob=_mesh(name,v,[tuple(range(len(v)))],m,False);uv=ob.data.uv_layers.new(name='UVMap')
    for lp in ob.data.loops:
        x,z=P[lp.vertex_index];uv.data[lp.index].uv=((x-min(xs))/w,(z-min(zs))/h)
    return ob
def dust(names,share=.012,firm=1.9):
    """가는 가지·풀잎: 반투명한 선을 또렷하게 세워 줄기에 이어 붙이고, 그래도 떨어져 떠 있는 작은 조각은 지운다(그림 검사와 같은 잣대)"""
    import cv2,hashlib,numpy as np
    from PIL import Image
    for n in names:
        f=f'/tmp/w/bl/fin/{n}.png';tag=f'/tmp/w/bl/fin/{n}.dust';h=lambda:hashlib.md5(open(f,'rb').read()).hexdigest()
        try:
            if open(tag).read()==h():continue
        except OSError:pass
        a=np.array(Image.open(f).convert('RGBA'));al=a[...,3].astype(np.float32);a[...,3]=np.clip(al*firm,0,255).astype(np.uint8);H,W=al.shape;k=max(1,max(W,H)//110)
        for _ in range(4):
            m=(np.array(Image.fromarray(a[...,3]).resize((max(1,W//k),max(1,H//k)),Image.BOX))>90).astype(np.uint8);c,L,S,_c=cv2.connectedComponentsWithStats(m,connectivity=8);T=S[1:,4].sum();bad=[i for i in range(1,c) if S[i,4]<share*T]
            if not bad:break
            big=cv2.dilate(np.isin(L,bad).astype(np.uint8),np.ones((3,3),np.uint8))&(1-cv2.dilate(np.isin(L,[i for i in range(1,c) if i not in bad]).astype(np.uint8),np.ones((1,1),np.uint8)));z=cv2.resize(big,(W,H),interpolation=cv2.INTER_NEAREST)>0;a[z]=0
        Image.fromarray(a).save(f);open(tag,'w').write(h());print('먼지',n,'남은 조각',len(bad))
