# 구역 꾸밈 자료 만들기: Zone(id) 에 put·solid·line·decal·shade 로 적고 dump() 로 JS 자료를 만든다
import json,sys,math,random
sys.path.insert(0,'/tmp/w/bl')
GEO=json.load(open('/tmp/w/geo/all.json'))
class Zone:
    def __init__(s,id,look=None,cap=None,keep=(),plain=True):
        s.id=id;s.g=GEO[id];s.d={'props':[],'solid':[],'line':[],'decal':[],'shade':[],'wire':[],'lamp':[],'vig':[],'glow':[],'ribbon':[],'hand':[],'keep':list(keep),'plain':plain};s.look=look
        if cap is not None:s.d['cap']=cap
        s.cells={tuple(c) for c in s.g['cells']};s.R=s.g['rooms']
    def put(s,art,x,y,up=0,flip=False,sort=0,f=None):
        o={}
        if up:o['up']=round(up,1)
        if flip:o['flip']=1
        if sort:o['s']=round(sort,2)
        if f:o['f']=f
        s.d['props'].append([art,round(x,2),round(y,2)]+([o] if o else []));return s
    def lamp(s,art,x,y,r=3,c=(1,.70,.40),**k):
        """등 + 바닥 빛. art=None 이면 빛만"""
        if art:s.put(art,x,y,**k)
        s.d['lamp'].append([round(x,2),round(y,2),r,list(c)]);return s
    def hang(s,art,side,at,z,face=None):
        """벽에 건다: side n(북쪽 벽, at = x)·w(서쪽 벽, at = y), z = 아래 끝 높이(칸), face = 벽 면 좌표(없으면 첫 방)"""
        f=face if face is not None else s.R[0]['y' if side=='n' else 'x']+.12;x,y=(at,f) if side=='n' else (f,at);s.d['props'].append([art,round(x,2),round(y,2),{'up':round(z*41.64,1),'w':side}]);return s
    def solid(s,x0,y0,x1,y1): s.d['solid'].append([round(v,2) for v in(x0,y0,x1,y1)]);return s
    def line(s,color,w,a,pts,tip=0,n=6): s.d['line'].append([color,round(w,3),a,[round(v,2) for p in cr(pts,n) for v in p]]+([tip] if tip else []));return s
    def wire(s,x,y,color,w,a,L): s.d['wire'].append([round(x,2),round(y,2),color,w,a,[[round(v,2) for v in q] for q in L]]);return s
    def decal(s,path,x0,y0,x1,y1,**o): s.d['decal'].append([path,round(x0,2),round(y0,2),round(x1,2),round(y1,2)]+([o] if o else []));return s
    def shade(s,x0,y0,x1,y1,a=1): s.d['shade'].append([round(v,2) for v in(x0,y0,x1,y1)]+([a] if a!=1 else []));return s
    def vig(s,w=4.5,a=.62,rooms=None,**k):
        """방마다 벽 쪽 바닥을 어둡게. w = 번지는 너비(짧은 변의 45% 까지), k = {방 번호: (w, a)}"""
        for i,r in enumerate(s.R):
            if rooms is not None and i not in rooms: continue
            ww,aa=k.get('r%d'%i,(w,a));m=min(r['w'],r['h']);s.d['vig'].append([r['x'],r['y'],r['x']+r['w'],r['y']+r['h'],round(min(ww,m*.45),2),aa])
        return s
    def glow(s,x,y,rx,ry=None,c='#ffb070',a=.25): s.d['glow'].append([round(x,2),round(y,2),rx,ry or rx,c,a]);return s
    def ribbon(s,a,b,w=.09,tw=1.0,sag=.03,seed=None): s.d['ribbon'].append([round(v,2) for v in(*a,*b)]+[w,round(tw,2),sag,seed if seed is not None else len(s.d['ribbon'])]);return s
    def hand(s,x,y,z,r,side='n'): s.d['hand'].append([round(x,2),round(y,3),round(z,3),r]+(['w'] if side=='w' else []));return s
    def out(s): return {k:v for k,v in s.d.items() if v not in([],None)}
def cr(P,n):
    """캣멀-롬으로 부드럽게"""
    if len(P)<3 or n<=1:return P
    Q=[tuple(2*a-b for a,b in zip(P[0],P[1]))]+list(P)+[tuple(2*a-b for a,b in zip(P[-1],P[-2]))];o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            t=k/n;o.append(tuple(.5*(2*b_+(c_-a_)*t+(2*a_-5*b_+4*c_-d_)*t*t+(3*b_-a_-3*c_+d_)*t**3) for a_,b_,c_,d_ in zip(a,b,c,d)))
    o.append(P[-1]);return o
def dump(zones,packs,looks,path,shade=None,filt=None,base=True,known=None,chest=None):
    """base=True 면 첫 자료(엔진이 바로 읽는 것), 아니면 꾸러미로 덧붙인다"""
    D={'rev':'R1620-2','atlas':{},'art':{},'look':looks,'zone':{}}
    if shade:D['shade']=shade
    if filt:D['filter']=filt
    for p in packs:D['atlas'].update(p['atlas']);D['art'].update(p['art'])
    if chest:D['chest']=chest
    used={q[0] for z in zones for q in z.d['props']};miss=used-set(D['art'])-set(known or {});assert not miss,miss
    D['art']={k:v for k,v in D['art'].items() if k in used}
    for z in zones:D['zone'][z.id]=z.out()|({'look':z.look} if z.look else {})
    J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    note='// R1620 사몽·사몽역행 방 꾸밈 자료(자동 생성: r96/tools/r1620/sets/build.py). atlas = [경로, 가로, 세로, 게임 1px 당 그림 px], art = [묶음, x, y, 폭, 높이, 원점x, 원점y, 바닥 자리들], zone = 구역마다 놓는 것.'
    head='window.__STORYWORLD_SAMONG_SET_DATA_R1620__={rev:%s,shade:%s,filter:%s,chest:%s,'%(J(D['rev']),J(D.get('shade')),J(D.get('filter')),J(D.get('chest'))) if base else '(window.__STORYWORLD_SET_PACKS_R1620__=window.__STORYWORLD_SET_PACKS_R1620__||[]).push({'
    L=[note,head,'atlas:{'+','.join(J(k)+':'+J(v) for k,v in D['atlas'].items())+'},','art:{']+[J(k)+':'+J(v)+',' for k,v in D['art'].items()]+['},','look:{']+[J(k)+':'+J(v)+',' for k,v in D['look'].items()]+['},','zone:{']+[J(k)+':'+J(v)+',' for k,v in D['zone'].items()]+['}};' if base else '}});','']
    open(path,'w').write('\n'.join(L));print(path.rsplit('/',1)[1],len('\n'.join(L))//1024,'KB','art',len(D['art']),'zones',len(D['zone']))
