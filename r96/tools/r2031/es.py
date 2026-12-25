# 걷기·공격 확대: es.py <칸> <out>
import sys,json
from PIL import Image
def H(A):# 닿는 순간(준비 시간의 1배) 앞뒤 여섯 칸
    B=[a for a in A if a[1][2][1] is not None] or A;f=lambda m:(m[2][1] or 0)/(m[2][2] or .5)
    return [min(B,key=lambda a:abs(f(a[1])-q)) for q in (.45,.75,.92,1.02,1.15,1.3)]
t,o=sys.argv[1:3];box=(105,100,325,290);R=[]
for m in ('2d','new'):
    M=json.load(open(f'film/{t}-{m}/meta.json'));A=[(f'film/{t}-{m}/',x) for x in M if x[1]=='attack'];W=[(f'film/{t}-{m}/',x) for x in M if x[1]=='walk']
    if m=='2d':
        try:W=[(f'film/{t}-2dw/',x) for x in json.load(open(f'film/{t}-2dw/meta.json'))]
        except Exception:pass
    I=lambda L:[Image.open(d+x[0]).convert('RGB') for d,x in L];R+=[I(W[0:12:2]),I(H(A))]
s=R[0][0].width/400;w,h=int((box[2]-box[0])*s),int((box[3]-box[1])*s);S=Image.new('RGB',(w*6,h*4))
for j,r in enumerate(R):
    for i,a in enumerate(r):S.paste(a.crop((int(box[0]*s),int(box[1]*s),int(box[0]*s)+w,int(box[1]*s)+h)).point(lambda v:min(255,int(v*1.5))),(i*w,j*h))
S.save(o,quality=92);print(S.size)
