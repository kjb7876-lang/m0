# 1부 열두 지역 배치(거꾸로). 서사: 갈라진 천사의 가면과 하나씩 켜지는 병원 창(천사의 가면과 의목사 후보생) ← 끊지 못한 날의 말이 적힌 거리(환자와 중독의 도시)
#  ← 수호자가 모두 지워진 봉인문(결전의 날) ← 문을 잠근 주사실 ← 두 장소가 번갈아 보이는 병원 ← 소용돌이에 뜯겨 나가는 궁전(추락) ← 채찍 자국을 따라간 일곱 기둥
#  ← 시체가 쌓여 언덕이 된 묘지 ← 사슬을 따라 들어간 무너진 성 ← 하늘이 비치는 늪 ← 뼈가 부딪치는 거미동굴 ← 검은 나무가 자란 궁전 정원
from z_p2 import *
from z_p4 import Field,FT,ground,road,halfs,glow_at_,dim
AM,WH,RD2,VI,MT,MN,EMB,PK,GN=0xffc46a,0xfff0cc,0xff7a62,0xb9a4ff,0xa8f0cf,0xb8d4ff,0xff8a3c,0xffb8d0,0xbfe89a
_wide=wide
def wide(*a,**k):
    """지붕 테(apron)는 걷는 바닥을 덮지 않게 이 지도의 크기로 잡는다(정해 둔 100x104 는 병원의 앞쪽 복도를 까맣게 덮었다)"""
    s=_wide(*a,**k);xs=[c[0] for c in s.C];ys=[c[1] for c in s.C];s.z.d['apron']=[min(xs)-1,min(ys)-1,max(xs)+2,max(ys)+2,*AP[4:]];return s
def look1(id,look,seed,most,cap,hue,f,w,F=None,**k):
    """실내: 방 그대로, 바깥: 언덕 지형"""
    if F:return F(id,look,seed,most=most,cap=cap,filter=PF,**{**FT,**k},hue=hue,tone={'floor':[f]*3,'wall':[w]*3,'cap':[1,1,1]})
    return wide(id,look,seed,most,cap,hue,f,w,**k)
class Land(Field):
    def things(s):
        d=s.z.d['decal'];s.z.d['decal']=[q for q in d if not re.search(r'/p\d-g-',q[0])];o=super().things();s.z.d['decal']=d;return o
def hw(a): f=footof(a) or [[-.4,0,.4,0]];return max(max(-b[0],b[2]) for b in f)+.06
def mo(name,*A,L=(),dep=2,gap=.32):
    """벽에 붙는 묶음: 물건을 차례로 잇는다. L = [(몇째 물건, 빛 반지름, 세기, 색)]"""
    u=.1;U=[]
    for a in A:h=hw(a);U.append(round(u+h,2));u+=2*h+gap
    return (name,round(u-gap+.1,2),dep,lambda p,h_,A=A,U=U:[p(a,v) for a,v in zip(A,U)],*[lamp_post(r,al,c,U[i],.95) for i,r,al,c in L])
def g1(a,*l): return [(a,0,0)]+([glow_pt(*l)] if l else [])
def scat(s,L): 
    """자국 흩기: {그림:[(x,y,r)…]}"""
    for f,P in L.items():patch(s,f,P)
def put_(s,a,x,y,rad=3,*l,**k): return s.near(x,y,[(a,0,0,k) if k else (a,0,0)]+([glow_pt(*l)] if l else []),rad)
def rim(s,rx,x,y,r):
    """길은 바닥 문양의 테두리에서 끝난다(판자길이 나침반을 가로질러 북쪽 화살을 덮던 것)"""
    F=[]
    for f in s.z.d['flow']:
        if rx not in f[0]:F.append(f);continue
        P=[f[4][i:i+2] for i in range(0,len(f[4]),2)];run=[];R=[]
        for p in P:
            if math.hypot(p[0]-x,p[1]-y)>r:run.append(p)
            else:
                if len(run)>2:R.append(run)
                run=[]
        if len(run)>2:R.append(run)
        F+=[[*f[:4],[v for p in q for v in p],*f[5:]] for q in R]
    s.z.d['flow']=F
def brink(s,G,n=44,sep=4.4,far=2.6,box=None):
    """언덕 기슭을 따라: 뒤(화면 위쪽)가 언덕인 자리에 무리를 띄엄띄엄 세운다. 한 무리가 안 들어가면 다음 무리"""
    c=s.cell;P=[];x0,y0,x1,y1=box or (0,0,s.W-2,s.H-2)
    for y in np.arange(y0+.5,y1-.4,.5):
        for x in np.arange(x0+.5,x1-.4,.5):
            i,j=int(y),int(x)
            if not(0<=i<s.H and 0<=j<s.W and c[i,j]):continue
            bu=next((d for d in np.arange(.5,far+.6,.5) if not c[int(y-d),j]),99);bl=next((d for d in np.arange(.5,far+.6,.5) if not c[i,int(x-d)]),99)
            if min(bu,bl)<=far:P.append((min(bu,bl)*.8+s.rs.random()*2.6,x,y))
    P.sort();k=0;lastg=[]
    for _,x,y in P:
        if k>=n:break
        if any(math.hypot(x-a,y-b)<sep for a,b in s.solos):continue
        L=[g for g in G if g not in lastg[-2:]];s.rs.shuffle(L)
        for g in L+[g for g in G if g in lastg[-2:]]:
            if s.commit([(t[0],x+t[1],y+t[2],t[3] if len(t)>3 else {}) for t in g if isinstance(t,tuple)]):
                k+=1;lastg.append(g);s.solos.append((x,y));[t(s,x,y) for t in g if callable(t)];break
    print(s.id,'기슭 무리',k);return k
def gone(s,n): print(s.id,'못 놓음',n) if n else 0
def drop(s,L):
    # 적 무리가 모이는 자리·길목을 막는 것만 골라 뺀다(자리는 그대로, 다른 것은 움직이지 않는다)
    P=s.z.d['props'];n=len(P);P[:]=[q for q in P if (q[1],q[2]) not in L];assert n-len(P)==len(L),(s.id,'뺄 것이 없다',n-len(P),len(L))
