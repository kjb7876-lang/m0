# R4015 불꽃 그림 검사(PIL 만): 되감는 순간·떠 있는 조각·몸통 너비·밝은 심·갈색·보랏빛 불의 키. 심사(12-31 불 8.29)에서 받은 지적을 숫자로 옮긴 것. 게임 화면·GPU 검증은 아니다.
import json,re,sys,os
from statistics import median
from PIL import Image,ImageChops,ImageStat
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');C=R+'/client-source/';bad=n=0
def ok(name,c,d=''):
    global bad,n;n+=1;bad+=not c;print(('  통과 ' if c else '✗ 실패 ')+name+('' if c else '  '+str(d)[:700]))
D=json.loads(re.search(r'/\*DATA\{\*/(.*?)/\*\}DATA\*/',open(C+'left2d-r4015.js').read(),re.S)[1]);old={}
for f in ('samong-set-r1630-s05.js','samong-set-r1631-s04.js'):
    s=open(C+f).read()
    for m in re.finditer(r'"(s[45]_fire\d(?:_[nw])?)([a-f])":\["(\w+)",([\d.]+),([\d.]+),([\d.]+),([\d.]+),([\d.]+),([\d.]+)',s):old.setdefault(m[1],[]).append((m[3],[float(v) for v in m.groups()[3:]]))
    if f.endswith('s04.js'):pass
A={}
def sheet(p):
    if p not in A:A[p]=Image.open(p).convert('RGBA')
    return A[p]
def pre(im):b=Image.new('RGBA',im.size,(0,0,0,255));b.alpha_composite(im);return b.convert('RGB')
def rows(im,t=60):
    """줄마다 몸통(투명도 t 넘는 점)의 수"""
    w,h=im.size;a=im.getchannel('A').tobytes();return[sum(1 for v in a[y*w:y*w+w] if v>t) for y in range(h)]
def width(im,oy):
    """발밑에서 키의 15~35% 높이에서 몸통 너비의 가운데값"""
    r=rows(im);top=next((y for y,v in enumerate(r) if v),0);H=oy-top;return median(r[int(oy-H*.35):int(oy-H*.15)+1]) if H>8 else 0
def tall(im,oy):
    r=rows(im);return oy-next((y for y,v in enumerate(r) if v>=2),0)
def floats(im,oy):
    """몸에서 떨어져 떠 있는 덩어리(넷 넘는 점, 아래 끝이 발밑에서 키의 4분의 1 위)의 넓이"""
    w,h=im.size;a=im.getchannel('A').tobytes();seen=bytearray(w*h);H=tall(im,oy);out=[]
    for i in range(w*h):
        if a[i]<=40 or seen[i]:continue
        st=[i];seen[i]=1;k=0;low=0
        while st:
            q=st.pop();k+=1;y,x=divmod(q,w);low=max(low,y)
            for X in(x-1,x,x+1):
                for Y in(y-1,y,y+1):
                    p=Y*w+X
                    if 0<=X<w and 0<=Y<h and not seen[p] and a[p]>40:seen[p]=1;st.append(p)
        if k>4 and low<oy-H*.25:out.append(k)
    return out
seam=[];drift=[];thin=[];cold=[];brown=[];low=[]
for name,(at,w,h,ox,oy,P) in D['fire'].items():
    S=sheet(R+'/runtime-text/'+D['atlas'][at][0]);F=[S.crop((P[i],P[i+1],P[i]+w,P[i+1]+h)) for i in range(0,len(P),2)];G=[pre(f) for f in F]
    d=[sum(ImageStat.Stat(ImageChops.difference(G[i],G[(i+1)%len(G)])).mean)/3 for i in range(len(G))]
    if d[-1]>max(d[:-1])+1e-6:seam.append((name,round(d[-1],1),round(max(d[:-1]),1)))
    q=[x for f in F for x in floats(f,oy)]
    if q:drift.append((name,len(q),max(q)))
    O=[]
    for a,v in old.get(name,[]):
        x,y,W,H,OX,OY=v;q='r3616/' if os.path.exists(R+f'/runtime-text/assets/r3616/{a}.webp') else 'r1620/atlas/'
        O.append((sheet(R+f'/runtime-text/assets/{q}{a}.webp').crop((int(x),int(y),int(x+W),int(y+H))),OY))
    a=median(width(f,oy) for f in F);b=median(width(f,y) for f,y in O) if O else 0
    if a<b*.8:thin.append((name,a,b))
    hot=0
    for f in F:
        H=tall(f,oy);z=f.crop((0,int(oy-H*.5),w,int(oy-H*.35)));px=z.tobytes();hot+=sum(1 for i in range(0,len(px),4) if px[i+3]>150 and px[i]>=235 and px[i+1]>=150)>=max(3,z.size[1]*.5)
    if hot<len(F)*.75:cold.append((name,hot))
    if at=='r4015red':
        t=k=0
        for f in F:
            px=f.tobytes()
            for i in range(0,len(px),4):
                if px[i+3]>150:t+=1;k+=px[i]<170 and px[i+1]<px[i]*.5
        if k>t*.10:brown.append((name,round(k/t,2)))
    if name=='s4_fire3':
        a=median(tall(f,oy) for f in F);b=median(tall(f,y) for f,y in O)
        if a<b*.93:low.append((a,b))
ok('검사 전제: 불꽃 열다섯 줄과 옛 그림을 모두 읽었다',len(D['fire'])==15 and all(len(old.get(k,[]))==6 for k in D['fire'] if k!='x'),{k:len(old.get(k,[])) for k in D['fire']})
ok('되감는 순간(끝 칸 → 첫 칸)의 달라짐이 이웃 칸의 가장 큰 달라짐을 넘지 않는다',not seam,seam)
ok('몸에서 떨어져 떠 있는 조각이 없다',not drift,drift)
ok('밑동 위 몸통이 옛 불 너비의 8할은 된다',not thin,thin)
ok('노란 심이 키의 절반 가까이(35~50%)까지 오른다',not cold,cold)
ok('붉은 불의 몸에 갈색이 1할을 넘지 않는다',not brown,brown)
ok('S04-13 보랏빛 불의 키가 옛것의 93%는 된다',not low,low)
print(f'통과 {n-bad}/{n}');sys.exit(1 if bad else 0)
