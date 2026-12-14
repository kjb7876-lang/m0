"""Same-vertex contact travel in the world plane. Both samples must be within 10mm of the floor."""
import sys,math,json,pathlib,statistics
def measures(file):
 rows=json.load(open(file));fps=int(file.name.split('-')[0])
 out=[]
 for s in [1,2,3,4]:
  start=next(r['i'] for r in rows if r['seg']==s)
  m={'sum':0,'frames':0,'peak':0,'up':0,'down':0,'air':0,'maxY':0,'yaw':0,'rot':0,'at':0}
  for i in range(start,start+round(.4*fps)):
   a,b=rows[i-1:i+1]
   v=[x*1000 for x in b['slip'] if x!=None]
   m['sum']+=sum(v);m['frames']+=len(v);m['peak']=max([m['peak']]+v)
   y=min(b['lo'])*1000
   if y<-2:m['down']+=1
   if y>10:m['air']+=1
   if y-b['flight']*1000>2:m['up']+=1
   dy=1000*abs(b['pos'][1]-a['pos'][1])
   if dy>m['maxY']:m['maxY']=dy;m['at']=i
   m['yaw']=max(m['yaw'],abs(b['yaw']-a['yaw'])*180/math.pi)
   m['rot']=max(m['rot'],math.degrees(2*math.acos(min(1,abs(sum(x*y for x,y in zip(a['rot'],b['rot'])))))))
  out.append(m)
 return out
if __name__=='__main__':
 for d in sys.argv[1:]:
  print(d,'  travel mm / contact pairs / peak mm / high low air / max pelvis Y(mm) / frame / angle(deg)')
  folder=pathlib.Path(d)
  for fps in (30,60):
   for f in sorted(folder.glob(str(fps)+'-*.json')):
    r=measures(f)
    if f.stem.endswith('-0'):
     for s,m in enumerate(r):print(fps,s+1,*(round(m[k],1) for k in ('sum','frames','peak','up','down','air','maxY','at','rot')))
    else:print(f.stem,round(sum(m['sum'] for m in r)),sum(m['frames'] for m in r),round(max(m['peak'] for m in r)))
