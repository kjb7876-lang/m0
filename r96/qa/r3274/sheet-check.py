"""R3274 다시 그린 제미나이 시트 넷(헌터 불길·기억사수 빛·회오리·머리카락)과 남은 흠 셋(라우렌·미카엘라) 검사 (PIL 만). 인자: 시트 폴더(없으면 배포 사본)"""
import sys,pathlib
from PIL import Image
R=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else pathlib.Path(__file__).resolve().parents[2]/'runtime-text/assets/r3272'
bad=n=0
def ok(name,p,x=''):
    global bad,n;n+=1;bad+=not p;print(('ok   ' if p else 'FAIL ')+name+'  '+str(x)[:240])
PX=lambda im:list(getattr(im,'get_flattened_data',im.getdata)())
def cells(k,cols,N):
    S=Image.open(R/f'{k}.webp').convert('RGBA');W=S.width//cols;H=S.height//-(-N//cols);return [S.crop((i%cols*W,i//cols*H,i%cols*W+W,i//cols*H+H)) for i in range(N)]
def rows(c,f):
    W,H=c.size;p=c.load();return [[f(p[x,y]) for x in range(W)] for y in range(H)]
def share(c,f,a=90):
    q=[p for p in PX(c) if p[3]>a];return sum(map(f,q))/max(1,len(q))
