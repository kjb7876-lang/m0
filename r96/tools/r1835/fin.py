"""검수 시트 글(/tmp/w/sheetg/k6.json)과 검사 줄(qa.js)을 지금 모델 값으로 다시 쓴다"""
from paths35 import OUT9,ART9,HERE9
import json,hashlib,struct,numpy as np
g=json.load(open('/tmp/w/sheetg/pr.json'));f=OUT9+'/ov/k2.glb';b=open(f,'rb').read();sha=hashlib.sha256(b).hexdigest()
r=open(OUT9+'/out/root.glb','rb').read();n=struct.unpack('<I',r[12:16])[0];J=json.loads(r[20:20+n]);B=r[28+n:]
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];T={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1',5120:'i1',5122:'<i2'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',0);d=np.dtype(T)
    if s and s!=d.itemsize*k:return np.stack([np.frombuffer(B,d,k,o+q*s) for q in range(a['count'])])
    return np.frombuffer(B,d,a['count']*k,o).reshape(-1,k)
F=V=Z=0
for m in J['meshes']:
    for p in m['primitives']:
        P=acc(p['attributes']['POSITION']).astype(float);I=acc(p['indices']).reshape(-1,3).astype(int);A=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1)/2;F+=len(I);V+=len(P);Z+=int((A<1e-10).sum())
bones=len(J['skins'][0]['joints']) if J.get('skins') else 0
g.update(title='대수문장 06',sub='3D 검수 시트. 2D 원화 8장에서 뜬 조각을 한 뼈대에 달아 직접 지었습니다. 외부 생성기는 쓰지 않았습니다.',dirs=['앞','앞 비스듬히(오른쪽)','앞 비스듬히(왼쪽)','뒤'],concept=ART9+'/c0.png',cbox=[50,75,1000,1003],csize=[740,723])
g['close']=['가시 투구와 초승달','뿔에 매단 수정 줄','가시 깃과 가슴','봉 끝 날과 수정','봉을 쥔 두 손','비늘 치마','정강이 갑옷과 발','뒤통수와 등 비늘']
m=json.load(open('/tmp/w/sh_k6/mo.json'));N=[['걷기','1.24초 되풀이'],['대기','봉을 반 바퀴 고쳐 쥠'],['긴 찌르기','한 손을 놓고 끝까지'],['풍차 내려 베기','머리 위로 돌려 반대쪽 날로'],['긴 찌르기','앞을 볼 때'],['풍차 내려 베기','뒤를 볼 때'],['시전','봉을 세우면 수정 줄이 떠오름'],['피격','봉으로 막으며 한 걸음 뒤로'],['쓰러짐','초승달이 꺼지고 봉에 기대 무릎'],['쓰러짐','앞을 볼 때']]
assert len(N)==len(m);g['rows']=[[a,c,[str(t) for t in r[3]]] for (a,c),r in zip(N,m)]
g['facts']=[['0개','떠 있는 조각'],[f'{Z}개','넓이 없는 면'],['21가지','동작 (방향 셋 × 7)'],[f'{bones}개','뼈'],[f'{F:,}개','면(삼각형)'],[f'{len(b)/1e6:.2f}MB','내려받는 크기']]
g['foot']='왼쪽은 오른쪽 그림을 뒤집은 것입니다(지금 2D도 같은 방식). 옆모습은 앞 비스듬히를 씁니다. 원화에 뒷모습이 없다시피 해서, 뒤통수와 등 망토는 앞 원화의 비늘과 자락을 한 장씩 떠서 기와처럼 다시 얹었습니다. 그림은 모두 실제 모델에서 뽑았고, 실제 그래픽카드와 휴대폰에서는 아직 확인하지 않았습니다.'
json.dump(g,open('/tmp/w/sheetg/k6.json','w'),ensure_ascii=False)
q=f""" gate06:{{name:'대수문장 06',zones:['kair10'],glb:'assets/r1590/kair10-boss-gate06.glb',sha:'{sha}',max:1.4e6,art:'assets/r1395/037-great-gatekeeper-06/walk_side6.webp',def:true,feet:true,foot:'ft',side:true,melee:['atk1','atk2'],hold:3.8,strike:{{S:'0,5',F:'0,6,8'}},fall:{{'옆':'0,1,4,13','앞':'0,6,7,13','뒤':'0,2,9,14'}}}},
"""
open(OUT9+'/qa.js','w').write(q);print('크기',len(b),'sha',sha,'꼭짓점',V,'면',F,'넓이 없는 면',Z,'뼈',bones)
