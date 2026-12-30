import sys,os,re
# R3615 소품 입체 재질·빛·마감. iso.mat / iso.light / paint.finish 를 대신한다(부르는 법은 그대로라 옛 모형 1,000여 점이 모두 새 겉면을 입는다).
#  재질: 이름·거칠기로 돌·나무·쇠·천·칠을 가르고, 저마다 결(요철)·닳은 모서리·흘러내린 때·바닥 흙때·윗면 먼지를 얹는다.
import bpy,math,re
from mathutils import Vector
_SRC={};_LAST=[]
def helper():
    """재질을 만든 도우미 이름들(사몽 공방: 이름이 제각각이라 재질 이름 대신 도우미 이름으로 갈래를 정한다)"""
    f=sys._getframe(3);o=[]
    while f and len(o)<3:
        n=f.f_code.co_name
        if n=='<lambda>':
            p=f.f_code.co_filename;L=_SRC.setdefault(p,open(p).read().split('\n') if os.path.exists(p) else []);l=f.f_code.co_firstlineno;m=re.match(r'\s*(\w+)\s*=\s*lambda',L[l-1]) if 0<l<=len(L) else None;n=m[1] if m else ''
        if n=='tm':
            t=str(f.f_locals.get('tid',''));n='WOOD' if re.search('wood|veneer|oak|plank|parquet',t) else 'BARK' if 'bark' in t else 'STEEL' if re.search('rust|metal|iron',t) else 'LEATHER' if 'leather' in t else 'CLT' if re.search('fabric|velvet|velour|linen|carpet|curtain|jacquard|cotton',t) else 'STN'
        if n and n!='mat':o.append(n)
        f=f.f_back
    return o
def kind(name,rough,metal,edge):
    n=name.lower();H=helper();_LAST[:]=H;has=lambda r:any(re.fullmatch(r,h) for h in H[:2])
    if re.match(r'(xe\d)?sn(w|o|ow)?\d*$|snow',n) or 'SNW' in H[:1]:return 'stone'
    if metal>=.3:return 'metal'
    if has(r'LIN|CLT|RAG|FAB|PPR|RSE|RSD|LEA|ROPE|GNT|VEL|SLK|FLT|WOOL|CVS|TWL|PAP|PAPER|CLOTH|WHT|MNQ|FSK|FLESH|STM|foliage|weeds|maple|matroll|bandage|drape|doll|stand_doll|raincoat|fig|soldier'):return 'cloth'
    if has(r'epole|PLK|TIM|WD\d?|DWD|OAK|WOD|WOOD|BRKN|FLR'):return 'wood'
    if has(r'BRANCH|BARK|RT|TRK|treerose'):return 'bark'
    if has(r'CON|COD|CONC|STN|BRK|CMT|PLS|CHR|DOB|CN|SOIL|STO|ROCK|MBL|TER|RUB|holewall|briquette|BONE'):return 'stone'
    if edge==0 and rough>=.9:return 'cloth'
    return 'stone' if rough>=.88 and edge>=.3 and not re.match(r'(ca|cl|bl|sh|be|pi)',n) else 'paint'
    n=name.lower()
    if re.match(r'(gl|e\d?$|emb|glow|fl\d|lt)',n) and rough<.6 and not metal:return 'paint'
    if metal>=.3:return 'metal'
    if re.match(r'(brk|bark|root|rt|vine)',n):return 'bark'
    if re.match(r'(wd|wod|wood|chw|oak|plk|tim)',n):return 'wood'
    if edge==0 and rough>=.9:return 'cloth'
    if rough>=.84 or re.match(r'(st\d|so\d|ps|cs|c\d$|mbl|ash|sol|obs|pil|pi\d|stone|rock|bon|brick|conc)',n):return 'stone'
    return 'paint'
