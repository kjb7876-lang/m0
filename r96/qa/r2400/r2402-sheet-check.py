"""R2402 적 평타 시트 검사(PIL 만): 칸 가장자리, 영웅 몸 자리가 제때 옅어지는가, 앞 칸이 비지 않았는가, 적답게 탁하고 어두운가, 넷이 서로 다른가"""
import re,sys,colorsys,pathlib
from PIL import Image,ImageDraw,ImageStat,ImageChops
R=pathlib.Path(__file__).resolve().parents[2];D=R/'runtime-text/assets/r2402';W=192;N=12;bad=n=0
SIZE=float(re.search(r'SIZE=([\d.]+),BIG',(R/'client-source/mob-hit-r2402.js').read_text('utf8'))[1])
def ok(name,p,d=''):
    global bad,n;n+=1;bad+=not p;print(('ok   ' if p else 'FAIL ')+name+('' if p else '  '+str(d)))
third={}
for h in ('claw','blade','blunt','shade'):
    f=D/f'mob-{h}.webp'
    if not f.exists(): ok(h+' 시트가 있다',False);continue
    S=Image.open(f).convert('RGBA');ok(h+' 크기 6×2칸',S.size==(W*6,W*2),S.size);C=[S.crop((i%6*W,i//6*W,i%6*W+W,i//6*W+W)) for i in range(N)];A=[c.getchannel('A') for c in C];third[h]=A[2]
    e=max(max(a.crop(b).getextrema()[1] for b in ((0,0,W,3),(0,W-3,W,W),(0,0,3,W),(W-3,0,W,W))) for a in A);ok(h+' 칸 가장자리가 비었다',e<=12,e)
    B=(W//2-34,W//2-34,W//2+34,W//2+34);pk=max(a.crop(B).getextrema()[1]/255*.62 for a in A[5:]);ok(h+' .16초 뒤 몸 자리 가장 진한 점도 .31 이하',pk<=.31,round(pk,3))
    cov=[sum(a.point(lambda v:255 if v>60 else 0).histogram()[255:])/W/W for a in A];ok(h+' 앞 여섯 칸이 비지 않는다',min(cov[:6])>.02,[round(c,3) for c in cov]);ok(h+' 가장 클 때도 칸의 45% 아래',max(cov)<.45,max(cov))
    r=W*.42/SIZE;M=Image.new('L',(W,W));ImageDraw.Draw(M).ellipse((W/2-r,W/2-r,W/2+r,W/2+r),fill=255);T=M.histogram()[255];hide=[]
    for a in A[:5]: t=Image.new('L',(W,W));t.paste(a.point(lambda v:255 if v>=115 else 0),(0,0),M);hide.append(round(t.histogram()[255]/T,2))
    ok(h+' 처음에도 몸 자리를 덮는 넓이 40% 아래',max(hide)<.4,hide)
    px=[p for c in C[1:6] for p in c.resize((48,48)).getdata() if p[3]>120];lum=sum(sum(p[:3]) for p in px)/len(px)/765;hot=sum(colorsys.rgb_to_hsv(*(v/255 for v in p[:3]))[2]>.9 for p in px)/len(px);ok(h+' 탁하고 어둡다(밝기 평균 .5 아래, 아주 밝은 점 6% 아래)',lum<.5 and hot<.06,(round(lum,2),round(hot,2)))
K=list(third)
for i,a in enumerate(K):
    for b in K[i+1:]:
        p,q=(third[v].point(lambda v:255 if v>90 else 0) for v in (a,b));u=ImageChops.lighter(p,q).histogram()[255];s=ImageChops.darker(p,q).histogram()[255];ok(f'{a}·{b} 셋째 칸 윤곽이 서로 다르다(겹침 45% 아래)',s/max(1,u)<.45,round(s/max(1,u),2))
print(f'R2402 시트 {n-bad}/{n}');sys.exit(bad>0)
