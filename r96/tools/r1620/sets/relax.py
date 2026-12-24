# 앞벽에 가린 물건을 방 안쪽(북·서쪽)으로 옮긴다: 붙어 선 것끼리 한 덩어리로, 가장 적게 움직이는 빈자리로
import math,sys
from functools import lru_cache
from PIL import Image
from setkit import meta
Zk=41.64
@lru_cache(None)
def pts(art):
    """그림의 불투명한 점들(발밑 기준 화면 칸)"""
    im=Image.open('/tmp/w/bl/fin/%s.png'%art).convert('RGBA');import json;m=json.load(open('/tmp/w/bl/fin/%s.json'%art));a=im.getchannel('A').load();w,h=im.size;k=m['k'];s=max(2,int(k*3))
    return [((x-m['ox'])/k,(m['oy']-y)/k) for y in range(0,h,s) for x in range(0,w,s) if a[x,y]>=128]
def walls(z): return [(x-w/2,y-d/2,x+w/2,y+d/2,h) for x,y,w,d,h,*_ in z.g['walls']]
def cover(W,art,x,y,up=0):
    """앞벽이 가리는 비율"""
    N=[q for q in W if (q[1]>=y-.02 and q[1]-y<4.2) or (q[0]>=x-.02 and q[0]-x<4.2)];P=pts(art);c=0
    for u,v in P:
        v+=up
        for q in N:
            if q[1]>=y-.02:
                f=q[1];X=f+x-y+u/34;zz=(2*(f-y)+u/34)*17/Zk+v/Zk
                if q[0]<=X<=q[2] and 0<=zz<=q[4]: c+=1;break
            if q[0]>=x-.02:
                f=q[0];Y=f-x+y-u/34;zz=(2*(f-x)-u/34)*17/Zk+v/Zk
                if q[1]<=Y<=q[3] and 0<=zz<=q[4]: c+=1;break
    return c/max(1,len(P))
def relax(z,K=(),fix=(),lim=.27,log=True,tie=.10,bur=.08):
    W=walls(z);D=z.d;C=z.cells;keep=list(K)+[];M=marks(z.id)
    allp=[i for i,q in enumerate(D['props']) if not (len(q)>3 and 'w' in q[3]) and '_hang_' not in q[0]];free=[i for i in allp if not any(f in D['props'][i][0] for f in fix)]
    up=lambda q:(q[3].get('up',0) if len(q)>3 else 0)
    sol={}   # 물건 → 막는 자리
    for i in allp:
        q=D['props'][i];a,b,c,d,_=meta(q[0])
        for j,s in enumerate(D['solid']):
            if j not in sol.values() and abs((s[0]+s[2])/2-(q[1]+(a+b)/2))<.12 and abs((s[1]+s[3])/2-(q[2]+(c+d)/2))<.12: sol[i]=j;break
    box=lambda i,dx=0,dy=0:(lambda q,m:(q[1]+m[0]+dx,q[2]+m[2]+dy,q[1]+m[1]+dx,q[2]+m[3]+dy))(D['props'][i],meta(D['props'][i][0]))
    near=lambda a,b,g:a[0]<b[2]+g and b[0]<a[2]+g and a[1]<b[3]+g and b[1]<a[3]+g
    # 뒷벽 면에 살짝 파묻힌 벽가 물건은 앞으로 조금 당긴다
    for i in allp:
        q=D['props'][i];k={'_n':2,'_w':1}.get(q[0][-2:]);
        if not k: continue
        for t in range(4):
            if bury(W,q[0],q[1],q[2],up(q))<=bur: break
            q[k]=round(q[k]+.08,2)
            if i in sol: s=D['solid'][sol[i]];s[k-1]=round(s[k-1]+.08,2);s[k+1]=round(s[k+1]+.08,2)
    grp=[];seen=set()
    for i in free:
        if i in seen: continue
        g=[i];seen.add(i)
        for t in g:
            for j in free:
                if j not in seen and near(box(t),box(j),tie): g.append(j);seen.add(j)
        grp.append(g)
    room=lambda x,y:next((r for r in z.R if r['x']<=x<=r['x']+r['w'] and r['y']<=y<=r['y']+r['h']),None);moved=[];lost=[]
    fs={sol[i] for i in free if i in sol};fixed=[s for j,s in enumerate(D['solid']) if j not in fs]
    for g in grp:
        h=max(cover(W,D['props'][i][0],D['props'][i][1],D['props'][i][2],up(D['props'][i])) for i in g)
        if h<=lim and not any(b[0]<mx+r_ and b[2]>mx-r_ and b[1]<my+r_ and b[3]>my-r_ for b in map(box,g) for mx,my,r_ in M if any(i in sol for i in g)): continue
        cx=sum(D['props'][i][1] for i in g)/len(g);cy=sum(D['props'][i][2] for i in g)/len(g);r=room(cx,cy)
        if not r: continue
        oth=fixed+[box(j) for gg in grp if gg is not g for j in gg];maze=r['w']<=6.1 and r['h']<=6.1;T=[];q=D['props'][g[0]];b=box(g[0]);stick='y' if len(g)==1 and q[0].endswith('_n') and b[1]<r['y']+.45 else 'x' if len(g)==1 and q[0].endswith('_w') and b[0]<r['x']+.45 else ''   # 벽에 붙은 것은 벽을 따라서만
        n=15
        for ix in range(-20,13):
            for iy in range(-20,13):
                dx,dy=ix*.3,iy*.3;e=math.hypot(dx,dy)
                if e<=6 and not(stick=='y' and iy) and not(stick=='x' and ix): T.append((e,dx,dy))
        for e,dx,dy in sorted(T):
            B=[box(i,dx,dy) for i in g]
            if not stick and any(b[0]<r['x']+.18 or b[1]<r['y']+.18 for b in B): continue
            if any( b[2]>r['x']+r['w']-.2 or b[3]>r['y']+r['h']-.2 for b in B): continue
            if any(near(b,s,.12) for b in B for s in oth): continue
            if any(b[0]<mx+r_+.05 and b[2]>mx-r_-.05 and b[1]<my+r_+.05 and b[3]>my-r_-.05 for b in B for mx,my,r_ in M): continue
            if any(math.hypot(max(b[0]-kx,0,kx-b[2]),max(b[1]-ky,0,ky-b[3]))<kr for b in B for kx,ky,kr in keep): continue
            if maze and any(lane(C,r,b) for b in B): continue
            if max(cover(W,D['props'][i][0],D['props'][i][1]+dx,D['props'][i][2]+dy,up(D['props'][i])) for i in g)<=lim-.02: break
        else:
            lost.append([(D['props'][i][0],D['props'][i][1],D['props'][i][2]) for i in g]);
            for i in g: D['props'][i]=None
            for i in g:
                if i in sol: D['solid'][sol[i]]=None
            g.clear();continue
        for i in g:
            q=D['props'][i];ox,oy=q[1],q[2];q[1]=round(q[1]+dx,2);q[2]=round(q[2]+dy,2)
            if i in sol: s=D['solid'][sol[i]];s[:]=[round(v+(dx if k%2==0 else dy),2) for k,v in enumerate(s)]
        for L in(D['glow'],D['lamp']):
            for q in L:
                if math.hypot(q[0]-cx,q[1]-cy)<1.2 and room(q[0]+dx,q[1]+dy) is r: q[0]=round(q[0]+dx,2);q[1]=round(q[1]+dy,2)
        moved.append((D['props'][g[0]][0],round(dx,1),round(dy,1)))
    D['props']=[q for q in D['props'] if q];D['solid']=[s for s in D['solid'] if s]
    if log: print(z.id,'옮김',len(moved),'뺌',len(lost),[l[0] for l in lost][:12])
    return z
