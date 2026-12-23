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
PACK=[(r'g_','rgg'),(r'rg_','rgset')]
CAP={'sz115-RG-10':0x4a4d42,'sz115-RG-9':0x3a4242,'sz115-RG-8':0xaab2bf,'sz115-RG-7':0x5a5448,'sz115-RG-6':0x3d3a37,'sz115-RG-5':0x2f2b2a,'sz115-RG-4':0x5a4a3a,'sz115-RG-3':0x3a2a26,'sz115-RG-2':0x4a3f2c,'sz115-RG-1':0x45413d}
LOOK={'sz115-RG-10':'palacegarden','sz115-RG-9':'lamp14ward','sz115-RG-8':'snowroad','sz115-RG-7':'kairocorridor','sz115-RG-6':'twocastle','sz115-RG-5':'burntaltar','sz115-RG-4':'dogyeomstudio','sz115-RG-3':'lastline','sz115-RG-2':'pillarring','sz115-RG-1':'nightfield'}
def Z(n,**k): return Zone('sz115-RG-%d'%n,look='sz115-RG-%d'%n,cap={'color':CAP['sz115-RG-%d'%n],'plain':1},**k)
def z10(): z=Z(10);return z
def z9(): z=Z(9);return z
def z8(): z=Z(8);return z
def z7(): z=Z(7);return z
def z6(): z=Z(6);return z
def z5(): z=Z(5);return z
def z4(): z=Z(4);return z
def z3(): z=Z(3);return z
def z2(): z=Z(2);return z
def z1(): z=Z(1);return z
def zones(tab): return [z10(),z9(),z8(),z7(),z6(),z5(),z4(),z3(),z2(),z1()]
