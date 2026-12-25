# R1749 전찻길 교차로(사몽 S-05-B): 선로 위 눈덩이와 가로등 둘레 눈 테의 그림 검사. python3 r96/qa/r1749/r1749-tram-snow-art-check.py
import json,re,sys
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parents[2];T=R/'runtime-text'
src=(R/'client-source/samong-set-r1638-c.js').read_text(encoding='utf8')
zones=[l for l in src.split('\n') if l.startswith('"sz162-S-05-B":{"props"')]
n=bad=0
def ok(t,c,d=''):
    global n,bad
    n+=1;bad+=not c;print(('ok   ' if c else 'FAIL ')+t,d)
ok('S-05-B 자료가 한 줄 있다',len(zones)==1)
D={k:(p,[float(v) for v in b.split(',')]) for p,k,b in re.findall(r'\["(assets/r1620/decal/(xe_\w+?)\d*\.webp)",([\d.,]+),\{',zones[0])}
ok('눈밭·전찻길·가로등 테가 이 차례로 있다',list(D)==['xe_snownight','xe_railcross','xe_waitring'],list(D))
ok('자리와 크기는 그대로',D['xe_railcross'][1]==[15.5,15.5,45.5,45.5] and D['xe_waitring'][1]==[20.28,36.28,26.68,42.68])
im=Image.open(T/D['xe_railcross'][0]).convert('RGBA');W,H=im.size;px=im.load()
ok('전찻길 그림 크기 1080',(W,H)==(1080,1080),(W,H))
lum=lambda p:(p[0]+p[1]+p[2])/3
# 눈덩이 = 둘레 5x5 가 모두 밝고 불투명한 곳
C=[(x,y) for y in range(60,1020,3) for x in range(60,1020,3) if px[x,y][3]>150 and lum(px[x,y])>128 and all(px[x+i,y+j][3]>120 and lum(px[x+i,y+j])>118 for i in(-4,0,4) for j in(-4,0,4))]
ok('눈덩이가 남아 있다(선로가 맨살이 되지 않았다)',len(C)>300,len(C))
v=[lum(px[c]) for c in C];m=sum(v)/len(v);sd=(sum((q-m)**2 for q in v)/len(v))**.5
ok('눈덩이가 한 가지 회색이 아니다(명암 있음)',sd>6,round(sd,1))
def warm(cx,cy,r0,r1): q=[px[x,y][0]-px[x,y][2] for x,y in C if r0<=((x-cx)**2+(y-cy)**2)**.5<r1];return sum(q)/max(1,len(q))
near=warm(572,651,0,120);far=warm(572,651,330,900)
ok('불빛 가까운 눈은 먼 눈보다 따뜻하다',near-far>18,(round(near),round(far)))
# 가장자리: 눈에서 투명한 땅으로 나갈 때 알파가 한 번에 떨어지지 않는다
st=[]
for x,y in C:
    for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
        q=[px[min(W-1,max(0,x+dx*i)),min(H-1,max(0,y+dy*i))] for i in range(26)];a=[p[3] for p in q]
        if a[-1]<30 and min(lum(p) for p in q if p[3]>120)>112: st.append(max(p-q for p,q in zip(a,a[1:])))      # 끝까지 눈인 곳만(검은 침목 가장자리로 끝나는 곳은 눈 가장자리가 아니다)
st.sort();ok('눈 가장자리가 톱니처럼 뚝 끊기지 않는다',len(st)>40 and st[len(st)//2]<58,(len(st),st[len(st)//2] if st else None))
r=Image.open(T/D['xe_waitring'][0]).convert('RGBA');w=r.size[0];q=r.load();c=w/2
def ring(img): p=img.load();return [max((p[x,y][3]*max(0,lum(p[x,y])-105) for x in range(w) for y in range(w) if abs(((x-c)**2+(y-c)**2)**.5/c-f)<.012),default=0)/255 for f in(.78,.84,.90)]
old=Image.open(R/'qa/r1749/before/xe_waitring.webp').convert('RGBA');a,b=max(ring(r)),max(ring(old))
ok('가로등 둘레 흰 테가 전보다 25~50% 옅다',.5<=a/b<=.75,round(a/b,2))
ok('밟힌 눈의 발자국은 그대로',all(abs(q[x,y][k]-old.load()[x,y][k])<=14 for x in range(int(w*.3),int(w*.7),9) for y in range(int(w*.3),int(w*.7),9) for k in range(4)))
print('R1749 전찻길 눈 %d/%d 통과'%(n-bad,n));sys.exit(1 if bad else 0)