# 헌터: 오른쪽 불길이 한 세로줄에 맞춰 잘리지 않는다 = 불길 높이의 많은 줄이 오른쪽 끝 9점 안에서 끝나면 잘린 것(뾰족한 불꽃 끝이면 몇 줄뿐이다)
C=cells('hunter-r',6,16);v=[]
for c in C[2:11]:
    W,H=c.size;p=c.load();e=[x for x in(max((x for x in range(W*4//5,W) if p[x,y][3]>140),default=-1) for y in range(H)) if x>=0];v.append(round(sum(x>=max(e)-9 for x in e)/len(e),2))
ok('헌터: 오른쪽 불길 끝이 한 세로줄에 맞춰 잘리지 않았다',max(v)<=.6,v)
g=[round(sum(PX(c.getchannel('A')))/255/c.width/c.height,3) for c in C]
ok('헌터: 불길이 뚝 끊기지 않고 끝까지 옅어진다',all(b<=a*1.12+.002 for a,b in zip(g[4:],g[5:])) and .0005<g[14]<.03,g)
# 기억사수: 금 바깥에 떠 있는 하늘빛 고리 조각이 없다, 연기 속에 또렷한 파란 네모가 없다, 연기가 한 칸에 반 넘게 꺼지지 않는다
C=cells('gunner-r',6,18);W,H=C[0].size
# 하늘빛 = 초록과 파랑이 비슷하게 밝고 빨강이 낮다 (금의 파란 빛·보랏빛 연기는 초록이 낮다)
def pale(q):return q[3]>70 and q[1]-q[0]>45 and q[2]-q[1]<62 and q[1]>105
v=[sum(pale(q) for x0,x1,y0,y1 in((.12,.3,.7,.92),(.7,.9,.7,.92)) for q in PX(c.crop((int(W*x0),int(H*y0),int(W*x1),int(H*y1))))) for c in C[2:7]]
w=[sum(pale(q) or q[3]>120 and q[2]>150 and q[2]-max(q[:2])>84 for q in PX(c.crop((int(W*.3),int(H*.2),int(W*.7),int(H*.55))))) for c in C[5:9]]
ok('기억사수: 땅을 두른 옅은 고리 조각이 없다',max(v)<=420,v);ok('기억사수: 연기 속에 하늘빛·파란 네모 조각이 없다',max(w)<=150,w)
def sm(c):return sum(a>60 for a in PX(c.crop((int(W*.2),int(H*.1),int(W*.8),int(H*.6))).getchannel('A')))
v=[sm(c) for c in C[5:15]];ok('기억사수: 연기가 덩어리로 뚝 쪼개지지 않고 차츰 걷힌다',all(b>a*.45 for a,b in zip(v[:7],v[1:7])) and v[-1]<v[0]*.25,v)
ok('기억사수: 빛줄기 위 끝에 누런 물이 들지 않았다',max(share(c.crop((0,0,W,H//5)),lambda q:q[0]-q[2]>14,40) for c in C[:5])<.02)
# 회오리: 풀빛이 없고, 얼굴이 순백 가면처럼 튀지 않는다
C=cells('tornado',6,12);W,H=C[0].size
v=[round(share(c.resize((W//2,H//2),Image.BOX),lambda q:q[0]<q[1]*1.06 and q[1]>60),3) for c in C];ok('회오리: 풀빛으로 물든 자리가 없다',max(v)<.02,v)
v=[max(q[0] for q in PX(c) if q[3]>200) for c in C];w=[round(share(c,lambda q:min(q[:3])>190),4) for c in C];ok('회오리: 흰 가면처럼 튀는 자리가 없다',max(w)<.002,(w,v))
def mouths(c):
    """벌린 입처럼 밝은 바람결 안에 혼자 뚫린, 세로로 길고 속이 찬 검은 덩어리의 수"""
    W,H=c.size;p=c.load();y0,y1=int(H*.3),int(H*.74);D=[[p[x,y][3]>200 and max(p[x,y][:3])<62 for x in range(W)] for y in range(H)];seen=set();k=0
    for y in range(y0,y1):
        for x in range(W):
            if not D[y][x] or (x,y) in seen:continue
            q=[(x,y)];seen.add((x,y));B=[]
            while q:
                a,b=q.pop();B.append((a,b))
                for u,v in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
                    if 0<=u<W and y0<=v<y1 and D[v][u] and (u,v) not in seen:seen.add((u,v));q.append((u,v))
            w=max(a for a,_ in B)-min(a for a,_ in B)+1;h=max(b for _,b in B)-min(b for _,b in B)+1;k+=70<=len(B)<=1400 and h>=w*1.2 and len(B)>=w*h*.6
    return k
v=[mouths(c) for c in C];ok('회오리: 비명 지르는 가면 얼굴(벌린 입)이 없다',sum(v)==0,v)
# 머리카락: 머릿결에 풀빛이 없고, 위 끝이 한 줄로 잘리지 않고, 처음 두 칸 한가운데가 뚫리지 않았다
C=cells('vertigo',6,16)
v=[round(share(c,lambda q:q[1]>=q[0]*.97 and q[1]>70),3) for c in C[:13]];ok('머리카락: 머릿결이 풀빛이 아니다',max(v)<.02,v)
v=[]
for c in C[5:13]:
    W,H=c.size;p=c.load();t=[next((y for y in range(H//3) if p[x,y][3]>110),None) for x in range(W)];t=[y for y in t if y is not None];m=min(t);v.append(round(sum(y<=m+3 for y in t)/len(t),2))
ok('머리카락: 위 끝이 한 줄로 잘리지 않았다',max(v)<=.2,v)
v=[]
for c in C[:2]:
    W,H=c.size;v.append(min(c.getpixel((W//2+x,int(H*.78)+y))[3] for x in(-3,0,3) for y in(-2,0,2)))
ok('머리카락: 소용돌이 한가운데가 뚫리지 않았다',min(v)>150,v)
# 라우렌: 가운데 깨알 구멍
C=cells('lauren-q',6,24);v=[]
for c in C[8:18]:
    W,H=c.size;v.append(sum(c.getpixel((W//2+x,int(H*.6)+y))[3]<120 for x in range(-10,11) for y in range(-5,6)))
ok('라우렌: 소용돌이 가운데 구멍이 없다',max(v)<=4,v)
# 미카엘라: 왼쪽 위 엉킨 뭉치(꽃잎 둘·깃털 둘) 자리가 비었다
C=cells('rose-pillar',4,16);v=[]
for c in(C[8],C[9],C[11]):
    W,H=c.size;v.append(sum(a>100 for a in PX(c.crop((int(W*.2),int(H*.27),int(W*.32),int(H*.36))).getchannel('A'))))
ok('미카엘라: 왼쪽 위 엉킨 깃털 뭉치가 없다',max(v)<=170,v)
print(f'R3274 시트 {n-bad}/{n}');sys.exit(bad>0)
