import json
from PIL import Image
d=json.load(open('rows.json'));rows=d['rows'];B=d['bosses'];site='/home/claude/m0/r96/hospital-three-pc/site/assets/'
C=80;cols=11;R=-(-len(rows)//cols);at=Image.new('RGBA',(cols*C,R*C))
for i,r in enumerate(rows):
  s=r['sh'];im=Image.open(site+s['p']+'.webp').convert('RGBA');best=None
  for f in range(int(s['n']*.3),max(int(s['n']*.3)+1,int(s['n']*.62))):
    c=im.crop((f%s['c']*s['w'],f//s['c']*s['h'],f%s['c']*s['w']+s['w'],f//s['c']*s['h']+s['h']));a=c.getchannel('A');m=sum(k*v for k,v in enumerate(a.histogram()))
    if best is None or m>best[0]:best=(m,c)
  c=best[1];bb=c.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox();c=c.crop(bb);k=(C-6)/max(c.size);c=c.resize((max(1,round(c.width*k)),max(1,round(c.height*k))),Image.LANCZOS)
  at.alpha_composite(c,(i%cols*C+(C-c.width)//2,i//cols*C+(C-c.height)//2))
import os;out='/home/claude/m0/r96/runtime-text/assets/r3420';os.makedirs(out,exist_ok=True);at.save(out+'/icons.webp',quality=82,method=6);print(at.size,os.path.getsize(out+'/icons.webp'))
bg=Image.new('RGB',at.size,(34,30,36));bg.paste(at,(0,0),at);bg.save('icons.png')
L=['// R3420 헬 보스 스킬 표. 스킬 이름·모양·그림은 새로 짓지 않고 그 보스가 이미 쓰는 것(R1346·R1358·R1642·R1647 고유 스킬, R1239·R1263 등 자기 파일 스킬, R330 재해, R241 운석)을 옮겨 적었다.',
'//  줄: [번호 이름(저장에 쓰는 이름, 바꾸지 않는다), 보스, 스킬 이름, 모양, 그림, 칸 너비, 칸 높이, 가로 칸 수, 칸 수, 초당 칸, 바닥 y, 크기, 보는 쪽]. 새 스킬은 맨 뒤에만 더한다(아이콘 자리가 차례이다).',
'//  보스: 이름, 만나는 지역(DREAM = 사몽), 자기 스킬, 재해. 만드는 법과 근거: tools/r3420/README.md','(()=>{\'use strict\';if(typeof window===\'undefined\'||window.__STORYWORLD_BOSS_SKILL_DATA_R3420__)return;','const ROWS=[']
for r in rows:
  s=r['sh'];v=[r['id'],r['b'],r['k'],r['a'],s['p'],s['w'],s['h'],s['c'],s['n'],s['f'],s['py'],s['s'],s.get('face',0)]
  L.append(' '+json.dumps(v,ensure_ascii=False,separators=(',',':'))+',')
L.append('];');L.append('const BOSSES={')
for k,b in B.items():L.append(' '+json.dumps(k,ensure_ascii=False)+':'+json.dumps([b['n'],b['z'],b['own'],b['dis'] or ''],ensure_ascii=False,separators=(',',':'))+',')
L+=['};',"window.__STORYWORLD_BOSS_SKILL_DATA_R3420__=Object.freeze({revision:'R3420-data-1',icon:Object.freeze({path:'assets/r3420/icons.webp',cell:%d,cols:%d,rows:%d}),"%(C,cols,R),
" rows:Object.freeze(ROWS.map((r,i)=>Object.freeze({i,id:r[0],boss:r[1],name:r[2],shape:r[3],sheet:Object.freeze({path:'assets/'+r[4]+'.webp',w:r[5],h:r[6],cols:r[7],n:r[8],fps:r[9],py:r[10],scale:r[11],face:r[12]})}))),",
" bosses:Object.freeze(Object.fromEntries(Object.entries(BOSSES).map(([k,b])=>[k,Object.freeze({id:k,name:b[0],zone:b[1],own:Object.freeze(b[2]),disaster:b[3]})])))});","})();",'']
open('/home/claude/m0/r96/client-source/boss-skill-data-r3420.js','w').write('\n'.join(L))
