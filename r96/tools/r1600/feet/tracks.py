import json,subprocess,os,math
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
H=['slayer','seoha','neon','michaela','lauren','hunter','persona','ego','gunner'];N=dict(slayer='슬레이어',hunter='헌터',ego='EGO',lauren='라우렌',neon='네온',michaela='미카엘라',seoha='윤서하',persona='페르소나',gunner='기억사수')
def run(a):
    h,o=a;e=dict(os.environ)
    if o:e['SRC']='/tmp/w/r15/old.vg5'
    return json.loads(subprocess.run(['node','/tmp/w/r15/tracks15.cjs',h],capture_output=True,text=True,env=e).stdout)
J=[(h,o) for h in H for o in (1,0)]
with ThreadPoolExecutor(2) as ex:R=dict(zip(J,ex.map(run,J)))
F=ImageFont.truetype('/usr/share/fonts/opentype/unifont/unifont.otf',16);W=600;HH=300;K=2
S=Image.new('RGB',(W*2+6,(HH+4)*9+28),(255,255,255));D=ImageDraw.Draw(S);D.text((8,6),'고치기 전 (빨강 = 5cm 넘게 끌린 자국, 검정 = 제자리에 디딘 발)',font=F,fill=(170,30,20));D.text((W+14,6),'고친 뒤',font=F,fill=(20,110,40))
for r,h in enumerate(H):
    P=[p for o in (1,0) for p in R[(h,o)]['path']];x0=(min(p[0] for p in P)+max(p[0] for p in P))/2;z0=(min(p[1] for p in P)+max(p[1] for p in P))/2
    w=max(p[0] for p in P)-min(p[0] for p in P);h_=max(p[1] for p in P)-min(p[1] for p in P);PX=min(W/(w+1.2),(HH-34)/(h_+1.0))
    for c,o in enumerate((1,0)):
        I=Image.new('RGB',(W*K,HH*K),(243,240,232));d=ImageDraw.Draw(I);q=lambda p:((p[0]-x0)*PX*K+W*K/2,(p[1]-z0)*PX*K+HH*K/2+10);T=R[(h,o)];pa=[q(p) for p in T['path']]
        for a,b in zip(pa,pa[1:]):
            if math.dist(a,b)<60*K:d.line([a,b],fill=(205,200,186),width=3*K)
        n=0;mx=0
        for f,u in T['runs']:
            l=sum(math.dist(a,b) for a,b in zip(u,u[1:]))*100;mx=max(mx,l);Q=[q(p) for p in u]
            if l>5:
                n+=1;d.line(Q,fill=(214,48,30),width=7*K,joint='curve')
                for p in (Q[0],Q[-1]):d.ellipse([p[0]-3.5*K,p[1]-3.5*K,p[0]+3.5*K,p[1]+3.5*K],fill=(214,48,30))
            else:
                p=Q[len(Q)//2];d.ellipse([p[0]-4*K,p[1]-4*K,p[0]+4*K,p[1]+4*K],fill=(40,40,44))
        I=I.resize((W,HH),Image.LANCZOS);d=ImageDraw.Draw(I);d.text((6,4),f'{N[h]}: 끌린 자국 {n}곳, 가장 긴 것 {mx:.0f}cm',font=F,fill=(170,30,20) if o else (20,110,40));S.paste(I,(c*(W+6),28+r*(HH+4)));print(h,'전' if o else '뒤',n,round(mx,1))
S.save('/tmp/w/r15/tracks.png')
