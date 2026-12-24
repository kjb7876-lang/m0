# 매단 등의 갓이 다른 조형물과 화면에서 붙어 보이는 자리를 찾는다: python3 lampover.py 묶음.js …
import re,json,sys
for f in sys.argv[1:]:
    t=open(f).read();art={m[0]:json.loads(m[1]) for m in re.findall(r'^"([\w]+)":(\["[\w]+",.*\]),?$',t,re.M)}
    for m in re.finditer(r'^"(sz[\w-]+)":\{"props":(\[.*?\]\]),"',t,re.M):
        zid=m[1]
        try: P=json.loads(m[2])
        except Exception:
            d=json.JSONDecoder().raw_decode(t[m.start(2):])[0];P=d
        R=[]
        for p in P:
            a=art.get(p[0])
            if not a: continue
            o=p[3] if len(p)>3 and isinstance(p[3],dict) else {};x=(p[1]-p[2])*34;y=(p[1]+p[2])*17-o.get('up',0);w,h,ox,oy=[v/2 for v in a[3:7]];R.append((p[0],p[1],p[2],x-ox,y-oy,x-ox+w,y-oy+h))
        for a in R:
            if '_hang_' not in a[0]: continue
            hx0,hy0,hx1,hy1=a[3],a[6]-24,a[5],a[6]
            for b in R:
                if b is a or '_hang_' in b[0]: continue
                w=min(hx1,b[5])-max(hx0,b[3]);h=min(hy1,b[6])-max(hy0,b[4])
                if w>-4 and h>2 and b[6]-b[4]>34: print(zid,a[0],a[1:3],'↔',b[0],b[1:3],'%.0f×%.0f'%(w,h))
