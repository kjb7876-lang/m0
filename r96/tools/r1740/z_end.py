# 미카엘라 엔딩 세 구역 꾸밈: M-3 돌아갈 사람의 문 · M-2 남의 밤의 방들 · M-1 상담실로 밀려온 성벽
from dress import *
G=json.load(open('/tmp/w/geo/M.json'));A='assets/r1740/decal/'
def m3():
    z=Zone('sz115-M-3',G['sz115-M-3']['cells'],look='m3door',cap=0x4a4f60,seed=3,yard=0,day=1,mood='memory',pools=0,swap={'back':['h_sign',{}],'lamp':['h_lamp',{}]},air={'fog':{'k':0},'motes':False},tone={'floor':[1.16,1.18,1.32],'wall':[1.02,1.05,1.2],'cap':[.95,.96,1.06]})
    G_=A+'white-glow.webp'
    # 마지막 문: 위 구석에서 흰빛이 쏟아진다
    z.put('e_lastdoor',7.2,3.36)
    z.decal(G_,.6,-.8,14.0,12.6,glow=1,a=.50,z=6,color=0xfff0d6);z.decal(G_,3.9,2.0,10.7,8.8,glow=1,a=.34,z=7,color=0xffe9c4)
    # 발밑의 몽세 코어와 문으로 이어지는 금빛 결
    z.decal(A+'m3-core.webp',15.4,10.2,24.6,19.4,glow=1,a=.62,z=4)
    # 등 뒤에 남은 일곱 세계: 오른쪽 위 벽 넷, 왼쪽 위 벽 셋
    R=[('garden',33.0,(255,196,120)),('hospital',27.0,(226,240,236)),('school',21.0,(206,214,226)),('castle',14.6,(150,160,214))];L=[('oneroom',15.0,(150,160,176)),('aurora',18.2,(130,236,190)),('overpass',21.4,(255,170,96))]
    for n,x,c in R:z.put('e_md_'+n,x,3.30);z.decal(G_,x-1.7,2.9,x+1.7,6.7,glow=1,a=.55,z=3,color=(c[0]<<16)|(c[1]<<8)|c[2]);z.beam(0xe8b860,.06,.40,[(x,4.0),(x+(20-x)*.35,6.4),(20+(x-20)*.32,10.6)],n=10)
    for n,y,c in L:z.put('e_md_'+n,3.30,y,flip=True);z.decal(G_,2.9,y-1.7,6.7,y+1.7,glow=1,a=.55 if n!='oneroom' else .14,z=3,color=(c[0]<<16)|(c[1]<<8)|c[2]);z.beam(0xe8b860,.06,.40,[(4.0,y),(8.4,y+(14.8-y)*.3),(15.6,14.8+(y-14.8)*.3)],n=10)
    # 귀환로: 들머리에서 마지막 문까지 이어지는 빛의 길
    P=[(50.5,23.0),(44.5,21.6),(38.5,20.8),(32.0,19.4),(26.5,16.6),(20.0,14.8),(14.0,12.0),(9.6,8.4),(7.6,5.2)]
    z.flow(A+'m3-path.webp',0xffe2a6,2.5,.46,P,speed=.05,n=8)
    # 귀환길 방: 기다리던 시간 — 닫힌 문 앞의 빈 의자 하나
    z.hang('e2_dr_kw',49.8,16,0);z.put('e2_wait',47.8,15.75);z.hang('h_door',44.4,16,0)
    z.d['skin']=['e_leaf']*4;return z
