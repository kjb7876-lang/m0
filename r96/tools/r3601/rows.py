"""rows.py : 서른하나의 모델을 게임 자리에 놓고 표 줄을 kinds a~e 에 적는다. 다시 돌리면 R3601 줄만 갈아 끼운다. reach.json·low.json·wide.json 이 있으면 함께 적는다"""
import json,os,re,shutil,sys
W='/tmp/wt11/r96/';C=W+'client-source/';A='assets/r1590/'
sys.path.insert(0,'/tmp/sp31')
from sheet import nm
R={ # 이름: (표 이름, 모델 이름, 파일, 방, 설명)
'sn01':('LastGuardian','ep1a10-spirit-last-guardian','a','ep1a10','빛바랜 날개와 별빛 사슬. 손을 거두었다 내뻗기, 두 날개를 펼쳐 덮치기'),
'sn15':('Seoyun','ep1b05-spirit-seoyun','b','ep1b05','붉은 드레스와 끈 달린 붉은 신. 띠를 뒤로 감았다 채찍처럼 뻗기, 몸을 젖혔다 후리기'),
'sn16':('Arbelia','kair02-spirit-arbelia','c','kair02','모래로 된 머리카락과 모래시계 잔. 잔을 어깨 뒤로 감췄다 들이밀기, 치켜들었다 엎기'),
'sn02':('DoctorPastorB','u202-spirit-doctor-pastor-b','c','u202','잿빛 사제복과 빛살 후광, 가는 칼. 칼을 머리 뒤로 넘겼다 찌르기, 하늘을 가리켰다 내리긋기'),
'sn03':('RaurenTwin','hando01-spirit-rauren-twin','d','hando01','등을 맞댄 두 주인, 하나뿐인 삼지창. 창을 뒤로 뺐다 내지르기, 떠올라 꽂기'),
'sn04':('YunHaram','murder01-spirit-yun-haram','d','murder01','젖은 긴 머리와 검은 우산. 우산을 옆구리에 당겼다 펼치며 찌르기, 몸을 말았다 덮치기'),
'sn05':('JangMinjae','murder02-spirit-jang-minjae','d','murder02','운전대와 끝없는 영수증. 운전대를 끌어안았다 내밀기, 영수증을 치켜들었다 후리기'),
'sn17':('LeeUsol','murder02-spirit-lee-usol','d','murder02','안전모와 새어 나오는 김. 김을 옆구리에 모았다 뿜기, 솟구쳤다 덮치기'),
'sn07':('HanIkyung','murder03-spirit-han-ikyung','d','murder03','펼친 장부와 붉은 도장. 도장을 옆구리에 감췄다 찍기, 머리 위로 들었다 내려찍기'),
'sn06':('GoSeojin','murder04-spirit-go-seojin','d','murder04','안전모와 배전함, 멍키 스패너. 스패너를 치켜들었다 내려치기, 배전함을 열었다 덮치기'),
'sn18':('Gardener','samong-s01-spirit-gardener','e','sz115-S01-2','얼굴 없는 흰 머리와 마디 진 팔. 팔을 접었다 뻗기, 몸을 젖혔다 감아 덮치기'),
'sn21':('SeoYeonhwa','samong-s03-spirit-seo-yeonhwa','e','sz115-S03-4','검은 긴 머리와 검은 치마. 몸을 뒤로 뺐다 손을 뻗기, 얼굴을 감쌌다 달려들기'),
'sn20':('SeoMuncheol','samong-s03-spirit-seo-muncheol','e','sz115-S03-5','어깨 망토와 붓. 붓을 가슴에 모았다 긋기, 치켜들었다 내리긋기'),
'ts01':('RyuChan','samong-s04-spirit-ryu-chan','e','sz115-S04-2','찢긴 정장과 패 한 장. 패를 귀 뒤로 당겼다 던지기, 두 손에 섞었다 뿌리기'),
'ts02':('Jiyeon','samong-s04-spirit-jiyeon','e','sz115-S04-3','앞치마와 국자. 국자를 치켜들었다 내리치기, 차림표를 들었다 덮치기'),
'ts03':('Guard','samong-s04-spirit-guard','e','sz115-S04-4','등에 진 우편함과 갈고리 지팡이. 지팡이를 세웠다 걸어 당기기, 몸을 세웠다 내려찍기'),
'ts04':('Sua','samong-s04-spirit-sua','e','sz115-S04-5','누더기와 방울 줄. 방울 줄을 끌어모았다 후리기, 몸을 움츠렸다 덮치기'),
'ts06':('Seongho','samong-s04-spirit-seongho','e','sz115-S04-7','흩날리는 종이와 달리는 몸. 몸을 말았다 들이받기, 창살을 끌었다 덮치기'),
'ts07':('Jisu','samong-s04-spirit-jisu','e','sz115-S04-8','머리에 쓴 부서진 집. 집을 뒤로 젖혔다 들이받기, 솟구쳤다 내려앉기'),
'ts08':('JisuMother','samong-s04-spirit-jisu-mother','e','sz115-S04-8','등불을 품은 고치. 고치를 오므렸다 뻗기, 움츠렸다 펼쳐 덮치기'),
'ts10':('Minjae','samong-s04-spirit-minjae','e','sz115-S04-9','톱니 모자와 둥근 자. 자를 옆구리에 당겼다 찌르기, 어깨에 멨다 내리치기'),
'ts11':('Sera','samong-s04-spirit-sera','e','sz115-S04-10','등 뒤의 붉은 톱니바퀴와 서류. 손을 귀 뒤로 뺐다 가리키기, 몸을 웅크렸다 찌르기'),
'ts12':('Eunseo','samong-s04-spirit-eunseo','e','sz115-S04-10','검은 치마와 떠도는 등불. 얼굴을 감쌌다 손을 뻗기, 고개를 젖혔다 덮치기'),
'ts13':('Doyun','samong-s04-spirit-doyun','e','sz115-S04-10','붉은 자락과 허공의 이빨들. 지휘봉을 뒤로 뺐다 긋기, 치켜들었다 내리긋기'),
'ts14':('Haneul','samong-s04-spirit-haneul','e','sz115-S04-13','노란 비옷과 품에 안은 빛. 빛을 끌어안았다 손을 뻗기, 움츠렸다 덮치기'),
'sn10':('Officer','samong-s05-spirit-officer','e','sz115-S05-2','누런 외투와 봉인된 명령서. 손을 어깨로 당겼다 가리키기, 명령서를 들었다 내리긋기'),
'sn11':('Jihyeon','samong-s05-spirit-jihyeon','e','sz115-S05-5','털 두른 어깨와 작은 약병. 몸을 웅크렸다 병을 내밀기, 두 번째는 더 깊이 덮치기'),
'sn23':('Haeon','samong-s06-spirit-haeon','e','sz115-S06-9','헤드폰과 가슴의 푸른 화면. 주먹을 당겼다 손바닥 내밀기, 화면을 켰다 내리치기'),
'sn22':('Naru','samong-s06-spirit-naru','e','sz115-S06-16','등에 진 시계와 집게. 집게를 뒤로 뺐다 물기, 시계를 메었다 내리치기'),
'sn12':('MemoryShooter','samong-re-spirit-memory-shooter','e','sz115-RE-3','하얗게 바랜 옷과 긴 총. 총을 세웠다 겨누어 찌르기, 하늘로 들었다 내리기'),
'sn24':('Michaela','samong-m-spirit-michaela','e','sz115-M-2','흰 두건과 닫힌 책. 손을 모았다 내밀기, 책을 펼쳤다 덮치기')}
BODY=dict(S01='ep1b05',S03='dist04',S04='ep1b08',S05='last302',S06='u201',RA='ep1a10',RE='u202',M='kair05')
def js(o):return re.sub(r'(?<!\d)0\.',r'.',re.sub(r'"([A-Za-z0-9]+)":',r'\1:',json.dumps(o,separators=(',',':'))))
def load(f):return json.load(open('/tmp/sp31/'+f)) if os.path.exists('/tmp/sp31/'+f) else {}
if __name__=='__main__':
    assert len(R)==31;re_,lo,wi,fi=(load(f) for f in('reach.json','low.json','wide.json','fit.json'));out={f:[] for f in 'abcde'}
    for k,(K,g,f,z,d) in R.items():
        assert nm[k][1]==z,(k,nm[k]);sm=re.match(r'sz115-([A-Z]+\d*)-',z);b=BODY[sm[1]] if sm else z;rm=f"room:spirit('{z}')," if sm else '';rm+='near:byDais,' if k=='sn12' else ''
        shutil.copyfile(f'/tmp/oD31/{k}/new.glb',W+'runtime-text/'+A+g+'.glb')
        rc=re_.get(k,{'atk1':[.3,1.2],'atk2':[.3,1.2]});l=f"low:{js(lo[k])}," if lo.get(k) else '';w=f"wide:{js(wi[k])}," if wi.get(k) else ''
        out[f].append(f" /* R3601 {d} */spirit{K}:{{name:'{nm[k][0]} 악성 사념체',zone:'{b}',{rm}glb:'{A}{g}.glb',fit:{str(fi.get(k,2.28)).lstrip('0')},pace:.9,size:/r(?:1462|1463|2935|2946)\\/{k}/,melee:['atk1','atk2'],reach:{js(rc)},{l}cast:'cast',box:4.6,mid:1.15,tight:3.4,{w}max:1024,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'}},")
    for f,L in out.items():
        p=C+f'boss3d-kinds-{f}.js';s=open(p,encoding='utf8').read();s=re.sub(r'\n /\* R3601 [^\n]*','',s).rstrip();
        if f=='e':
            i=s.index('spiritTaegyeong:{');j=s.index('\n',i);h=s[:j].rstrip().rstrip(',');t='\n'.join(L).rstrip(',');s=h+',\n'+t+s[j:]+'\n'
        else:
            assert s.endswith('});'),(f,s[-40:]);b=s[:-3].rstrip();b+='' if b.endswith(',') else ',';s=b+'\n'+'\n'.join(L)+'\n});\n'
        open(p,'w',encoding='utf8').write(s);print(f,len(L))
