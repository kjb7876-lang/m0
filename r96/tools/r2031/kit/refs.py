# 몹마다 앞·옆·뒤·공격 원화 한 줄
import sys,os,json
from PIL import Image,ImageDraw
A='/home/user/m0/r96/runtime-text/assets/'
S=[(72,'r1395/087-u201-war-memory-scout-drone'),(73,'r1395/088-u201-war-machine-hound'),(74,'r1395/089-u201-trench-echo-knight'),(75,'r1395/090-u202-mechanized-oblivion-spider-1'),(76,'r1395/091-u202-obedience-seal-orb'),(77,'r1395/092-u202-prison-echo-knight'),(80,'r1480/b92-mech-void-wraith'),(81,'r1395/218-threshold-observer-spider'),(85,'r1395/093-u206-memory-migration-linker'),(86,'r1395/094-u206-mechanized-tuning-caster'),(87,'r1395/095-u206-adopted-memory-blue-remnant'),(88,'r1452/09-portal-indigo-remnant'),(89,'r1452/18-portal-void-remnant'),(90,'r1452/19-final-gate-resonance-knight'),(91,'r1395/099-last304-meadow-slime'),(92,'r1395/100-last304-meadow-wolf'),(93,'r1395/101-last304-rose-dew-slime'),(94,'r1395/102-last305-forest-goblin'),(95,'r1395/103-last305-flute-goblin'),(99,'r1452/10-insomnia-fog-remnant')]
def cell(d,f,i):
    p=A+d+'/'+f
    if not os.path.exists(p):return Image.new('RGBA',(512,512))
    im=Image.open(p).convert('RGBA');return im.crop((i*im.height,0,(i+1)*im.height,im.height))
if __name__=='__main__':
    import math
    for part in range(math.ceil(len(S)/5)):
        W=Image.new('RGB',(330*6,330*5),(84,84,88));d_=ImageDraw.Draw(W)
        for r,(n,d) in enumerate(S[part*5:part*5+5]):
            for c,(f,i) in enumerate([('walk_down4.webp',0),('walk_side6.webp',0),('walk_up4.webp',0),('atk_down6.webp',3),('atk_side6.webp',3),('atk_side6.webp',1)]):
                q=cell(d,f,i);q=q.resize((330,330),Image.LANCZOS);W.paste(q,(c*330,r*330),q)
            d_.text((5,r*330+5),f'{n} {d}',fill=(255,255,0))
        W.save(f'/tmp/w/refs{part}.jpg',quality=88)
