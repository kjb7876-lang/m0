# R-07 미카엘라의 상담실·여섯 갈래 별빛 정원
from setkit import *
def z11():
    """상담실 액자: 구석을 등지고 선 미카엘라, 등 뒤에 늘어선 세계의 문들, 활짝 열린 문 하나, 빈 액자, 상담 책상"""
    z=Zone('sz115-RG-11',look='sz115-RG-11',cap={'color':0x3b3d3a,'plain':1})
    mx,my=12.1,11.3
    # 북쪽 벽(+y 를 보는 문들), 서쪽 벽(+x 를 보는 문들): 열두 세계의 문은 모두 다르고, 벽과 나란히 바로 선다
    N=[('ward',9.0),('castle',11.0),('hotel',13.05),('school',15.25),('train',17.45),('rose',19.5)]
    W=[('dojo',9.0),('studio',10.7),('kairo',14.5),('tavern',16.5),('lift',18.55),('steel',20.5)]
    for k,x in N: z.put('g_door_%s_n'%k,x,4.05)
    for k,y in W: z.put('g_door_%s_w'%k,4.05,y)
    z.solid(8.2,3,20.4,4.55).solid(3,8.2,4.55,11.4).solid(3,13.6,4.55,21.3)
    z.put('g_opendoor_n',6.75,4.05)                      # 활짝 열린 문 = 나가는 곳
    z.put('rg_michaela',mx,my);z.solid(mx-.35,my-.35,mx+.35,my+.35)
    # 열 손가락에서 문으로 이어진 줄: 왼손(화면 왼쪽) → 서쪽 문, 오른손 → 북쪽 문
    hl=(mx-.52,my+.52,1.41);hr=(mx+.52,my-.52,1.41);A=[];B=[]
    for i,(k,y) in enumerate(W): A.append((hl[0]-.012*(i%5-2),hl[1]+.012*(i%5-2),hl[2]-.028*abs(i%5-2),4.22,y,1.2,.08+.01*i))
    for i,(k,x) in enumerate(N): B.append((hr[0]+.012*(i%5-2),hr[1]-.012*(i%5-2),hr[2]-.028*abs(i%5-2),x,4.22,1.2,.08+.01*i))
    z.wire(mx-.25,my-.25,'#7a2024',1.5,.85,A+B)
    # 상담 자리(동쪽): 책상, 마주 앉는 의자 둘, 물컵이 놓인 작은 탁자
    z.put('rg_desk',24.2,6.2);z.solid(23.4,5.8,25.0,6.6)
    z.put('rg_arm_b',22.2,10.2);z.put('rg_rtable',23.6,10.2);z.put('rg_arm_w',25.0,10.2);z.solid(21.8,9.8,22.6,10.6).solid(23.3,9.9,23.9,10.5).solid(24.6,9.8,25.4,10.6)
    # 빈 액자들: 문이 없는 벽
    for k,x,h in((0,22.0,1.55),(3,23.35,1.35),(2,24.6,1.75),(4,25.9,1.50),(1,27.3,1.60),(5,28.6,1.85)): z.hang('g_frame%d_n'%k,'n',x,h)
    for k,y,h in((5,23.9,1.85),(0,25.0,1.55)): z.hang('g_frame%d_w'%k,'w',y,h)
    # 빛: 상담실 한가운데의 미카엘라에게 찬 빛이 모이고, 상담 자리에 따뜻한 등빛이 남는다. 벽 쪽은 가라앉는다
    z.lamp('g_floorlamp',6.5,15.5,2.6);z.lamp('g_floorlamp',37.5,18.5,2.6);z.lamp(None,24.0,6.4,2.2)
    z.glow(mx+.2,my+.6,6.4,6.4,'#aebfd6',.20).glow(mx,my,2.7,2.7,'#dfe9f7',.20).glow(24.0,7.2,3.0,2.6,'#ffc07a',.17).glow(23.6,10.4,2.6,2.2,'#ffc890',.09).glow(6.5,15.6,2.6,2.6,'#ffc890',.12).glow(37.5,18.6,2.8,2.8,'#ffc890',.13)
    z.vig(6.0,.70,r1=(4.2,.60));z.d['dark']=0x04060a
    # 복도: 뿌리에 묻힌 문으로 들어온다
    z.put('g_rootdoor_n',41.2,15.35);z.put('g_root0_n',37.9,15.25)
    z.hang('g_frame2_n','n',36.0,1.7,face=15.12)
    return z