def lane(C,r,b):
    """미로 방: 문마다 가운데로 이어지는 두 칸 폭 길은 비운다"""
    x,y=r['x'],r['y'];L=[]
    if (x+3,y-1) in C: L.append((x+2.1,y,x+3.9,y+3))
    if (x+3,y+6) in C: L.append((x+2.1,y+3,x+3.9,y+6))
    if (x-1,y+3) in C: L.append((x,y+2.1,x+3,y+3.9))
    if (x+6,y+3) in C: L.append((x+3,y+2.1,x+6,y+3.9))
    return any(b[0]<q[2] and q[0]<b[2] and b[1]<q[3] and q[1]<b[3] for q in L)
_c=None
def marks(id):
    """입구·출구·단서·상자·기억 조각·구석 상자 자리(marks4.cjs 가 엔진 자료로 계산해 둔 것)"""
    global _c
    if _c is None:
        import json;_c=json.load(open('/tmp/w/sets/.marks4.json'))
    return _c.get(id,[])
def bury(W,art,x,y,up=0):
    """뒷벽 속에 묻히는 비율"""
    B=[q for q in W if (q[3]<=y+.02 and y-q[3]<2.2) or (q[2]<=x+.02 and x-q[2]<2.2)];P=pts(art);c=0;da=(x+y)*.61237
    for u,v in P:
        v+=up
        for q in B:
            if q[3]<=y+.02:
                f=q[3];X=f+x-y+u/34;zz=(2*(f-y)+u/34)*17/Zk+v/Zk
                if q[0]<=X<=q[2] and 0<=zz<=q[4] and (X+f)*.61237+zz*.5>da+.03: c+=1;break
            if q[2]<=x+.02:
                f=q[2];Y=f-x+y-u/34;zz=(2*(f-x)-u/34)*17/Zk+v/Zk
                if q[1]<=Y<=q[3] and 0<=zz<=q[4] and (Y+f)*.61237+zz*.5>da+.03: c+=1;break
    return c/max(1,len(P))
