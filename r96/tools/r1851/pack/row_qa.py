"""row_qa.py 번호 : 다 지은 모델에서 검사 표(qa/r1591/kinds/b.cjs) 한 줄을 만든다. 공격이 닿는 때(0.86초)와 쓰러진 뒤에 켜지는 그림 묶음은 모델에 적힌 것을 읽는다(검사는 게임 코드가 그대로 켜는지 본다)"""
import json,struct,sys,re,hashlib,os;sys.path[:0]=['/tmp/b2/lib']
import bosses as B
n=int(sys.argv[1]);k=B.B[n];p=f'/tmp/b2/{n}/out/k2.glb';f=open(p,'rb').read();L=struct.unpack('<I',f[12:16])[0];C=json.loads(f[20:20+L])['scenes'][0]['extras']['clips']
def at(c,t):
    v=[g for g in C[c]['vis'] if g[0]<=t+1e-6][-1][1];return ','.join(str(x) for x in sorted({0,*v}))
row=open(f'/tmp/b2/{n}/row.js').read()
if '-v' in sys.argv:print({c:C[c]['vis'] for c in C},{c:C[c].get('cut') for c in C})
sz=os.path.getsize(p);old=f"old:['{k[3].split(':')[0]}','{k[3].split(':')[1]}']," if k[3] else '';m=re.search(r'hold:([\d.]+)',row)
fall={v:at('death'+c,2.05) for v,c in(('옆','S'),('앞','F'),('뒤','B'))};q=lambda d:'{'+','.join(f"'{a}':'{b}'" for a,b in d.items())+'}'
ft="feet:true,foot:'ft',side:true" if re.search(r'feet:true',row) or '--feet' in sys.argv else 'feet:false'
print(f" {k[0]}:{{name:'{k[2]}',zones:['{k[1]}'],glb:'assets/r1590/{B.glb(n)}',sha:'{hashlib.sha256(f).hexdigest()}',max:{-(-sz//1e5)*1e5/1e6:.1f}e6,art:'assets/r1395/{k[4]}/walk_side6.webp',{old}def:true,{ft},melee:['atk1','atk2'],hold:{m.group(1) if m else 3.8},strike:{{S:'{at('atk1S',.86)}',F:'{at('atk1F',.86)}'}},fall:{q(fall)}}},")