# ---- 나머지 열 구역 -----------------------------------------------------------------------------
PACK=[(r'g_','rgg'),(r'rg_(stump|log|branch|gate_|snow|dish|photo|gold|vinyl)','rgset'),(r'rg_(pl_|bone|clock|power|rose|spring|cart|hook|trumpet|museumwall|straw|bead|smile|twop|chair31)','rgset3'),(r'rg_(empty|dead|book|surviv|ped|brokenw|broken|stained|paper|big|cath|castle|gatebar|knight|sign|studio)','rgset4'),(r'rg_','rgset2')]
CAP={'sz115-RG-10':0x4a4d42,'sz115-RG-9':0x3a4242,'sz115-RG-8':0xaab2bf,'sz115-RG-7':0x5a5448,'sz115-RG-6':0x3d3a37,'sz115-RG-5':0x2f2b2a,'sz115-RG-4':0x5a4a3a,'sz115-RG-3':0x3a2a26,'sz115-RG-2':0x4a3f2c,'sz115-RG-1':0x45413d}
LOOK={'sz115-RG-10':'palacegarden','sz115-RG-9':'lamp14ward','sz115-RG-8':'snowroad','sz115-RG-7':'kairocorridor','sz115-RG-6':'twocastle','sz115-RG-5':'burntaltar','sz115-RG-4':'dogyeomstudio','sz115-RG-3':'lastline','sz115-RG-2':'pillarring','sz115-RG-1':'nightfield'}
def Z(n,**k): return Zone('sz115-RG-%d'%n,look='sz115-RG-%d'%n,cap={'color':CAP['sz115-RG-%d'%n],'plain':1},**k)
D='assets/r1620/decal/'
COLD='#9fb4d8';WARM='#ffc07a'
def z10():
    """처음의 정원: 베어 넘긴 나무 밑동으로 여섯 갈래 길이 모이고, 길 끝마다 문지방 하나와 유품 하나"""
    z=Z(10);sx,sy=25.0,29.5
    z.put('rg_stump',sx,sy);z.solid(sx-2.6,sy-2.3,sx+2.6,sy+2.2)
    z.decal(D+'rootshade.webp',sx-5,sy-5,sx+5,sy+5)
    # 쓰러진 나무: 밑동에서 동쪽으로. 가지 셋은 우듬지 쪽
    lx,ly=39.0,29.8;PARTS=[f'rg_log_{i}' for i in range(8)]
    for q in PARTS:
        m=json.load(open(f'/tmp/w/bl/fin/{q}.json'));z.put(q,lx+m['at'][0],ly+m['at'][1])
    z.decal(D+'logshade.webp',lx-7.5,ly-3,lx+7.5,ly+3);z.solid(lx-7.4,ly-.9,lx+5.6,ly+.8)
    # 문지방 여섯: 북쪽 둘·서쪽 넷은 벽과 나란히, 길 끝
    G=[('rose','n',13.0,21.2,'#e08098'),('school','n',37.0,21.2,'#e8d090'),('dojo','w',6.6,27.0,'#c06050'),('tower','w',6.6,37.0,'#78a0e0'),('tavern','w',6.6,47.0,'#e0a050'),('room','n',44.2,38.2,'#a8d0c8')]
    for k,sd,x,y,gc in G:
        obj(z,f'rg_gate_{k}_{sd}',x,y);px,py=(x,y+1.4) if sd=='n' else (x+1.4,y);ex=sx+(-3.6 if x<sx else 3.4);ey=sy+(-1.2 if y<sy-4 else 1.4 if y<34 else 3.6)
        mid=((px+ex)/2+(.8 if sd=='n' else 0),(py+ey)/2+(1.1 if sd=='w' else .6));[z.line('#b8ae94',w_,.085,[(px,py),mid,(ex,ey)],tip=.45,n=11) for w_ in(1.7,1.35,1.0,.62)]
        z.glow(px,py,2.6,2.4,gc,.26);z.lamp(None,px,py,2.6,tuple(round(int(gc[i:i+2],16)/235,2) for i in(1,3,5)))
    z.glow(sx,sy+1.2,7.5,6.6,COLD,.17).glow(sx+.6,sy+3.4,2.6,1.8,'#fff0d0',.10);z.lamp(None,24.75,62.5,2.6,(.62,.74,1.0)).lamp(None,24.75,9.5,2.6,(.62,.74,1.0))
    z.edge(7.5,.62);z.d['dark']=0x04070a;z.d['clue']='rock';return z
