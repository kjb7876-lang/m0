# R1740 조형물 그림 검사(PIL 만): 묶음 그림에서 한 점씩 잘라 — 칸 안인가, 위아래가 잘렸나, 떠 있는 찌꺼기, 흰 테가 있나.
import json,sys
from PIL import Image
base=sys.argv[1];D=json.load(sys.stdin);out={};cache={}
for name,(at,sx,sy,sw,sh,frames) in D.items():
    if at not in cache:cache[at]=Image.open(base+'/'+at).convert('RGBA')
    im=cache[at];r={'fit':sx>=0 and sy>=0 and sx+sw*frames<=im.width and sy+sh<=im.height};out[name]=r
    if not r['fit']:continue
    c=im.crop((sx,sy,sx+sw,sy+sh));a=c.getchannel('A');W,H=c.size;P=a.load();RGB=c.convert('RGB').load()
    def run(y):   # 맨 윗줄·맨 아랫줄에 이어진 진한 점의 가장 긴 길이(쿼터뷰 물건은 위아래가 마름모꼴이라 길게 평평하면 잘린 것이다)
        best=n=0
        for x in range(W):
            n=n+1 if P[x,y]>200 else 0;best=max(best,n)
        return best/W
    r['cut']=max(run(0),run(H-1)) if W>40 else 0
    k=max(1,max(W,H)//110);m=a.resize((max(1,W//k),max(1,H//k)),Image.BOX).point(lambda v:255 if v>90 else 0);w,h=m.size;M=m.load();seen=[[False]*w for _ in range(h)];sizes=[]
    for y in range(h):
        for x in range(w):
            if not M[x,y] or seen[y][x]:continue
            n=0;st=[(x,y)];seen[y][x]=True
            while st:
                i,j=st.pop();n+=1
                for a_,b_ in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,1),(1,-1),(-1,-1)):
                    u,v=i+a_,j+b_
                    if 0<=u<w and 0<=v<h and M[u,v] and not seen[v][u]:seen[v][u]=True;st.append((u,v))
            sizes.append(n)
    t=sum(sizes) or 1;r['fill']=t/(w*h);r['bits']=sum(1 for n in sizes if n<t*.012)
    # 흰 테: 바깥 반투명 줄(알파 30~200)에서 아주 밝고 색 없는 점의 비율 − 안쪽(불투명) 비율
    rim=[RGB[x,y] for y in range(0,H,2) for x in range(0,W,2) if 30<P[x,y]<200];body=[RGB[x,y] for y in range(0,H,3) for x in range(0,W,3) if P[x,y]>=250]
    white=lambda L:sum(1 for q in L if min(q)>228)/max(1,len(L));r['halo']=max(0,white(rim)-white(body))
print(json.dumps(out))
