# R3952 붉은 하이힐 칼날 겉칠 색 검사: 모델 안 그림과 새 겉칠을 같은 자리끼리 잰다. numpy 없이 Pillow 만 쓴다.
import io,json,re,struct,sys,colorsys
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parents[2];S=(R/'client-source/mob-3d-hf-r1410.js').read_text(encoding='utf8')
bad=0;n=0
def ok(c,m,x=''):
    global bad,n;n+=1
    if not c:bad+=1;print('FAIL',m,x)
row=re.search(r'^\s*heelBlade:\{.*$',S,re.M).group(0);d=(R/'runtime-text'/re.search(r"glb:'([^']+)'",row).group(1)).read_bytes()
k=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+k]);b=d[28+k:];v=j['bufferViews'][j['images'][0]['bufferView']];o=v.get('byteOffset',0)
old=Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB');m=re.search(r"paint:'([^']+)'",row)
new=Image.open(R/'runtime-text'/m.group(1)).convert('RGB') if m and (R/'runtime-text'/m.group(1)).exists() else old
ok(new.size==old.size,'크기가 같다',new.size)
box=lambda im,q:list(im.crop(q).resize((64,64),Image.BOX).convert('RGB').tobytes())
px=lambda im,q:[tuple(t[i:i+3]) for t in [box(im,q)] for i in range(0,len(t),3)]
def red(p):h,s,l=colorsys.rgb_to_hsv(*[c/255 for c in p]);return (h<.045 or h>.93) and s>.55
share=lambda im,q:sum(map(red,px(im,q)))/4096
lum=lambda p:.3*p[0]+.59*p[1]+.11*p[2]
BODY=(0,40,452,940);IN=(560,20,780,500);RIM=(452,0,554,540);TOE=(785,0,1393,372);TIP=(1461,0,1601,372)
ok(share(new,BODY)>=.85,'구두 가죽이 붉다(85% 이상)',round(share(new,BODY),2))
ok(share(new,IN)>=.8,'구두 안쪽도 붉은 기가 돈다',round(share(new,IN),2))
avg=lambda im,q:[sum(p[i] for p in px(im,q))/4096 for i in range(3)]
a=avg(new,BODY);ok(a[0]>=95 and a[0]>4*a[1],'진홍이다(검붉어 보이지 않을 만큼 밝다)',[round(x) for x in a]);ok(a[0]<=190,'형광처럼 뜨지 않는다',round(a[0]))
g=avg(new,RIM);ok(g[0]>g[1]>g[2] and g[0]-g[2]>40,'테는 낡은 금빛',[round(x) for x in g])
def half(q,low):x0,y0,x1,y1=q;h=(y0+y1)//2;return (x0,h+60,x1,y1) if low else (x0,y0,x1,y0+60)
t=share(new,half(TOE,1));ok(t<.1,'앞코 칼끝은 강철이다',round(t,2));t=share(new,half(TOE,0));ok(t>.4,'칼날 뿌리에 핏빛이 스민다',round(t,2))
# 결이 살아 있다: 원래 그림에서 밝은 자리가 새 그림에서도 밝다(순서 상관)
P,Q=[lum(p) for p in px(old,BODY)],[lum(p) for p in px(new,BODY)];rk=lambda a:{i:r for r,i in enumerate(sorted(range(len(a)),key=a.__getitem__))};x,y=rk(P),rk(Q);N=len(P);c=1-6*sum((x[i]-y[i])**2 for i in range(N))/(N*(N*N-1));ok(c>.9,'가죽 결이 그대로다',round(c,3))
# 입체 모델을 받는 동안 잠깐 서는 옆모습 그림도 같은 색이다: 모양(투명도)은 그대로, 어두운 가죽만 붉다
D=(R/'client-source/mob-2d-r1395-data.js').read_text(encoding='utf8');i=D.index('"b05-a1@ep1b05"');P2=re.findall(r'"path":"([^"]+)"',D[i:D.index('"game"',i)]);ok(len(P2)==6,'그림 여섯 장',len(P2))
for p in P2:
    f=R/'runtime-text'/p;a=R/'runtime-text/assets/r1395/069-ep1b05-crimson-heel-blades'/f.name
    if not f.exists():ok(False,'그림이 있다',p);continue
    N,O=Image.open(f).convert('RGBA'),Image.open(a).convert('RGBA');ok(N.size==O.size,'크기 같음 '+f.name);hist=lambda im:[1 if v>127 else 0 for v in im.getchannel('A').resize((N.width//4,N.height//4),Image.NEAREST).tobytes()];A,B=hist(N),hist(O);ok(sum(x!=y for x,y in zip(A,B))<=len(A)*.0005,'모양 그대로 '+f.name)
    q=lambda im:[t for t in zip(*[iter(im.resize((N.width//4,N.height//4),Image.NEAREST).tobytes())]*4)];n0,o0=q(N),q(O);k=[(x,y) for x,y in zip(n0,o0) if y[3]>200 and 12<lum(y)<70];r=sum(red(x[:3]) for x,_ in k)/max(1,len(k));ok(r>=.85,'어두운 가죽이 붉다 '+f.name,round(r,2))
print(f'FAIL {bad} / {n}' if bad else f'PASS {n}');sys.exit(bool(bad))