class G:
    """노드 짜기 줄임"""
    def __init__(s,m):s.m=m;s.nt=m.node_tree;s.N=s.nt.nodes;s.L=s.nt.links;s.tc=s.N.new('ShaderNodeTexCoord');s.oi=s.N.new('ShaderNodeObjectInfo');s.geo=s.N.new('ShaderNodeNewGeometry')
    def lk(s,a,b):s.L.new(a,b)
    def put(s,sock,v):
        if hasattr(v,'is_output'):s.lk(v,sock)
        elif isinstance(v,tuple):sock.default_value=v if len(v)==len(sock.default_value) else (*v,1)
        else:sock.default_value=v
    def math(s,op,a,b=0,clamp=False):
        n=s.N.new('ShaderNodeMath');n.operation=op;n.use_clamp=clamp;s.put(n.inputs[0],a);s.put(n.inputs[1],b);return n.outputs[0]
    def mix(s,mode,f,a,b):
        n=s.N.new('ShaderNodeMix');n.data_type='RGBA';n.blend_type=mode;n.clamp_result=mode!='MIX';s.put(n.inputs[0],f);s.put(n.inputs[6],a);s.put(n.inputs[7],b);return n.outputs[2]
    def ramp(s,v,a,b):
        n=s.N.new('ShaderNodeMapRange');n.interpolation_type='SMOOTHSTEP';s.put(n.inputs[0],v);n.inputs[1].default_value=a;n.inputs[2].default_value=b;return n.outputs[0]
    def vec(s,scale=(1,1,1),loc=(0,0,0)):
        n=s.N.new('ShaderNodeMapping');n.inputs['Scale'].default_value=scale;n.inputs['Location'].default_value=loc;s.lk(s.tc.outputs['Object'],n.inputs[0]);return n.outputs[0]
    def noise(s,v,sc,det=5,ro=.6,dis=0):
        n=s.N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=ro;n.inputs['Distortion'].default_value=dis;s.lk(v,n.inputs['Vector']);return n.outputs[0]
    def vor(s,v,sc,feat='DISTANCE_TO_EDGE'):
        n=s.N.new('ShaderNodeTexVoronoi');n.feature=feat;n.inputs['Scale'].default_value=sc;s.lk(v,n.inputs['Vector']);return n.outputs['Distance']
    def grainvec(s,hi,lo):
        """물건의 긴 축(물체 색에 적어 둔다)을 따라 늘인 좌표"""
        vm=s.N.new('ShaderNodeVectorMath');vm.operation='MULTIPLY';mr=s.N.new('ShaderNodeVectorMath');mr.operation='MULTIPLY_ADD';s.lk(s.oi.outputs['Color'],mr.inputs[0]);mr.inputs[1].default_value=(lo-hi,)*3;mr.inputs[2].default_value=(hi,)*3
        s.lk(s.vec(),vm.inputs[0]);s.lk(mr.outputs[0],vm.inputs[1]);return vm.outputs[0]
    def endfade(s,f):
        """널의 마구리(긴 축을 보는 면)에는 결을 점무늬로 찍지 않고 고르게"""
        d=s.N.new('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';s.lk(s.tc.outputs['Normal'],d.inputs[0]);s.lk(s.oi.outputs['Color'],d.inputs[1]);e=s.ramp(s.math('ABSOLUTE',d.outputs['Value']),.6,.85);return s.math('ADD',s.math('MULTIPLY',f,s.math('SUBTRACT',1,s.math('MULTIPLY',e,.85))),s.math('MULTIPLY',e,.85*.49))
    def bump(s,h,strength,dist,nor=None):
        n=s.N.new('ShaderNodeBump');n.inputs['Strength'].default_value=strength;n.inputs['Distance'].default_value=dist;s.lk(h,n.inputs['Height'])
        if nor:s.lk(nor,n.inputs['Normal'])
        return n.outputs[0]
CONF={# 큰 얼룩, 잔 얼룩, 흘러내린 때, 흙때, 윗면 먼지, 닳은 모서리
 'stone':dict(big=.50,fine=.28,streak=.34,ground=.55,dust=.16,edge=.85),
 'bark':dict(big=.40,fine=.60,streak=.10,ground=.35,dust=.10,edge=.75),
 'wood':dict(big=.35,fine=.55,streak=.12,ground=.40,dust=.10,edge=.65),
 'metal':dict(big=.45,fine=.35,streak=.40,ground=.45,dust=.08,edge=.75),
 'cloth':dict(big=.24,fine=.20,streak=.0,ground=.35,dust=.06,edge=.0),
 'gilt':dict(big=.16,fine=.10,streak=.0,ground=.30,dust=.03,edge=.60),   # 금·황동: 흘러내린 때와 긴 긁힘이 나뭇결로 읽혀 빼고, 비스듬히 비친 빛으로 쇠를 보인다
 'paint':dict(big=.26,fine=.22,streak=.34,ground=.45,dust=.07,edge=.55)}
def gold(color,metal):
    """금·황동 빛깔인가: 노랗고 짙은 쇠붙이"""
    r,gg,b=color[:3];return metal>=.3 and r>.09 and r>gg*1.12 and gg>b*1.8 and gg>r*.45
def mat(name,color=(.5,.5,.5),rough=.6,metal=0,tex=None,scale=1.0,bump=.0,noise=0,nscale=6,emit=None,alpha=None,edge=0.0,grime=.0,seed=0,cls=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;g=G(m);b=g.N['Principled BSDF'];c=cls or kind(name,rough,metal,edge);c='gilt' if c=='metal' and not tex and gold(color,metal) else c;C=CONF[c];plain=emit is not None or alpha is not None and alpha<.6
    b.inputs['Metallic'].default_value=min(metal,.75);src=None;nor=None
    if tex:
        im=g.N.new('ShaderNodeTexImage');im.image=bpy.data.images.load(tex['diff'],check_existing=True);im.projection='BOX';im.projection_blend=.25;mp=g.N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/scale,)*3;mp.inputs['Rotation'].default_value=tex.get('rot',(0,0,0));g.lk(g.tc.outputs['Object'],mp.inputs[0]);g.lk(mp.outputs[0],im.inputs[0]);src=im.outputs[0]
        if color!=(.5,.5,.5):src=g.mix('MULTIPLY',1.0,src,(*color,1))
        if tex.get('nor') and bump:
            ni=g.N.new('ShaderNodeTexImage');ni.image=bpy.data.images.load(tex['nor'],check_existing=True);ni.image.colorspace_settings.name='Non-Color';ni.projection='BOX';ni.projection_blend=.25;g.lk(mp.outputs[0],ni.inputs[0]);bw=g.N.new('ShaderNodeRGBToBW');g.lk(ni.outputs[0],bw.inputs[0]);nor=g.bump(bw.outputs[0],bump,.02)
    else:
        r=g.N.new('ShaderNodeRGB');r.outputs[0].default_value=(*color,1);src=r.outputs[0]
    if plain:# 빛나는 것·유리: 얼룩을 얹지 않는다
        g.lk(src,b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough
        if emit:b.inputs['Emission Color'].default_value=(*emit[:3],1);b.inputs['Emission Strength'].default_value=emit[3]
        if alpha is not None:b.inputs['Alpha'].default_value=alpha
        return m
    amt=max(.35,min(1.25,(noise or .1)/.32));gr=max(.4,min(1.3,(grime or .2)/.6));ed=min(1.3,edge/.4) if edge and not re.match(r'(sol|mud|ash|san|sno|np\d)',name.lower()) else 0
    snow=bool(re.match(r'(xe\d)?sn(w|o|ow)?\d*$|snow',name.lower())) or 'SNW' in _LAST[:1]   # 눈: 금·때 없이 폭신하게
    if snow:amt=.35;gr=.25;ed=0
    sh=(seed*1.3,seed*1.7,seed*.3);v=g.vec(loc=sh)
    lu=.30*color[0]+.59*color[1]+.11*color[2];sf=1 if tex and color==(.5,.5,.5) else min(1,max(.22,(lu*(.45 if tex else 1))/.24))   # 어두운 물건에 얹는 밝은 결·먼지·닳은 자리는 그만큼 옅게
    # 물건마다 조금 다른 밝기·온기
    rnd=g.oi.outputs['Random'];src=g.mix('MULTIPLY',g.math('MULTIPLY',rnd,.55),src,(.74,.76,.80,1))
    big=g.noise(v,2.3,4,.55,.6);src=g.mix('MULTIPLY',g.math('MULTIPLY',g.ramp(big,.40,.68),C['big']*amt),src,(.46,.42,.38,1))
    warm=g.noise(g.vec(loc=(3.1,7.7,1.9)),1.6,3);src=g.mix('SOFT_LIGHT',g.math('MULTIPLY',g.ramp(warm,.42,.66),.28*amt),src,(.62,.50,.34,1))
    if c in('wood','bark'):
        gv=g.grainvec(38 if c=='wood' else 13,1.8 if c=='wood' else 2.2);gv=gv;f=g.noise(gv,1.0,6,.62,.9 if c=='wood' else 1.4);f=g.endfade(f) if c=='wood' else f;h=f;hs,hd=(.55,.018) if c=='wood' else (1.0,.055)
        src=g.mix('MULTIPLY',g.math('MULTIPLY',g.ramp(f,.44,.64),C['fine']*(.85 if c=='wood' else 1.35)),src,(.44,.38,.34,1) if c=='wood' else (.34,.28,.24,1));src=g.mix('SCREEN',g.math('MULTIPLY',g.ramp(f,.50,.30),.12*sf),src,(.60,.48,.36,1))
    elif c=='stone':
        cr=g.vor(g.vec(loc=sh),2.1);crack=g.math('SUBTRACT',1,g.ramp(cr,.0,.030));gate=g.ramp(g.noise(v,1.7,2),.56,.66);crack=g.math("MULTIPLY",crack,0 if snow else gate)
        f=g.noise(v,15,7,.72);pit=g.noise(v,42,3,.6);h=g.math('SUBTRACT',g.math('ADD',g.math('MULTIPLY',f,.75),g.math('MULTIPLY',pit,.25)),g.math('MULTIPLY',crack,.55));hs,hd=.85,.035
        src=g.mix('MULTIPLY',g.math('MULTIPLY',g.ramp(f,.46,.66),C['fine']*amt),src,(.44,.41,.38,1));src=g.mix('MULTIPLY',g.math('MULTIPLY',crack,.80),src,(.20,.18,.17,1));src=g.mix('SCREEN',g.math('MULTIPLY',g.ramp(pit,.58,.72),.22*sf),src,(.52,.50,.46,1))
    elif c=='cloth':
        fold=g.noise(g.vec((1,1,.45),sh),5.5,3,.5,.8);wv=g.noise(v,60,2,.5);h=g.math('ADD',fold,g.math('MULTIPLY',wv,.10));f=fold;hs,hd=.7,.07;src=g.mix('MULTIPLY',g.math('MULTIPLY',g.ramp(fold,.56,.36),C['fine']),src,(.42,.38,.38,1))
    elif c=='metal':
        f=g.noise(v,20,6,.7);sc=g.noise(g.grainvec(70,3),1.0,3,.6);h=g.math('ADD',g.math('MULTIPLY',f,.5),g.math('MULTIPLY',g.noise(v,3.2,2),1.0));hs,hd=.35,.03;src=g.mix('MULTIPLY',g.math('MULTIPLY',g.ramp(f,.46,.68),C['fine']*amt),src,(.42,.30,.22,1));src=g.mix('SCREEN',g.math('MULTIPLY',g.ramp(sc,.60,.72),(.25 if rough>=.3 else .08)*sf),src,(.55,.55,.55,1))
    elif c=='gilt':
        f=g.noise(v,9,4,.55);h=g.math('ADD',g.noise(v,3.0,2,.4),g.math('MULTIPLY',f,.12));hs,hd=.16,.03
        q=g.N.new('ShaderNodeSeparateXYZ');g.lk(g.geo.outputs['Position'],q.inputs[0]);d=g.math('ADD',g.math('ADD',g.math('MULTIPLY',q.outputs[0],1.9),g.math('MULTIPLY',q.outputs[1],-1.9)),g.math('MULTIPLY',q.outputs[2],2.6))
        w=g.math('SINE',g.math('ADD',g.math('ADD',d,g.math('MULTIPLY',big,1.6)),g.math('MULTIPLY',rnd,3)));src=g.mix('MULTIPLY',g.math('MULTIPLY',g.ramp(w,.25,-1.0),.50),src,(.50,.36,.20,1));src=g.mix('SCREEN',g.math('MULTIPLY',g.ramp(w,.55,1.0),.55*max(.35,sf)),src,(.62,.50,.26,1));src=g.mix('MULTIPLY',g.math('MULTIPLY',g.ramp(f,.55,.75),.22*amt),src,(.46,.36,.24,1))
    else:
        f=g.noise(v,11,6,.66);h=g.math('ADD',g.math('MULTIPLY',f,.35),g.noise(v,3.5,2));hs,hd=.28,.022;src=g.mix('MULTIPLY',g.math('MULTIPLY',g.ramp(f,.50,.70),C['fine']*amt),src,(.50,.45,.38,1))
    if rough<.3:hs*=.22   # 유리·광낸 칠: 요철이 거칠면 햇살이 소금처럼 부서진다
    nor=g.bump(h,hs,hd,nor);g.lk(nor,b.inputs['Normal'])
    # 세로로 흘러내린 때: 선 면에만
    sep=g.N.new('ShaderNodeSeparateXYZ');g.lk(g.geo.outputs['True Normal'],sep.inputs[0]);nz=sep.outputs[2];pos=g.N.new('ShaderNodeSeparateXYZ');g.lk(g.geo.outputs['Position'],pos.inputs[0])
    if C['streak']:
        st=g.noise(g.vec((17,17,1.5),sh),1.0,4,.55);side=g.math('SUBTRACT',1,g.ramp(nz,.2,.6));src=g.mix('MULTIPLY',g.math('MULTIPLY',g.math('MULTIPLY',g.ramp(st,.50,.72),side),C['streak']*gr),src,(.34,.29,.24,1))
    # 구석의 때(좁은 틈)와 큰 그늘
    def ao(d,n=5):
        a=g.N.new('ShaderNodeAmbientOcclusion');a.samples=n;a.inputs['Distance'].default_value=d;return g.math('SUBTRACT',1,a.outputs['AO'])
    dirt=g.math('MULTIPLY',ao(.16),g.math('ADD',.55,g.math('MULTIPLY',f,.9)));src=g.mix('MULTIPLY',g.math('MULTIPLY',dirt,1.15*gr,True),src,(.17,.14,.12,1))
    # 바닥 흙때: 아래 .3칸
    low=g.math('MULTIPLY',g.math('SUBTRACT',1,g.ramp(g.math('ADD',pos.outputs[2],g.math('MULTIPLY',g.math('SUBTRACT',big,.5),.5)),.0,.34)),C['ground']*gr);src=g.mix('MULTIPLY',low,src,(.36,.31,.27,1))
    # 윗면 먼지·빛바램
    top=g.math('MULTIPLY',g.ramp(nz,.62,.95),g.math('ADD',.4,g.math('MULTIPLY',f,.8)));src=g.mix('SCREEN',g.math('MULTIPLY',top,C['dust']*sf),src,(.62,.60,.55,1))
    if ed:
        bv=g.N.new('ShaderNodeBevel');bv.inputs['Radius'].default_value=.028;bv.samples=4;dt=g.N.new('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';g.lk(bv.outputs[0],dt.inputs[0]);g.lk(g.geo.outputs['Normal'],dt.inputs[1]);w=g.math('MULTIPLY',g.math('SUBTRACT',1,dt.outputs['Value']),7,True)
        cv=g.math('SUBTRACT',1,g.math('MULTIPLY',ao(.06,4),3,True));w=g.math('MULTIPLY',g.math('MULTIPLY',w,cv),g.ramp(f,.66,.40));src=g.mix('SCREEN',g.math('MULTIPLY',w,C['edge']*ed*sf,True),src,{'metal':(.70,.68,.64,1),'gilt':(.86,.70,.36,1),'wood':(.52,.38,.26,1),'bark':(.34,.27,.24,1)}.get(c,(.56,.53,.48,1)))
    g.lk(src,b.inputs['Base Color']);rg=g.math('ADD',max(.20 if c=='gilt' else .24,rough-(.14 if c=='gilt' else .10)),g.math('MULTIPLY',f,.26),True);g.lk(rg,b.inputs['Roughness'])
    try:b.inputs['Specular IOR Level'].default_value=.12 if re.match(r'gl\d*$',name.lower()) else {'metal':.6,'gilt':.7,'paint':.5,'cloth':.15}.get(c,.32)
    except KeyError:pass
    return m
def axes(objs):
    """나무·쇠의 결이 물건의 긴 쪽을 따르게: 물체 색 = 긴 축"""
    for o in objs:
        if o.type!='MESH' or not len(o.data.vertices):continue
        P=o.data.vertices;lo=[1e9]*3;hi=[-1e9]*3
        for q in P:
            for i in range(3):lo[i]=min(lo[i],q.co[i]);hi[i]=max(hi[i],q.co[i])
        d=[hi[i]-lo[i] for i in range(3)];k=d.index(max(d));o.color=(*[1.0 if i==k else 0.0 for i in range(3)],1)
def light(key=3.2,fill=.55,sky=.75,warm=(1,.93,.84),cool=(.72,.80,.95)):
    """왼쪽 위의 또렷한 햇살 + 어두운 하늘빛 + 오른쪽 뒤의 차가운 테두리빛. 값의 뜻은 옛 light 와 같다"""
    s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links;bg=N['Background']
    tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sp.inputs[0]);mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.5;mr.inputs[2].default_value=1;L.new(sp.outputs[2],mr.inputs[0])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(mr.outputs[0],mx.inputs[0]);mx.inputs[6].default_value=(.20,.16,.14,1);mx.inputs[7].default_value=(*cool,1);L.new(mx.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=sky*.82
    def sun(d,e,col,ang):
        l=bpy.data.lights.new('sun','SUN');l.energy=e;l.color=col;l.angle=math.radians(ang);o=bpy.data.objects.new('sun',l);s.collection.objects.link(o);o.rotation_euler=Vector(d).normalized().to_track_quat('Z','Y').to_euler();return o
    sun((-.55,-.80,1.05),key*1.42,warm,4);sun((.9,.35,.50),fill*1.25,cool,20);sun((.25,1.0,.55),fill*1.5,(.70,.80,1.0),8)
