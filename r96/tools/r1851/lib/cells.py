"""cells.py 순서번호 out.jpg [칸크기] : 원화 시트 여섯 장을 칸 번호와 함께 한눈에(원본 PNG 가 있으면 그것, 없으면 게임 webp)"""
import sys,glob,os;sys.path[:0]=['/tmp/b2/lib']
from boss import *
from PIL import Image,ImageDraw
def sheet(n,s):
    c,name=B[n];f=sorted(glob.glob(f'/tmp/a2/SW-2D-R1395_{c}_{s}_r*.png'));return Image.open(f[-1] if f else f'{RT}{c}-{name}/{s}.webp').convert('RGBA')
if __name__=='__main__':
    n=int(sys.argv[1]);z=int(sys.argv[3]) if len(sys.argv)>3 else 330;rows=sys.argv[4].split(',') if len(sys.argv)>4 else list(SHEETS)
    o=Image.new('RGB',(6*z,len(rows)*(z+14)),(96,102,112));d=ImageDraw.Draw(o)
    for r,s in enumerate(rows):
        im=sheet(n,s)
        for i in range(SHEETS[s]):
            t=im.crop((i*512,0,i*512+512,512)).resize((z,z),Image.LANCZOS);o.paste(t,(i*z,r*(z+14)+14),t);d.text((i*z+4,r*(z+14)+1),f'{s}:{i}',fill=(255,255,0))
    o.save(sys.argv[2],quality=90);print(o.size)
