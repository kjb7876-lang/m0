#!/usr/bin/env python3
"""R1466: 날개 달린 2D 몹·보스가 '재 나방'처럼 대기·이동 중 날개를 파닥이게 하는 시트를 만든다.
사용자 2026-12-10 "날개있는애들은 재나방처럼 날개를 파닥여 좀더 역동성있게해".
재 나방(Dots R1395 048)은 대기 4칸·이동 6칸 그림 자체에 날개 자세가 바뀌어 그려져 있다. 다른 날개 몹은
날개가 거의 그대로이거나(이동 칸은 다리만 움직임) 대기 시트가 없어 서 있으면 한 장으로 멈춰 있었다.
원본 시트는 그대로 두고(덮어쓰지 않음) assets/r1466/<원본 폴더>/ 에 새 시트를 만든다:
  · 날개만: 어깨 축(몸 가장자리)에서 바깥쪽으로 갈수록, 어깨 줄 아래로 갈수록 옅어지는 무게로 그 칸 픽셀을 어깨 축 둘레로 돌린다.
    몸통·발(무게 0)은 그대로라 발 자리·크기·판정은 같다. 칸마다 위상 2πi/N(시트 한 바퀴 = 날갯짓 한 번).
  · 이동 시트(walk_side·walk_up·walk_down)·대기(idle_side)에 넣는다. 대기 시트가 없던 몹은 walk_side 0칸으로 대기 4칸을 만든다.
  · 공격·피격·죽음 시트는 그대로(공격 자세는 그림에 이미 동작이 있음).
usage: python3 scripts/r1466-wing-flap.py [--preview DIR]"""
import hashlib,io,json,math,sys
from pathlib import Path
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[1];R=ROOT/'r96';A=R/'runtime-text/assets';OUT=A/'r1466'
# 시트 폴더 → 보기별 날개 축. 좌표는 512 칸 기준. cx=몸 가운데, s=몸 반폭(어깨 축 = cx±s), y=어깨 줄, lo=이 줄 아래로 무게가 줄어 lo+fade 에서 0,
#  side='both'|'L'|'R'(날개가 있는 쪽), amp=날개 끝 회전 폭(도), ramp=어깨 축에서 무게가 1 이 되는 거리.
W=json.loads((R/'qa/r1466/wings.json').read_text())
VIEWS=('walk_side','walk_up','walk_down','idle_side')
def smooth(v):v=np.clip(v,0,1);return v*v*(3-2*v)
def weight(P,h,xs,ys):
  cx,s,y,lo,fade,ramp=P['cx'],P['s'],P['y'],P['lo'],P.get('fade',90),P.get('ramp',80)
  vy=1-smooth((ys-lo)/fade)
  wl=smooth(((cx-s)-xs)/ramp)*vy if P['side'] in('both','L') else 0*xs
  wr=smooth((xs-(cx+s))/ramp)*vy if P['side'] in('both','R') else 0*xs
  return wl,wr
def warp(fr,P,th):
  """fr: HxWx4 uint8. th: 라디안(+ 이면 날개 끝이 위로)."""
  h,w=fr.shape[:2];ys,xs=np.mgrid[0:h,0:w].astype(np.float32);wl,wr=weight(P,h,xs,ys)
  cx,s,y=P['cx'],P['s'],P['y'];sx=xs.copy();sy=ys.copy()
  for wt,px,sg in((wl,cx-s,1),(wr,cx+s,-1)):
    a=-sg*th*wt;m=wt>0;dx=xs-px;dy=ys-y;ca,sa=np.cos(a),np.sin(a)
    sx=np.where(m,px+dx*ca-dy*sa,sx);sy=np.where(m,y+dx*sa+dy*ca,sy)
  pm=fr.astype(np.float32);pm[...,:3]*=pm[...,3:4]/255.
  x0=np.floor(sx).astype(int);y0=np.floor(sy).astype(int);fx=(sx-x0)[...,None];fy=(sy-y0)[...,None]
  def g(yy,xx):
    ok=((xx>=0)&(xx<w)&(yy>=0)&(yy<h))[...,None];return np.where(ok,pm[np.clip(yy,0,h-1),np.clip(xx,0,w-1)],0)
  o=g(y0,x0)*(1-fx)*(1-fy)+g(y0,x0+1)*fx*(1-fy)+g(y0+1,x0)*(1-fx)*fy+g(y0+1,x0+1)*fx*fy
  al=o[...,3:4];rgb=np.where(al>0,o[...,:3]*255./np.maximum(al,1e-3),0)
  return np.dstack([np.clip(rgb,0,255),np.clip(al,0,255)]).astype(np.uint8)
