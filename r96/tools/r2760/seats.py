#!/usr/bin/env python3
"""R2760: 앞벽에 묻힌 물건의 새 자리를 자료에 넣는다.
쓰는 법: python3 seats.py <본편 결과.jsonl> <사몽 결과.jsonl>
결과 줄은 qa/r2760/seats-page.js 의 solve() 가 지역마다 낸 것: {"z":지역,"r":[{"id","i","art","v"(가린 몫),"to":[x,y(,뒤집기)]|없음}…]}
 · 본편과 r1740 꼴 구역: story-set-r1740-seats.js 의 seat 줄을 고친다(있던 순번은 새 값으로, 나머지는 그대로).
 · 사몽 r1620 구역: samong-seats-r2760.js 를 새로 쓴다(원래 자료 묶음은 그대로).
규칙: 안뜰·우물 속 물건(free)은 건드리지 않는다. 새 자리가 없으면 60% 넘게 묻힌 것만 뺀다(0). 줄로 이어지는 울타리·생울타리·건물 앞면은 하나만 옮기면 줄이 끊기므로 옮기지 않고 같은 규칙으로 뺀다."""
import json,re,sys,glob,os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','client-source')
# 옮기지 않는 것: 빈자리로 구석 상자가 들어와 다른 물건에 닿는 것, 극장 의자 줄(R1748 줄 간격), 바닥 선의 끝을 물고 있는 고리, 옮기면 지하도 길목이 좁아지는 세면대
KEEP={('sz115-RC-2',20),('ep1b05',76),('ep1b05',78),('cult04',31),('murder04',25)}
# 손으로 정한 자리: 쉼터의 미카엘라 자리(17.4,14)와 입구(15,19) 둘레를 비운다(두 의자는 나란히). 0 = 뺌(restU2 11번 등불은 통째로 묻혔고 보이는 새 자리가 길을 좁힌다)
HAND={('restLast3',24):[18.9,15.5],('restLast3',25):[18.9,16.5],('restU2',11):0}
LINE=re.compile(r'fence|hedge|facade|rail\d|dobokline')
def data():
    out={}
    for f in sorted(glob.glob(ROOT+'/story-set-r1740-*.js')+glob.glob(ROOT+'/samong-set-r16*.js')):
        for m in re.finditer(r'(?m)^"?([\w-]+)"?:(\{"props".*\}),?\s*$',open(f,encoding='utf8').read()):
            try:o=json.loads(m.group(2))
            except ValueError:continue
            out.setdefault(m.group(1),o)
    return out
def num(v):return ('%g'%round(v,2))
def show(t):return '0' if t==0 else '['+','.join(num(v) for v in t)+']'
def main(story,dream):
    D=data();got={};log=[]
    for f in(story,dream):
        for l in open(f,encoding='utf8'):
            d=json.loads(l)
            if isinstance(d['r'],str):sys.exit(d['z']+': '+d['r'])
            for o in d['r']:
                if not re.match(r'r(1740|1620):',o.get('id','')):continue
                q=D[d['z']]['props'][o['i']]
                if len(q)>3 and q[3] and q[3].get('free'):log.append((d['z'],o['i'],q[0],'안뜰'));continue
                if(d['z'],o['i'])in KEEP:log.append((d['z'],o['i'],q[0],'상자 자리'));continue
                line=LINE.search(o['art'].split('/')[-1]);t=None if line else HAND.get((d['z'],o['i']),o.get('to'))
                if not t:
                    if o['v']<.6:log.append((d['z'],o['i'],q[0],'그대로 %.2f'%o['v']));continue
                    t=0
                got.setdefault((o['id'].split(':')[0],d['z']),{})[o['i']]=t
    p=ROOT+'/story-set-r1740-seats.js';s=open(p,encoding='utf8').read();n=[0,0]
    for(kind,z),T in got.items():
        if kind!='r1740':continue
        m=re.search(r'(?m)^"'+re.escape(z)+r'":\{(.*)\},$',s);old={}
        if m:
            for a,b in re.findall(r'(\d+):(0|\[[^\]]*\])',m.group(1)):old[int(a)]=0 if b=='0' else json.loads(b)
        for i,t in T.items():
            if t and len(t)<3 and old.get(i) and len(old[i])>2:t=t+[old[i][2]]
            old[i]=t;n[t==0]+=1
        row='"'+z+'":{'+','.join('%d:%s'%(i,show(t)) for i,t in old.items())+'},'
        s=s[:m.start()]+row+s[m.end():] if m else s.replace('\n},\n});','\n'+row+'\n},\n});')
    note='// R2760: 전 맵을 다시 재어 30% 넘게 묻힌 물건을 더 옮겼다(tools/r2760/seats.py).\n'
    if note not in s:s=s.replace('(window.__STORYWORLD_STORY_SET_PACKS_R1740__',note+'(window.__STORYWORLD_STORY_SET_PACKS_R1740__',1)
    open(p,'w',encoding='utf8').write(s);print('본편 옮김 %d, 뺌 %d'%tuple(n))
    rows=[];n=[0,0]
    for(kind,z),T in sorted(got.items()):
        if kind!='r1620':continue
        for t in T.values():n[t==0]+=1
        rows.append('"'+z+'":{'+','.join('%d:%s'%(i,show(t)) for i,t in sorted(T.items()))+'},')
    open(ROOT+'/samong-seats-r2760.js','w',encoding='utf8').write('''// R2760 사몽·사몽역행에서 앞벽에 묻혀 보이지 않던 물건의 새 자리(tools/r2760/seats.py 가 만든다: 가리는 몫을 화면에서 잼). seat[구역]={자료 순번: [x, y(, 좌우 뒤집기)] | 0}.
//  0 = 60% 넘게 벽 뒤에 묻혀 있고 둘레에도 놓을 자리가 없는 것: 그림과 막힘을 뺀다(등불이면 빛은 그 자리에 남는다). 원래 자료(samong-set-r16NN)는 그대로 두고 samong-set-r1620 이 읽을 때 겹친다.
(window.__STORYWORLD_SET_PACKS_R1620__||(window.__STORYWORLD_SET_PACKS_R1620__=[])).push({
seat:{
'''+'\n'.join(rows)+'''
},
});
''');print('사몽 옮김 %d, 뺌 %d'%tuple(n))
    for l in log:print(*l)
if __name__=='__main__':main(*sys.argv[1:])