def _free(z,extra=()):
    g=z.g;K=[(p[0],p[1],1.7) for p in g.get('keep',[])]+list(extra)
    for k in('entry','exit','safe','save'):
        p=g.get(k)
        for q in (p if isinstance(p,list) and p and isinstance(p[0],(list,dict)) else [p]):
            if q: K.append(((q['x'],q['y']) if isinstance(q,dict) else (q[0],q[1]))+(2.0,))
    return K
def z9():
    """열네 등 병동: 들머리에서 빈 침상까지 정확히 열네 개의 형광등. 여덟째 방에 빈 캡슐, 열넷째 등 아래 빈 침상"""
    from maze import info
    z=Z(9);_,C,R,at,L=info(z.id);c=lambda i:(R[i]['x']+3,R[i]['y']+3);rm=lambda i:(R[i]['x'],R[i]['y'],6,6)
    K=_free(z,[(51.25,51.25,1.8),(6.25,60.25,1.8),(69.25,15.25,1.8),(51,42,1.5),(6,15,1.5),(24,69,1.5)]);S=Slots(z,K);H=Slots(z)
    LAMP=[56,48,40,32,24,16,8,9,10,11,12,20,28,37];n=0
    for i in LAMP:
        x,y=c(i);p=H.wall('rg_tube_wall',(x,y-3),hang=2.0,maxd=9,gap=.05,room=rm(i));assert p,('등 자리 없음',i);n+=1
        w=p[1]>y-2+.3 or p[0]<x-2.5;gx,gy=(p[0]+1.5,p[1]) if w else (p[0],p[1]+1.5)
        z.glow(gx,gy,2.8,2.3,'#cfe2ea',.20);z.lamp(None,gx,gy,2.4,(.80,.92,1.0))
    assert n==14
    x,y=c(8);obj(z,'rg_capsule_n',x-.6,y-2.25);assert S.wall('rg_wave',(x-3,y+.62),'w',maxd=2,room=rm(8));assert S.wall('rg_wdesk',(x-3,y-.8),'w',maxd=2,room=rm(8))
    x,y=c(37);obj(z,'rg_bedcall_n',x-2.1,y-1.75);S.wall('rg_bedside',(x-.6,y-3),'n',maxd=6,room=rm(37));z.glow(x-.4,y-1.4,1.8,1.4,WARM,.24);z.lamp(None,x-.4,y-1.4,1.8)
    x,y=c(58);S.wall('rg_wdesk',(x+1.0,y-3),'n',maxd=6,gap=.6,room=rm(58));S.wall('rg_dchair',(x+3,y-3),'n',maxd=6,room=rm(58))
    for i in(1,3,6,14,18,22,26,35,42,45,50,53,60,63): x,y=c(i);S.wall('rg_bed',(x+(1 if i%2 else -1),y-3),'n' if i%3 else 'w',maxd=7,clear=2,room=rm(i))
    for i in(3,14,22,42,53): x,y=c(i);S.wall('rg_bedside',(x+2,y-3),'n',maxd=7,room=rm(i))
    for i in(5,19,30,33,44,55,61,25): x,y=c(i);S.wall('rg_wbench',(x,y-3),maxd=7,room=rm(i))
    z.d['clue']='steel';z.edge(1.7,0.46);z.d['dark']=0x06090c;return z
