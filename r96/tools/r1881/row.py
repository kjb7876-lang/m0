"""row.py <spec> [check] : spec 의 GAMEROW 로 게임 표(boss3d-kinds-c.js)와 검사 표(qa/r1591/kinds/c.cjs)에 자기 줄을 더하거나 고친다. check 를 주면 검사 줄만(먼저 실패를 보려고)
GAMEROW=dict(kid=, file=모델 이름, size='정규식', art=검사용 원화, old='r1322:key' 또는 없음, box=6, …) — tab 은 부별 표(c = 3~5부, d = 6~8부 …), back 은 뒤 그림으로 넘어가는 각도(없으면 112), big 은 큰 공격의 {보기:[준비 칸, 닿는 칸]}, fit 은 fit.py 가 잰 값, 다리가 있으면 feet"""
import sys,os,re,subprocess,importlib
sys.path.insert(0,'/tmp/bk')
R=os.environ.get('SWROOT','/home/user/m0')+'/r96/';sp=sys.argv[1];M=importlib.import_module('spec.'+sp);g=dict(M.GAMEROW);kid=g['kid'];name=getattr(M,'GAME',M.NAME);leg=any('LR' in j for j in M.J.values()) and not getattr(M,'MOVE',{}).get('FLOAT')
fit=g.get('fit') or float(re.search(r'fit ([\d.]+)',subprocess.run(['python3','/tmp/bk/fit.py',sp],capture_output=True,text=True).stdout).group(1))
def put(p,line,head):
    s=open(p).read();L=s.split('\n');i=[k for k,x in enumerate(L) if re.match(r'\s*'+re.escape(kid)+r':\{',x)]
    if i:L[i[0]]=line
    else:
        e=max(k for k,x in enumerate(L) if x.strip() in('});','};'));L.insert(e,line)
    open(p,'w').write('\n'.join(L))
tab=g.get('tab','c');old=g.get('old');fl=g.get('fall',('0,1','0,1'));glb=f"assets/r1590/{g['file']}.glb"
q=R+f'qa/r1591/kinds/{tab}.cjs';s=open(q).read();m=re.search(re.escape(glb)+r"',sha:'([^']*)'",s);sha=m.group(1) if m else ''
put(q,f" {kid}:{{name:'{name}',zones:['{M.ZONE}'],glb:'{glb}',sha:'{sha}',max:{g.get('mb','1.6e6')},art:'{g['art']}',"+(f"old:['{old.split(':')[0]}','{old.split(':')[1]}']," if old else '')+"def:true,"+("feet:true,foot:'ft',side:true," if leg else 'feet:false,')+"melee:['atk1','atk2'],hold:3.8,"+(f"hover:{g['hover']}," if g.get('hover') else '')+(f"back:{g['back']}," if g.get('back') else '')+"strike:{S:'0,3',F:'0,7'},"+(f"big:{g['big']}," if g.get('big') else '')+"fall:{'옆':'"+(fl[2] if len(fl)>2 else '0,1')+"','앞':'"+fl[0]+"','뒤':'"+fl[1]+"'}},",'')
if 'check' not in sys.argv:
    put(R+f'client-source/boss3d-kinds-{tab}.js',f"{kid}:{{name:'{name}',zone:'{M.ZONE}',"+(f"old:'{old}'," if old else '')+(f"who:{g['who']}," if g.get('who') else '')+f"glb:'{glb}',fit:{fit:.2f},pace:.9,size:/{g['size']}/,"+(f"hover:{g['hover']}," if g.get('hover') else '')+(f"back:{g['back']}," if g.get('back') else '')+f"melee:['atk1','atk2'],cast:'cast',box:{g.get('box',6)},mid:1.35,tight:{g.get('tight',3.5)},max:1536,ash:[2.35,1.05],hold:3.8,gone:'{g.get('gone','saturate(.95) contrast(1.03)')}'}},",'')
print(kid,name,M.ZONE,'fit',fit,'다리' if leg else '떠다님','old',old)
