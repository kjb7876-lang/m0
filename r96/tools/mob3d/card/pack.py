"""심사 자료: python pack.py <종류 gate21|relief119> <이름> <원화 폴더> <glb> → /mnt/project-files/r1988/review/<이름>/"""
import sys,shutil,os,json,hashlib,subprocess
from PIL import Image,ImageDraw,ImageFont
k,name,art,glb=sys.argv[1:5];O='/mnt/project-files/r1988/review/'+name.replace(' ','')+'/';os.makedirs(O,exist_ok=True);A='/tmp/w/wt/r96/runtime-text/assets/'+art+'/'
shutil.copy(f'/tmp/w/rv/{k}.jpg',O+'비교표.jpg');shutil.copy(f'/tmp/w/rv/{k}.mp4',O+'비교영상.mp4');shutil.copy(glb,O+os.path.basename(glb))
F=ImageFont.truetype(subprocess.check_output(['fc-match','-f','%{file}','sans:lang=ko']).decode(),18)
# 원화 옆·앞·뒤·공격 그림을 한 장에
W=Image.new('RGB',(6*300,330),(74,70,66));d=ImageDraw.Draw(W)
for i,(s,c,t) in enumerate((('walk_side6',0,'옆'),('walk_down4',0,'앞'),('walk_up4',0,'뒤'),('atk_side6',3,'옆 공격'),('atk_down6',3,'앞 공격'),('atk_up6',3,'뒤 공격'))):
    a=Image.open(A+s+'.webp').convert('RGBA');n=a.height;a=a.crop((n*c,0,n*c+n,n)).resize((300,300),Image.LANCZOS);W.paste(a,(300*i,30),a);d.text((300*i+8,5),'2D 원화 '+t,font=F,fill=(240,230,210))
W.save(O+'원화.jpg',quality=92)
# 게임 화면 확대: 서기·걷기·겨눔·닿음·앞·뒤, 위 2D 아래 새 3D
M={m:json.load(open(f'/tmp/w/film/{k}-{m}/meta.json')) for m in('2d','new')};tag=lambda m,t:[x for x in M[m] if x[1]==t]
def atk(m,f):
    L=[x for x in tag(m,'attack') if x[2][1] is not None];return min(L,key=lambda x:abs(x[2][1]/(x[2][2] or .5)-f))
P=[('서기',lambda m:tag(m,'idleR')[0]),('앞',lambda m:tag(m,'idleF')[0]),('걷기',lambda m:tag(m,'walk')[3]),('걷기',lambda m:tag(m,'walk')[8]),('겨눔',lambda m:atk(m,.72)),('닿는 순간',lambda m:atk(m,1.03)),('피격',lambda m:tag(m,'hit')[1]),('누운 자세',lambda m:tag(m,'death')[-1])]
W=Image.new('RGB',(8*330,2*400+30),(24,22,24));d=ImageDraw.Draw(W)
for i,(t,f) in enumerate(P):
    d.text((330*i+8,5),t,font=F,fill=(240,230,210))
    for j,m in enumerate(('2d','new')):
        a=Image.open(f'/tmp/w/film/{k}-{m}/{f(m)[0]}').convert('RGB');s=a.width/400;W.paste(a.crop((int(130*s),int(105*s),int(290*s),int(299*s))).resize((326,396),Image.LANCZOS),(330*i,30+400*j))
W.save(O+'게임화면-확대.jpg',quality=92);print(name,os.listdir(O),hashlib.sha256(open(glb,'rb').read()).hexdigest()[:10])