# ── 천사의 가면과 의목사 후보생: 가면이 갈라지고, 병원 창에 하나씩 불이 켜진다 ─────────────────────
def ep1a11():
    s=wide('ep1a11','p1a',111,dict(va_mask=1,va_halo=3,va_blade=3,va_faces=15,va_wing=14,va_bed=17,va_win=44,va_bible=11,va_pew=26),0x33324a,[1.05,.94,1.47],1.75,1.55,far={'va_faces':6,'va_bed':5,'va_wing':5,'va_blade':20,'va_win':2.4,'va_bible':6,'va_halo':20});z=s.z
    emb(s,'p1-mask',38.5,71.5,7.2,VI,.14);emb(s,'p1-mask',16.2,12.6,4.9,VI,.12);emb(s,'p1-jmark',13.0,31.0,3.7,GD,.22)
    pick(s,36.0,67.4,[('va_mask',0,0),glow_pt(3.6,.44,VI,0)],3.4);put_(s,'va_blade',42.4,75.4,3,1.9,.36,GD);put_(s,'va_blade',21.4,30.0,3,1.9,.36,GD)
    roots(s,'p1-glass',(22.6,33.4),[(88.5,57.5),(66.5,94.5),(10.5,94.5),(64.5,7.5)],2.8)
    scat(s,{'p1-feather':[(46.6,53.0,1.7),(29.0,88.6,1.7),(66.0,52.6,1.6),(33.6,76.6,1.5),(10.0,49.6,1.6),(69.6,72.0,1.6),(56.0,33.0,1.6),(84.0,33.6,1.6),(44.6,65.6,1.5),(66.0,8.0,1.6),(87.0,52.4,1.7),(8.0,72.0,1.6),(53.6,92.0,1.6)]})
    wn=mo('win','va_win');w2=mo('win2','va_win','va_pew');pw=mo('pew','va_pew','va_bible',L=[(1,1.8,.38,GD)]);fa=mo('face','va_faces',L=[(0,2.0,.36,VI)]);wi=mo('wing','va_wing');bd=mo('bed','va_bed','va_win');p1=mo('pew1','va_pew')
    halls(s,[wn,w2,pw,fa,wi,bd],[wn,wi,p1,fa],cov=.56,cap=5,skip=(0,));fill(s,(76,28,99,64),[wn,bd,w2,wi],.5,6);fill(s,(2,40,20,102),[wn,pw,fa,bd,wi],.42,8)
    for x,y in((66.0,96.0),(88.0,8.0),(9.0,94.0)):put_(s,'va_halo',x,y,4,2.0,.36,WH)
    done(s,[g1('va_faces',2.0,.36,VI),g1('va_bed'),g1('va_pew'),g1('va_wing'),g1('va_bible',1.8,.38,GD)],[g1('va_bed'),g1('va_pew'),g1('va_wing'),g1('va_faces',2.0,.36,VI)],n=6)
    # 창은 안쪽(집결지)에 가까울수록 켜져 있다
    on=0;P=z.d['props'];W=sorted([p for p in P if p[0]=='va_win'],key=lambda p:math.hypot(p[1]-16,p[2]-33));n=max(1,round(len(W)*.6))
    for p in W:   # 창은 벽에 건다(홀로 선 벽 조각이 아니라 창틀 하나)
        o=dict(p[3]) if len(p)>3 else {};o['up']=24;w,v=(1,2) if o.get('flip') else (2,1);p[w]=round(math.floor(p[w]+.2)+.14,2);p[v]=round(1.125+2.25*round((p[v]-1.125)/2.25),2);p[:]=[*p[:3],o]   # 벽 그림의 창 자리에 맞춘다
    def hung(p):   # 창 뒤는 벽, 앞은 바닥이라야 한다(벽 끝에 반만 걸치지 않게)
        f=len(p)>3 and p[3].get('flip');i=math.floor(p[1] if f else p[2]);v=p[2] if f else p[1]
        return all((s.cell[j,i] and not s.cell[j,i-1]) if f else (s.cell[i,j] and not s.cell[i-1,j]) for j in(int(v-.66),int(v+.66)))
    P[:]=[p for p in P if p[0]!='va_win' or hung(p)]
    seen=set();P[:]=[p for p in P if p[0]!='va_win' or not((p[1],p[2]) in seen or seen.add((p[1],p[2])))];W=sorted([p for p in W if any(p is q for q in P)],key=lambda p:math.hypot(p[1]-16,p[2]-33));n=max(1,round(len(W)*.6))
    for i,p in enumerate(W):
        o=dict(p[3]) if len(p)>3 else {};x,y=p[1:3]
        if i<n:
            f='p1-winl-'+'ab'[i%2]
            if o.get('flip'):b=(x+.35,y-1.05,x+3.75,y+1.05)
            else:b=(x-1.05,y+.35,x+1.05,y+3.75)
            if all(s.cell[int(j),int(i_)] for j in(b[1],b[3]-.1) for i_ in(b[0],b[2]-.1)):z.decal(A+f+'.webp',*b,z=2,a=.95,**({} if o.get('flip') else {'turn':1}));glow_at(z,(b[0]+b[2])/2,(b[1]+b[3])/2,2.0,.30,FI)
            on+=1
        else:
            o['dark']=1;o['f']='brightness(.62) saturate(.7)';p[:]=[*p[:3],o]
    print('켜진 창',on,'/',len(W));return s
# ── 환자와 중독의 도시: 달빛 받은 주사기, 벽에 적힌 '마지막이라던 말', 거리에 쓰러진 나 ─────────────
def ep1a10():
    s=wide('ep1a10','p1b',112,dict(vb_shop=2,vb_lamp=38,vb_me=8,vb_me2=8,vb_words=20,vb_glass=22,vb_booth=8,vb_amb=2,vb_ruin=26,vb_cart=18),0x2c3034,[1.15,1.0,.58],1.70,1.55,any=1,far={'vb_shop':30,'vb_amb':30,'vb_booth':14,'vb_me':9,'vb_me2':9,'vb_glass':6,'vb_cart':6,'vb_lamp':5});z=s.z;z.d['hide']=['r317:']
    emb(s,'p1-words',16.0,12.6,5.0,MT,.12);emb(s,'p1-words',87.6,54.4,5.6,MT,.12);emb(s,'p1-words',51.6,62.6,5.0,MT,.12);emb(s,'p1-words',16.0,33.0,4.8,MT,.10)
    roots(s,'p1-lane',s.gate(),[(88.5,58.5),(74.0,94.5),(8.0,94.5),(80.0,7.5),(36.5,94.0)],2.9,wig=.15,near=2.6)
    put_(s,'vb_shop',34.0,46.0,4,3.2,.44,AM);put_(s,'vb_shop',86.0,20.0,5,3.2,.44,AM);put_(s,'vb_amb',82.6,49.0,4,2.6,.40,RD2);put_(s,'vb_amb',21.0,89.0,4,2.6,.40,RD2)
    scat(s,{'p1-moon':[(22.4,62.6,3.4),(66.0,77.0,3.6),(37.0,76.4,3.4),(8.6,48.0,3.2),(50.4,20.8,3.4),(81.0,37.6,3.2),(50.6,93.4,3.6),(66.6,40.0,3.0)],'p1-vial':[(24.6,60.0,1.6),(64.0,75.0,1.6),(39.4,78.0,1.6),(10.0,50.0,1.5),(52.6,18.6,1.5),(83.0,39.6,1.5),(48.0,95.4,1.6),(68.0,38.0,1.5),(36.0,62.4,1.5),(8.0,77.6,1.5),(72.0,20.6,1.5),(91.6,57.6,1.5)]})
    # 처음의 나, 더 센 것을 찾던 나, 비웃던 나, 거짓말하던 나: 거리마다 하나씩 쓰러져 있다
    for a,x,y in(('vb_me',7.0,63.0),('vb_me2',20.0,48.0),('vb_me',37.6,59.4),('vb_me2',66.6,60.0),('vb_me',52.0,74.0),('vb_me2',23.0,74.6),('vb_me',66.0,92.0),('vb_me2',36.0,20.0),('vb_me',65.4,20.0),('vb_me2',84.6,26.0),('vb_me',10.6,90.6)):put_(s,a,x,y,3,1.7,.26,MN)
    lp=mo('lamp','vb_lamp',L=[(0,2.6,.50,AM)]);wd=mo('words','vb_words');wl=mo('wl','vb_words','vb_lamp',L=[(1,2.6,.50,AM)]);ru=mo('ruin','vb_ruin');rl=mo('rl','vb_ruin','vb_glass');bo=mo('booth','vb_booth','vb_lamp',L=[(0,2.0,.36,MT)]);ca=mo('cart','vb_cart')
    halls(s,[wl,ru,bo,wd,rl,lp,ca],[lp,wd,ru],cov=.48,cap=4,skip=(0,))
    I=[g1('vb_ruin'),g1('vb_glass'),g1('vb_cart'),g1('vb_lamp',2.6,.50,AM)];return done(s,I,[g1('vb_glass'),g1('vb_cart'),g1('vb_lamp',2.6,.50,AM),g1('vb_ruin')],n=6)