def m2():
    """전혀 시대가 다른 방들이 맞붙은 구역. 방 하나는 바닥·벽·물건이 모두 한 시대이고, 시대는 방과 방 사이에서만 바뀐다. 같은 갈래라도 차림이 네 가지로 다르다"""
    g=G['sz115-M-2'];C={tuple(c[:2]) for c in g['cells']};z=Zone('sz115-M-2',g['cells'],look='m2maze',cap=0x5c5248,seed=2,yard=0,day=1,mood='memory',pools=0,swap={'back':['h_sign',{}],'lamp':['e2_lamp',{}]},air={'fog':{'k':0},'motes':False},tone={'floor':[1.08,1.07,1.08],'wall':[1.04,1.03,1.03],'cap':[.8,.79,.8]})
    TH=['one','kw','ft','wd'];CL=[0xffc890,0xffb060,0x60d8f0,0xe0f4ee];G_=A+'white-glow.webp';cn=[0]*4;cw=[0]*4
    for j in range(7):
        for i in range(8):
            x,y=3+9*i,3+9*j;t=(i+2*j)%4;N=(x+3,y-1) not in C;W=(x-1,y+3) not in C;z.decal(A+f'm2-{TH[t]}.webp',x+.12,y+.12,x+5.88,y+5.88,a=.96,z=1);z.wall(A+f'm2-w-{TH[t]}.webp',x-.3,y-.3,x+6.3,y+6.3)
            if (i,j)==(1,5):continue
            L=None;c=x+4.8
            if N:
                v=cn[t]%4;cn[t]+=1
                if t==0:
                    if v==0:z.put('e2_mat',x+1.0,y+1.5);z.hang('e2_cal',x+3.0,y+1,1.05);z.top('e2_tv',c-.2,y);L=(c-.2,y+1.1)
                    if v==1:z.hang('e2_dr_or',x+1.3,y+1,0);z.top('e2_tv',c,y);z.put('e2_table',x+3.2,y+1.5);L=(c,y+1.1)
                    if v==2:z.top('e2_ward',x+1.0,y);z.hang('e2_cal',x+2.6,y+1,1.05);z.put('e2_mat',x+4.7,y+1.5);L=(x+3.2,y+1.6)
                    if v==3:z.top('e2_stool',x+.9,y);z.top('e2_ward',x+2.3,y);z.hang('e2_dr_or',x+4.5,y+1,0);L=(x+3.0,y+1.6)
                if t==1:
                    if v==0:z.put('e2_lamp',x+.5,y+.5);z.hang('e2_bill',x+1.75,y+1,.85);z.put('e2_rick',x+4.0,y+.75);L=(x+.8,y+.9)
                    if v==1:z.put('e2_lamp',x+.5,y+.5);z.hang('e2_dr_kw',x+3.0,y+1,0);z.top('e2_wait',x+4.7,y);L=(x+.8,y+.9)
                    if v==2:z.top('e2_stall',x+2.0,y);z.put('e2_lamp',x+5.3,y+.5);L=(x+4.9,y+.9)
                    if v==3:z.hang('e2_dr_kw',x+1.2,y+1,0);z.hang('e2_bill',x+3.2,y+1,.85);z.put('e2_lamp',x+5.3,y+.5);L=(x+4.9,y+.9)
                if t==2:
                    if v==0:z.put('e2_holo',x+1.0,y+.85);z.top('e2_server',c-.2,y);z.top('e2_server',c+.65,y);L=(x+1.2,y+1.2)
                    if v==1:z.hang('e2_dr_ft',x+2.6,y+1,0);z.top('e2_server',c+.4,y);L=(c+.4,y+1.0)
                    if v==2:z.put('e2_bike',x+1.7,y+.85);z.hang('e2_panel',x+4.5,y+1,.36);L=(x+1.8,y+1.2)
                    if v==3:z.hang('e2_dr_ft',x+1.2,y+1,0);z.hang('e2_panel',x+3.4,y+1,.36);z.top('e2_server',x+5.3,y);L=(x+3.4,y+1.2)
                if t==3:
                    if v==0:z.hang('h_door',x+1.4,y+1,0);z.top('h_bench',x+3.9,y)
                    if v==1:z.put('h_bed',x+1.0,y+1.35);z.put('h_iv',x+1.9,y+.55);z.hang('h_door',x+4.6,y+1,0)
                    if v==2:z.hang('h_notice',x+1.5,y+1,1.05);z.top('h_cabinet',x+3.45,y);z.put('h_bed',x+4.6,y+1.35)
                    if v==3:z.put('h_wheelchair',x+.9,y+.95);z.hang('h_window',x+2.9,y+1,1.02);z.top('h_shelf',x+4.9,y)
                    L=(x+3.0,y+1.0)
            elif W:
                v=cw[t]%2;cw[t]+=1
                if t==0:
                    if v==0:z.left('e2_tv',x,y+4.9);z.hang('e2_dr_or',x+1,y+3.0,0,left=True);L=(x+1.0,y+4.9)
                    else:z.left('e2_ward',x,y+1.3);z.hang('e2_cal',x+1,y+3.0,1.05,left=True);z.left('e2_stool',x,y+5.1);L=(x+1.2,y+3.0)
                if t==1:
                    if v==0:z.put('e2_lamp',x+.5,y+.5);z.hang('e2_dr_kw',x+1,y+3.0,0,left=True);L=(x+.8,y+.9)
                    else:z.left('e2_stall',x,y+2.2);z.put('e2_lamp',x+.5,y+5.3);L=(x+.9,y+4.9)
                if t==2:
                    if v==0:z.hang('e2_dr_ft',x+1,y+2.8,0,left=True);z.left('e2_server',x,y+5.3);L=(x+1.0,y+5.2)
                    else:z.hang('e2_panel',x+1,y+3.6,.36,left=True);z.left('e2_server',x,y+1.0);L=(x+1.0,y+3.4)
                if t==3:
                    if v==0:z.hang('h_door',x+1,y+2.6,0,left=True);z.put('h_wheelchair',x+.7,y+5.1,flip=True)
                    else:z.hang('h_notice',x+1,y+1.5,1.05,left=True);z.left('h_bench',x,y+3.9)
                    L=(x+1.0,y+3.0)
            else:
                z.put({0:'e2_stool',1:'e2_lamp',2:'e2_server',3:'h_iv'}[t],x+.5,y+.5);L=(x+.9,y+.9)
            q=2.6 if t in(1,3) else 2.0;z.decal(G_,L[0]-q,L[1]-q,L[0]+q,L[1]+q,glow=1,a=.26 if t!=2 else .34,z=3,color=CL[t])
    # 마지막 기억의 방(1,5): 침상에 누운 미카엘라, 낡은 나무 의자에 걸린 가운
    z.put('e2_bed',14.7,49.35);z.put('e2_gown',15.95,48.95);z.put('h_iv',13.75,48.55);z.top('h_cabinet',16.95,48);z.decal(G_,11.6,46.6,19.0,54.0,glow=1,a=.42,z=3,color=0xfff6e4);z.hang('h_window',15.0,49,1.02)
    z.d['skin']=['h_desk2','h_desk2','e2_wait'];return z
