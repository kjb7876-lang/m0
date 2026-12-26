"""R2408 피안화 기둥 시트: 칸 가장자리가 비고, 고유색이고, 바닥 고리(마법진)가 없고, 끝에서 사라진다"""
import sys,os,colorsys
from PIL import Image
P=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../runtime-text/assets/r2408/rose-pillar.webp')
S=Image.open(P).convert('RGBA'); g=a=0
def ok(n,c,d=''):
    global g,a; a+=1; g+=bool(c); print(('ok   ' if c else 'FAIL ')+n+('' if c else '  '+str(d)))
c=S.width//4; C=[S.crop((i%4*c,i//4*c,i%4*c+c,i//4*c+c)) for i in range(16)]; ok('1024 네모, 열여섯 칸',S.size==(1024,1024),S.size)
def edge(m): d=m.split()[3]; w=m.width; return max(max(d.crop(b).getdata()) for b in ((0,0,w,2),(0,w-2,w,w),(0,0,2,w),(w-2,0,w,w)))
ok('칸 가장자리 두 줄이 비어 옆 칸이 번지지 않는다',max(edge(m) for m in C)<26,[edge(m) for m in C])
px=[p for m in C for p in m.resize((48,48)).getdata() if p[3]>120]; hs=[colorsys.rgb_to_hsv(*(v/255 for v in p[:3])) for p in px]; gold=sum(.06<h<.2 and s>.25 for h,s,v in hs)/len(hs); red=sum((h>.88 or h<.03) and s>.3 for h,s,v in hs)/len(hs)
ok('금빛이 없다',gold<.01,round(gold,3)); ok('핏빛 장미가 바탕색(절반 넘게)',red>.5,round(red,2)); pink=sum((h>.88 or h<.03) and .15<s<.5 and v>.85 for h,s,v in hs)/len(hs); ok('분홍으로 뜨지 않는다',pink<.12,round(pink,3))
cov=[sum(m.split()[3].resize((64,64)).getdata())/255/4096 for m in C]; ok('기둥이 차오르고 마지막 칸은 거의 사라진다',cov[0]<cov[3]<=cov[6]*1.2 and cov[15]<.02 and max(cov)<.35,[round(v,3) for v in cov])
# 고리라면 발치 높이에서 좌우 끝(가운데에서 .3~.45)까지 이어진 줄이 생긴다
def ring(m,y): r=[max(m.getpixel((x,yy))[3] for yy in range(int(c*y)-8,int(c*y)+8)) for x in list(range(int(c*.06),int(c*.2)))+list(range(int(c*.8),int(c*.94)))]; return sum(v>90 for v in r)/len(r)
R=[ring(m,.86 if i<8 else .6) for i,m in enumerate(C)]; ok('발치에 이어진 고리가 없다(R337 마법진 금지)',max(R)<.45,[round(v,2) for v in R])
print(f'R2408 시트 {g}/{a}'); sys.exit(g!=a)
