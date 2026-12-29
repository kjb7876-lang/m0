import json,re,glob
d=json.load(open('table.json'));T={t['id']:t for t in d['T']}
title={r['id']:r['title'] for r in d['R']}
# 어디에서 만나는지: 실제 엔진에서 지역마다 세운 보스 표
where={};name={}
order=[r['id'] for r in d['R']]
C={}
for i in range(3):C.update(json.load(open(f'census{i}.json')))
for z in order:
  r=C.get(z)
  if not isinstance(r,dict):continue
  for nid,eid,nm,B,m,sid,_,_ in r['b']:
    k=sid or nid
    if k.startswith('r1462') or k=='dist06-h1':continue
    if k not in where:where[k]=z;name[k]=nm
fix={'dist00-boss':'검은 뿌리 찌르기','l305-boss':'땅울림','kair-great-01':'뼈 가시','kair-great-02':'갈라진 벽','kair-great-03':'열린 시간방','kair-great-06':'염동 역행','c102-boss':'최초명령 말뚝','c103-mid':'황금 격자','dist06-boss':'발록의 불길','mb-ep1b07':'짐승의 불길','mb-ep1b03':'비교의 유리 균열','mb-ep1b04':'위액 물결','b08-boss':'인장 봉인 파문','mb-ep1a09':'기억 역류 주사','mb-ep1b09':'복제 방전','c105-mid':'생체조 꿈틀','kair-great-05':'자비로운 결론'}
bname={'kair-great-03':'아르벨리아','b04-boss':'베엘제붑','b06-boss':'맘몬','b06b-boss':'소년 맘몬','b03-boss':'레비아탄','a11-boss':'루시퍼','b05-boss':'붉은 하이힐의 서윤','b07-boss':'분노의 귀','b09-boss':'사이보그 회장','b08-boss':'그룹 회장','dist06-boss':'발록','mb-ep1b01':'제72문','u203-boss':'컨트롤러','mb-kair04-v31231':'휴식 수확관','mb-kair09-v31231':'망각 묘지기','u204-mid':'기억 검열기','u201-mid':'전쟁관리자','u202-mid':'자비 교정관','u205-mid':'역전 관리자','u206-mid':'중앙이주 코어','mb-ep1a09':'주사기 환영체','c103-mid':'한리안','c103-boss':'백이온','mb-ep1a08s':'집도의','mb-kair01-v31231':'코어 오염체'}
S=lambda path,cw,ch,cols,n,fps,py,scale,**k:dict(p=path,w=cw,h=ch,c=cols,n=n,f=fps,py=py,s=scale,**k)
EXTRA={'a11-boss':[('루시퍼의 가면','rain',S('r1239/fx/mask-burst10-crimson',256,256,10,10,11,150,1.5))],
'mb-ep1a11':[('웃는 가면 떼','chase',S('r1239/fx/mask-swarm12',256,256,12,12,11,170,1.3))],
'b02-boss':[('나태의 무게','line',S('r411/fx/boss-ground-fissure',256,256,6,24,16,160,1.1))],
'b03-boss':[('질투의 유리 파편','ring',S('r1343/burst12',384,256,6,12,12,150,1.4))],
'b04-boss':[('위장의 꿈틀','spiral',S('r1345/gastric-ripple24',256,256,12,24,16,170,1.3)),('탐식의 만찬','zigzag',S('r1361/pan-splash24',256,256,12,24,16,205,1.2))],
'b05-boss':[('색욕의 입맞춤','chase',S('r100/sig-hit-pink',160,160,12,12,12,110,1.0)),('붉은 하이힐 조명','cross',S('r1274/spot-hero24',256,256,6,24,16,225,1.4)),('매혹의 빛','orbit',S('r1263/charm-mark12',128,128,12,12,12,90,1.0))],
'b06-boss':[('탐욕의 장부','rain',S('r1263/coin12',128,192,12,12,12,176,.8))],
'b07-boss':[('분노의 변신','line',S('r1263/dragon8',256,256,8,8,8,240,1.35))],
'b09-boss':[('현세와 몽세 합치기','wall',S('r1263/phantom12',192,256,12,12,12,236,1.0))],
'mb-ep1b01':[('일흔두 번째 그림자','ring',S('r1241/shadow-rise12',192,256,12,12,12,240,1.0))]}
SHARE=[('volcano','화산 폭발','rain',S('r411/fx/boss-fire-wall',256,256,6,24,16,175,1.2)),('tornado','회오리','chase',S('r2403/tornado',256,384,6,12,12,338,.95)),('blizzard','눈보라','wall',S('r438/fx/enemy-cold-wave',256,256,6,24,16,175,1.2)),('poison','독안개','expand',S('r438/fx/enemy-poison-mist',256,256,6,24,16,160,1.3)),('bomb','폭탄 폭발','cross',S('r2403/blast',320,304,6,16,14,225,1.15)),('flood','홍수','line',S('r2403/wave',320,256,6,16,14,205,1.3)),('wisp','도깨비불','orbit',S('r2403/wisphit',224,224,6,12,12,166,1.0)),('nuke','핵폭발','expand',S('r2403/nuke',384,448,4,24,14,376,1.6))]
METEOR=('meteor','유성우','rain',S('r411/fx/boss-meteor',256,256,6,24,16,192,1.2))
TR={'line':'p','cross':'p','zigzag':'p','ring':'s','wall':'s','orbit':'h','spiral':'h','expand':'w','rain':'w','chase':'p'}
rows=[];bosses={}
def clean(id,sig):
  if id in fix:return fix[id]
  n=sig.get('label') or sig.get('why');return n.split(' — ')[0].split(' · ')[-1]
