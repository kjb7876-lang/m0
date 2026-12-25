"""폐기주방 감독 동작. 무거운 몸이 뒤뚱거리고 배·솥·국자·천이 한 박자 늦게 따라온다.
① 식칼 내려찍기: 몸을 뒤로 실어 식칼을 머리 위로 치켜들고 앞발을 들었다가, 발을 구르며 온몸 무게로 찍는다  ② 솥 들이받기: 솥을 끌어안고 앞무릎을 들며 물러났다가 솥을 앞세워 어깨로 밀고 들어간다  ③ 화덕 토하기: 웅크려 배를 들이쉬었다가 배를 내밀면 창살 사이로 불길과 불티, 재가 터진다"""
import sys;sys.path[:0]=['/tmp/b2/21','/tmp/b2/lib']
from act import *
import act
VIS=dict(S=[1],SK=[2],SR=[3],SA=[4,13],F=[5],FR=[6],FA=[7],F5=[8],B=[9],BR=[10],BA=[11],B5=[12]);act.VIS=VIS
LIFT=(.95,1.25);SHADE=.66;SAT=1.04
# 발목에서 발바닥까지(m)
H0={k:dict(R=a/380.42,L=b/380.42) for k,(a,b) in dict(S=(58,58),SK=(58,58),SR=(69,71),SA=(72,77),F=(81,79),FR=(78,62),FA=(77,65),F5=(87,63),B=(71,73),BR=(75,65),BA=(83,47),B5=(66,83)).items()}
def scale(n):
    p,v=n.rsplit('_',1);v=v[:-1] if v.endswith('b') else v;q=dict(S=.76,SK=.62,SR=.66,SA=.66,F=.72,FR=.60,FA=.62,F5=.58,B=.66,BR=.56,BA=.56,B5=.54,B0=.6,B2=.6,P_B=.5,P_BR=.5,P_BA=.5,P_B5=.5,PT=.62,HD=.66)[v]
    return min(1.,0.90*q*dict(head=1.40,handL=1.12,ladle=1.1,wpn=1.06).get(p,1.))
CHAINS=dict(ht=dict(w=12,c=4.2,g=0,wind=.15,gm=.2,max=11,up=.0,taper=.95),rb=dict(w=7,c=3.,g=0,wind=1.1,gm=.35,max=26,up=.7,taper=.93),
 kA=dict(w=7.6,c=3.6,g=0,wind=.8,gm=.3,max=20,up=.85,taper=.93,fl=.01),kB=dict(w=8.2,c=3.9,g=0,wind=.6,gm=.28,max=15,up=.85,taper=.93,fl=.01),kC=dict(w=8.6,c=4.,g=0,wind=.6,gm=.28,max=14,up=.8,taper=.93,fl=.01),kD=dict(w=7.8,c=3.7,g=0,wind=.8,gm=.3,max=16,up=.8,taper=.93,fl=.01),
 bk=dict(w=6.8,c=3.2,g=0,wind=1.1,gm=.35,max=22,up=.75,taper=.93),ld=dict(w=6.2,c=1.9,g=0,wind=.25,gm=.4,max=30,up=1.,taper=.97))
