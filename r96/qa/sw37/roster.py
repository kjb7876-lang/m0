"""Compare the same 60 Hz frame across ten GLBs, with fixed orthographic cameras."""
import os, sys, subprocess
from pathlib import Path

font = os.environ.get('FONT', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc')
heroes = [('persona','페르소나'), ('neon','네온'), ('seoha','윤서하'), ('hunter','헌터'),
          ('gunner','기억사수'), ('ego','EGO'), ('hwando','환도'), ('slayer','슬레이어'),
          ('lauren','라우렌'), ('michaela','미카엘라')]
args = ['ffmpeg','-y','-loglevel','error','-filter_complex_threads','2']
layers, labels, cells = [], [], []
frame = int(sys.argv[4]) if len(sys.argv)>4 else 122
for i, (hero, name) in enumerate(heroes):
    for j, root in enumerate(sys.argv[1:3]):
        args += ['-threads','1','-i',str(Path(root) / f'{hero}{frame:03d}.jpg')]
        k = 2*i+j
        layers.append(f'[{k}:v]crop=440:504:20:8,scale=286:328:flags=lanczos[s{k}]')
        cells.append(f'{(i%2)*588+288*j}_{(i//2)*330}')
    x, y = (i%2)*588+8, (i//2)*330+70
    labels.extend([f'drawbox=x={x}:y={y}:w=98:h=31:color=0x101622@0.87:t=fill',
                   f"drawtext=fontfile={font}:text='{name}':fontsize=17:fontcolor=white:x={x+49}-tw/2:y={y+14}-th/2"])
for j in range(4):
    title, color = ('개선 후','0x7af1d8') if j%2 else ('이전','white')
    x = (j//2)*588+(j%2)*288+143
    labels.append(f"drawtext=fontfile={font}:text='{title}':fontsize=25:fontcolor={color}:x={x}-tw/2:y=30-th/2")
stack = ''.join(f'[s{k}]' for k in range(20))+'xstack=inputs=20:fill=0x101622:layout='+'|'.join(cells)
layers.append(','.join([stack,'pad=1162:1710:0:62:0x101622',*labels])+'[out]')
subprocess.run(args+['-filter_complex',';'.join(layers),'-map','[out]','-frames:v','1','-q:v','2',sys.argv[3]],check=True)
