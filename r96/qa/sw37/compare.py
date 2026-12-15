"""Stack synchronized orthographic views and repeat the capture at half speed."""
import subprocess, sys, os
from pathlib import Path
font = os.environ.get('FONT', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc')
args = ['ffmpeg', '-y', '-loglevel', 'error', '-filter_complex_threads', '3']
for d in sys.argv[1:3]:
    assert all((Path(d) / f'persona{i:03d}.jpg').is_file() for i in range(384))
    args += ['-threads','1','-framerate', '60', '-i', d+'/persona%03d.jpg']
filters = []
for i in range(2):
    filters += [f'[{i}:v]split=2[f{i}][s{i}]',
                f'[f{i}]crop=480:520:0:0[front{i}]',
                f'[s{i}]crop=480:520:480:0[side{i}]',
                f'[front{i}][side{i}]vstack[col{i}]']
filters.append('[col0][col1]hstack,pad=960:1168:0:64:0x101622')
def label(s,x,y,size=23,c='white',enable='1'):
    return f"drawtext=fontfile={font}:text='{s}':fontsize={size}:fontcolor={c}:x={x}:y={y}:enable='{enable}'"
top = [label('이전  ·  #1393', '240-tw/2', '31-th/2',28),label('페르소나  ·  개선 후', '720-tw/2', '31-th/2',28,'0x7af1d8'),
       'drawbox=x=479:y=0:w=2:h=1104:color=0x101622:t=fill',
       'drawbox=x=0:y=583:w=960:h=2:color=0x101622:t=fill']
for y,s in [(76,'출발 정면'),(596,'출발 측면')]:
    for x in [12,492]:
        top += [f'drawbox=x={x}:y={y}:w=106:h=34:color=0x101622@0.85:t=fill', label(s,x+13,f'{y+16}-th/2',20)]
for a,b,s in [(0,23,'대기'),(24,59,'전진'),(60,95,'대각선 이동'),(96,107,'우회전'),(108,138,'이동 중 시전'),(139,215,'후면 전환'),(216,246,'이동 중 시전'),(247,311,'좌회전'),(312,341,'반전과 시전'),(342,359,'전진'),(360,383,'정지')]:
    top += [label(s,'480-tw/2','1135-th/2',26,'white',f'between(n,{a},{b})')]
top += [label('8방향 이동',24,'1135-th/2',22,'0xb3c8e1')]
filters[-1]+=','+','.join(top)+',format=yuv420p,split=2[a][b]'
filters += ['[a]'+label('정상 속도   1×','936-tw','1135-th/2',22,'0x7af1d8')+'[normal]',
            '[b]'+label('반속   0.5×','936-tw','1135-th/2',22,'0x7af1d8')+',setpts=2*PTS,tpad=stop=1:stop_mode=clone,fps=60,trim=end_frame=768[slow]',
            '[normal][slow]concat=n=2:v=1:a=0,fps=60[out]']
subprocess.run(args+['-filter_complex',';'.join(filters),'-map','[out]','-c:v','libx264','-threads','3','-crf','21','-preset','fast','-movflags','+faststart',sys.argv[3]],check=True)