# ── 결전의 날: 봉인문 앞에 모인 수호자의 깃발과 무기만 남았다. 바닥에는 지워진 사람의 흰 자국 ─────────────
def ep1a09b():
    s=wide('ep1a09b','p1c',113,dict(vc_seal=1,vc_tree=4,vc_std=32,vc_arms=26,vc_angel=3,vc_col=26,vc_lamp=30,vc_erase=16,vc_sword=14),0x4c4636,[1.08,1.0,.72],1.55,1.45,any=1,far={'vc_tree':16,'vc_angel':18,'vc_erase':6,'vc_sword':7,'vc_arms':4.4,'vc_std':2.6});z=s.z;z.d['hide']=['r317:'];z.d['filter']='saturate(1.35) brightness(.80)'
    emb(s,'p1-seal',64.0,38.4,6.6,GD,.22);emb(s,'p1-seal',16.0,12.6,5.0,GD,.18);emb(s,'p1-seal',87.6,54.0,5.0,GD,.10)
    pick(s,58.6,30.0,[('vc_seal',0,0),glow_pt(4.0,.48,GD,0)],4)
    roots(s,'p1-runner',s.gate(),[(88.0,57.5),(43.5,97.0),(68.0,97.0),(10.0,94.0),(48.0,8.5)],2.9,near=2.6);rim(s,'p1-runner',87.6,54.0,5.0)
    for x,y in((12.6,46.0),(36.0,62.4),(84.6,8.6),(76.0,95.0)):put_(s,'vc_tree',x,y,4)
    scat(s,{'p1-sil-a':[(60.0,55.6,2.0),(70.0,72.0,2.0),(48.0,79.0,2.0),(21.6,71.0,2.0),(16.6,49.6,2.0),(37.6,37.0,2.0),(60.0,12.6,2.0),(86.0,34.0,2.0),(72.6,30.6,1.9)],'p1-sil-b':[(66.6,63.0,2.0),(39.0,83.6,1.9),(28.6,75.6,2.0),(10.0,53.0,1.9),(45.6,30.0,2.0),(48.6,16.0,2.0),(80.0,17.0,1.9),(73.0,90.0,2.0),(14.0,95.0,2.0),(58.0,43.6,1.9)],'p1-rootc':[(38.0,59.6,2.4),(14.6,43.6,2.2),(82.6,5.4,2.0),(78.0,98.4,2.2),(56.6,87.6,2.0)]})
    put_(s,'vc_angel',52.0,58.6,4,2.6,.38,WH);put_(s,'vc_angel',24.0,30.0,4,2.6,.38,WH);put_(s,'vc_angel',72.4,8.6,4,2.6,.38,WH)
    G=(0,2.2,.42,GD);st=mo('std','vc_std','vc_std',gap=1.7);sa=mo('sa','vc_std','vc_arms','vc_std',gap=.5);co=mo('col','vc_col');cl=mo('cl','vc_col','vc_lamp',L=[(1,2.2,.42,GD)]);la=mo('lamp','vc_lamp',L=[G]);er=mo('er','vc_erase','vc_arms',gap=.6);sw=mo('sw','vc_sword')
    halls(s,[sa,cl,co,er,st,sw,la],[la,st,co],cov=.48,cap=5,skip=(0,));fill(s,(41,0,98,24),[sa,cl,er,st,sw],.42,7)
    return done(s,[g1('vc_erase',1.8,.32,WH),g1('vc_arms'),g1('vc_lamp',2.2,.42,GD),g1('vc_col'),g1('vc_sword')],[g1('vc_lamp',2.2,.42,GD),g1('vc_arms'),g1('vc_std')],n=7)
# ── 주사실: 잠근 문, 엎어진 서랍, 성수가 된 약. 가장 깊은 방에서 빛의 날개가 끌어안는다 ───────────────
def ep1a09():
    s=wide('ep1a09','p1d',114,dict(vd_wings=2,vd_font=9,vd_cab=26,vd_cart=20,vd_screen=22,vd_fridge=8,vd_lock=3,vd_drawer=14,vd_sink=14),0x33413c,[.86,1.045,.98],1.55,1.50,any=1,far={'vd_wings':40,'vd_font':14,'vd_lock':20,'vd_fridge':10,'vd_cart':5,'vd_drawer':6});z=s.z
    emb(s,'p1-embrace',17.4,90.4,6.6,GD,.24);emb(s,'p1-embrace',16.0,12.6,5.0,GD,.20);emb(s,'p1-embrace',64.0,24.0,5.0,GD,.10)
    pick(s,14.0,86.4,[('vd_wings',0,0),glow_pt(4.2,.50,GD,0)],4)
    roots(s,'p1-mint',s.gate(),[(88.0,57.5),(17.5,93.0),(50.5,96.0),(88.5,8.0),(66.0,79.0)],2.6,wig=.12,near=2.6)
    for x,y in((50.0,92.6),(66.0,72.4),(56.0,7.0),(88.0,72.0),(37.0,68.0)):put_(s,'vd_font',x,y,3.4,2.2,.42,GD)
    for x,y in((78.6,50.6),(20.6,58.6),(80.0,8.0)):put_(s,'vd_lock',x,y,4)
    scat(s,{'p1-rx':[(84.0,56.6,1.5),(70.0,76.6,1.5),(46.0,75.0,1.5),(22.0,83.6,1.5),(55.6,95.6,1.5),(36.0,79.6,1.5),(63.5,14.5,1.5),(42.0,22.0,1.4),(83.6,27.6,1.5),(12.0,59.6,1.4),(50.0,8.6,1.4),(24.6,36.6,1.4),(46.6,51.6,1.3),(91.6,70.0,1.4)]})
    MTg=(2.0,.36,MT);cb=mo('cab','vd_cab','vd_cab',L=[(0,2.0,.30,MT)]);cd=mo('cd','vd_cab','vd_drawer');sc=mo('sc','vd_screen','vd_cart');sk=mo('sk','vd_sink','vd_cab');fr=mo('fr','vd_fridge','vd_cart',L=[(0,2.0,.40,MT)]);c1=mo('c1','vd_cab',L=[(0,2.0,.30,MT)]);s1=mo('s1','vd_screen');k1=mo('k1','vd_sink')
    halls(s,[cb,cd,sc,sk,fr,s1],[c1,s1,k1],cov=.52,cap=5,skip=(0,));fill(s,(53,8,95,38),[cb,sc,sk,fr,cd],.40,7)
    return done(s,[g1('vd_cart'),g1('vd_screen'),g1('vd_drawer'),g1('vd_cab',*MTg)],[g1('vd_cart'),g1('vd_drawer'),g1('vd_fridge',2.0,.40,MT)],n=6)
