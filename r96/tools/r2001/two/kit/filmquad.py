# 네 방향 서기 + 걷기·닿는 순간을 2D 위, 새 3D 아래로 크게: python3 kit/filmquad.py mNN… → k/qNN.png
import sys,json
from PIL import Image
for m in sys.argv[1:]:
    W=Image.new('RGB',(8*230,2*250))
    for j,k in enumerate(('2d','new')):
        M=json.load(open(f'/tmp/w/film/{m}-{k}/meta.json'));T={}
        for t in M:T.setdefault(t[1],[]).append(t)
        A=[t for t in T['attack'] if t[2][1] is not None] or T['attack'];s=lambda f:min(A,key=lambda t:abs((t[2][1] or 0)/(t[2][2] or .5)-f))
        for i,t in enumerate((T['idleL'][0],T['idleR'][0],T['idleF'][0],T['idleB'][0],T['walk'][5],s(.7),s(1.05),T['death'][-3])):
            a=Image.open(f'/tmp/w/film/{m}-{k}/{t[0]}').convert('RGB');w,h=a.size;c=a.crop((w//2-115,int(h*.6)-140,w//2+115,int(h*.6)+110));W.paste(c,(i*230,j*250))
    W.save(f'/tmp/w/k/q{m[1:]}.png')