def osc(F,P):
  # 날개 끝 높이: 어깨 축 바깥 날개 쪽(lo 위)에서 모든 칸에 날개가 있는 열 가운데 축에서 먼 절반 열의 맨 위 알파 줄 평균. 칸 사이 폭(px)
  h=F[0].shape[0];cx,s=P['cx'],P['s'];side=P['side'];v=[]
  A=[(n[:P['lo'],:,3]>60) for n in F];cols=[]
  for sg,px in ((-1,cx-s),(1,cx+s)):
    if (sg<0 and side not in('both','L')) or (sg>0 and side not in('both','R')):continue
    xs=[x for x in range(h) if (x-px)*sg>0 and all(a[:,x].any() for a in A)]
    xs=sorted(xs,key=lambda x:abs(x-px))[len(xs)//2:];cols+=xs
  if len(cols)<8:return 0.
  for a in A:v.append(float(np.mean([np.argmax(a[:,x]) for x in cols])))
  return float(max(v)-min(v))
def frames(path):
  im=np.asarray(Image.open(path).convert('RGBA'));h=im.shape[0];n=im.shape[1]//h;return [im[:,i*h:(i+1)*h] for i in range(n)],h
def sheet_of(fs):return Image.fromarray(np.concatenate(fs,axis=1),'RGBA')
def build(folder,cfg,preview=None):
  src=A/folder;rows=[];made={}
  for v in VIEWS:
    P=cfg.get(v) or (cfg.get('walk_side') if v=='idle_side' else None)
    if not P:continue
    cand=sorted(src.glob(v+'*.webp'));synth=False
    if not cand:
      if v!='idle_side':continue
      fs,h=frames(sorted(src.glob('walk_side*.webp'))[0]);fs=[fs[0]]*4;synth=True;name='idle_side4'
    else:fs,h=frames(cand[0]);name=cand[0].stem
    N=len(fs);amp=math.radians(P.get('amp',cfg.get('amp',11)))
    # 위상: 그림에 이미 그려진 날개 움직임과 겹쳐 더 크게 오가도록 8가지 시작 위상 가운데 날개 오르내림(osc)이 가장 큰 것을 고른다
    best=None
    for k in range(8):
      ph=2*math.pi*k/8;o=[warp(f,P,amp*math.sin(2*math.pi*i/N+ph)) for i,f in enumerate(fs)];sc=osc(o,P)
      if best is None or sc>best[0]+1e-6:best=(sc,o,ph)
    out=best[1]
    if synth:  # 대기 4칸: 몸이 숨 쉬듯 1~2px 오르내림은 넣지 않는다(발 자리 그대로). 날개만.
      pass
    im=sheet_of(out);dst=OUT/folder/(name+'.webp');dst.parent.mkdir(parents=True,exist_ok=True)
    buf=io.BytesIO();im.save(buf,'WEBP',quality=82,method=5);by=buf.getvalue();dst.write_bytes(by)
    orig='assets/'+folder+'/'+(name+'.webp')
    made[v]={'path':'assets/r1466/'+folder+'/'+name+'.webp','n':N,'synth':synth,'orig':None if synth else orig}
    rows.append({'folder':folder,'view':v,'source':None if synth else orig,'sourceSha256':None if synth else hashlib.sha256((A/folder/(name+'.webp')).read_bytes()).hexdigest(),
      'synthFrom':orig.replace(name,'walk_side6') if synth else None,'path':made[v]['path'],'frames':N,'bytes':len(by),'sha256':hashlib.sha256(by).hexdigest(),'ampDeg':round(math.degrees(amp),1),'applied':True})
    if preview:
      pv=Path(preview);pv.mkdir(parents=True,exist_ok=True);g=[]
      for f in out:
        bg=Image.new('RGBA',(h,h),(60,60,60,255));bg.alpha_composite(Image.fromarray(f,'RGBA'));g.append(bg.convert('RGB').resize((256,256)))
      g[0].save(pv/(folder.replace('/','_')+'_'+v+'.gif'),save_all=True,append_images=g[1:],duration=140,loop=0)
  return made,rows
def main():
  pv=sys.argv[sys.argv.index('--preview')+1] if '--preview' in sys.argv else None;only=sys.argv[sys.argv.index('--only')+1].split(',') if '--only' in sys.argv else None
  table={};rows=[]
  for folder,cfg in W['mobs'].items():
    if only and not any(o in folder for o in only):continue
    made,r=build(folder,cfg,pv);rows+=r;table[folder]={v:{'path':m['path'],'n':m['n'],**({'synth':1} if m['synth'] else {})} for v,m in made.items()}
  if only:print(len(rows),'sheets (only)');return
  js=('// R1466 날갯짓 시트 표 — scripts/r1466-wing-flap.py 가 만든다(손으로 고치지 않는다). 열쇠 = 원본 시트 폴더(assets/ 아래).\n'
      '// mob-wingflap-r1466.js 가 R1377 방향 그림 표(enemies)에서 이 폴더 시트를 쓰는 몹의 walk_*/idle_side 경로를 이 시트로 바꾸고, 대기 시트가 없던 몹에는 idle_side 를 더한다.\n'
      'window.__STORYWORLD_WINGFLAP_R1466_DATA__='+json.dumps({'revision':'R1466','folders':table},ensure_ascii=False,separators=(',',':'))+';\n')
  (R/'client-source/mob-wingflap-r1466-data.js').write_text(js)
  (R/'r1466-wing-flap.json').write_text(json.dumps({'revision':'R1466','rows':rows},ensure_ascii=False,indent=1))
  print(len(rows),'sheets',sum(r['bytes'] for r in rows),'bytes')
if __name__=='__main__':main()