# ── 피로 물든 병원: 같은 복도가 번갈아 두 곳으로 보인다. 왼쪽은 붉은 어둠, 오른쪽은 흰 병동 ───────────────
def ep1a08():
    s=wide('ep1a08','p1e',115,dict(ve_bed=1,ve_two=8,ve_coat=14,ve_fluo=26,ve_write=14,ve_mon=22,ve_desk=3,ve_armor=7,ve_curt=22,h_cart=9,h_iv=16,h_bench=16,h_wheelchair=8),0x3a3f44,[.95,1.0,1.14],2.9,2.9,any=1,split={'x':43,'soft':6,'a':[.82,.41,.39],'b':[1,1,1]},keep=['hospital-b3-frame'],far={'ve_two':12,'ve_coat':8,'ve_desk':20,'ve_armor':14,'ve_write':6,'ve_fluo':5,'h_wheelchair':10,'h_cart':8});z=s.z
    for x,y,r in((43.0,46.0,5.6),(43.0,80.0,5.6),(43.4,101.0,4.6)):emb(s,'p1-dual',x,y,r,MN,.10)
    # 심전도 줄: 침대에서 깨어난 자리부터 복도를 돌아 끝 방까지 한 줄로 이어진다
    for P in([(43,107.6),(43,96),(43,86)],[(7,80),(20,80),(34,80)],[(52,80),(66,80),(79,80)],[(43,74),(43,62),(43,52)],[(12,46.4),(24,46.4),(35,46.4)],[(51,46.4),(64,46.4),(78,46.4)],[(12,25),(26,25),(42,25),(58,25),(76,25)],[(5,30),(5,50),(5,74)],[(83.4,48),(83.4,62),(83.4,78)]):path(s,'p1-ecg',P,2.0,fade=3,glow='p1-ecg-glow',gc=MT)
    pick(s,38.0,97.6,[('ve_bed',0,0),glow_pt(3.4,.44,WH,0)],4)
    for x,y in((22,33.6),(62,33.6),(20,74.6),(62,74.6)):put_(s,'ve_desk',x,y,4,2.2,.34,WH)
    for x,y in((16.0,10.0),(56.4,60.0),(74.0,12.0),(24.0,60.0),(70.0,97.0),(15.6,97.0)):put_(s,'ve_armor',x,y,3.4,2.0,.34,GD)
    scat(s,{'p1-after':[(38.6,13.0,2.2),(58.0,13.0,2.2),(16.0,60.4,2.2),(58.6,60.4,2.2),(26.0,70.0,2.0),(74.0,60.0,2.0),(20.6,38.6,2.2),(56.0,40.0,2.2),(75.6,34.0,2.0),(17.0,92.0,2.0),(56.6,96.0,2.0),(72.4,12.0,2.0)]})
    WL=(0,2.2,.44,WH);tw=mo('two','ve_two','h_iv');tm=mo('tm','ve_mon','h_iv',L=[(0,1.7,.34,MT)]);cu=mo('cu','ve_curt','ve_mon',L=[(1,1.7,.34,MT)]);fl=mo('fl','ve_fluo',L=[WL]);wr=mo('wr','ve_write');co=mo('co','ve_coat');be=mo('be','h_bench');ca=mo('ca','h_cart','h_iv');wc=mo('wc','h_wheelchair')
    halls(s,[tw,tm,cu,fl,wr,co,ca],[fl,be,wr,wc],cov=.50,cap=5);fill(s,(8,28,80,80),[tw,tm,cu,fl,wr,co,ca],.36,18);fill(s,(8,86,76,112),[tw,cu,fl,wr,be],.36,8);fill(s,(1,20,9,112),[fl,be,wc],.30,6);fill(s,(78,36,87,92),[fl,be,wc],.30,5)
    done(s,[g1('ve_curt'),g1('h_bench'),g1('ve_fluo',2.2,.44,WH),g1('ve_coat')],[g1('h_iv'),g1('ve_fluo',2.2,.44,WH),g1('h_wheelchair')],n=8)
    # 왼쪽 절반(악마의 궁전으로 보이는 쪽)은 붉게 가라앉힌다
    for p in z.d['props']:
        if p[1]<40 and p[0]!='ve_bed':o=dict(p[3]) if len(p)>3 else {};o['f']='brightness(.82) saturate(1.25) hue-rotate(-14deg)';p[:]=[*p[:3],o]
    return s
# ── 추락: 소환진이 깨지자 궁전 한가운데가 소용돌이로 빨려 든다 ────────────────────────────────
def dist06():
    s=wide('dist06','p1f',116,dict(vf_pull=3,vf_slab=14,vf_sword=10,vf_circle=5,vf_mem=5,vf_memb=5,vf_memc=5,vf_rock=26,vf_arms=9,vf_col=16),0x2a2030,[1.30,.88,1.32],1.75,1.55,any=1,far={'vf_pull':18,'vf_circle':14,'vf_mem':9,'vf_memb':9,'vf_memc':9,'vf_arms':7,'vf_sword':6});z=s.z
    emb(s,'p1-vortex',38.6,71.6,8.4,VI,.24);emb(s,'p1-vortex',16.0,12.6,5.4,VI,.20);emb(s,'p1-vortex',64.4,21.0,5.4,VI,.14)
    pick(s,34.0,66.4,[('vf_pull',0,0),glow_pt(3.8,.46,VI,0)],4);put_(s,'vf_pull',60.0,16.0,4,3.0,.40,VI)
    # 모든 것이 소용돌이 쪽으로 쓸려 간다
    roots(s,'p1-suck',(38.6,71.6),[(88.5,55.0),(44.5,93.0),(21.5,87.0),(16.0,42.0),(60.5,72.0),(62.0,56.0)],2.8,near=2.4,glow=None)
    roots(s,'p1-suck',(64.4,21.0),[(84.0,34.0),(47.0,8.5),(30.0,33.0),(82.0,7.0)],2.6,near=2.4)
    scat(s,{'p1-rift-a':[(52.0,70.6,2.8),(27.6,72.6,2.4),(44.0,87.6,2.6),(86.0,50.0,3.2),(67.6,30.6,2.8),(22.6,57.0,2.4),(9.6,33.6,2.6),(47.4,13.0,2.4)],'p1-rift-b':[(41.0,57.4,2.6),(62.0,71.6,2.6),(90.6,57.4,2.8),(45.6,33.0,2.8),(84.0,30.6,2.6),(72.0,16.0,2.6),(82.6,12.6,2.4),(23.6,82.6,2.2)]})
    # 거미동굴·늪·성에서 겪은 일이 차례로 부서져 간다
    for a,x,y in(('vf_mem',84.0,57.0),('vf_memb',60.0,58.0),('vf_memc',48.0,64.6),('vf_mem',30.0,76.0),('vf_memb',45.6,89.0),('vf_memc',21.6,48.0),('vf_mem',46.4,28.6),('vf_memb',70.6,24.0),('vf_memc',88.0,28.6),('vf_mem',58.0,24.0)):put_(s,a,x,y,3.4,2.0,.36,VI)
    sl=mo('slab','vf_slab');so=mo('so','vf_col','vf_rock');sw=mo('sw','vf_sword','vf_rock');ar=mo('ar','vf_arms');ci=mo('ci','vf_circle',L=[(0,2.4,.40,EMB)]);rk=mo('rk','vf_rock')
    halls(s,[sl,so,sw,ar,ci,rk],[rk,so,ar],cov=.46,cap=4,skip=(0,));fill(s,(20,48,76,98),[sl,so,sw,rk,ar],.36,10)
    return done(s,[g1('vf_rock'),g1('vf_slab'),g1('vf_sword'),g1('vf_col')],[g1('vf_rock'),g1('vf_arms')],n=7)
