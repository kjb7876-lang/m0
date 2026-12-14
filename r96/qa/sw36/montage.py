"""Show matching side views of two heroes at a time (0.8 s + 1.6 s per pair)."""
from pathlib import Path
import os,sys,subprocess,tempfile
font=os.environ.get('FONT','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc')
heroes=[('hwando','환도'),('persona','페르소나'),('slayer','슬레이어'),('gunner','기억사수'),
        ('michaela','미카엘라'),('seoha','윤서하'),('hunter','헌터'),('lauren','라우렌'),('neon','네온'),('ego','EGO')]
def text(s,x,y,sz=20,c='white'):
    return f"drawtext=fontfile={font}:text='{s}':x={x}:y={y}-th/2:fontsize={sz}:fontcolor={c}"
def run(args):
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-filter_complex_threads','2',*args],check=True)
with tempfile.TemporaryDirectory() as d:
    clips=[]
    for page in range(5):
        pair=heroes[page*2:page*2+2]
        args=[]
        for id,name in pair:
            for folder in sys.argv[1:3]:
                assert all((Path(folder)/f'{id}{i}.jpg').is_file() for i in range(126,174))
                args+=['-threads','1','-framerate','60','-start_number','126','-i',f'{folder}/{id}%03d.jpg']
        layers=['[0:v][1:v][2:v][3:v]xstack=inputs=4:layout=0_0|320_0|0_304|320_304,pad=640:720:0:56:0x101622',
                'drawbox=x=319:y=56:w=2:h=608:color=0x101622:t=fill',
                'drawbox=x=0:y=359:w=640:h=2:color=0x101622:t=fill',
                text('직전 수정본','160-tw/2',27,23),text('관절 보정 후','480-tw/2',27,23,'0x7af1d8')]
        for row,(_,name) in enumerate(pair):
            y=66+row*304
            layers += [f'drawbox=x=8:y={y}:w=116:h=32:color=0x101622@0.86:t=fill',text(name,'66-tw/2',y+15,18)]
        layers += [text('좌우 이동   /   오른쪽',16,692,19,'0xb3c8e1'),text(f'{page+1}  /  5','320-tw/2',692,17)]
        filters=[','.join(layers)+',format=yuv420p,split=2[a][b]',
                 '[a]'+text('정상 속도   1×','624-tw',692,19,'0x7af1d8')+'[n]',
                 '[b]'+text('반속   0.5×','624-tw',692,19,'0x7af1d8')+',setpts=2*PTS,tpad=stop=1:stop_mode=clone,fps=60,trim=end_frame=96[s]',
                 '[n][s]concat=n=2:v=1:a=0,fps=60[out]']
        dest=f'{d}/{page}.mp4'
        run(args+['-filter_complex',';'.join(filters),'-map','[out]','-c:v','libx264','-preset','veryfast','-crf','19','-threads','2',dest])
        clips.append(f"file '{dest}'\n")
    manifest=Path(d)/'clips.txt'
    manifest.write_text(''.join(clips))
    run(['-f','concat','-safe','0','-i',str(manifest),'-c','copy','-movflags','+faststart',sys.argv[3]])
