# 비교표와 영상: python cmp.py <out 앞말> <이름> <앞말: rt|am|ek>  (film/<앞말>-2d,-old,-new)
import sys,json,subprocess,os
from PIL import Image,ImageDraw,ImageFont
out,name,pre=sys.argv[1:4];fp=subprocess.check_output(['fc-match','-f','%{file}','sans:lang=ko']).decode();F=ImageFont.truetype(fp,24);S=ImageFont.truetype(fp,20)
R=[r for r in [('2d','2D 원화'),('old','옛 3D'),('new','새 3D')] if os.path.exists(f'/tmp/w/film/{pre}-{r[0]}/meta.json')];nr=len(R);M={k:json.load(open(f'/tmp/w/film/{pre}-{k}/meta.json')) for k,_ in R}
W2=f'/tmp/w/film/{pre}-2dw/meta.json'
if '2d' in M and os.path.exists(W2):M['2d']=[m for m in M['2d'] if m[1]!='walk']+[['../'+pre+'-2dw/'+m[0],*m[1:]] for m in json.load(open(W2))]
def img(k,m,w,h):
    a=Image.open(f'/tmp/w/film/{pre}-{k}/{m[0]}').convert('RGB');s=a.width/400;b=(112*s,100*s,322*s,(100+210*h/w)*s);return a.crop(tuple(map(int,b))).resize((w,h),Image.LANCZOS)
def tag(k,t):return [m for m in M[k] if m[1]==t]
def atk(k,f):# 준비 시간에 대한 비율로 고름(1 = 닿는 순간)
    L=[m for m in tag(k,'attack') if m[2][1] is not None];return min(L,key=lambda m:abs(m[2][1]/(m[2][2] or .5)-f)) if L else tag(k,'attack')[0]
def dth(k,t):
    L=tag(k,'death');return min(L,key=lambda m:abs(m[2][0]-L[0][2][0]-t))
G=[[('서기, 오른쪽',lambda k:tag(k,'idleR')[0]),('서기, 왼쪽',lambda k:tag(k,'idleL')[0]),('서기, 앞',lambda k:tag(k,'idleF')[0]),('서기, 뒤',lambda k:tag(k,'idleB')[0])]+[(f'걷기 {i+1}',lambda k,i=i:tag(k,'walk')[i*2]) for i in range(6)],
   [('공격 준비 1',lambda k:atk(k,.35)),('공격 준비 2',lambda k:atk(k,.7)),('닿기 직전',lambda k:atk(k,.88)),('닿는 순간',lambda k:atk(k,1.02)),('되돌아옴',lambda k:atk(k,1.5)),('피격',lambda k:tag(k,'hit')[1]),('쓰러짐 1',lambda k:dth(k,.33)),('쓰러짐 2',lambda k:dth(k,.75)),('바닥에 닿음',lambda k:dth(k,1.45)),('누운 자세',lambda k:dth(k,9))]]
w,h=280,232;n=10;W=Image.new('RGB',(110+w*n,44+(40+h*nr)*2),(24,22,24));g=ImageDraw.Draw(W);g.text((10,8),name+'  게임 화면(헤드리스, 1280×720)',font=F,fill=(235,225,205))
for b,C in enumerate(G):
    Y=44+b*(40+h*nr)
    for i,(t,f) in enumerate(C):
        g.text((110+i*w+8,Y+8),t,font=S,fill=(235,225,205))
        for j,(k,_) in enumerate(R):W.paste(img(k,f(k),w-4,h-4),(110+i*w,Y+40+j*h))
    for j,(_,t) in enumerate(R):
        for q,s in enumerate(t.split(' ')):g.text((10,Y+40+j*h+80+q*28),s,font=F,fill=(235,225,205))
W.save(out+'.jpg',quality=91)
# 영상: 셋을 나란히. 서기 → 걷기 → 공격(제 속도, 반 속도) → 피격 → 쓰러짐
vw,vh=420,348;V=(vw*nr,vh+40);p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{V[0]}x{V[1]}','-r','20','-i','-','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',out+'.mp4'],stdin=subprocess.PIPE)
seq=[('idle','서기',1),('walk','걷기',1),('walk','걷기',1),('attack','공격',1),('attack','공격(반 속도)',2),('hit','피격',1),('death','쓰러짐',1),('death','쓰러짐(반 속도)',2)];cache={}
def fr(k,m):
    if (k,m[0]) not in cache:cache[k,m[0]]=img(k,m,vw,vh)
    return cache[k,m[0]]
T0={k:M[k][0][2][0] for k in M}
for t,label,slow in seq:
    L={k:tag(k,t) for k in M};L={k:v or tag(k,'idle') for k,v in L.items()};dur=max(v[-1][2][0]-v[0][2][0] for v in L.values());N=int((dur+.05)*20*slow)
    for i in range(N):
        a=Image.new('RGB',V,(24,22,24));g=ImageDraw.Draw(a)
        for j,(k,nm) in enumerate(R):
            q=L[k][0][2][0]+i/20/slow;m=min(L[k],key=lambda m:abs(m[2][0]-q));a.paste(fr(k,m),(j*vw,40));g.text((j*vw+8,8),f'{nm}  {label if j==0 else ""}',font=S,fill=(235,225,205))
        p.stdin.write(a.tobytes())
p.stdin.close();p.wait();print(W.size,os.path.getsize(out+'.mp4'))
