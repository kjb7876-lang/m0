"""bosses.py : 2부 보스마다 게임 속 이름·지역·이름표·옛 3D. `python3 bosses.py 17 sh` = 셸 변수, `python3 bosses.py 17 row` = 표 한 줄 견본"""
import sys,json
Z=dict(gate72='교만의 잔향 · 제72문')
B={ # 번호: (이름표, 지역, 이름, 옛 3D, 원화 폴더, 2D 원화 이름 앞, R번호)
16:('gate72','ep1b01','교만의 잔향 · 제72문','r1410:gate72','004-echo-of-pride-gate72','mb-ep1b01',1851),
17:('slothShell','ep1b02','나태의 껍데기 파수','r1330:slothSentinel','006-sloth-shell-warden','mb-ep1b02',1852),
18:('slothMan','ep1b02','나태에 잠식된 남자','r1382:slothMan','005-man-consumed-by-sloth','b02-boss',1853),
19:('crackedEcho','ep1b03','금이 간 비교잔영','r1330:crackedEcho','008-cracked-comparison-afterimage','mb-ep1b03',1854),
20:('leviathan','ep1b03','호텔 부매니저 · 레비아탄','r1343:leviathan','007-leviathan-hotel-assistant-manager','b03-boss',1855),
21:('kitchenOverseer','ep1b04','폐기주방 감독','r1330:kitchenOverseer','010-waste-kitchen-overseer','mb-ep1b04',1856),
22:('beelzebub','ep1b04','최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑','r1315:glutton','009-beelzebub-head-chef','b04-boss',1857),
23:('stageDirector','ep1b05','심장빛 무대감독','r1330:stageDirector','012-heartlight-stage-director','mb-ep1b05',1858),
24:('seoyun','ep1b05','붉은 하이힐의 서윤','r1322c:seoyun','011-seoyun-red-heels','b05-boss',1859),
25:('ledgerWatcher','ep1b06','금고 장부감시자','r1330:ledgerWatcher','014-vault-ledger-watcher','mb-ep1b06',1860),
26:('mammonAdult','ep1b06','회장에게 고용된 총지배인 · 맘몬','r1330:mammon','013-mammon-adult-general-manager','b06-boss',1861),
27:('thornWarden','ep1b06b','겨울숲 가시파수','','016-winter-forest-thorn-warden','mb-ep1b06b',1862),
28:('mammonBoy','ep1b06b','소년이 된 총지배인 · 맘몬','','015-mammon-boy-general-manager','b06b-boss',1863),
29:('flameKnight','ep1b07','호텔 화염기사','r1410:flameKnight','018-hotel-flame-knight','mb-ep1b07',1864),
30:('wrathEar','ep1b07','불을 지른 청소부 · 분노의 귀','r1382:wrathEar','017-wrath-janitor','b07-boss',1865),
31:('corpseBodyguard','ep1b08','흑마법사의 시체경호체','r1330:corpseBodyguard','020-black-mage-corpse-warden','mb-ep1b08',1866),
32:('hotelChairman','ep1b08','백색 정장의 호텔 그룹 회장','r1322c:hotelChairman','019-white-suit-hotel-chairman','b08-boss',1867),
33:('computeCore','ep1b09','생체부트로더 연산핵','r1410:computeCore','022-bio-bootloader-core','mb-ep1b09',1868),
34:('cyborgChairman','ep1b09','사이보그 회장 · 생체 부트로더','r1322c:cyborgChairman','021-cyborg-chairman-bio-bootloader','b09-boss',1869)}
ZN=dict(ep1b01=2.3,ep1b02=2.66,ep1b03=2.3,ep1b04=2.72,ep1b05=2.93)      # 없으면 2.3
def kebab(s):return ''.join('-'+c.lower() if c.isupper() else c for c in s)
def glb(n):k=B[n];return f'{k[1]}-boss-{kebab(k[0])}.glb'
def row(n,fit='2.60',ex=''):
    k=B[n];old=f"old:'{k[3]}'," if k[3] else '';return f" {k[0]}:{{name:'{k[2]}',zone:'{k[1]}',{old}glb:'assets/r1590/{glb(n)}',fit:{fit},size:/{k[4]}|{k[5]}/,melee:['atk1','atk2'],cast:'cast',box:6.0,mid:1.3,tight:3.6,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'{ex}}},"
if __name__=='__main__':
    n=int(sys.argv[1]);k=B[n]
    if sys.argv[2]=='sh':print(f"ID='{k[0]}';ZONE='{k[1]}';NAME='{k[2]}';GLBN='{glb(n)}';SLUG='{k[4]}';ZN0={ZN.get(k[1],2.3)}")
    else:print(row(n))
