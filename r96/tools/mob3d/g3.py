import subprocess,sys;from PIL import Image
# 세 그림을 눈금과 함께 한 장에: g3.py <폴더> <out> 시트:칸:x0,y0,x1,y1 ...
D,o=sys.argv[1:3];im=[]
for k,a in enumerate(sys.argv[3:]):
    f,i,b=a.split(':');subprocess.run([sys.executable,'-I','/tmp/w/grid.py','/home/user/m0/r96/runtime-text/assets/'+D,'/tmp/w/_g%d.png'%k,b,f+':'+i],check=True);x0,y0,x1,y1=map(int,b.split(','));q=Image.open('/tmp/w/_g%d.png'%k);im.append(q.crop((0,0,min(1700,int((x1-x0)*1900/(y1-y0))),1900)))
W=Image.new('RGB',(sum(i.width for i in im)+8*len(im),1900));x=0
for i in im:W.paste(i,(x,0));x+=i.width+8
W.save(o)