# ── 일곱 기둥: 채찍 자국을 따라가면 소환진에 닿는다. 기둥 옆마다 쉬려다 만 자리 ─────────────────────
PIL=[(36.0,58.6),(24.0,63.4),(49.0,63.4),(20.0,78.6),(57.6,78.6),(30.0,92.6),(48.6,89.6)]
def dist05():
    s=wide('dist05','p1g',117,dict(vg_pila=3,vg_pilb=2,vg_pilc=2,vg_lock=3,vg_rest=11,vg_braz=30,vg_voice=13,vg_wrap=24,vg_horn=7),0x372a26,[1.28,.94,.72],1.60,1.50,far={'vg_lock':22,'vg_rest':9,'vg_horn':16,'vg_voice':9,'vg_wrap':6,'vg_braz':5});z=s.z
    emb(s,'p1-seven',38.6,73.0,7.6,EMB,.16);emb(s,'p1-seven',16.0,12.6,5.0,EMB,.14);emb(s,'p1-seven',87.6,54.0,5.2,EMB,.08)
    n=0
    for (x,y),k in zip(PIL,'abcabca'):n+=not pick(s,x,y,[('vg_pil'+k,0,0),glow_pt(3.2,.46,EMB,0)],4)
    gone(s,n)
    # 채찍 자국: 기둥 틈을 지나 소환진으로
    for P in([(88,48),(80,53),(70,53.6),(60,52),(50,55),(44,60)],[(63,64),(56,68),(48,70)],[(52,96),(44,92),(40,84)],[(14,82),(22,83),(29,77)],[(12,62),(14,52),(15,42)],[(26,33),(36,31),(48,32),(62,32),(74,32)],[(84,34),(87,24),(87,12)],[(78,8.6),(66,8.6),(54,8),(42,8)],[(28,55),(32,62),(35,66)],[(72,20),(60,20),(48,20)]):path(s,'p1-whip',P,2.8,fade=3,glow='p1-whip-glow',gc=EMB)
    for x,y in((42.0,62.0),(27.0,69.0),(54.0,60.6),(25.6,82.6),(62.0,81.6),(35.6,95.6),(53.0,86.0)):put_(s,'vg_rest',x,y,3)
    for x,y in((23.6,30.6),(82.6,28.0),(63.0,50.0)):put_(s,'vg_lock',x,y,4,2.4,.36,EMB)
    BR=(0,2.2,.46,EMB);br=mo('braz','vg_braz',L=[BR]);wb=mo('wb','vg_wrap','vg_braz',L=[(1,2.2,.46,EMB)]);vo=mo('voice','vg_voice',L=[(0,2.0,.42,WH)]);ho=mo('horn','vg_horn');wr=mo('wrap','vg_wrap');rs=mo('rest','vg_rest','vg_voice',L=[(1,2.0,.42,WH)])
    halls(s,[wb,br,ho,wr,rs],[br,wr,vo],cov=.46,cap=4,skip=(0,));fill(s,(9,46,76,100),[wb,br,rs,wr],.30,8)
    return done(s,[g1('vg_braz',2.2,.46,EMB),g1('vg_wrap'),g1('vg_voice',2.0,.42,WH)],[g1('vg_braz',2.2,.46,EMB),g1('vg_wrap')],n=6)
# ── 시체들이 되살아난 밤: 흙언덕이 아니라 시체가 쌓인 자리. 부서진 갑옷마다 같은 문양 ───────────────────
def dist04():
    s=look1('dist04','p1h',118,dict(vh_hill=2,vh_hands=20,vh_armor=11,vh_grave=30,vh_flag=11,vh_sword=22,vh_coffin=10,vh_lamp=16,vh_fence=22),0x35404a,[.72,1.04,1.42],1.2,1.2,F=Land,far={'vh_hill':20,'vh_armor':8,'vh_flag':9,'vh_coffin':8,'vh_lamp':6,'vh_hands':4});z=s.z
    ground(s,'p1-g-grave');road(s,'p1-road-grave',s.gate(),[(88.0,57.5),(38.5,95.0),(9.5,78.0),(88.5,8.0),(38.0,8.5)],w=2.6,fade=.9)
    emb(s,'p1-crest',38.6,73.0,4.8,MN,.20);emb(s,'p1-crest',16.0,12.6,4.6,MN,.18)
    pick(s,38.4,68.0,[('vh_hill',0,0),glow_pt(3.4,.34,MN,0)],4.5);put_(s,'vh_hill',88.0,50.4,4,3.0,.30,MN)
    scat(s,{'p1-rise-a':[(84.0,56.6,1.6),(65.6,52.0,1.6),(48.0,54.6,1.5),(33.6,53.6,1.5),(14.6,62.0,1.6),(9.0,74.6,1.6),(20.0,89.6,1.5),(56.6,87.0,1.6),(67.6,77.0,1.6),(39.6,10.0,1.6),(86.6,30.0,1.6)],'p1-rise-b':[(91.6,53.0,1.6),(69.6,48.6,1.5),(26.6,52.6,1.5),(12.6,50.0,1.5),(14.0,79.6,1.6),(45.0,95.6,1.5),(62.6,72.6,1.5),(42.0,31.0,1.6),(86.4,12.0,1.6),(62.0,8.0,1.5),(9.0,33.0,1.6)]})
    hd=g1('vh_hands');gr=[('vh_grave',0,0),('vh_sword',1.5,.5)];ar=[('vh_armor',0,0),('vh_sword',1.3,.4),glow_pt(1.8,.28,MN)];fl=[('vh_flag',0,0),('vh_grave',1.6,.4)];co=[('vh_coffin',0,0),('vh_hands',1.7,.4)];la=g1('vh_lamp',2.2,.46,AM);fe=[('vh_fence',0,0),('vh_fence',2.1,0)];f1=g1('vh_fence');lg=[('vh_lamp',0,0),('vh_grave',1.5,.4),glow_pt(2.2,.46,AM)]
    brink(s,[co],6,5);brink(s,[ar],7,5);brink(s,[fl],7,5);brink(s,[gr,lg,fe,hd],38,4.4);s.sights([],[gr,hd,la,g1('vh_sword'),f1],5.4);return s