def z8():
    """두 줄 발자국 설원: 어른과 아이의 발자국이 길을 따라가고, 눈밭에 문 하나가 서 있다. 안마당 셋은 호텔 모퉁이"""
    z=Z(8);z.d['hide']=['r99:tree','r117:scene']
    for k in range(5): z.decal(D+'footprints.webp',6.0+12*k,30.0+.25*(k%2),18.0+12*k,32.6+.25*(k%2))
    z.decal(D+'footprints.webp',12.7,13.5,15.3,25.5,turn=1)
    obj(z,'rg_snowdoor_n',31.0,28.2);z.glow(31,29.6,3.0,2.2,WARM,.13)
    for x,y in((9.6,27.3),(22.6,27.3),(42.4,27.3),(56.0,27.3),(64.4,27.3)): obj(z,'rg_snowlamp',x,y);z.lamp(None,x,y+.6,3.0,(1,.74,.42));z.glow(x,y+.5,2.7,2.3,WARM,.22)
    # 서쪽 마당: 깨진 접시와 긁힌 사진
    obj(z,'rg_dishtable',17.6,5.6);obj(z,'rg_photo_n',11.6,3.95);z.hang('rg_vinylwin_n','n',14.6,.06,face=3.12);z.lamp(None,17.0,6.6,2.4);z.glow(17,6.6,2.6,2.0,WARM,.16)
    # 동쪽 마당: 부서진 금고
    obj(z,'rg_goldsafe_n',46.4,4.35);z.hang('rg_vinylwin_n','n',50.8,.06,face=3.12);obj(z,'rg_photo_w',43.95,8.6);z.lamp(None,47.0,6.4,2.4);z.glow(47,6.4,2.6,2.0,WARM,.16)
    # 남쪽 마당: 덩그런 식탁과 접힌 창
    obj(z,'rg_dishtable',26.4,47.6);z.hang('rg_vinylwin_n','n',32.6,.06,face=45.12);z.lamp(None,27.2,48.4,2.4);z.glow(27.2,48.4,2.6,2.0,WARM,.16)
    z.edge(3.0,.42);z.d['dark']=0x0a1220;z.d['clue']='rock';return z
def z7():
    """카이로 회랑: 들머리 상의 물잔 셋, 닫힌 문마다 잠든 문지기, 족보 서가와 독서대, 부서진 쇠문, 흰 천으로 다리를 묶은 의자"""
    from maze import info
    z=Z(7);_,C,R,at,L=info(z.id);c=lambda i:(R[i]['x']+3,R[i]['y']+3);rm=lambda i:(R[i]['x'],R[i]['y'],6,6)
    S=Slots(z,_free(z,[(33.25,15.25,1.8),(6.25,15.25,1.8),(69.25,6.25,1.8),(33,24,1.5),(6,33,1.5),(6,24,1.5)]))
    x,y=c(40);obj(z,'rg_entrytable',x-1.0,y-1.7);z.lamp(None,x-1.0,y-.4,2.2);z.glow(x-1.0,y-.7,2.4,1.9,WARM,.18)
    for i in(33,34,36,38,12,5,30):
        x,y=c(i);p=S.wall('g_door_kairo',(x-1,y-3),maxd=7,gap=.3,room=rm(i))
        if p: S.wall('rg_keeper',p,maxd=2.4);z.lamp(None,p[0]+.6,p[1]+1.6,2.2);z.glow(p[0]+.5,p[1]+1.3,2.3,1.8,WARM,.16)
    for i in(24,16,17): 
        x,y=c(i);S.wall('rg_shelf0',(x,y-3),'n',maxd=7,room=rm(i));S.wall('rg_shelf1',(x-3,y),'w',maxd=7,room=rm(i))
    obj(z,'rg_lectern',c(24)[0]-.7,c(24)[1]-1.2);z.lamp(None,c(24)[0]-.8,c(24)[1]-.3,2.0);z.glow(c(24)[0]-.7,c(24)[1]-.4,2.0,1.6,WARM,.17)
    for i in(35,20,3,45): x,y=c(i);S.wall('rg_tired',(x,y-3),maxd=7,room=rm(i))
    x,y=c(16);obj(z,'rg_mendchair',x-1.35,y-1.35);z.glow(x-1.3,y-1.1,1.6,1.3,'#fff0dc',.16);z.lamp(None,x-1.3,y-1.0,1.6)
    for i in(10,28,14): x,y=c(i);S.wall('rg_shelf0',(x,y-3),maxd=7,room=rm(i))
    x,y=c(19);S.wall('g_door_steel',(x+1,y-3),'n',maxd=7,room=rm(19));z.d['clue']='wood';z.edge(1.7,0.46);z.d['dark']=0x090604;return z