from atks import *
def clips(K,H):
    import os,re
    R=Rig(K,H0);out={};meta={};S0G=[[0,0],[9,0]];S1G=[[0,1],[9,1]];ON=re.compile(os.environ.get('ONLY','.'))
    for v in 'SFB':
        bi={n:wave(NK[n],a,2,TI,ph=j*.8) for j,(n,a) in enumerate(dict(kA=1.6,kB=1.2,kC=1.,kD=1.5,bk=2.4,rb=3.,ld=2.6).items())};bw={n:wave(NK[n],a,2,TW,ph=j*.6+1.9,bias=dict(bk=[9.,6.],kD=[5.,3.,2.]).get(n) if v=='S' else None) for j,(n,a) in enumerate(dict(kA=4.5,kB=3.6,kC=3.2,kD=4.4,bk=5.,rb=6.,ld=7.,ht=2.4).items())}
        if ON.search('idle'+v):out['idle'+v],meta['idle'+v]=loop(R,TI,[(0,v)],idle(R,v),fps=15,bend=bi,grow=dict(bel=belly(TI,lambda t:1+.022*S_(PI2*2*t/TI-1.1)+.030*tick(t,4.12,.12,TI))))
        f,g=walkS(R) if v=='S' else walkF(R,v)
        if ON.search('walk'+v):out['walk'+v],meta['walk'+v]=loop(R,TW,[(0,v)],f,fps=30,bend=bw,speed=2*AW/(.6*TW),grow=g)
        for n,q in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            if ON.search(n+v):out[n+v],meta[n+v]=q(R,v)
    for n,m in meta.items():      # 뒤에서 본 '신바닥을 보이며 든 다리'는 뒤 걷기에서만 켠다
        g=m.setdefault('grow',{});g.setdefault('armL',S0G if n[-1]=='S' else S1G)      # 옆모습의 먼 팔은 솥이 몸에서 떨어질 때만 보인다
        for X in 'RL':g.setdefault('k'+X,S0G);g.setdefault('sh'+X,S1G)
        for q,k in(('bel',S1G),('pot',S1G),('ph',S1G),('fh',S0G),('pF',S0G),('wpn',S1G),('wpL',S1G),('armR',S1G)):g.setdefault(q,k)
    if __import__('os').environ.get('DBG'):
        for q in 'SFB':
            N=[v for v in VIS if v[0]==q];out['rest'+q],meta['rest'+q]=play(R,.2*len(N),[(.2*i,v,i) for i,v in enumerate(N)],[(.2*i,'!'+v if i else v,'') for i,v in enumerate(N)],sec=0,grow=dict(kR=S0G,kL=S0G,shR=S1G,shL=S1G,bel=S1G))
    return out,meta
# 원화마다 사슬이 더 흔들릴 수 있는 폭(도/마디). 옆으로 나부끼게 그려진 천은 크게 접히면 결이 늘어지므로 좁게 잡는다
LIM=dict(S=dict(kA=11,kB=8,kC=8,kD=8,bk=12),SK=dict(kA=11,kB=7,kC=8,kD=8,bk=10),SR=dict(kD=7,kB=3,kA=7,bk=8,kC=7),SA=dict(kD=7,bk=8,kA=11,kB=6,kC=7),F=dict(kA=11,kB=7,kC=8,kD=8,bk=12),FR=dict(kA=9,kB=6,kC=7,kD=7,bk=9),FA=dict(kD=6,bk=8,kA=9,kB=6,kC=7),F5=dict(kA=9,kB=6,kC=7,kD=7,bk=9),B=dict(kA=8,kB=6,kC=6,kD=6,bk=12),BA=dict(kC=3.5,bk=3,kA=6,kB=5,kD=6),BR=dict(bk=8,kC=6,kA=7,kB=6,kD=6),B5=dict(bk=7,kC=6,kA=4,kB=5,kD=4))
def rig(b):
    f9=b.C.rests;ci={n:i for i,n in enumerate(CHAINS)}
    def rests(v,CH):
        o=f9(v,CH)
        for n,l in LIM.get(v,{}).items():
            if ci[n] in o:o[ci[n]]['l']=l
        return o
    b.C.rests=rests
    from PIL import Image
    import io,json,struct
    b.chip('cA','F',[(352,700),(385,690),(400,740),(392,785),(362,776),(350,742)],.20);b.chip('cB','S',[(560,700),(600,694),(606,740),(585,756),(562,744)],.13);b.chip('cC','S',[(573,569),(584,566),(590,584),(585,603),(575,600)],.075);b.chip('cD','S',[(594,568),(607,568),(610,588),(603,602),(594,598)],.055)
    # 불꽃·불티 그림: 이 게임의 다른 보스(지옥불)에 쓰인 그림 조각을 그대로 옮겨 쓴다(같은 저장소 자산)
    f=open('/home/user/m0/r96/runtime-text/assets/r1590/dist06-boss-balrog.glb','rb').read();n=struct.unpack('<I',f[12:16])[0];j=json.loads(f[20:20+n]);o=20+n+8;bv=j['bufferViews'][j['images'][0]['bufferView']];I=Image.open(io.BytesIO(f[o+bv.get('byteOffset',0):][:bv['byteLength']])).convert('RGBA');W,H_=I.size
    def find(o,k):
        if isinstance(o,dict):
            if k in o:return o[k]
            o=list(o.values())
        if isinstance(o,list):
            for x in o:
                r=find(x,k)
                if r is not None:return r
    R=find(j,'fire')
    for nm,src,k in(('f0','l0',1.),('f1','l1',1.),('fb','fcB',1.),('bu','bu',.72),('sp0','sp0',1.),('sp1','sp1',1.)):
        r=R[src];c_=I.crop((round(min(r[0],r[2])*W),round(min(r[1],r[3])*H_),round(max(r[0],r[2])*W),round(max(r[1],r[3])*H_)));c_=c_.resize((round(c_.width*k),round(c_.height*k)),Image.LANCZOS) if k!=1 else c_;q=np.asarray(c_).astype(np.float32)
        if nm in('fb','f0','f1'):      # 불꽃 밑동은 곧은 줄로 잘리지 않게 둥글게 스러진다
            h_,w_=q.shape[:2];yy,xx=np.mgrid[0:h_,0:w_];u_=(xx/w_-.5)*2;e=(h_-yy)/h_-.02-(.36 if nm=='fb' else .08)*u_**2-(.05*np.sin(xx/w_*17.)*(1-u_**2) if nm=='fb' else 0);q[...,3]*=np.clip(e/(.17 if nm=='fb' else .10),0,1)**1.2
            if nm=='fb':      # 옆선: 밑동은 조이고 아래쪽이 부풀었다가 위로 갈수록 가늘어진다(넓은 네모로 보이지 않게)
                v_=(h_-yy)/h_;sg=np.sign(u_);hf=np.interp(v_,[0,.10,.24,.45,.70,.88,1.],[.40,.62,.78,.66,.46,.32,.26])+.07*np.sin(v_*19+sg*1.3)+.045*np.sin(v_*43+sg*.7+2);q[...,3]*=np.clip((hf-np.abs(u_))/.15,0,1)
        b.at.put(nm,q[...,:3].astype(np.uint8),q[...,3]/255.)
    b.at.put('bk',np.zeros((6,6,3),np.uint8),np.zeros((6,6)))      # 바닥 금 그림은 쓰지 않는다(빈 그림)