# ── 무너진 성: 재에 묻힌 사슬을 따라 들어가면 검은 기둥 일곱. 그림자는 저마다 다른 쪽으로 뻗는다 ─────────────
def dist03():
    s=wide('dist03','p1i',119,dict(vi_gate=1,vi_pil=7,vi_chain=9,vi_win=10,vi_beam=16,vi_ash=18,vi_bull=2,vi_rack=11,vi_lamp=24),0x2c2826,[1.02,.985,1.09],1.50,1.45,far={'vi_bull':30,'vi_chain':9,'vi_win':5,'vi_rack':7,'vi_lamp':5,'vi_ash':5,'vi_beam':5});z=s.z
    emb(s,'p1-summon',57.6,55.0,6.4,EMB,.20);emb(s,'p1-summon',16.0,12.6,5.0,EMB,.18)
    Q=[]
    for x,y in((49.0,50.0),(55.6,47.6),(63.4,48.0),(67.6,53.0),(65.6,60.4),(56.4,61.2),(48.6,58.0)):
        q=s.near(x,y,[('vi_pil',0,0)],2.6);Q.append(q)
    gone(s,sum(q is None for q in Q))
    for i,q in enumerate(q for q in Q if q):   # 불은 한 곳인데 그림자는 서로 다른 쪽: 차례가 온 쪽부터 바닥이 비어 있는 쪽으로
        x,y=q;W=[((x+.3,y-.7,x+3.7,y+.7),{}),((x-.7,y+.3,x+.7,y+3.7),{'turn':1}),((x-3.7,y-.7,x-.3,y+.7),{'flip':1}),((x-.7,y-3.7,x+.7,y-.3),{'turn':1})]
        for b,k in W[i%4:]+W[:i%4]:
            if all(s.cell[int(v),int(u)] for u in(b[0],b[2]-.05) for v in(b[1],b[3]-.05)):z.decal(A+'p1-shade.webp',*b,z=3,a=.9,**{a:v for a,v in k.items() if a!='flip'});break
    # 재에 묻힌 사슬: 입구에서 성 안으로
    roots(s,'p1-chain',(22.4,33.0),[(88.0,58.0),(68.0,94.0),(10.0,95.0),(48.0,8.6),(91.0,8.0)],1.7,near=2.2)
    pick(s,79.6,49.0,[('vi_gate',0,0),glow_pt(3.4,.40,EMB,0)],4);put_(s,'vi_bull',52.0,53.0,4,2.8,.46,EMB);put_(s,'vi_bull',12.6,30.0,4,2.6,.42,EMB)
    scat(s,{'p1-ashd-a':[(84.0,56.0,2.8),(62.0,76.6,2.8),(18.6,52.6,2.6),(15.0,91.6,2.8),(49.0,11.0,2.8),(86.6,29.6,2.6),(40.6,30.0,2.8),(42.0,95.0,2.8),(9.0,68.0,2.6)],'p1-ashd-b':[(91.0,50.0,2.6),(69.6,80.6,2.6),(10.6,49.6,2.6),(22.0,98.0,2.6),(65.0,20.0,2.6),(80.0,11.0,2.6),(68.0,96.6,2.6),(44.0,81.0,2.4),(22.0,74.0,2.4)]})
    E1=(0,2.2,.46,EMB);la=mo('lamp','vi_lamp',L=[E1]);wi=mo('win','vi_win');wl=mo('wl','vi_win','vi_lamp',L=[(1,2.2,.46,EMB)]);be=mo('beam','vi_beam',L=[(0,1.8,.30,EMB)]);ra=mo('rack','vi_rack','vi_lamp',L=[(1,2.2,.46,EMB)]);ch=mo('chain','vi_chain');ah=mo('ash','vi_ash')
    halls(s,[wl,be,ra,ch,ah,wi],[la,be,ah,ra],cov=.50,cap=4,skip=(0,4));fill(s,(5,43,29,101),[wl,be,ra,ah],.34,6)
    return done(s,[g1('vi_ash'),g1('vi_beam',1.8,.30,EMB),g1('vi_lamp',2.2,.46,EMB)],[g1('vi_lamp',2.2,.46,EMB),g1('vi_ash')],n=6)
# ── 늪지대의 뿔악마: 물이 가라앉으면 하늘이 비치고, 물결이 일면 얼굴이 떠오른다. 북쪽 화살표 ─────────────────
def dist02():
    s=look1('dist02','p1j',120,dict(vj_totem=2,vj_hands=16,vj_faces=9,vj_reed=46,vj_tree=16,vj_north=9,vj_lily=26,vj_boat=4,vj_arms=11,vj_wisp=20),0x33433f,[.62,1.08,1.16],1.36,1.3,F=Land,far={'vj_totem':26,'vj_boat':16,'vj_tree':5,'vj_faces':8,'vj_hands':4.6,'vj_north':9,'vj_arms':7,'vj_wisp':5});z=s.z
    ground(s,'p1-g-water');road(s,'p1-road-board',s.gate(),[(88.0,57.5),(60.5,93.0),(12.0,95.0),(88.5,10.0),(39.0,8.0),(40.0,96.0)],w=2.5,a=.98,fade=.8)
    emb(s,'p1-north',16.0,33.4,4.4,MT,.20);emb(s,'p1-north',16.0,12.6,4.4,MT,.14);rim(s,'p1-road-board',16.0,33.4,5.3)
    pick(s,83.0,50.0,[('vj_totem',0,0),glow_pt(3.2,.36,MT,0)],4);put_(s,'vj_totem',55.6,86.6,4,3.0,.36,MT)
    scat(s,{'p1-sky-a':[(91.0,54.6,2.4),(68.0,51.0,2.4),(32.0,76.4,2.3),(11.0,90.0,2.6),(64.6,90.6,2.4),(38.0,10.6,2.4),(87.0,31.6,2.3)],'p1-sky-b':[(82.0,58.0,2.2),(46.6,66.0,2.0),(10.0,49.6,2.2),(17.6,96.6,2.3),(69.0,8.0,2.2),(68.0,71.0,2.2),(39.0,31.0,2.3)],'p1-face':[(87.0,48.6,1.7),(63.0,53.6,1.7),(28.6,72.6,1.6),(20.0,89.0,1.7),(58.0,91.0,1.7),(41.6,6.0,1.6),(28.0,53.6,1.6),(54.0,19.6,1.6),(11.0,69.0,1.6),(68.6,25.0,1.5),(41.0,94.6,1.6)]})
    rd=[('vj_reed',0,0),('vj_reed',.9,.5)];tr=[('vj_tree',0,0),('vj_reed',1.3,.9)];ha=[('vj_hands',0,0),('vj_reed',1.2,.6)];fa=[('vj_faces',0,0),('vj_reed',1.2,.6),glow_pt(1.9,.28,MT)];wi=g1('vj_wisp',2.2,.44,MT);bo=[('vj_boat',0,0),('vj_reed',1.4,.8)];ar=[('vj_arms',0,0),('vj_reed',.9,.5)];no=g1('vj_north');li=[('vj_lily',0,0),('vj_reed',1.15,.3)]
    brink(s,[tr],9,5);brink(s,[ha],8,5);brink(s,[fa],7,5);brink(s,[li],8,4.5);brink(s,[bo,ar],8,5);brink(s,[wi,no,li,rd],38,4.0);s.sights([],[rd,li,wi,ha],5.4);return s
