"""Stack synchronized orthographic views and repeat the capture at half speed."""
import subprocess, sys, os
font = os.environ.get('FONT', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc')
args = ['ffmpeg', '-y', '-loglevel', 'error', '-filter_complex_threads', '3']
for d in sys.argv[1:3]:
    args += ['-framerate', '60', '-i', d+'/%03d.jpg']
filters = []
for i in range(2):
    filters += [f'[{i}:v]split=2[f{i}][s{i}]',
                f'[f{i}]crop=480:456:0:0[front{i}]',
                f'[s{i}]crop=480:456:480:0[side{i}]',
                f'[front{i}][side{i}]vstack[col{i}]']
filters.append('[col0][col1]hstack,pad=960:1040:0:64:0x101622')
def label(s,x,y,size=23,c='white',enable='1'):
    return f"drawtext=fontfile={font}:text='{s}':fontsize={size}:fontcolor={c}:x={x}:y={y}:enable='{enable}'"
close = '--close' in sys.argv[4:]
top = [label('직전 수정본', '240-tw/2', '31-th/2',28),label('보행 조정 후', '720-tw/2', '31-th/2',28,'0x7af1d8'),
       'drawbox=x=479:y=0:w=2:h=976:color=0x101622:t=fill',
       'drawbox=x=0:y=519:w=960:h=2:color=0x101622:t=fill']
for y,s in [(76,'출발 정면'),(532,'출발 측면')]:
    for x in [12,492]:
        top += [f'drawbox=x={x}:y={y}:w=106:h=34:color=0x101622@0.85:t=fill', label(s,x+13,f'{y+16}-th/2',20)]
for a,b,s in [(0,29,'대기'),(30,53,'출발'),(54,101,'전진'),(102,125,'90° 전환'),(126,173,'오른쪽 이동'),(174,197,'180° 전환  ·  발 밀림'),(198,245,'왼쪽 이동'),(246,317,'급정지')]:
    top += [label(s,'480-tw/2','1007-th/2',26,'white',f'between(n,{a},{b})')]
top += [label('환도   /   하체 확대' if close else '환도   /   전신',24,'1007-th/2',22,'0xb3c8e1')]
filters[-1]+=','+','.join(top)+',format=yuv420p,split=2[a][b]'
filters += ['[a]'+label('정상 속도   1×','936-tw','1007-th/2',22,'0x7af1d8')+'[normal]',
            '[b]'+label('반속   0.5×','936-tw','1007-th/2',22,'0x7af1d8')+',setpts=2*PTS,tpad=stop=1:stop_mode=clone,fps=60,trim=end_frame=636[slow]',
            '[normal][slow]concat=n=2:v=1:a=0,fps=60[out]']
subprocess.run(args+['-filter_complex',';'.join(filters),'-map','[out]','-c:v','libx264','-threads','3','-crf','21','-preset','fast','-movflags','+faststart',sys.argv[3]],check=True)
