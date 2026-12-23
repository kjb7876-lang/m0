# R-07 미카엘라의 상담실·여섯 갈래 별빛 정원
from setkit import *
def z11():
    """상담실 액자: 구석을 등지고 선 미카엘라, 등 뒤에 늘어선 세계의 문들, 활짝 열린 문 하나, 빈 액자, 상담 책상"""
    z=Zone('sz115-RG-11',look='sz115-RG-11',cap={'color':0x3b3d3a,'plain':1})
    mx,my=12.1,11.3
    # 북쪽 벽(+y 를 보는 문들), 서쪽 벽(+x 를 보는 문들). 한 줄은 벽 앞 1.0, 어긋난 둘째 줄은 없이 고르게
    N=[('ward',8.95),('castle',10.45),('hotel',11.95),('kairo',13.55),('tavern',15.15),('school',16.95),('rose',18.65),('steel',20.05)]
    W=[('dojo',9.05),('studio',10.55),('steel',14.35),('rose',15.75),('tavern',17.35),('castle',18.95),('kairo',20.55),('ward',22.05)]
    for k,x in N: z.put('g_door_%s_n'%k,x,4.05)
    for k,y in W: z.put('g_door_%s_w'%k,4.05,y)
    z.solid(8.2,3,20.8,4.55).solid(3,8.3,4.55,11.3).solid(3,13.6,4.55,22.8)
    z.put('g_opendoor_n',6.75,4.05)                      # 활짝 열린 문 = 나가는 곳
    z.put('rg_michaela',mx,my);z.solid(mx-.35,my-.35,mx+.35,my+.35)
    # 열 손가락에서 문으로 이어진 줄: 왼손(화면 왼쪽) → 서쪽 문, 오른손 → 북쪽 문
    hl=(mx-.52,my+.52,1.41);hr=(mx+.52,my-.52,1.41);A=[];B=[]
    for i,(k,y) in enumerate(W): A.append((hl[0]-.012*(i%5-2),hl[1]+.012*(i%5-2),hl[2]-.028*abs(i%5-2),4.22,y,1.2,.10+.01*i))
    for i,(k,x) in enumerate(N): B.append((hr[0]+.012*(i%5-2),hr[1]-.012*(i%5-2),hr[2]-.028*abs(i%5-2),x,4.22,1.2,.10+.01*i))
    z.wire(mx-.25,my-.25,'#7a2024',1.5,.85,A+B)
    # 상담 자리(동쪽): 책상, 마주 앉는 의자 둘, 물컵이 놓인 작은 탁자
    z.put('rg_desk',24.2,6.2);z.solid(23.4,5.8,25.0,6.6)
    z.put('rg_arm_b',22.2,10.2);z.put('rg_rtable',23.6,10.2);z.put('rg_arm_w',25.0,10.2);z.solid(21.8,9.8,22.6,10.6).solid(23.3,9.9,23.9,10.5).solid(24.6,9.8,25.4,10.6)
    # 빈 액자들: 문이 없는 벽
    for k,x,h in((0,22.0,1.55),(3,23.35,1.35),(2,24.6,1.75),(4,25.9,1.50),(1,27.3,1.60),(5,28.6,1.85)): z.hang('g_frame%d_n'%k,'n',x,h)
    for k,y,h in((5,23.9,1.85),(0,25.0,1.55)): z.hang('g_frame%d_w'%k,'w',y,h)
    # 등불 자리: 스탠드 등
    z.lamp('g_floorlamp',6.5,15.5);z.lamp('g_floorlamp',37.5,18.5);z.lamp(None,24.0,6.4,2.4);z.lamp(None,mx,my+.2,3.6,(.66,.76,.92))
    # 복도: 뿌리에 묻힌 문으로 들어온다
    z.put('g_rootdoor_n',41.2,15.35);z.put('g_root0_n',37.9,15.25)
    z.hang('g_frame2_n','n',36.0,1.7,face=15.12)
    return z