# ── 거미동굴: 천장에 매달린 뼈, 흰 날개와 여덟 다리. 부르는 소리는 잊힌다 ─────────────────────────────
def dist01():
    s=look1('dist01','p1k',121,dict(vk_arch=2,vk_bones=18,vk_cocoon=16,vk_wing=7,vk_sword=7,vk_egg=12,vk_stal=34,vk_web=16,vk_lamp=16),0x2e2638,[1.16,.92,1.32],1.5,1.42,F=Land,any=1,far={'vk_arch':26,'vk_wing':10,'vk_sword':12,'vk_egg':6,'vk_lamp':6,'vk_web':5,'vk_bones':4.6,'vk_cocoon':4});z=s.z
    ground(s,'p1-g-cave');road(s,'p1-road-cave',s.gate(),[(88.0,57.5),(16.0,92.0),(43.0,7.0),(71.0,7.0),(57.0,50.0),(30.0,63.0),(57.0,30.0)],w=2.3,fade=.9)
    emb(s,'p1-web',16.0,12.6,4.8,VI,.20);emb(s,'p1-web',87.6,53.6,4.8,VI,.12);emb(s,'p1-web',44.0,80.6,3.6,VI,.12)
    pick(s,24.4,30.4,[('vk_arch',0,0),glow_pt(3.2,.40,VI,0)],4);put_(s,'vk_arch',82.6,49.4,4,3.0,.40,VI)
    scat(s,{'p1-silk-a':[(70.0,71.6,2.0),(17.6,78.6,2.0),(56.6,17.0,2.0),(84.0,34.0,2.0),(30.4,63.0,1.8),(9.6,33.6,1.9),(57.6,50.4,1.8),(91.6,58.4,1.9)],'p1-silk-b':[(28.0,82.0,1.9),(43.0,6.6,1.8),(71.4,8.0,1.8),(14.6,46.0,1.9),(86.0,17.0,1.9),(57.0,30.6,1.8),(68.0,58.6,1.9),(38.0,33.6,1.9)],'p1-bones':[(60.0,72.6,1.5),(36.0,79.6,1.5),(19.0,60.0,1.4),(45.6,18.6,1.5),(74.0,16.0,1.5),(90.6,33.0,1.5),(84.0,57.6,1.5),(16.0,94.0,1.4)]})
    bo=[('vk_bones',0,0),('vk_stal',1.4,.3)];cc=[('vk_cocoon',0,0),('vk_web',1.7,-.1)];c1=g1('vk_cocoon');wg=[('vk_wing',0,0),glow_pt(1.8,.30,WH)];sw=[('vk_sword',0,0),glow_pt(2.0,.38,VI)];eg=g1('vk_egg');st=g1('vk_stal');wb=[('vk_web',0,0),('vk_stal',1.6,.2)];la=g1('vk_lamp',2.3,.46,AM)
    brink(s,[wg],6,5);brink(s,[cc],8,5);brink(s,[eg],6,5);brink(s,[wb],8,5);brink(s,[bo,la,sw,st],34,4.2);s.sights([],[st,la,g1('vk_bones'),g1('vk_cocoon')],5.4)
    # 매달린 뼈를 울리면(꾐) 옆방 무리가 모퉁이를 돌아 와야 한다 → 그 방과 길목은 비워 둔다(r1674-play ② 꾐)
    drop(s,[(17.5,76),(18.9,76.3),(19.5,72),(21.2,71.9),(34,80)]);return s
# ── 악마화 나무의 정원: 성벽보다 높은 검은 나무, 뿌리에 묶인 날개, 얼굴 없는 성상 ────────────────────────
def dist00():
    s=look1('dist00','p1l',122,dict(vl_tree=1,vl_saint=9,vl_wing=11,vl_arch=9,vl_fount=2,vl_topi=20,vl_bench=9,vl_rose=26,vl_root=16,vl_lamp=18),0x3a4430,[.74,1.09,.72],1.2,1.2,F=Land,any=1,far={'vl_saint':8,'vl_wing':7,'vl_arch':8,'vl_fount':30,'vl_bench':7,'vl_lamp':6,'vl_root':5});z=s.z
    ground(s,'p1-g-lawn');road(s,'p1-road-flag',s.gate(),[(88.0,57.5),(66.5,93.0),(16.0,93.0),(44.5,96.0),(70.0,9.0),(68.5,32.0)],w=2.7,fade=.9)
    t=pick(s,60.6,70.4,[('vl_tree',0,0),glow_pt(4.4,.36,PK,0)],5);emb(s,'p1-tree',t[0]+1.6,t[1]+2.2,5.0,GD,.10);emb(s,'p1-tree',16.0,12.6,4.8,GD,.14)
    # 나무에서 뻗은 뿌리가 회랑과 돌바닥을 지나 정원 끝까지
    n0=len(z.d.get('flow',[]));roots(s,'p1-root',(t[0]+.2,t[1]+1.4),[(84.0,52.0),(36.0,74.0),(16.0,62.0),(44.0,92.0),(66.0,90.0),(72.0,56.0)],2.4,near=2.0,wig=.5,fade=2.2,tip=5)
    scat(s,{'p1-sap-a':[(66.0,74.6,1.15),(48.0,76.6,1.05),(32.0,70.0,1.05),(18.0,60.0,1.05),(82.0,49.6,1.05),(68.6,60.0,1.0)],'p1-sap-b':[(58.0,79.0,1.0),(40.0,82.0,1.0),(24.0,75.6,1.0),(90.0,58.0,1.0),(66.6,88.0,1.0)],'p1-petals':[(43.0,14.6,1.8),(69.0,13.6,1.8),(86.0,20.6,1.8),(38.0,32.6,1.8),(13.0,50.6,1.8),(16.6,91.0,1.7),(68.0,30.0,1.8),(56.0,8.6,1.8),(87.6,38.0,1.7),(24.6,35.6,1.7),(44.6,95.0,1.7),(85.0,57.4,1.7)]})
    put_(s,'vl_fount',42.0,30.4,4);put_(s,'vl_fount',85.0,10.6,4)
    sa=[('vl_saint',0,0),('vl_rose',1.4,.4)];wg=[('vl_wing',0,0),glow_pt(2.0,.34,WH)];ac=[('vl_arch',0,0),('vl_rose',2.0,.5)];tp=[('vl_topi',0,0),('vl_rose',1.2,.5)];be=[('vl_bench',0,0),('vl_lamp',1.3,.1),glow_at_(1.3,.1,2.2,.44,AM)];la=g1('vl_lamp',2.2,.44,AM);ro=g1('vl_root');rs=g1('vl_rose');t1=g1('vl_topi')
    brink(s,[wg],7,5);brink(s,[ac],6,5);brink(s,[be],6,5);brink(s,[sa,ro,tp,la],44,4.6);s.sights([],[tp,rs,la,ro],5.4);return s
