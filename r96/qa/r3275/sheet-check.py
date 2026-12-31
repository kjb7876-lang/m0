"""R3275 보스 불덩이 시트 검사 (PIL 만). 옛 불덩이(r1227)를 넣으면 떨어져야 한다. 인자: 불덩이 시트(칸 8), 맞음 시트(6×2)"""
import sys,pathlib
from PIL import Image,ImageFilter
A=pathlib.Path(__file__).resolve().parents[2]/'runtime-text/assets/r2700';F=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else A/'fireball.webp';G=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else A/'h_fire.webp'
bad=n=0
def ok(name,p,x=''):
    global bad,n;n+=1;bad+=not p;print(('ok   ' if p else 'FAIL ')+name+'  '+str(x)[:260])
PX=lambda im:list(getattr(im,'get_flattened_data',im.getdata)())
L=lambda q:.3*q[0]+.59*q[1]+.11*q[2]
def cells(p,c,r):
    if not p.exists():ok(p.name+' 이 있다',False);print(f'{n-bad}/{n}');sys.exit(1)
    S=Image.open(p).convert('RGBA');W,H=S.width//c,S.height//r;return [S.crop((i%c*W,i//c*H,i%c*W+W,i//c*H+H)) for i in range(c*r)]
def on(c,bg):b=Image.new('RGBA',c.size,(*bg,255));b.alpha_composite(c);return b
def lone(c,a=60):
    """가장 큰 덩어리 말고 떨어져 있는 자리의 몫과 가장 큰 조각(점)"""
    W,H=c.size;p=c.getchannel('A').load();s=set();z=[]
    for y in range(H):
        for x in range(W):
            if p[x,y]<=a or (x,y) in s:continue
            q=[(x,y)];s.add((x,y));k=0
            while q:
                u,v=q.pop();k+=1
                for m in((u+1,v),(u-1,v),(u,v+1),(u,v-1)):
                    if 0<=m[0]<W and 0<=m[1]<H and m not in s and p[m]>a:s.add(m);q.append(m)
            z.append(k)
    z.sort(reverse=True);return sum(z[1:])/max(1,sum(z)),len(z)
C=cells(F,8,1);W,H=C[0].size
# 심: 가장 밝은 자리가 칸 넓이의 2.5% 넘게 희누렇고 속이 비치지 않는다
v=[round(sum(q[3]>235 and q[0]>240 and q[1]>185 for q in PX(c))/W/H,3) for c in C];ok('심이 희누렇게 밝다',min(v)>=.025,v)
v=[round(sum(q[3]>235 for q in PX(c))/max(1,sum(q[3]>40 for q in PX(c))),2) for c in C];ok('속이 비치지 않는다(보이는 점의 반 넘게 꽉 참)',min(v)>=.5,v)
# 테: 바깥 가장자리 띠가 어둡다. 심과 테의 밝기 차이가 크다
def rim(c):
    a=c.getchannel('A').point(lambda q:255*(q>110));i=a.filter(ImageFilter.MinFilter(5));return [q for q,o,k in zip(PX(c),PX(a),PX(i)) if o and not k]
v=[round(sorted(L(q) for q in rim(c))[len(rim(c))//2]) for c in C];ok('테가 짙다(가운데 값 밝기 70 아래)',max(v)<=70,v)
# 밝은 분홍 바닥(발록 방)·보라 바닥·어두운 돌 위에서 모두 두드러진다: 바닥과 확 다른 점(색 거리 110 넘음)이 넓다
for name,bg in(('분홍',(196,140,190)),('보라',(120,80,150)),('어두운 돌',(44,42,50)),('밝은 돌',(205,200,190))):
    v=[round(sum(sum((a-b)**2 for a,b in zip(q,bg))**.5>110 for q in PX(on(c,bg)))/W/H,3) for c in C];ok(name+' 바닥에서 또렷하다(칸의 11% 넘게)',min(v)>=.11,v)
# 깨끗함: 칸 끝에서 잘리지 않고, 떠 있는 조각이 거의 없고, 흰 테가 없다
v=[max(max(PX(c.crop(b).getchannel('A'))) for b in((0,0,W,1),(0,H-1,W,H),(0,0,1,H),(W-1,0,W,H))) for c in C];ok('칸 끝에서 잘리지 않는다',max(v)<=12,v)
v=[(round(a,3),k) for a,k in map(lone,C)];ok('떠 있는 조각은 넓이의 6% 아래, 여섯 개 아래',max(a for a,_ in v)<.06 and max(k for _,k in v)<=7,v)
v=[sum(20<q[3]<160 and min(q[:3])>190 for q in PX(c)) for c in C];ok('흰 테가 없다',max(v)<=6,v)
# 머리가 오른쪽(날아가는 쪽), 꼬리가 왼쪽
v=[]
for c in C:
    p=c.load();b=[(x) for y in range(H) for x in range(W) if p[x,y][3]>235 and p[x,y][0]>240 and p[x,y][1]>185];a=[x for y in range(H) for x in range(W) if p[x,y][3]>60];v.append((round(sum(b)/max(1,len(b))/W,2),round(min(a)/W,2)))
ok('밝은 심은 오른쪽 반, 꼬리는 왼쪽으로 끌린다',all(b>.52 and a<.22 for b,a in v),v)
# 움직임: 이웃 칸이 서로 다르고(멈춘 그림 아님) 마지막→처음도 다른 이음만큼만 튄다
def d(a,b):return sum(abs(x-y) for p,q in zip(PX(on(a,(90,80,90)).resize((48,48))),PX(on(b,(90,80,90)).resize((48,48)))) for x,y in zip(p[:3],q[:3]))/48/48/3
v=[round(d(C[i],C[(i+1)%8]),1) for i in range(8)];ok('불이 살아 움직이고 되풀이 이음매가 튀지 않는다',min(v)>1.2 and v[7]<=max(v[:7])*1.35,v)
v=[round(sum(PX(c.getchannel('A')))/255/W/H,3) for c in C];ok('크기가 숨 쉬듯만 달라진다(1.3배 안)',max(v)/min(v)<=1.3,v)
# 맞음
C=cells(G,6,2);W,H=C[0].size
g=[sum(PX(c.getchannel('A')))/255/W/H for c in C];r=[round(x,3) for x in g];k=g.index(max(g));ok('맞음: 앞에서 확 터지고(다섯째 칸 안에 가장 큼) 끝까지 옅어진다',1<=k<=5 and all(b<=a*1.05+.002 for a,b in zip(g[k:],g[k+1:])) and g[-1]<.02 and g[0]>.02,r)
v=[round(sum(q[3]>200 and q[0]>240 and q[1]>170 for q in PX(c))/W/H,3) for c in C[:4]];ok('맞음: 터지는 첫 순간 심이 밝다',max(v)>=.03,v)
v=[max(max(PX(c.crop(b).getchannel('A'))) for b in((0,0,W,1),(0,H-1,W,H),(0,0,1,H),(W-1,0,W,H))) for c in C];ok('맞음: 칸 끝에서 잘리지 않는다',max(v)<=12,v)
v=[sum(20<q[3]<160 and min(q[:3])>190 for q in PX(c)) for c in C];ok('맞음: 흰 테가 없다',max(v)<=6,v)
print(f'{n-bad}/{n}');sys.exit(bool(bad))
