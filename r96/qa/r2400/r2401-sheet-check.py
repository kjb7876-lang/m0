"""R2401 기술 시트 검사(PIL 만): 표와 크기가 같은가, 칸 가장자리에서 잘리지 않았는가, 빈 칸·가득 찬 칸이 없는가, 고유색인가, 흰빛이 넘치지 않는가"""
import re,sys,colorsys,pathlib
from PIL import Image
R=pathlib.Path(__file__).resolve().parents[2];SRC=(R/'client-source/skill-sig-r2401.js').read_text('utf8');HUE=dict(seoha=200,neon=165,michaela=345,lauren=265,hunter=18,gunner=222,hwando=None)
T={k:tuple(float(q) for q in v.split(',') if q) for k,v in re.findall(r"'([a-z]+-[a-z])':D\(([\d.,]+)",SRC)};d=tuple(map(float,re.search(r"\['dash-'\+h,D\(([\d.,]+)",SRC)[1].split(',')[:7]))
T.update({'dash-'+h:d for h in ('lauren','neon','seoha','hunter','michaela','hwando')});bad=n=0
def ok(name,p,x=''):
    global bad,n;n+=1;bad+=not p;print(('ok   ' if p else 'FAIL ')+name+('' if p else '  '+str(x)))
ok('시트가 스물하나',len(T)==21,len(T))
for k,(w,h,ax,ay,N,*_) in T.items():
    w,h,N=int(w),int(h),int(N);c=6 if w<400 else 4;f=R/'runtime-text/assets/r2401'/f'{k}.webp'
    if not f.exists(): ok(k+' 시트가 있다',False);continue
    S=Image.open(f).convert('RGBA');ok(k+' 크기',S.size==(w*c,h*-(-N//c)),S.size);C=[S.crop((i%c*w,i//c*h,i%c*w+w,i//c*h+h)) for i in range(N)];A=[m.getchannel('A') for m in C];up=k in('lauren-r','neon-r','gunner-r')
    e=[max(a.crop(b).getextrema()[1] for b in ((0,h-2,w,h),(0,0,2,h),(w-2,0,w,h))+(() if up else ((0,0,w,2),))) for a in A];ok(k+' 가장자리에서 잘리지 않는다',max(e)<=40,e)
    # 가장자리 바로 안쪽 줄에 진한 그림이 길게 걸쳐 있으면 잘린 것
    g=[sum(v>90 for v in a.crop((0,h-12,w,h-11)).tobytes())/w for a in A];ok(k+' 아래가 평평하게 잘리지 않는다',max(g)<.12,[round(v,2) for v in g])
    cov=[sum(a.point(lambda v:255 if v>60 else 0).histogram()[255:])/w/h for a in A];ok(k+' 둘째 칸부터 끝에서 셋째 칸까지 비지 않고, 어느 칸도 72%를 넘지 않는다',min(cov[1:-3])>.004 and max(cov)<.72,[round(v,3) for v in cov])
    px=[p for m in C[1:-2:2] for p in m.resize((64,48)).getdata() if p[3]>120];wh=sum(min(p[:3])>225 for p in px)/max(1,len(px));ok(k+' 흰빛이 30% 아래',wh<.3,round(wh,2));hue=HUE[k.replace('dash-','').split('-')[0]]
    if hue is not None:
        q=[colorsys.rgb_to_hsv(*(v/255 for v in p[:3])) for p in px];q=[x for x in q if x[1]>.35 and x[2]>.3];near=sum(min(abs(x[0]*360-hue),360-abs(x[0]*360-hue))<30 for x in q)/max(1,len(q));ok(k+' 고유색이 85% 이상',near>=.85,round(near,2))
print(f'R2401 시트 {n-bad}/{n}');sys.exit(bad>0)