def X(b):
    A=[0,1,2,3];uv=lambda n:r4_([*b.at.uv(n,0.,1.),*b.at.uv(n,1.,0.)]);F=[dict(b='fr',p=[-.035,.030,.135],tex='f1',h=.17,w=.09,ph=0.,a=.86,warp=1.,bend=1.),dict(b='fr',p=[.030,.028,.137],tex='f0',h=.13,w=.076,ph=2.1,a=.86,warp=1.,bend=1.),dict(b='fr',p=[.0,-.02,.142],tex='f0',h=.33,w=.20,ph=1.1,a=.80,warp=1.1,bend=1.1,blade=1,i=0.),*[dict(b=b_,p=p_,tex='fb',h=h_,w=w_,ph=ph_,a=.95,warp=1.,bend=.22,blade=1,i=0.,**f_) for b_,p_,h_,w_,ph_,f_ in(('g1',[-.13,.10,-.012],.42,.32,3.3,dict(flip=1)),('g1',[0,0,0],.54,.40,.4,{}),('g1',[.17,-.13,.006],.60,.44,5.2,{}),('g2',[0,0,.012],.68,.50,2.7,dict(flip=1)),('g2',[.20,-.14,.018],.74,.54,1.6,{}),('g3',[0,0,.024],.84,.60,4.1,{}))]]
    return dict(kick={n:[0,s,0,w,z] for n,s,w,z in(('spine',.10,11,.30),('chest',.14,12,.30),('head',-.20,14,.26))},card=dict(keep='^$',aim=.34,wind=dict(idle=.6,walk=1.2,death=.1,burst=1.7),grow=['bel','pot','kR','kL','shR','shL','ph','fh','pF','wpn','wpL','armR','armL']),
        fire={n:uv(n) for n in('f0','f1','fb','bu','bk','sp0','sp1')},burst=dict(clips={'cast'+v:[dict(t=.985,b='g3',p=[0,0,0],s=s)] for v,s in(('S',1.),('F',1.05),('B',1.95))},bu=[1.20,.84],bk=[.1,.02]),flames=F,ember=dict(b=['fr'],rate=2.4),
        shed=dict(atk1=[[.87,8,['wpn','kD2'],0,1.1,[1,2,3,0]],[.90,4,['fr'],1,.7,[2,3]]],atk2=[[.87,9,['pot','fr'],1,1.3,[1,2,3]]],cast=[[.98,16,['fr','bel'],1,1.9,[2,3,1]],[1.10,10,['fr'],0,1.5,[2,3,1]]],hit=[[.03,4,['bel','kA1'],-1,.9,[0,1,2]]],death=[[.06,4,['bel'],-1,.9,[0,1,2]],[1.36,9,['bel','pot','kA2'],0,1.1,A]]))
r4_=lambda a:[round(float(x),4) for x in a]
