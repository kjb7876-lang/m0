"""R2400 타격 시트 검사(PIL 만): 칸 가장자리가 비었는가, 몸 자리가 제때 옅어지는가, 앞 칸이 비지 않았는가, 영웅 고유색이 가장 많은가, 흰빛이 넘치지 않는가"""
import re,sys,colorsys,pathlib
from PIL import Image,ImageDraw,ImageStat
D=pathlib.Path(__file__).resolve().parents[2]/'runtime-text/assets/r2400';W=192;N=12
HUE={'hwando':None,'seoha':200,'neon':165,'michaela':345,'lauren':265,'hunter':18,'slayer':350,'gunner':222,'ego':5,'persona':7}
SRC=(pathlib.Path(__file__).resolve().parents[2]/'client-source/hero-hit-r2400.js').read_text('utf8');SIZE={k:float(v) for k,v in re.findall(r'(\w+):([\d.]+)',re.search(r'SIZE=\{([^}]*)\}',SRC)[1])}
bad=0;n=0
def ok(name,p,d=''):
    global bad,n;n+=1;bad+=not p;print(('ok   ' if p else 'FAIL ')+name+('' if p else '  '+str(d)))
for h,hue in HUE.items():
    f=D/f'hit-{h}.webp'
    if not f.exists(): ok(h+' 시트가 있다',False);continue
    S=Image.open(f).convert('RGBA');ok(h+' 크기 6×2칸',S.size==(W*6,W*2),S.size);C=[S.crop((i%6*W,i//6*W,i%6*W+W,i//6*W+W)) for i in range(N)];A=[c.getchannel('A') for c in C]
    e=max(max(a.crop(b).getextrema()[1] for b in ((0,0,W,3),(0,W-3,W,W),(0,0,3,W),(W-3,0,W,W))) for a in A);ok(h+' 칸 가장자리가 비었다',e<=12,e)
    m=max(ImageStat.Stat(a.crop((W//2-34,W//2-34,W//2+34,W//2+34))).mean[0]/255*.62 for a in A[5:]);ok(h+' .16초 뒤 몸 자리 불투명도 평균 .3 이하',m<=.3,round(m,3))
    pk=max(a.crop((W//2-34,W//2-34,W//2+34,W//2+34)).getextrema()[1]/255*.62 for a in A[5:]);ok(h+' .16초 뒤 몸 자리 가장 진한 점도 .31 이하',pk<=.31,round(pk,3))
    cov=[sum(a.point(lambda v:255 if v>60 else 0).histogram()[255:])/W/W for a in A];ok(h+' 앞 여섯 칸이 비지 않는다',min(cov[:6])>.015,[round(c,3) for c in cov]);ok(h+' 가장 클 때도 칸의 45% 아래',max(cov)<.45,max(cov))
    # 맞은 몸 = 키의 .42 배 반지름 원(시트가 어느 쪽으로 돌아도 같은 자리). 첫 .16초 동안 눈에 띄게(.3 넘게) 덮는 넓이
    r=W*.42/SIZE.get(h,1.18);M=Image.new('L',(W,W));ImageDraw.Draw(M).ellipse((W/2-r,W/2-r,W/2+r,W/2+r),fill=255);T=M.histogram()[255];hide=[]
    for a in A[:5]: t=Image.new('L',(W,W));t.paste(a.point(lambda v:255 if v>=115 else 0),(0,0),M);hide.append(round(t.histogram()[255]/T,2))
    ok(h+' 처음에도 몸 자리를 덮는 넓이 40% 아래',max(hide)<.4,hide)
    px=[p for c in C[1:6] for p in c.resize((48,48)).getdata() if p[3]>120];white=sum(min(p[:3])>225 for p in px)/len(px);ok(h+' 흰빛이 35% 아래',white<.35,round(white,2))
    if hue is not None:
        q=[colorsys.rgb_to_hsv(*(v/255 for v in p[:3])) for p in px];q=[x for x in q if x[1]>.35 and x[2]>.3];near=sum(min(abs(x[0]*360-hue),360-abs(x[0]*360-hue))<28 for x in q)/max(1,len(q));ok(h+' 고유색이 85% 이상',near>=.85,round(near,2))
print(f'R2400 시트 {n-bad}/{n}');sys.exit(bad>0)