def z6():
    """두 사람의 성: 기사 둘이 무거운 성문을 밀어 열고, 안쪽 방에는 두 아이가 나란히 선다"""
    z=Z(6);gx,gy=5.75,22.15;z.put('rg_castlegate_n',gx,gy);z.solid(gx-1.75,gy-1.3,gx+1.75,gy+.4)
    obj(z,'rg_knight_push_n',gx-.95,gy+1.05);obj(z,'rg_knight_push2_n',gx+1.15,gy+.95);obj(z,'rg_gatebar_w',3.75,26.4);z.glow(gx,gy+1.6,3.6,2.8,WARM,.17);z.lamp(None,gx,gy+2,2.8)
    obj(z,'rg_knight_stand_n',13.2,22.5);z.lamp(None,13.2,24.2,2.6);z.glow(13.2,23.8,2.4,1.9,WARM,.18)
    obj(z,'rg_twokids_n',34.5,6.0);z.glow(34.5,6.8,3.0,2.4,'#ffd9a0',.24);z.lamp(None,34.5,6.9,2.8);obj(z,'rg_knight_stand_n',29.4,4.7);obj(z,'rg_knight_stand_w',27.4,9.6)
    z.edge(4.4,.58);z.d['dark']=0x070505;z.d['clue']='stone';return z
def z5():
    """교주의 빈 제단: 검은 제단과 빈 옥좌, 멈춘 기계 심장, 전선을 붙든 생존자들. 웅덩이 곁에는 꺼진 건널목"""
    z=Z(5);ax,ay=19.5,6.4;z.put('rg_emptyaltar',ax,ay);z.solid(ax-1.6,ay-1.1,ax+1.6,ay+1.15)
    hx,hy=26.2,9.4;obj(z,'rg_deadheart',hx,hy)
    for k,(x,y) in enumerate(((23.4,12.6),(27.4,13.4),(30.6,10.6))): obj(z,'rg_survivor%d'%k,x,y);z.line('#0b0b0e',.10,.9,[(hx+.2,hy+.9),((hx+x)/2+.4,(hy+y)/2+.5),(x+.5,y+.3)],n=10)
    for x in(6.6,11.4,27.6,32.4): z.hang('rg_brokenwin_n','n',x,.72);z.glow(x+.2,5.1,1.6,1.9,COLD,.15)
    for y in(12.0,18.0,24.0): z.hang('rg_brokenwin_w','w',y,.72);z.glow(5.1,y+.2,1.9,1.6,COLD,.15)
    obj(z,'rg_bookheap0',9.6,16.8);obj(z,'rg_bookheap1',31.6,20.4);obj(z,'rg_bookheap1',12.4,24.6)
    z.glow(ax+.4,ay+2.2,4.6,3.6,'#b8a0a8',.16).glow(hx+.2,hy+1,3.0,2.4,'#c06058',.13);z.lamp(None,ax,ay+2.4,3.0,(.92,.72,.74)).lamp(None,9.8,17.8,2.4).lamp(None,31.0,21.4,2.4)
    z.decal(D+'crosswalk.webp',42.6,24.6,50.4,28.6);z.decal(D+'blackwater.webp',41.8,20.2,47.2,24.2);obj(z,'rg_pedlight_n',49.9,21.2);z.lamp(None,46.4,26.4,2.6,(.62,.74,1.0));z.glow(46.4,25.6,3.6,2.8,COLD,.15)
    z.edge(6.0,.62);z.d['dark']=0x060405;z.d['clue']='stone';return z
