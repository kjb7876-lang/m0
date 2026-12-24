# 매단 등이 물건과 겹칠 때 가까운 빈 자리를 찾아 준다: python3 lampfix.py 묶음.js
import re,json,sys
for f in sys.argv[1:]:
    t=open(f).read();art={m[0]:json.loads(m[1]) for m in re.findall(r'^"([\w]+)":(\["[\w]+",.*\]),?$',t,re.M)}
    for m in re.finditer(r'^"(sz[\w-]+)":\{"props":',t,re.M):
        P=json.JSONDecoder().raw_decode(t[m.end():])[0]
        def box(n,x_,y_,o):
            a=art.get(n)
            if not a:return None
            x=(x_-y_)*34;y=(x_+y_)*17-o.get('up',0);w,h,ox,oy=[v/2 for v in a[3:7]];return(x-ox,y-oy,x-ox+w,y-oy+h)
        o=lambda p:p[3] if len(p)>3 and isinstance(p[3],dict) else {}
        R=[box(p[0],p[1],p[2],o(p)) for p in P if '_hang_' not in p[0]];R=[r for r in R if r]
        def hit(b): return sum(max(0,min(b[2],r[2])-max(b[0],r[0])+3)*max(0,min(b[3],r[3])-max(b[3]-24,r[1])+3) for r in R if min(b[2],r[2])-max(b[0],r[0])>-3 and min(b[3],r[3])-max(b[3]-24,r[1])>-3)
        for p in P:
            if '_hang_' not in p[0]:continue
            if not hit(box(p[0],p[1],p[2],o(p))):continue
            c=[(i*.2,j*.2) for i in range(-14,15) for j in range(-14,15)];c.sort(key=lambda d:d[0]**2+d[1]**2)
            g=next(((round(p[1]+a,1),round(p[2]+b,1)) for a,b in c if not hit(box(p[0],p[1]+a,p[2]+b,o(p)))),None);print(m[1],p[0],p[1:3],'→',g)
