import sys,json
from PIL import Image,ImageDraw
out,mode,*ks=sys.argv[1:];W=Image.new('RGB',(11*180,len(ks)*200));d=ImageDraw.Draw(W)
for r,k in enumerate(ks):
    D=f'/tmp/w/film/{k}-{mode}/';M=json.load(open(D+'meta.json'));T=lambda t:[m for m in M if m[1]==t]
    def A(f):
        L=[m for m in T('attack') if m[2][1] is not None];return min(L,key=lambda m:abs(m[2][1]/(m[2][2] or .5)-f)) if L else T('attack')[0]
    P=[T('idleR')[0],T('idleL')[0],T('idleF')[0],T('idleB')[0],T('walk')[2],T('walk')[6],T('walk')[10],A(.72),A(1.03),T('hit')[1],T('death')[-1]]
    for i,m in enumerate(P):
        a=Image.open(D+m[0]);s=a.width/400;W.paste(a.crop((int(125*s),int(90*s),int(295*s),int(279*s))).resize((180,200),Image.LANCZOS),(i*180,r*200))
    d.text((4,r*200+4),k,fill=(255,230,120))
W.save(out,quality=88)
