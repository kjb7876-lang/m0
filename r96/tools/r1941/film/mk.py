# 순간 비교판: python3 mk.py 설정.json out.html  — 설정 {"side":[2D폴더,3D폴더],"front":[…],"box":[..],"fbox":[..],"rows":[[[프레임,제목,[dx,dy]?]…]…],"frows":[…],"head":"…"}
import base64,io,json,os,sys
from PIL import Image
C=json.load(open(sys.argv[1]));F='/tmp/gt/node_modules/@fontsource/'
font=lambda p:'data:font/woff2;base64,'+base64.b64encode(open(F+p,'rb').read()).decode()
def near(d,i):
    for k in range(0,40):
        for s in (i-k,i+k):
            if os.path.exists(f'/tmp/w/{d}/{s:05d}.jpg'):return s
def cell(d,f,off,box):
    f=near(d,int(f));im=Image.open(f'/tmp/w/{d}/{f:05d}.jpg').convert('RGB');b=[box[0]+off[0],box[1]+off[1],box[2]+off[0],box[3]+off[1]];im=im.crop(b);im=im.resize((920,round(920*im.height/im.width)),Image.LANCZOS)
    q=io.BytesIO();im.save(q,'JPEG',quality=91);return 'data:image/jpeg;base64,'+base64.b64encode(q.getvalue()).decode()
css=''.join(f"@font-face{{font-family:G;font-weight:{w};src:url({font(p)}) format('woff2');unicode-range:{r}}}" for w,p,r in [(400,'nanum-gothic/files/nanum-gothic-korean-400-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),(700,'nanum-gothic/files/nanum-gothic-korean-700-normal.woff2','U+1100-11FF,U+3130-318F,U+AC00-D7A3'),(400,'nanum-gothic/files/nanum-gothic-latin-400-normal.woff2','U+0000-00FF'),(700,'nanum-gothic/files/nanum-gothic-latin-700-normal.woff2','U+0000-00FF')])
css+="*{box-sizing:border-box;margin:0}body{width:2400px;background:#232126;color:#cfc9c2;font:400 24px/1.4 G;padding:36px}h2{font:700 30px G;color:#efe9e0;margin:26px 0 12px}h2:first-child{margin-top:0}.r{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:10px}.c{background:#2b292f}.c img{display:block;width:100%}.c div{padding:7px 12px 9px;font-size:22px}"
row=lambda q:'<div class=r>'+''.join(f"<div class=c><img src='{s}'><div>{t}</div></div>" for s,t in q)+'</div>'
def block(rows,pair,box):
    h=''
    for S in rows:
        S=[(q+[[0,0]])[:3] for q in S]
        for d,n in zip(pair,('2D','새 3D')):h+=row([(cell(d,f,o,box),f'{n} {t}') for f,t,o in S])
    return h
h=f"<h2>{C['head']}</h2>"+block(C['rows'],C['side'],C['box'])
if C.get('frows'):h+="<h2>앞과 뒤에서 본 모습</h2>"+block(C['frows'],C['front'],C['fbox'])
open(sys.argv[2],'w').write(f"<!doctype html><meta charset=utf-8><style>{css}</style><body>{h}")
