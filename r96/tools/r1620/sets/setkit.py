# 구역 꾸밈 자료 만들기: Zone(id) 에 put·solid·line·decal·shade 로 적고 dump() 로 JS 자료를 만든다
import json,sys,math,random
sys.path.insert(0,'/tmp/w/bl')
GEO=json.load(open('/tmp/w/geo/all.json'))
class Zone:
    def __init__(s,id,look=None,cap=None,keep=(),plain=True):
        s.id=id;s.g=GEO[id];s.d={'props':[],'solid':[],'line':[],'decal':[],'shade':[],'wire':[],'lamp':[],'keep':list(keep),'plain':plain};s.look=look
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
def dump(zones,packs,looks,path,shade=None,filt=None):
    D={'rev':'R1620-1','atlas':{},'art':{},'look':looks,'zone':{}}
    if shade:D['shade']=shade
    if filt:D['filter']=filt
    for p in packs:D['atlas'].update(p['atlas']);D['art'].update(p['art'])
    used={q[0] for z in zones for q in z.d['props']};miss=used-set(D['art']);assert not miss,miss
    D['art']={k:v for k,v in D['art'].items() if k in used}
    for z in zones:D['zone'][z.id]=z.out()|({'look':z.look} if z.look else {})
    J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
    L=['// R1620 사몽·사몽역행 방 꾸밈 자료(자동 생성: r96/tools/r1620/sets/build.py). atlas = [경로, 가로, 세로, 게임 1px 당 그림 px], art = [묶음, x, y, 폭, 높이, 원점x, 원점y, 바닥 자리들], zone = 구역마다 놓는 것.','window.__STORYWORLD_SAMONG_SET_DATA_R1620__={rev:%s,shade:%s,filter:%s,'%(J(D['rev']),J(D.get('shade')),J(D.get('filter'))),'atlas:{'+','.join(J(k)+':'+J(v) for k,v in D['atlas'].items())+'},','art:{']+[J(k)+':'+J(v)+',' for k,v in D['art'].items()]+['},','look:{']+[J(k)+':'+J(v)+',' for k,v in D['look'].items()]+['},','zone:{']+[J(k)+':'+J(v)+',' for k,v in D['zone'].items()]+['}};','']
    open(path,'w').write('\n'.join(L));print('data',len('\n'.join(L))//1024,'KB','art',len(D['art']),'zones',len(D['zone']))
