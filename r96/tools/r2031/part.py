# 통과한 몹만 병합 묶음 위 가지에 옮긴다: python3 part.py <저장소> R2031 R2034 ...
import sys,re,subprocess,shutil,os
D=sys.argv[1];RS=sys.argv[2:];SRC='/home/user/m0';H=lambda p:open(SRC+'/'+p,encoding='utf8').read()
p='r96/client-source/mob-3d-hf-r1410.js';h=H(p);s=open(D+'/'+p,encoding='utf8').read()
rows=[];PX={'R2031':216,'R2034':180,'R2036':215,'R2046':208}# 심사 때 화면 크기와 같게 잰 값
for r in RS:
    ln=[l for l in h.split('\n') if re.search(r'\}\,// '+r+r'\b',l)];assert len(ln)==1,(r,ln);l=re.sub(r',fit:[\d.]+','',ln[0])
    k=re.match(r'\s*(\w+):',l)[1];l=l if ',px:' in l else re.sub(r'(turn:\d+)',r'\1,px:%d'%PX.get(r,200),l,1);rows.append((r,k,l))
    s=re.sub(r'^ '+k+r':\{.*\n','',s,flags=re.M)
    if 1:s=s.replace('\n};// NEW3D 끝','\n'+l+'\n};// NEW3D 끝',1)
def R(a,b):
    global s
    if b in s:return
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
R("/* R1808·R1809 */for(const id in NEW3D)RIM[id]=RIM.rootTracker;","/* R1808·R1809 */\n"+[l for l in h.split('\n') if l.startswith('// R2032~: 테의')][0]+"\n"+[l for l in h.split('\n') if l.startswith('const SOFT_RIM=')][0])
fl=[l for l in h.split('\n') if l.startswith('// R2046: 한 손만') or l.startswith('const flipped=')];assert len(fl)==2
if 'const flipped=' not in s:
    i=s.index('function applyEye(i,r){');s=s[:i]+'\n'.join(fl)+'\n'+s[i:]
R("q.matrix.fromArray(m).multiply(q.userData.r1791Base);","q.matrix.fromArray(m);if(i.flip)q.matrix.scale(new T.Vector3(-1,1,1));q.matrix.multiply(q.userData.r1791Base);") if "q.matrix.fromArray(m).multiply(" in s else None
s=s.replace('eyeMatrix,turn,artScale','eyeMatrix,turn,flipped,artScale',1) if 'turn,flipped,artScale' not in s else s
open(D+'/'+p,'w',encoding='utf8').write(s)
p='r96/client-source/mob3d-master-r1396.js';h=H(p);s=open(D+'/'+p,encoding='utf8').read()
for r,k,_ in rows:
    l=[l for l in h.split('\n') if l.startswith("EXTRA['r1410:"+k+"']")];assert len(l)==1,(k,l)
    if l[0] not in s:
        i=s.index('const TABLE=Object.assign({},EXTRA');s=s[:i]+l[0]+'\n'+s[i:]
open(D+'/'+p,'w',encoding='utf8').write(s)
for r,k,l in rows:
    q='r96/qa/'+r.lower();shutil.copytree(SRC+'/'+q,D+'/'+q,dirs_exist_ok=True)
    g=re.search(r"glb:'([^']+)'",l)[1];d=D+'/r96/runtime-text/'+g;os.makedirs(os.path.dirname(d),exist_ok=True);shutil.copy(SRC+'/r96/runtime-text/'+g,d);print(r,k,g)
# 옛 3D 비켜 주기(OWN), 공용 검사의 테·거울 줄, CI 줄, 만든 원본
p='r96/client-source/mob-3d-hf-r1410.js';s=open(D+'/'+p,encoding='utf8').read()
a=" i.g.rotation.y=Number.isFinite(i.yaw)?i.yaw+turn(i.kind,i.yaw):0;"
if 'i.flip=flipped(' not in s:assert s.count(a)==1;s=s.replace(a,a+"i.flip=flipped(i.kind,i.yaw,i.flip);")
open(D+'/'+p,'w',encoding='utf8').write(s)
for o in '1316 1317 1322 1322c 1329 1330 1343 1382'.split():
    p='r96/client-source/mob-3d-r%s.js'%o;f=lambda t:re.search(r'^const OWN=\{(.*?)\};',t,re.M);h=f(H(p));s=open(D+'/'+p,encoding='utf8').read();m=f(s)
    if not h:continue
    assert m,p;have=m[1]
    for q in re.findall(r"\w+:'\w+'",h[1]):
        if q.split("'")[1] in [k for _,k,_ in rows] and q not in have:have=(have+',' if have else '')+q
    if have!=m[1]:s=s[:m.start(1)]+have+s[m.end(1):];open(D+'/'+p,'w',encoding='utf8').write(s);print('OWN',o,have)
