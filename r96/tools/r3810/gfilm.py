# gfilm.py <out.png> <out.mp4> "이름|옛폴더|새폴더" ... : 게임 화면 전후 그림과 영상(12fps, 한 줄에 두 몹이 아니라 차례로)
import json,sys,subprocess
from PIL import Image,ImageDraw,ImageFont
FT=subprocess.run("fc-list :lang=ko file | head -1 | cut -d: -f1",shell=True,capture_output=True,text=True).stdout.strip();f=ImageFont.truetype(FT,22);f2=ImageFont.truetype(FT,28)
P=[('idleL',0),('idleF',0),('walk',5),('attack',3),('attack',6),('hit',1),('death',8)];W,H=300,300;R=[a.split('|') for a in sys.argv[3:]]
ld=lambda k:(json.load(open(f'/tmp/m3/{k}/meta.json')),f'/tmp/m3/{k}/')
def crop(d,q,w_,h_,sz):im=Image.open(d+q).convert('RGB');w,h=im.size;return im.crop((w//2-w_//2,h-140-h_+30,w//2+w_//2,h-140+30)).resize(sz,3)
I=Image.new('RGB',(W*len(P),2*len(R)*(H+34)),(18,18,20));D=ImageDraw.Draw(I)
for j,(n,a,b) in enumerate(R):
    for r,(k,t) in enumerate(((a,n+' — 지금 게임 모델'),(b,n+' — 새로 지은 모델'))):
        M,d=ld(k);y=(2*j+r)*(H+34);D.text((10,y+4),t,font=f,fill=(255,214,150) if r else (205,205,205))
        for c,(g,i) in enumerate(P):I.paste(crop(d,[m for m in M if m[1]==g][i][0],220,220,(W,H)),(c*W,y+34))
I.save(sys.argv[1])
w,h=1200,656;p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r','12','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart',sys.argv[2]],stdin=subprocess.PIPE);K={'idle':'대기','walk':'걷기','attack':'공격','hit':'피격','death':'쓰러짐'}
for n,a,b in R:
    A,da=ld(a);B,db=ld(b)
    for g,rep in (('idleL',5),('idleF',5),('idleB',5),('walk',1),('walk',1),('attack',1),('attack',2),('hit',2),('death',1)):
        x=[m[0] for m in A if m[1]==g];y=[m[0] for m in B if m[1]==g]
        for i in range(min(len(x),len(y))):
            F=Image.new('RGB',(w,h),(18,18,20));F.paste(crop(da,x[i],300,300,(596,596)),(0,56));F.paste(crop(db,y[i],300,300,(596,596)),(604,56));D=ImageDraw.Draw(F);D.text((14,10),'지금 게임 모델',font=f2,fill=(205,205,205));D.text((618,10),'새로 지은 모델',font=f2,fill=(255,214,150));t=n+' · '+K.get(g,'방향')+(' (느리게)' if rep==2 else '');D.text((w-14-D.textlength(t,font=f),14),t,font=f,fill=(170,170,170))
            for _ in range(rep):p.stdin.write(F.tobytes())
p.stdin.close();p.wait()