def z4():
    """도겸의 작업실과 갈림길: 여섯 거장의 의자와 한 걸음 떨어진 작은 의자, 식탁 그림, 밥상, 열린 미술관 문, 여섯 세계의 문"""
    z=Z(4)
    # 작업실(서북): 의자 여섯은 벽을 등지고, 일곱째는 한 걸음 떨어져
    for k in range(4): obj(z,'rg_masterchair_n',8.6+k*2.1,4.15)
    for k in range(2): obj(z,'rg_masterchair_w',7.15,6.6+k*2.1)
    obj(z,'rg_woodchair_n',16.3,6.2);obj(z,'rg_brushbowl',10.6,9.4);z.lamp(None,10.8,7.4,2.6);z.glow(11,8,3.2,2.6,WARM,.18)
    # 그림방(남): 옛 그림과 새 식탁 그림
    obj(z,'rg_easel1_n',25.2,28.6);obj(z,'rg_easel0_n',32.2,28.6);obj(z,'rg_brushbowl',28.4,28.9);z.lamp(None,28.4,30.6,2.8);z.glow(28.6,30.2,3.4,2.6,WARM,.18)
    # 밥상(동북)
    obj(z,'rg_lowtable',46.4,7.2);z.lamp(None,46.4,8.0,2.2);z.glow(46.4,7.6,2.6,2.1,'#ffd29a',.24);obj(z,'rg_woodchair_n',45.4,4.3);z.put('rg_easel1_n',42.0,4.6);z.solid(41.4,4.1,42.6,5.3)
    # 미술관 문(남동): 활짝 열린 문
    obj(z,'rg_museumdoor_n',59.6,28.6);z.lamp(None,59.6,30.4,2.6);z.glow(59.8,30.4,3.0,2.3,WARM,.17)
    # 갈림길: 여섯 갈래 이정표 하나, 작업실 냄새가 나는 작은 문, 기억사수가 돌아간 열차 문
    z.put('rg_signpost',39.0,18.9);z.solid(38.65,18.55,39.35,19.25);z.lamp(None,39.0,20.0,3.0);z.glow(39,19.6,3.2,2.4,WARM,.20)
    for a,x in(('rg_studiodoor_n',20.4),('g_door_train_n',57.6)): obj(z,a,x,16.12+max(.3062*meta(a)[4]+.05,.4));z.lamp(None,x,18.4,2.4);z.glow(x,18.2,2.3,1.8,WARM,.19)
    for x in(8.4,68.6): z.lamp(None,x,19.6,2.6);z.glow(x,19.4,2.8,2.0,COLD,.12)
    z.edge(3.4,.52);z.d['dark']=0x080503;z.d['clue']='wood';return z
def z3():
    """스토리텔러의 마지막 선: 북쪽 끝 제대, 깨진 스테인드글라스, 책등이 드러난 큰 기록부, 떨어진 종이 가면"""
    z=Z(3);z.put('rg_cathaltar_n',17.5,5.2);z.solid(15.8,4.1,19.2,6.3)
    H=Slots(z)
    for near in((12.4,4),(22.6,4),(9.4,6),(25.6,6),(4,12),(3,15),(3,19),(4,22.6)):
        p=H.wall('rg_stained',near,hang=.32,maxd=3.4,gap=.02)
        if p: z.glow(p[0]+(.2 if p[1]<11 else 1.7),p[1]+(1.9 if p[1]<11 else .2),1.8,1.8,'#8090c0' if p[0]<12 else '#c08070',.12)
    obj(z,'rg_brokencol0',9.3,9.2);obj(z,'rg_brokencol1',27.4,10.6);obj(z,'rg_brokencol1',7.4,26.2);obj(z,'rg_bigbook_n',22.4,5.6);z.put('rg_papermask',12.6,8.6);z.put('rg_papermask',50.4,49.0,flip=True)
    z.glow(17.5,8.2,5.6,4.2,'#c8b8a0',.17).glow(17.5,17.0,8.0,8.0,'#a89aa0',.10);z.lamp(None,17.5,7.6,3.2,(.95,.84,.70)).lamp(None,34.5,29.8,2.2).lamp(None,43.5,39.6,2.2).lamp(None,56,52.6,3.0)
    obj(z,'rg_brokencol0',53.4,46.7);z.edge(6.0,.62);z.d['dark']=0x050305;return z
def z2():
    """기둥 고리 안 연결들: 물감 실로 저마다의 물건을 묶은 기둥 넷이 되풀이되고, 단서 곁에 빈 의자와 짚인형, 두 장의 종이"""
    from maze import info
    z=Z(2);_,C,R,at,L=info(z.id);c=lambda i:(R[i]['x']+3,R[i]['y']+3);rm=lambda i:(R[i]['x'],R[i]['y'],6,6)
    S=Slots(z,_free(z,[(60.25,60.25,1.8),(15.25,51.25,1.8),(69.25,15.25,1.8),(33,60,1.5),(24,60,1.5),(24,51,1.5)]))
    P=[48,40,32,24,16,8,0,1,2,3,4];IT=('ledger','door','cup','dobok');GL=('#d08080','#8098d8','#e0c070','#80c0a0')
    for k,i in enumerate((48,32,16,0,2,20,29,38,47,43,13,6)):
        x,y=c(i);p=S.wall('rg_pl_'+IT[k%4],(x-1.2,y-3),maxd=7,gap=.5,room=rm(i))
        if p: z.glow(p[0]+.5,p[1]+1.2,2.3,1.9,GL[k%4],.15);z.lamp(None,p[0]+.6,p[1]+1.6,2.2)
    x,y=c(50);p=S.wall('rg_chair31',(x-1,y-3),maxd=7,room=rm(50));z.put('rg_strawdoll',p[0]+1.3,p[1]+1.0)
    x,y=c(51);S.wall('rg_twopapers',(x,y-3),maxd=7,room=rm(51));z.lamp(None,x,y-1.2,2.0);z.glow(x,y-1.4,2.2,1.7,WARM,.17)
    x,y=c(42);S.wall('rg_bedcall',(x-1,y-3),'n',maxd=7,clear=2,room=rm(42));z.lamp(None,x-.4,y-1,2.0)
    for i in(40,24,8,3,35,30): x,y=c(i);obj(z,'rg_beadtube',x-1.9,y-1.9)
    for k,i in enumerate((41,33,19,10,45)): x,y=c(i);z.put('rg_smilemask%d'%(k%2),x-1.6+.6*(k%3),y-1.5)
    z.d['clue']='stone';z.edge(1.7,0.46);z.d['dark']=0x080506;return z
