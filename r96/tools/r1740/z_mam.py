# 맘몬 두 지역 배치. 서사: 금속 벽이 갈라지며 칼바람이 밀려드는 금고(맘몬의 금고 "어느 길을 골라도 결과는 총지배인의 이익") → 금고 벽 너머로 비치던 겨울 산장(눈보라 속의 소년 "창문 틈으로 스며든 눈이 담요 끝에")
from z_p1 import *
ICE,BR,LAN=0xb4d2ff,0xffcf7a,0xffb866
def off(s,rx,x,y,r,half):
    P=[f[4][i:i+2] for f in s.z.d['flow'] if rx in f[0] for i in range(0,len(f[4]),2)];K={(int(c[0]),int(c[1])) for c in s.C};best=None
    for q in(r,r*.88,r*.76):
        for i in range(-16,17):
            for j in range(-16,17):
                a,b=x+i*.5,y+j*.5
                if any(math.hypot(p[0]-a,p[1]-b)<q+half for p in P):continue
                if any((int(a+q*.96*math.cos(t)),int(b+q*.96*math.sin(t))) not in K for t in np.linspace(0,6.28,24)):continue
                d=math.hypot(a-x,b-y)
                if best is None or d<best[0]:best=(d,a,b,q)
        if best:break
    return best[1:] if best else(x,y,r)