# ── 마수궁 피난 거점(첫 장면): 무너진 회랑에 남은 마지막 수호자의 자리. 깨진 장미창 앞에서 천사가 뿌리에 잠기고, 이름이 긁힌 검과 빈 갑옷들이 지킨다 ──
def hub():
    s=look1('hub','p1m',130,dict(vm_gate=1,vm_fire=1,vm_sword=1,vm_armor=6,vm_last=1,vm_sapling=5,vm_arch=4,vm_bed=1,vm_desk=1,vm_lamp=9,vm_rose=9,vm_col=4,vm_flag=4,vm_store=1,vm_wing=3),0x39424a,[.90,1.02,1.28],1.45,1.35,F=Land,any=1,far={'vm_arch':3.2,'vm_col':6,'vm_wing':8,'vm_sapling':5,'vm_flag':3,'vm_lamp':4});z=s.z;s.keep=[(x,y,2.9) if (x,y,q)==(15,19,4.0) else (x,y,q) for x,y,q in s.keep]   # 싸움이 없는 거점: 시작 자리 둘레는 2.9칸만 비운다
    ground(s,'p1-g-court');emb(s,'p1-world',16.0,17.0,4.9)
    t=pick(s,11.50,10.40,[('vm_gate',0,0),glow_pt(3.4,.34,0xb8ccff,0)],1.5)
    # 첫 뿌리: 장미창 밑에서 회랑 바깥으로 뻗는다
    path(s,'p1-root',[(t[0]+.6,t[1]+.9),(13.2,9.6),(14.6,6.4),(10.6,5.4),(6.4,5.6)],1.5,fade=2.2,n=6,tip=4);path(s,'p1-root',[(t[0]-.6,t[1]+1.0),(9.6,13.8),(6.2,15.8),(5.4,20.6),(6.0,26.6)],1.5,fade=2.2,n=6,tip=4)
    pick(s,11.4,21.0,[('vm_fire',0,0),glow_at_(0,.1,3.4,.62,AM)],1.0);pick(s,10.8,19.0,[('vm_bed',0,0)],1.5)
    pick(s,20.4,12.0,[('vm_sword',0,0),glow_pt(2.6,.44,WH)],1.5);pick(s,20.4,20.0,[('vm_desk',0,0),glow_at_(-.46,.1,2.4,.50,AM)],2.0)
    # 북동쪽 벽: 빈 갑옷 여섯과 눈빛이 남은 하나
    for i in range(7):pick(s,19.6+1.45*i,3.2,[('vm_last' if i==3 else 'vm_armor',0,0)]+([glow_pt(2.2,.44,0x9cc8ff)] if i==3 else []),1.0)
    for x,y in((18.6,3.2),(30.4,3.2)):put_(s,'vm_flag',x,y,1.5)
    n=[]
    for a,x,y,r in(('vm_arch',11.7,4.8,1.0),('vm_arch',15.2,4.8,1.0),('vm_sapling',4.6,4.4,1.5),('vm_wing',7.4,3.2,1.5),('vm_store',9.9,16.6,1.5),('vm_col',4.9,12.0,1.5),('vm_sapling',28.6,12.4,2),('vm_col',26.4,22.4,2),('vm_wing',4.4,26.4,1.5),('vm_sapling',6.6,29.4,2),('vm_arch',24.6,26.0,2.5),('vm_col',12.6,26.8,2),('vm_sapling',30.4,27.6,2),('vm_flag',26.2,15.4,1.5)):
        if not put_(s,a,x,y,r):n.append(a)
    for x,y in((13.2,9.3),(22.2,10.0),(5.2,16.4),(27.0,8.4),(9.8,26.0),(27.6,18.4),(3.4,8.4),(18.4,26.4),(31.2,24.0)):
        if not put_(s,'vm_lamp',x,y,1.5,2.4,.46,AM):n.append('lamp')
    gone(s,n);scat(s,{'p1-petals':[(18.8,10.6,1.6),(12.8,24.8,1.6),(28.4,6.4,1.6),(6.0,10.4,1.5),(21.4,16.6,1.5),(29.6,21.4,1.6)],'p1-feather':[(13.4,12.0,1.7),(5.6,7.0,1.7),(24.8,5.4,1.6),(5.6,24.0,1.6),(27.2,28.6,1.6),(16.6,28.0,1.6)]})
    ro=g1('vm_rose');sp=g1('vm_sapling');brink(s,[ro],9,3.2);s.sights([],[ro,sp],5.4);return s
# 엔진이 본디 둔 물건 자리(첫 거점 네 귀)와 병동의 정해진 두 길을 막던 다섯 점만 옮긴다(나머지 배치는 그대로)
SHIFT={'hub':[('vm_armor',21.05,3.2,31.75,3.2),('vm_sapling',4.1,4.4,5.9,4.5),('vm_wing',4.4,26.4,4.4,24.6)],'ep1a08':[('ve_armor',56.5,60.1,56.5,60.3),('ve_armor',24.1,60.1,24.1,60.3)]}
def shifted(k,f):
    def run():
        s=f()
        for a,x,y,u,v in SHIFT[k]:
            P=s.z.d['props'];i=[i for i,q in enumerate(P) if q[0].split('/')[-1]==a and abs(q[1]-x)<.02 and abs(q[2]-y)<.02];assert len(i)==1,(k,a,i,[q for q in P if a in q[0]]);q=list(P[i[0]]);q[1:3]=[u,v];P[i[0]]=type(P[i[0]])(q)
        return s
    return run
ALL={k:globals()[k] for k in 'ep1a11 ep1a10 ep1a09b ep1a09 ep1a08 dist06 dist05 dist04 dist03 dist02 dist01 dist00 hub'.split()}
for k in SHIFT:ALL[k]=shifted(k,ALL[k])
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in ALL] or list(ALL):
        s=ALL[k]();s.report();preview(s.z,f'/tmp/w/r17/pv_{k}.jpg',f'{TILES}/{s.z.look}.webp',s=.34,tone=(.8,.8,.8))