def z1():
    """겹친 밤의 전장: 흰 도화지가 덮은 가운데는 비우고, 둘레에 지나온 세계의 조각을 한 점씩"""
    z=Z(1);z.decal(D+'drawpaper.webp',23.5,23.5,45.5,45.5)
    for a,x,y in(('rg_museumwall_n',17.6,13.4),('rg_bonepillar_n',50.4,12.6),('rg_rosehouse_w',7.6,24.0),('rg_clockhand_n',56.0,19.4),('rg_powerpole_n',24.6,8.8),('rg_powerpole_n',43.0,8.8),('rg_springpillar_n',9.0,42.4),('rg_bonepillar_w',13.4,52.6),('rg_cart_w',21.6,58.4),('rg_museumwall_w',6.4,35.0),('rg_clockhand_w',60.6,39.0)):
        obj(z,a,x,y)
    # 빈 소매가 쥔 나팔 일곱: 도화지 둘레에 원을 이룬다
    for k in range(7):
        q=math.radians(-150+k*51.43);x,y=34.5+13.6*math.cos(q),34.5+13.6*math.sin(q);obj(z,'rg_trumpet%d'%(k%4),x,y);z.glow(x,y+.4,1.9,1.6,WARM,.13)
    for x,y in((27.6,30.0),(41.6,41.0),(40.8,28.4)): z.put('rg_hook_n',x,y)
    z.glow(34.5,34.5,8,8,COLD,.14)
    for x,y in((17.8,15.2),(50,14.6),(10.4,24.4),(56,21.4),(10.8,43.6),(22.4,59.6),(15,53),(60,41)): z.lamp(None,x,y,3.0,(.80,.80,1.0) if x>30 else (1,.76,.5));z.glow(x,y,3.6,3.0,WARM if x<30 else COLD,.24)
    z.lamp(None,34.5,34.5,5,(.80,.80,1.0)).lamp(None,67.5,65,3.0,(.80,.80,1.0))
    z.edge(8,.50);z.d['dark']=0x050608;z.d['clue']='rock';z.d['hide']=['r99:tree'];return z
def zones(tab):
    import setkit as K
    #  (목표 밝기, 바닥 색, 벽 색) — PC 화면은 영화 색보정으로 채도가 크게 빠지므로 바탕 색을 분명하게 준다
    T={10:(80,(.80,1.14,.84),(188,206,206)),9:(76,(.84,1.0,1.10),(184,212,224)),8:(136,(.86,.99,1.20),(176,196,226)),7:(76,(1.22,1.0,.72),(236,206,164)),6:(72,(1.08,1.0,.90),(222,206,190)),5:(62,(1.16,.94,.92),(222,190,188)),4:(80,(1.20,1.0,.74),(240,212,170)),3:(66,(1.10,.95,1.02),(222,200,214)),2:(72,(1.14,1.0,.84),(230,206,178)),1:(84,(.98,.96,1.12),(204,204,224))}
    for k,(L,h,w) in T.items():
        i='sz115-RG-%d'%k;f=LOOK[i];f=f if isinstance(f,str) else f[0];v=K.tint(f,L,h,w);LOOK[i]=(*v,{'bright':'눈 덮인 길: 발자국이 보여야 한다'}) if k==8 else (*v,{'check':4}) if k==3 else v
    return [z10(),z9(),z8(),z7(),z6(),z5(),z4(),z3(),z2(),z1()]