# ── 맘몬의 금고: 사람마다 값이 매겨진 대여 금고 복도. 황동 갈래길은 어디서 시작해도 큰 금고 문 하나로 모인다 ──────────
def ep1b06():
    s=wide('ep1b06','p2x',121,dict(mv_door=1,mv_fox=3,mv_fork=3,mv_three=3,mv_bust=12,mv_box=24,mv_bills=9,mv_cart=6,mv_sorter=5,mv_desk=5,mv_safe=9,mv_lamp=30,mv_crack=22,mv_blade=16,mv_coins=18),0x262b33,[1.06,1.0,.94],1.62,1.50,any=1,
        far={'mv_fox':22,'mv_fork':20,'mv_three':22,'mv_bust':8,'mv_box':2.4,'mv_bills':8,'mv_cart':10,'mv_sorter':12,'mv_desk':14,'mv_safe':8,'mv_lamp':4.5,'mv_crack':6,'mv_blade':5.5,'mv_coins':5});z=s.z;boss(s,'sin-art:ep1b06:');z.put('mv_vsafe',22,7.1);z.d['veil']=['mammon-bossroom']   # 상자로 쌓은 옛 금고 자리·크기 그대로
    pick(s,38.6,66.0,[('mv_door',0,0),glow_pt(4.2,.52,ICE,0)],4)
    roots(s,'mm-rail',(20.6,33.4),[(88.0,57.5),(60.5,63.5),(28.5,90.5),(64.5,21.5),(47.0,9.5),(86.5,44.5),(66.5,37.5)],2.1,near=2.6,wig=.12)
    # 바닥 문양은 황동 길이 가로지르지 않는 가장 가까운 자리에
    for n,x,y,r in(('mm-seal',16.0,12.6,5.0),('mm-fork',38.6,72.0,6.0),('mm-seal',88.0,54.0,5.0),('mm-fork',16.0,33.4,4.6)):
        t=off(s,'mm-rail',x,y,r,1.05);print(s.id,n,t);emb(s,n,*t,GD,.14)
    # 황동 길 갈림목: 겹쳐 찍히던 화살표 대신 둥근 판 하나로 덮는다
    EM=[((d[1]+d[3])/2,(d[2]+d[4])/2,(d[3]-d[1])/2) for d in z.d['decal'] if 'mm-seal' in d[0] or 'mm-fork' in d[0]];EN=[tuple(f[4][-2:]) for f in z.d['flow'] if 'mm-rail' in f[0]][1:]
    for x,y in EN:
        if all(math.hypot(x-a,y-b)>r+1.6 for a,b,r in EM):rim(s,'mm-rail',x,y,1.25);z.decal(A+'mm-gem.webp',x-1.55,y-1.55,x+1.55,y+1.55,z=3,a=.97)
    for x,y in((83.0,49.0),(12.0,44.6),(56.0,22.0)):put_(s,'mv_fox',x,y,4,2.4,.44,FI)
    for x,y in((58.4,60.6),(30.6,86.6),(80.6,18.6)):put_(s,'mv_fork',x,y,4,2.2,.40,BR)
    for x,y in((47.6,74.6),(68.6,20.6),(20.6,52.6)):put_(s,'mv_three',x,y,4)
    scat(s,{'mm-notes-a':[(80.6,60.6,2.0),(46.0,60.6,2.0),(31.6,72.6,2.0),(24.6,93.6,2.0),(60.6,12.0,2.0),(36.6,46.6,1.9),(92.6,46.6,1.9),(66.6,77.0,1.9),(10.6,30.6,1.8)],
        'mm-notes-b':[(92.0,58.6,1.9),(63.0,67.6,1.9),(50.6,79.6,1.9),(33.0,56.6,1.9),(70.6,33.6,1.9),(44.6,12.0,1.9),(28.6,30.0,1.8),(78.6,24.6,1.8)],
        'mm-coins':[(86.0,49.6,1.9),(35.0,76.6,2.0),(56.6,65.6,1.9),(20.0,84.0,1.9),(74.6,14.6,1.9),(13.0,36.8,1.8),(58.0,29.0,1.9),(43.6,33.6,1.9),(21.6,11.0,1.7)],
        'mm-frost-a':[(38.6,61.6,3.4),(85.0,41.6,2.8),(69.0,8.6,2.8),(12.0,70.6,2.8),(46.6,49.6,2.8)],'mm-frost-b':[(94.0,62.6,2.8),(30.0,96.6,2.8),(56.0,38.6,2.8),(24.6,44.6,2.8),(50.6,6.6,2.6)],
        'mm-cuts':[(76.0,55.0,2.0),(52.6,70.6,2.0),(41.0,85.6,2.0),(64.6,40.6,2.0),(38.0,28.6,2.0),(88.0,24.6,2.0),(16.6,60.0,2.0)]})
    L0=(0,2.2,.44,BR);IC1=lambda i:(i,2.2,.38,ICE)
    bx=mo('box','mv_box');b2=mo('box2','mv_box','mv_lamp',L=[(1,2.2,.44,BR)]);bu=mo('bust','mv_bust');bb=mo('bust2','mv_bust','mv_lamp',L=[(1,2.2,.44,BR)]);bi=mo('bills','mv_bills','mv_coins');ca=mo('cart','mv_cart');so=mo('sort','mv_sorter',L=[(0,1.9,.36,BR)]);de=mo('desk','mv_desk',L=[(0,2.0,.36,0xa8f0b0)]);sa=mo('safe','mv_safe',L=[IC1(0)]);la=mo('lamp','mv_lamp',L=[L0])
    cr=('crack',1.6,1,lambda p,h:[h('mv_crack',.8,.05)],lamp_post(2.6,.42,ICE,.8,1.1));cb=('crack2',3.2,1,lambda p,h:[h('mv_crack',.8,.05),p('mv_blade',2.3)],lamp_post(2.6,.42,ICE,.8,1.1))
    halls(s,[bx,b2,cb,bb,bi,sa,so,de,ca],[la,cr,bu,sa,bi],cov=.52,cap=5,skip=(0,));fill(s,(76,40,99,68),[bx,cb,sa,bi,b2],.44,6);fill(s,(8,42,32,99),[bx,bb,cb,ca,bi],.40,8)
    I=[g1('mv_bust'),g1('mv_blade'),g1('mv_coins'),g1('mv_bills'),g1('mv_lamp',2.2,.44,BR)]
    return done(s,I,[g1('mv_lamp',2.2,.44,BR),g1('mv_blade'),g1('mv_coins')],n=7)