def m1():
    g=G['sz115-M-1'];z=Zone('sz115-M-1',g['cells'],look='m1room',cap=0x8d7f6a,seed=1,yard=0,day=1,mood='memory',swap={'back':['h_sign',{}],'lamp':['h_lamp',{}]},air={'fog':{'k':0},'motes':False},tone={'floor':[1.46,1.38,1.28],'wall':[1.35,1.3,1.2],'cap':[1.1,1.06,1.0]});G_=A+'white-glow.webp'
    # 남아 있는 상담실: 깔개·소파·안락의자·책장·벽시계·액자
    z.decal(A+'m1-rug.webp',10.8,11.4,23.7,23.1,a=.96,z=1)
    z.hang('e_frames',8.3,4,1.15);z.top('h_shelf',6.2,4);z.top('h_plant',10.3,4);z.hang('h_clock',5.0,4,2.15) if False else None
    z.left('h_shelf',4,27.6);z.left('h_desk',4,30.0);z.hang('h_window',4,24.8,1.02,left=True)
    z.put('e_sofa',27.2,24.6,flip=True);z.put('h_armchair',22.2,28.4);z.put('h_table',25.2,27.4);z.put('h_lamp',30.8,20.6)
    # 회벽을 뚫고 밀려든 것들: 오른쪽 위 벽 = 성벽·성탑·비행체 외장, 왼쪽 위 벽 = 성벽·뿌리·시계 분침
    z.put('e_castle_a',14.4,3.75);z.put('e_hull',18.6,3.9);z.put('e_castle_b',23.2,4.35);z.put('e_roots_b',26.2,4.1);z.put('e_castle_a',29.9,3.75)
    z.put('e_castle_a',3.75,9.0,flip=True);z.put('e_roots_b',4.1,12.2,flip=True);z.put('e_castle_b',4.35,15.0,flip=True);z.put('e_castle_a',3.75,18.6,flip=True)
    z.put('e_clockhand',7.6,8.4);z.put('e_roots',9.2,20.8);z.put('e_roots',24.0,8.2,flip=True)
    z.put('e_drone',7.4,23.8);z.put('e_bio',28.6,8.8);z.put('e_bio',6.6,17.3,flip=True)
    # 사방의 문: 검은 실이 가운데 단까지 이어진다
    D=[('a',11.2,8.4,0),('b',17.6,7.6,0),('c',8.4,13.6,1),('d',25.6,12.6,0)]
    for k,x,y,f in D:
        z.put('e_hang_'+k,x,y,flip=bool(f));z.decal(G_,x-1.9,y-.6,x+1.9,y+3.2,glow=1,a=.22,z=3,color=0xffd49a)
        for q in range(3):
            tx=17.25+(x-17.25)*.16+(q-1)*.22;ty=17.25+(y-17.25)*.16+(1-q)*.22;mx=(x+tx)/2+(q-1)*.7;my=(y+ty)/2+(q-1)*-.5;z.line(0x0c0a0e,.055-.01*q,.9,[(x+(1.35 if f else 0),y+(0 if f else 1.35)),(mx,my),(tx,ty)],n=8)
    # 한 발 다가설 때마다 좁아지는 바닥
    z.decal(A+'m1-hole-a.webp',5.0,26.4,11.4,32.0,z=2,a=1);z.decal(A+'m1-hole-b.webp',26.6,13.6,32.0,19.0,z=2,a=1);z.decal(A+'m1-hole-b.webp',13.6,26.8,19.8,32.0,z=2,a=1,turn=1)
    z.decal(G_,12.2,-1.0,24.2,10.2,glow=1,a=.24,z=4,color=0xffecc8)
    # 계단참·앞방: 상담실 복도. 회벽이 막 갈라지기 시작했다(속 벽돌이 드러나고 회 조각이 떨어짐)
    z.hang('e_crack',54.4,46,1.05);z.put('e_plaster',54.5,46.05);z.hang('e_crack',49,50.4,1.10,left=True);z.put('e_plaster',49.05,50.5,flip=True);z.hang('e_crack',43.2,37,1.05);z.put('e_plaster',43.3,37.05);z.decal(A+'m1-crack.webp',50.4,45.6,58.6,53.8,z=2,a=.9)
    z.top('h_bench',52.0,46);z.hang('h_door',50.0,46,0);z.hang('h_notice',56.6,46,1.05);z.top('h_plant',61.6,46);z.hang('h_door',58.0,46,0);z.left('h_shelf',49,56.4);z.left('h_bench',49,53.4)
    z.put('e_roots',44.4,38.6);z.put('e_castle_a',41.9,36.75);z.put('e_roots_b',33.4,28.0)
    # 들어오는 길은 어둑하고, 문들이 매달린 상담실 쪽으로 갈수록 밝다 — 등불 둘레만 남기고 어둠을 겹친다
    for x,y,r,a in((61,56,11,.95),(50.6,58.5,9,.9),(61,47,8,.7),(48,44.5,9.5,.85),(38.4,44.4,9,.85),(41.5,33.4,8.5,.7),(31.6,38.2,8,.6),(34.5,28.5,6.5,.45)):z.decal(G_,x-r,y-r,x+r,y+r,a=a,z=4,color=0x0a0c14)
    z.d['mark']='e_knot';return z
if __name__=='__main__':
    k=[a for a in sys.argv[1:] if a in('m1','m2','m3')] or ['m3','m2','m1']
    for q in k:
        z={'m1':m1,'m2':m2,'m3':m3}[q]();preview(z,f'/tmp/w/r17/pv_{q}.jpg',f'{TILES}/{z.look}.webp',s={'m1':.55,'m2':.42,'m3':.62}[q],ppl={'m1':[(17.25,17.25),(20,20)],'m2':[(6,60),(15,52)],'m3':[(9,8.5),(22,16)]}[q],tone=(.62,.55,.6))
