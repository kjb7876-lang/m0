"""R2406 붓 테두리 시트 검사(그림만, 화면 검증 아님): 규격, 칸 밖으로 잘린 가장자리, 줄마다 제 색, 흩어짐"""
import os,sys,colorsys
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../runtime-text/assets/r2406/'); W,H,N=256,152,8; good=all_=0
def ok(n,c,d=''):
    global good,all_; all_+=1; good+=bool(c); print(('ok   ' if c else 'FAIL ')+n+('' if c else f'  {d}'))
ROW=dict(lauren=[('라우렌 고리',(.68,.82),1),('라우렌 돌',(.68,.82),0),('라우렌 자국',(.68,.82),1)],seoha=[('서하 고리',(.5,.62),1),('서하 금빛 고리',(.07,.15),1)],michaela=[('미카엘라 가시 고리',(.9,1.05),1),('미카엘라 가시 하트',(.9,1.05),1),('미카엘라 심장',(.9,1.05),0)])
for k,R in ROW.items():
    p=D+k+'.webp'; im=Image.open(p).convert('RGBA'); ok(k+' 규격·용량',im.size==(W*N,H*len(R)) and os.path.getsize(p)<160000,(im.size,os.path.getsize(p)))
    for r,(n,(h0,h1),fade) in enumerate(R):
        C=[im.crop((i*W,r*H,i*W+W,r*H+H)) for i in range(N)]; A=[c.getchannel('A') for c in C]
        edge=max(max(max(a.crop(b).tobytes()) for b in ((0,0,W,1),(0,H-1,W,H))) for a in A); side=max(max(max(a.crop(b).tobytes()) for b in ((0,0,1,H),(W-1,0,W,H))) for a in A)
        ok(n+' 위아래로 잘리지 않는다',edge<=24,edge)
        if '자국' not in n: ok(n+' 옆으로 잘리지 않는다',side<=24,side)
        area=[sum(a.tobytes())/255/W/H for a in A]; ok(n+' 첫 칸이 보인다',area[0]>.02,round(area[0],3))
        if fade: ok(n+' 끝 칸은 첫 칸의 절반 아래로 흩어진다',area[-1]<area[0]*.55,[round(v,3) for v in area])
        else: ok(n+' 여덟 칸이 모두 온전하다',min(area)>.6*max(area),[round(v,3) for v in area])
        b=C[0].tobytes(); px=[b[i:i+3] for i in range(0,len(b),4) if b[i+3]>140]; hs=[colorsys.rgb_to_hsv(*(v/255 for v in q)) for q in px]; col=[h for h,s,v in hs if s>.35 and v>.25]; m=sum(h0<=(h+1 if h<h0-.5 else h)<=h1 for h in col); ok(n+' 제 색(색 있는 점 열에 아홉)',len(col)>50 and m>=.9*len(col),(m,len(col)))
print(f'R2406 시트 {good}/{all_}'); sys.exit(good!=all_)