# ── 눈보라 속의 소년: 발자국을 따라가면 낡은 산장. 그 뒤로는 거울, 금고, 약점의 서랍이 눈 속에서 하나씩 나온다 ────────────
def ep1b06b():
    s=look1('ep1b06b','p2z',122,dict(mc_lodge=1,mc_tie=3,mc_safe=6,mc_file=6,mc_stove=4,mc_table=4,mc_window=8,mc_wood=6,mc_sled=5,mc_lamp=16,mc_fence=18,mc_pinea=26,mc_pineb=26,mc_dead=12,mc_drift=12),0x5a6878,[.76,1.01,1.40],1.42,1.30,F=Land,any=1,
        far={'mc_tie':22,'mc_safe':12,'mc_file':12,'mc_stove':16,'mc_table':14,'mc_window':9,'mc_wood':11,'mc_sled':12,'mc_lamp':7,'mc_fence':4.2,'mc_drift':8,'mc_dead':6});z=s.z
    ground(s,'mm-g-snow',.92);road(s,'mm-steps',(38.8,72.0),[(88.0,57.5),(38.5,95.0),(9.5,78.0)],w=1.7,a=.9);road(s,'mm-steps',s.gate(),[(38.8,72.0),(88.5,8.0),(38.0,8.5)],w=1.7,a=.9)
    for f in s.z.d['flow']:
        if len(f)==7 and 'mm-steps' in f[0]:f.append(1.6)   # 발자국은 눈에 묻히며 사라진다
    z.decal(A+'mm-planks.webp',7.8,8.6,23.6,18.0,z=3,a=.94,raw=1)   # 보스 방은 산장 안: 눈이 덩이져 든 갈색 마룻바닥(수묵을 건너뛰어 산장 그림과 같은 나무 빛)
    for k in(3,7,11):y=round(8.6+9.4/14*k,2);path(s,'mm-lodge',[(8.6,y),(15.6,y),(23.0,y)],2.69,a=.94,fade=1.6,n=1)   # 널 틈에 낀 눈(널 이음선에 맞춘다)
    emb(s,'mm-hands',38.6,73.0,4.8,ICE,.16);emb(s,'mm-hands',88.0,54.0,3.8,ICE,.12)
    pick(s,38.6,66.4,[('mc_lodge',0,0),glow_pt(3.8,.50,LAN,.6)],5)
    for a,x,y,l in(('mc_tie',30.6,31.6,(2.2,.40,LAN)),('mc_tie',60.6,20.6,(2.2,.40,LAN)),('mc_safe',12.6,30.6,(1.9,.32,ICE)),('mc_safe',86.6,33.6,(1.9,.32,ICE)),('mc_file',22.6,36.0,()),('mc_file',40.6,20.6,()),('mc_file',74.0,12.6,()),('mc_stove',34.6,77.0,(2.0,.42,EMB)),('mc_table',45.0,71.0,()),('mc_sled',83.0,58.6,()),('mc_wood',48.0,63.6,())):put_(s,a,x,y,4,*l)
    scat(s,{'mm-quilt':[(33.0,69.6,1.9),(20.0,15.6,1.5)],'mm-coinsnow':[(26.6,33.0,1.9),(14.0,37.0,1.9),(88.0,36.6,1.9),(62.0,22.6,1.9),(76.0,15.6,1.9),(39.0,24.0,1.8),(20.0,12.0,1.6)],'mm-notes-b':[(18.6,30.0,1.8),(36.6,34.6,1.8),(66.0,14.0,1.8),(82.6,10.6,1.8),(12.6,46.0,1.8)],
        'mm-frost-a':[(80.0,51.6,2.8),(50.6,53.6,2.8),(26.0,91.6,2.8),(11.6,66.6,2.8),(90.0,24.6,2.8)],'mm-frost-b':[(66.0,56.0,2.8),(31.0,55.0,2.8),(52.0,90.6,2.8),(12.0,87.0,2.8),(52.6,18.6,2.8)],'p2-drift-a':[(70.6,72.6,3.0),(20.6,72.6,3.0),(90.6,59.6,2.8),(38.0,32.6,3.0),(86.6,13.0,2.8)],'p2-drift-b':[(58.6,80.6,3.0),(8.6,52.6,2.8),(44.6,96.0,3.0),(70.0,22.0,2.8),(27.0,28.6,2.6)]})
    pa=[('mc_pinea',0,0),('mc_pineb',1.0,.5)];pb=[('mc_pineb',0,0),('mc_pinea',1.2,-.2)];p1=g1('mc_pinea');p2=g1('mc_pineb');dd=[('mc_dead',0,0),('mc_pineb',1.1,.4)];fe=[('mc_fence',0,0),('mc_fence',2.0,0)];f1=g1('mc_fence');la=g1('mc_lamp',2.6,.48,LAN);wi=g1('mc_window');dr=g1('mc_drift');wo=g1('mc_wood')
    brink(s,[wi],6,8);brink(s,[wo],4,8);brink(s,[la],10,6);brink(s,[fe,f1],8,7);brink(s,[pa,pb,dd],34,4.0);s.sights([],[dr,la,f1,p2,p1],5.4);return s
ALL=dict(ep1b06=ep1b06,ep1b06b=ep1b06b)
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in ALL] or list(ALL):
        s=ALL[k]();s.report();preview(s.z,f'/tmp/w/r17/pv_{k}.jpg',f'{TILES}/{s.z.look}.webp',s=.34,tone=(.8,.8,.8))
