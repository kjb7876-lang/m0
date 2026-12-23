# view.py out S 칸들 이름... : 날것을 손질해 한 줄씩 늘어놓는다
import sys,os; sys.path.insert(0,'/tmp/r1640/art'); from post import finish; from PIL import Image
out,S,fs=sys.argv[1],int(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')]; names=sys.argv[4:]; W=Image.new('RGB',(S*len(fs),S*len(names)),(58,54,51))
for r,n in enumerate(names):
    for c,f in enumerate(fs):
        p='/tmp/r1640/sig/raw/%s/%02d.png'%(n,f)
        if os.path.exists(p): im=finish(p,size=256).resize((S,S),Image.LANCZOS); W.paste(im,(c*S,r*S),im)
W.save(out,quality=88)
