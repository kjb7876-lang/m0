# M-4 종장 병실: 낮 병동. 병실(6..20,4..15) 상담실(23..38,28..37) 간호사실(40..54,3..15) 복도(3..62,17..25)
from dress import *
def m4():
    G=json.load(open('/tmp/w/geo/M.json'))['sz115-M-4'];z=Zone('sz115-M-4',G['cells'],look='m4ward',cap=0xc9c6ba,seed=4,day=1,mood='ward',pools=0,awake=1,yard=0,air={'fog':{'k':0},'motes':False},swap={'back':['h_sign',{}]},tone={'floor':[1.62,1.62,1.52],'wall':[1.62,1.57,1.44],'cap':[1.2,1.16,1.06]})
    A='assets/r1740/decal/'
    # ── 병실: 창가 침상 하나, 곁에 의자 둘(태블릿을 든 주치의, 가운을 걸어 둔 동료), 머리맡 장
    z.put('h_bed',12.4,5.35);z.put('h_iv',11.45,4.75);z.put('h_cabinet',13.55,4.62)
    z.put('h_chair',10.95,6.2);z.put('h_chair2',10.95,7.55)
    z.put('h_curtain',14.85,5.65,flip=True)
    for x in(9.0,16.9):z.hang('h_window',x,6,1.02)
    z.decal(A+'m4-sun.webp',7.9,4.7,11.9,9.4,glow=1,a=.5,z=2);z.decal(A+'m4-sun.webp',15.8,4.7,19.8,9.4,glow=1,a=.5,z=2)
    z.top('h_plant',19.2,6);z.left('h_shelf',7,12.6);z.put('h_wheelchair',7.4,9.0,flip=True);z.hang('h_clock',7,7.2,1.75,left=True)
    # ── 복도: 닫힌 병실 문 사이 긴 의자, 안내판
    for x in(20.4,28.6,36.8):z.hang('h_door',x,18,0)
    for x in(24.5,32.7):z.top('h_bench',x,18)
    z.hang('h_notice',41.1,18,1.05);z.top('h_plant',43.0,18);z.hang('h_window',5.6,18,1.02);z.decal(A+'m4-sun.webp',4.6,17.7,8.6,22.2,glow=1,a=.45,z=2)
    z.hang('h_door',55.0,18,0);z.top('h_bench',58.3,18);z.hang('h_clock',52.9,18,1.75)
    z.decal(A+'white-glow.webp',56.2,18.0,63.0,24.6,glow=1,a=.5,z=3)                       # 진료실 자동문 쪽 흰빛
    # ── 상담실: 마주 앉는 안락의자 둘과 낮은 탁자, 책장과 책상
    z.decal(A+'m4-rug.webp',27.2,30.1,33.4,34.6,a=1,z=1)
    z.put('h_armchair',28.4,33.3);z.put('h_armchair',30.6,31.0,flip=True);z.put('h_table',30.55,33.3)
    z.left('h_shelf',24,30.4);z.left('h_shelf',24,32.4);z.left('h_desk',24,35.2);z.top('h_plant',24.1,29);z.put('h_lamp',37.2,29.0);z.hang('h_window',36.5,29,1.02)
    # ── 간호사실: 복도를 보는 접수대, 벽 약장, 처치 수레
    z.sliced('h_counter',47.6,11.9)
    for x in(42.0,43.9):z.top('h_shelf',x,5)
    z.top('h_desk',47.0,5);z.top('h_desk',50.2,5);z.put('h_cart',52.9,9.2);z.left('h_bench',41,8.6);z.hang('h_clock',48.6,5,1.8);z.top('h_plant',53.2,4.4)
    z.put('h_phone',48.9,11.98,up=1.145*41.64,sort=.6)
    z.d['skin']=['h_side','h_table','h_phone','h_side']
    return z
if __name__=='__main__':
    z=m4();preview(z,'/tmp/w/r17/pv_m4.jpg',f'{TILES}/m4ward.webp',s=.62,ppl=[(12.0,9.5),(30,21),(47.6,14.2),(29.4,35.4)],grid='-g' in sys.argv)
