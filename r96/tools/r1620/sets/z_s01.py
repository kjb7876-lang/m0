# S-01 꿰맨 장미의 집
from setkit import *
def z3(TAB):
    z=Zone('sz115-S01-3',look='sz115-S01-3',cap={'color':0x2a1d1b,'plain':1})
    cx,cy=15.5,13.5
    z.decal('assets/r1620/decal/rose-rug.webp',cx-9.3,cy-3.1,cx+9.3,cy+3.1,color=0xd9cdc8)
    for n,x,y in TAB: z.put(n,cx+x,cy+y)
    z.solid(7,12,24,15)
    pitch=1.34;xs=[cx+(i-5)*pitch for i in range(11)];N=['w1','m0','w2','w0','m1','w3','m2','w1','m0','w0','m2'];S=['m2','w3','m0','w1','w0','m2','w2','m1','w3','m0','w1']
    #  등받이 매듭에서 뒤쪽 벽지 속까지 팽팽히 당겨진 검은 비단 띠. 이웃 둘셋이 한 틈으로 모인다.
    #  틈은 화면에서 시종 인형과 시계 사이(가리는 자리 = x − (y − 벽)). 뒤쪽 줄은 하나 걸러 또렷하고, 앞쪽 줄은 등 뒤에서 시작해 앞 어둠 속으로 사라진다(2차 심사)
    NT=[8.55,11.48,11.48,14.38,14.38,14.38,17.28,17.28,20.18,20.18,23.08];ST=[10.4]*3+[14.0]*3+[17.6]*3+[20.9]*2
    for i,x in enumerate(xs):
        z.put('s01_chair_n' if i==8 else 's01_%s_n'%N[i],x,cy-1.36)            # 빈 의자 하나씩(다음 손님 자리)
        z.put('s01_chair_s' if i==2 else 's01_%s_s'%S[i],x,cy+1.36)
        kn=sum(v==NT[i] for v in NT[:i]);ks=sum(v==ST[i] for v in ST[:i])
        z.ribbon((x,cy-1.36-.31,.80),(NT[i],3.05,1.38+.09*kn),.08,1.1+.35*(i%3),.08,i,1 if i%2==0 else .95,0 if i%2==0 else .46)
        z.ribbon((x,cy+1.36+.31,.80),(ST[i],25.92,1.10+.09*ks),.08,1.2+.35*((i+1)%3),.10,20+i,.9,.60)
    for x in sorted(set(NT)): z.hang('s01_wall_slit_n','n',x,1.30)
    z.put('s01_host',cx-8.55,cy);z.ribbon((cx-8.55-.31,cy,.80),(3.05,cy,1.56),.085,1.4,.06,40);z.hang('s01_wall_slit_w','w',cy,1.30)   # 식탁 맨 끝자리의 젊은 여자
    # 벽가의 시종 인형 + 사이사이 천장에서 내려온 시계(초침은 게임에서 똑딱인다)
    dn=['na','nb','nb','nc','nd','nc']
    for d,x in zip(dn,(10.2,13.1,16.0,18.9,21.8,24.7)): z.put('s01_doll_'+d,x,3.85,alt='s01_doll_%s0'%d)
    for d,y in(('wa',10.2),('wb',17.0),('wc',19.9)): z.put('s01_doll_'+d,3.85,y,alt='s01_doll_%s0'%d)
    FACE={0:(.28,.26,.090),1:(.46,.185,.118),2:(.34,.32,.110)}
    for i,(c,x) in enumerate(((0,11.65),(2,14.55),(1,17.45),(0,20.35),(2,23.25),(1,26.15))):
        up=[70,62,66,74,60,68][i];z.put('s01_clock%d'%c,x,4.05,up=up);h,r,f=FACE[c];z.hand(x,4.05+f,up/41.64+h,r)
    # 등: 식탁 위 천장에서 내려온 갓등 셋 + 구석의 스탠드 둘 + 복도 하나. 빛은 식탁으로 모이고 벽 쪽은 가라앉는다
    for x in(cx-5.3,cx,cx+5.3): z.put('s01_hang_pendant',x,cy,up=2.95*41.64);z.glow(x,cy,4.9,4.1,'#ffb478',.25)
    for x,y in((5.0,18.6),(27.4,19.4),(37.0,16.4)): z.lamp('g_roselamp',x,y,2.6,(1,.58,.36));z.glow(x,y,2.5,2.5,'#ff9a68',.13)
    z.vig(6.0,.64,r1=(4.2,.56));z.d['dark']=0x090406;z.d['satin']=['#0b070b','#78606d']
    # 복도: 들어오는 길에 깔린 좁은 깔개
    z.decal('assets/r1620/decal/rose-runner.webp',30.4,19.7,40.4,22.3,color=0xc9bcb6)
    return z