def sheet(s):
  p=s['path'].replace('assets/','').replace('.webp','');assert s['path'].endswith('.webp')
  r=dict(p=p,w=s['cell'],h=s['cell'],c=s['cols'],n=s['n'],f=s['fps'],py=s['py'],s=round((s.get('scale')or 1),2))
  if s.get('face'):r['face']=s['face']
  if s.get('tall'):r['tall']=s['tall']
  return r
dream=[t for t in T if t.startswith('sm1464:')]
for id in list(sorted(where,key=lambda k:order.index(where[k])))+dream:
  t=T.get(id);out=[];dr=id.startswith('sm1464:')
  if t and t['sig']:
    rows.append(dict(id=id,b=id,k=clean(id,t['sig']),a=t['sig']['shape'],sh=sheet(t['sheet'])));out.append(id)
  for i,(n,a,sh) in enumerate(EXTRA.get(id,[])):
    rid=id+'#'+str(i+2);rows.append(dict(id=rid,b=id,k=n,a=a,sh=sh));out.append(rid)
  dis=(t or {}).get('dis') or {'b03-boss':'flood','b04-boss':'poison','b06-boss':'bomb'}.get(id)
  bosses[id]=dict(n=bname.get(id) or name.get(id) or id.split(':')[-1],z='DREAM' if dr else where[id],own=out,dis=dis)
# 이야기가 지도록 정한 두 싸움(R75 last301·hando01)은 이길 수 없다 → 같은 자리의 다음 보스가 그 스킬을 함께 준다
bosses['l303-boss']['own'].append('l301-boss');bosses['mb-hando02']['own'].append('mb-hando01')
for k,n,a,sh in SHARE+[METEOR]:rows.append(dict(id='d:'+k,b='',k=n,a=a,sh=sh))
import os
site='/home/claude/m0/r96/hospital-three-pc/site/assets/'
from PIL import Image
for r in rows:
  im=Image.open(site+r['sh']['p']+'.webp');s=r['sh'];need=(s['c']*s['w'],-(-s['n']//s['c'])*s['h']);assert im.size[0]>=need[0] and im.size[1]>=need[1],(r['id'],im.size,need)
names=[r['k'] for r in rows];print(len(rows),'dup',[n for n in set(names) if names.count(n)>1],len(bosses),'no own',[b for b in bosses if not bosses[b]['own']])
json.dump(dict(rows=rows,bosses=bosses),open('rows.json','w'),ensure_ascii=False,indent=0)
for r in rows:print(r['id'],r['k'],r['a'],r['sh']['p'],r['sh']['s'],bosses.get(r['b'],{}).get('n'))