p='r96/qa/mob3d/lib.cjs';h=H(p);s=open(D+'/'+p,encoding='utf8').read()
if 'S.mirror' not in s:
    s=s.replace('const settle=()=>','const C0=Math.PI/4,settle=()=>',1);L=h.split('\n');i=[n for n,l in enumerate(L) if '부드러운 테(R2032~)' in l][0]
    old=[l for l in s.split('\n') if "'바깥 테');" in l and 'eq(JSON.stringify(A.shells(S.kind))' in l];assert len(old)==1;s=s.replace(old[0],'\n'.join(L[i:i+3]),1)
open(D+'/'+p,'w',encoding='utf8').write(s)
# 2D 로 잠긴 네 지역을 여는 표(R2038~)
if any("OPEN2D['r1410:"+k+"']" in H('r96/client-source/mob3d-master-r1396.js') for _,k,_ in rows):
    p='r96/client-source/mob3d-master-r1396.js';h=H(p).split('\n');s=open(D+'/'+p,encoding='utf8').read()
    L=lambda t:[l for l in h if l.startswith(t)][0]
    if 'const OPEN2D=' not in s:
        s=s.replace('const EXTRA={',L('// R2038(사용자')+'\n'+L('const OPEN2D=')+'\nconst EXTRA={',1)
        s=s.replace('function decide(tag,kid){',L('const opened=')+'\nfunction decide(tag,kid){',1)
        for a,b in [("return allowed()&&(TABLE[","return opened(tag,kid)||allowed()&&(TABLE["),("return allowed()&&HAS3D.has(tag);","return opened(tag)||allowed()&&HAS3D.has(tag);"),("use,active,decide,survival3d","use,active,decide,opened,survival3d"),("const only2d=()=>LOCK2D.has(zone())&&!survival();",L('const only2d=')+'\n'+L('const partly2d=')),("다른 지역에서 3D로 바뀌어요',5);else{","다른 지역에서 3D로 바뀌어요',5);else if(partly2d())say('이 지역은 새로 만든 몹만 3D예요. 나머지는 2D로만 나와요',5);else{"),("한약과 불면귀는 2D 그대로입니다","한약과 불면귀에서는 새 3D 가 있는 몹만 입체이고 나머지는 2D 그대로입니다")]:
            assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
    for r,k,_ in rows:
        l=[l for l in h if l.startswith("OPEN2D['r1410:"+k+"']")]
        if l and l[0] not in s:i=s.index('const TABLE=Object.assign({},EXTRA');s=s[:i]+l[0]+'\n'+s[i:]
    open(D+'/'+p,'w',encoding='utf8').write(s)
    p='r96/client-source/mob-3d-hf-r1410.js';h=H(p).split('\n');s=open(D+'/'+p,encoding='utf8').read()
    if "opened?.('r1410')" not in s:
        o=[l for l in s.split('\n') if l.startswith('const inStory=')][0];s=s.replace(o,L('const inStory='));o=[l for l in s.split('\n') if l.startswith('// 불면귀 마을(last302')][0];s=s.replace(o,L('// 불면귀 마을(last302'))
        open(D+'/'+p,'w',encoding='utf8').write(s)
    p='r96/qa/mob3d/lib.cjs';h=H(p).split('\n');s=open(D+'/'+p,encoding='utf8').read()
    if 'S.locked' not in s:
        a="{const q=await run({room:home()},{name:nm},'assets/m/other.webp');eq(q.kind,k,'회귀 '+nm)";assert s.count(a)==1;s=s.replace(a,a.replace('room:home()',"room:S.locked?room0('u203'):home()"))
        i=s.index(' // ② 표');s=s[:i]+'\n'.join(l for l in h if '2D 로 잠긴 지역(R1396 LOCK2D)' in l or l.startswith(' if(S.locked)'))+'\n'+s[i:];s=s.replace('low?:바닥 허용,','low?:바닥 허용, locked?:2D 로 잠긴 지역(R1396)에서 따로 연 몹,',1)
        open(D+'/'+p,'w',encoding='utf8').write(s)
