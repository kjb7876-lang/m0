#!/usr/bin/env python3
"""R4134 — 전자음처럼 들리던 효과음을 OpenGameArt 의 실제 녹음(CC0)으로 바꾼다. 사용자가 2027-01-01 에 직접 받아 올린 묶음만 쓴다(사이트가 자동 접속을 막으므로 이 스크립트는 내려받지 않는다).
여러 녹음을 겹치고 느리게 늘여 어둡게 한 뒤 150Hz 아래와 2.6kHz 위를 덜어 낸다. 끝까지 실수(f32)로 다룬다.
사용: python3 scripts/build-sfx-r4134.py [종류…] (원본 /mnt/project-files/oga-r4134, ffmpeg·numpy 필요). CI 는 index.json 의 해시만 대조한다."""
import numpy as np,subprocess,json,hashlib,pathlib,importlib.util,sys
ROOT=pathlib.Path(__file__).resolve().parents[1];RT=ROOT/'r96/runtime-text';DIR='assets/r4134/sfx/';OUT=RT/DIR;OUT.mkdir(parents=True,exist_ok=True);MNT=pathlib.Path('/mnt/project-files/oga-r4134')
spec=importlib.util.spec_from_file_location('audit',ROOT/'scripts/audit-sfx-r1049.py');A=importlib.util.module_from_spec(spec);spec.loader.exec_module(A)
SR=44100;run=lambda a,**k:subprocess.run(['ffmpeg','-v','error',*a],capture_output=True,check=True,**k).stdout
dec=lambda p:np.frombuffer(run(['-i',str(p),'-ac','1','-ar',str(SR),'-f','f32le','-']),'<f4').astype(float)
P='https://opengameart.org/content/'
PACK={'W':('100-CC0-wood-metal-SFX','100 CC0 metal and wood SFX','rubberduck',P+'100-cc0-metal-and-wood-sfx'),'R':('80-CC0-RPG-SFX','80 CC0 RPG SFX','rubberduck',P+'80-cc0-rpg-sfx'),'C':('80-CC0-creature-SFX','80 CC0 creature SFX','rubberduck',P+'80-cc0-creature-sfx'),
 'S':('sword_-_starninjas/sword - StarNinjas','20 Sword Sound Effects','StarNinjas',P+'20-sword-sound-effects-attacks-and-clashes'),'K':('sword_clash_-_starninjas','20 Sword Sound Effects','StarNinjas',P+'20-sword-sound-effects-attacks-and-clashes'),'H':('curemagic','Cure Magic','Someoneman',P+'cure-magic')}
memo={};used={}
def raw(n):
    k,f=n.split(':');d,title,who,page=PACK[k];p=MNT/d/({'S':'sword.','K':'sword_clash.'}.get(k,'')+f+('.wav' if k=='H' else '.ogg'))
    if n not in memo:memo[n]=(dec(p),hashlib.sha256(p.read_bytes()).hexdigest())
    used[n]={'file':p.name,'sha256':memo[n][1],'pack':title,'author':who,'page':page,'license':'CC0-1.0'};return memo[n][0]
def band(x,lo,hi,w=.25):
    n=len(x)+4096;X=np.fft.rfft(x,n);f=np.maximum(np.fft.rfftfreq(n,1/SR),1);g=1/(1+np.exp(-np.log2(f/lo)/w*6))/(1+np.exp(np.log2(f/hi)/w*6));return np.fft.irfft(X*g,n)[:len(x)]
unit=lambda x:x/(np.sqrt((x**2).mean())+1e-12)
def L(n,sp=1,lo=170,hi=2600,g=1,at=0,d=None,rev=False,to=None):# 한 겹: 소리, 빠르기, 띠, 크기, 놓는 때(초), 잦아드는 빠르기, 거꾸로(to 초에 끝남)
    return dict(n=n,sp=sp,lo=lo,hi=hi,g=g,at=at,d=d,rev=rev,to=to)
def render(layers,sec,k):
    N=int(sec*SR);o=np.zeros(N)
    for l in layers:
        x=raw(l['n']);on=int(np.argmax(np.abs(x)>=np.abs(x).max()*.2));x=x[max(0,on-int(.006*SR)):];r=l['sp']*k;x=band(np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x),l['lo'],l['hi'])
        m=min(len(x),int(.004*SR));x[:m]*=np.linspace(0,1,m);q=min(len(x),int(.05*SR));x[-q:]*=np.linspace(1,0,q)
        if l['d']:x=x*np.exp(-np.arange(len(x))/SR/l['d'])
        if l['rev']:x=x[:int(l['to']*SR)][::-1];s=int(l['to']*SR)-len(x);x=x*np.linspace(.15,1,len(x))**1.3
        else:s=int(l['at']*SR)
        e=min(N,s+len(x))
        if e>s:# 가장 센 .1초의 크기로 맞춰 섞는다
            w=int(.1*SR);p=np.sqrt(np.convolve(x*x,np.ones(w)/w,'same').max()+1e-12);o[s:e]+=x[:e-s]/p*l['g']
    return o
B=lambda *a:list(a)
# 종류: (역할, 길이, 소리 이름, [변주마다 겹], 설명)
MAKE={
 'swHeal':('special',1.1,'heal',[B(L('H:Cure7',.5),L('R:book_03',1,400,2400,.75),L('H:Cure4',.42,g=.5,at=.05)),B(L('H:Cure1',.45),L('R:book_04',1,500,2400,.6),L('H:Cure6',.5,g=.5,at=.04))],'따뜻하게 차오름'),
 'r546Upgrade':('upgrade',.95,'upgrade',[B(L('R:item_gem_04',.62),L('R:item_coins_04',.5,g=.5,at=.05),L('H:Cure4',.5,g=.55,at=.1))],'강화'),
 'r546Fall':('special',.8,'fall',[B(L('W:wood_falling_04',.55),L('R:book_02',.6,g=.8,at=.05),L('W:wood_slam_02',.6,g=.7,at=.22))],'영웅이 쓰러짐'),
 'r541Door':('special',1.15,'door',[B(L('W:door_open_01',.6),L('W:wood_squeak_01',.55,g=.6,at=.1),L('W:wood_slam_02',.6,g=.9,at=.62))],'나무 문'),
 'r972_echo':('special',.34,'echo',[B(L('R:lock_03',.6),L('R:item_gem_03',.5,g=.6,at=.03)),B(L('R:lock_01',.45),L('R:item_gem_02',.45,g=.6,at=.03))],'시계 톱니와 작은 울림'),
 'r544Hit_spirit':('enemyHit',.3,'hit-spirit',[B(L('R:spell_02',.6,d=.12),L('C:breath',1,300,2000,.5,.01))],'혼령이 흩어짐'),
 # 보스의 팔
 'r4131Blow_wood':('special',.5,'blow-wood',[B(L('W:wood_slam_02',.62,d=.14),L('W:wood_breaking_02',.55,g=.6,at=.01),L('W:wood_falling_03',.6,g=.45,at=.09)),B(L('W:wood_slam_03',.72,d=.14),L('W:wood_cracking_02',.55,g=.6,at=.005),L('W:wood_falling_05',.6,g=.45,at=.08))],'굵은 나무가 내리침'),
 'r4131Blow_metal':('special',.5,'blow-metal',[B(L('W:metal_sheet_02',.42,d=.16),L('W:wood_slam_02',.7,g=.8,d=.1),L('W:metal_hit_01',.4,g=.6)),B(L('W:metal_sheet_03',.5,d=.16),L('W:wood_slam_03',.8,g=.8,d=.1),L('W:metal_sheet_01',.38,g=.6))],'무거운 쇠가 내리침'),
 'r4131Blow_stone':('special',.5,'blow-stone',[B(L('R:stones_01',.45,d=.16),L('W:wood_slam_02',.7,g=.8,d=.1),L('R:item_stone_03',.45,g=.6,at=.04)),B(L('R:stones_04',.4,d=.16),L('W:wood_slam_03',.8,g=.8,d=.1),L('R:item_stone_02',.4,g=.6,at=.05))],'돌덩이가 내리침'),
 # 영웅 기술
 'r787Sk_slayer_w':('special',.62,'sk-slayer-w',[B(L('S:5',.4,d=.25),L(f'R:creature_slime_0{a}',.6,g=.8,at=.05),L('R:spell_fire_06',.7,g=.5,at=.02)) for a in(1,3,4)],'피의 희생'),
 'r787Sk_gunner_w':('special',.95,'sk-gunner-w',[B(L(f'R:lock_0{a}',.55),L('R:book_03',.9,g=1,at=.06),L('H:Cure4',.5,g=.25,at=.2),L('W:metal_open_01',.55,g=.5,at=.04)) for a in(1,2,3)],'상태 정화'),
 'r787Sk_lauren_r':('special',1.0,'sk-lauren-r',[B(L('R:book_04',.9,rev=True,to=.3),L(a,.45,at=.27),L('R:spell_fire_05',.6,g=.7,at=.27),L('R:chain_03',.4,g=.4,at=.3)) for a in('K:3','K:6','K:7')],'진명 심판'),
 'r787Sk_seoha_r':('special',.95,'sk-seoha-r',[B(L(f'S:{a}',.42),L('R:book_02',.8,g=.7,at=.08),L('H:Cure5',.42,g=.4,at=.12)) for a in(1,7,9)],'최초명령 해방'),
 # EGO: 먹 붓질 바람과 칼 울림
 'r546Atk_ego':('attack',.42,'ego-atk',[B(L('R:blade_02',.55),L('R:book_01',1,g=.8)),B(L('R:blade_03',.55),L('R:book_03',1,g=.8))],'붓질과 칼바람'),
 'r546Sp_ego_q':('special',1.0,'ego-q',[B(L('S:10',.45),L('R:book_04',.75,g=.9),L('H:Cure7',.45,g=.35,at=.15))],'큰 붓질과 칼 울림'),
 'r546Sp_ego_w':('special',.8,'ego-w',[B(L('R:blade_01',.5),L('R:blade_02',.55,at=.13),L('R:blade_03',.5,at=.26),L('R:book_01',.8,g=.8),L('R:item_gem_04',.5,g=.4,at=.3))],'세 번 붓질'),
 'r546Sp_ego_e':('special',1.0,'ego-e',[B(L('R:book_03',.8,rev=True,to=.38),L('R:item_gem_04',.55,at=.36),L('H:Cure5',.42,g=.45,at=.36),L('R:spell_02',.5,g=.7,at=.35))],'빨려든 바람과 별빛'),
 'r546Sp_ego_r':('special',1.15,'ego-r',[B(L('S:5',.42),L('R:book_04',.7,g=.8),L('W:metal_sheet_03',.5,g=.5,at=.12),L('S:9',.45,g=.6,at=.2))],'환수검'),
 'r546Sp_ego_moon':('special',.9,'ego-moon',[B(L('R:creature_slime_04',.55),L('R:item_gem_03',.5,g=.8,at=.05),L('S:10',.4,g=.7,at=.08),L('H:Cure2',.42,g=.35,at=.1))],'먹방울과 달빛'),
 'r546Sp_ego_violet':('special',1.1,'ego-violet',[B(L('S:9',.6,rev=True,to=.4),L('K:8',.42,at=.38),L('R:spell_02',.45,g=.8,at=.38),L('R:book_02',.7,g=.5,at=.4))],'합쳐져 꿰뚫음'),
 'r546Sp_ego_clones':('special',1.0,'ego-clones',[[L(f'R:blade_0{1+i%3}',.5+.04*i,at=.09*i,g=.8) for i in range(7)]+[L('K:3',.42,at=.66),L('R:book_01',.6,g=.7)]],'일곱 번 붓질'),
 'r546Sp_ego_trio':('special',1.0,'ego-trio',[B(L('R:item_gem_01',.55,g=.5),L('R:item_gem_04',.6,g=.6,at=.16),L('R:item_gem_03',.6,g=.5,at=.32),L('R:book_03',.7,g=1.1),L('S:7',.45,g=.7,at=.3))],'셋이 차례로 나섬'),
 'r546Sp_ego_trioHit':('special',.9,'ego-triohit',[B(L('K:6',.42),L('R:blade_02',.5,at=.07),L('R:blade_03',.5,at=.14),L('R:stones_02',.5,g=.6,at=.15))],'세 겹 베기'),
 'r546Sp_ego_star':('special',.95,'ego-star',[B(L('R:spell_02',.42),L('R:item_gem_04',.5,g=.7,at=.08),L('S:10',.42,g=.7),L('H:Cure6',.45,g=.35,at=.1))],'별이 솟음'),
 'r546Sp_ego_abyss':('special',1.0,'ego-abyss',[B(L('R:spell_fire_04',.7,rev=True,to=.45),L('W:metal_sheet_06',.4,at=.43),L('S:9',.38,g=.6,at=.43))],'끌려들어 울림'),
 'r546Sp_ego_repulse':('special',.85,'ego-repulse',[B(L('R:spell_01',.55),L('R:stones_03',.55,g=.6),L('R:book_02',.6,g=.7,at=.1),L('K:9',.42,g=.5,at=.02))],'터져 퍼짐'),
 'r972_egoSlash':('special',.24,'ego-slash',[B(L('R:blade_01',.52,hi=1700),L('R:book_01',.9,hi=1600,g=.7)),B(L('R:blade_01',.46,hi=1900,g=.8),L('R:book_04',1,hi=1700,g=.9))],'짧은 붓질'),
 'r972_egoSlashEnd':('special',.62,'ego-slashend',[B(L('S:7',.5,g=.7),L('K:7',.42,g=.8),L('R:book_01',.7,g=.9))],'마지막 붓질'),
 # 페르소나: 살아 있는 어둠
 'r546Atk_persona':('attack',.42,'per-atk',[B(L('R:spell_fire_06',.6),L('C:spit_02',.5,g=.8),L('R:creature_misc_07',.45,g=.7)),B(L('R:spell_fire_03',.75),L('C:spit_01',.5,g=.8),L('R:creature_misc_08',.45,g=.7))],'숨결과 불씨'),
 'r546Sp_persona_q':('special',1.05,'per-q',[B(L('C:scream_02',.45,g=.6,rev=True,to=.35),L('R:spell_fire_06',.55,at=.33),L('R:creature_hurt_02',.6,g=.7,at=.34),L('R:book_03',.5,g=.6,at=.3))],'거꾸로 부풀어 덮침'),
 'r546Sp_persona_w':('special',.9,'per-w',[B(L('C:bug_02',.5),L('C:bug_03',.45,at=.14),L('C:bug_02',.42,at=.28),L('R:spell_01',.45,g=.8,at=.02))],'악의가 갈라짐'),
 'r546Sp_persona_e':('special',1.05,'per-e',[B(L('R:spell_fire_03',.7,rev=True,to=.45),L('R:stones_03',.45,at=.43),L('W:wood_slam_02',.5,g=.9,at=.43),L('C:roar_03',.5,g=.6,at=.44))],'일식'),
 'r546Sp_persona_r':('special',1.15,'per-r',[B(L('K:2',.33),L('C:scream_01',.38,g=.7,at=.03),L('R:spell_fire_05',.6,g=.8),L('R:chain_03',.35,g=.5,at=.1))],'악의의 관통'),
 'r546Sp_persona_repulse':('special',.8,'per-repulse',[B(L('R:spell_01',.45),L('C:roar_03',.55,g=.8),L('R:stones_02',.45,g=.6,at=.04))],'어두운 터짐'),
 'r546Sp_persona_star':('special',.95,'per-star',[B(L('R:spell_fire_04',.6),L('W:metal_falling_01',.42,g=.7,at=.05),L('C:breath',.6,g=.6,at=.1))],'낮게 쓸림'),
 'r546Sp_persona_abyss':('special',1.05,'per-abyss',[B(L('R:book_03',.5,rev=True,to=.42),L('C:roar_03',.45,at=.4),L('R:spell_fire_06',.5,g=.8,at=.4),L('C:monster_02',.45,g=.7,at=.42))],'깊은 으르렁'),
 'r546Sp_persona_violetCharge':('special',1.1,'per-violet-charge',[B(L('R:spell_fire_03',.8,rev=True,to=1.0),L('C:alien_05',.35,g=.5,rev=True,to=1.0),L('R:chain_03',.5,g=.4,rev=True,to=1.0))],'조여 오름'),
 'r546Sp_persona_violetFire':('special',1.15,'per-violet-fire',[B(L('R:spell_01',.45),L('R:spell_fire_06',.5,at=.03),L('C:monster_02',.42,g=.7,at=.04),L('K:8',.35,g=.6))],'꿰뚫는 불'),
 'r546Sp_persona_meteor':('special',1.1,'per-meteor',[B(L('R:spell_fire_01',.7,rev=True,to=.5),L('R:stones_03',.42,at=.48),L('W:wood_slam_03',.6,g=.9,at=.48),L('R:spell_fire_06',.5,g=.6,at=.5))],'떨어져 부딪침'),
 'r972_perGravity':('special',.26,'per-gravity',[B(L('C:spit_03',.5,d=.1),L('R:item_stone_02',.45,g=.7)),B(L('C:spit_01',.5,d=.1),L('R:item_stone_04',.42,g=.7))],'짓누르는 박동'),
 # 보스
 'r788BAtk_baekion':('special',.75,'atk-baekion',[B(L('W:tools_05',.5),L('R:blade_02',.55,g=.9,at=.08),L('R:chain_02',.42,g=.4,at=.02)),B(L('W:tools_08',.5),L('R:blade_03',.5,g=.9,at=.05),L('R:chain_01',.42,g=.4,at=.02))],'수술칼'),
 'r788BHit_baekion':('special',.45,'hit-baekion',[B(L(f'C:cough_0{a}',.8,d=.16),L(f'W:tools_{t}',.45,g=.7)) for a,t in((1,'11'),(2,'06'),(3,'10'))],'신음과 수술칼'),
 'r788BAtk_gate06':('special',.75,'atk-gate06',[B(L('R:stones_02',.45),L('W:metal_sheet_06',.42,g=.7,at=.03),L('W:wood_slam_02',.55,g=.8)),B(L('R:stones_01',.42),L('W:metal_sheet_03',.42,g=.7,at=.03),L('W:wood_slam_03',.65,g=.8))],'돌문이 밀려옴'),
 'r788BHit_gate06':('special',.45,'hit-gate06',[B(L(f'R:item_stone_0{a}',.4,d=.15),L(f'W:metal_sheet_0{b}',.4,g=.6,d=.15),L('W:wood_hit_02',.55,g=.6)) for a,b in((2,1),(3,2),(4,4))],'돌과 쇠'),
 'r788BAtk_siren':('special',.75,'atk-siren',[B(L('C:scream_02',.5),L('R:creature_slime_04',.6,g=.9),L('C:burble_02',.8,g=.5,at=.05)),B(L('C:scream_01',.42),L('R:creature_slime_03',.6,g=.9),L('C:burble_01',.8,g=.5,at=.05))],'물속의 비명'),
 'r788BHit_siren':('special',.45,'hit-siren',[B(L(a,b,d=.18),L(f'R:creature_slime_0{c}',.65,g=.9)) for a,b,c in(('C:hurt_01',.7,1),('C:scream_02',.55,3),('C:hurt_01',.6,4))],'물속의 신음'),
 'r788BDie_lucifer':('special',1.1,'die-lucifer',[B(L('K:3',.38),L('C:scream_01',.4,g=.8,at=.03),L('R:item_gem_04',.5,g=.6,at=.1),L('R:book_02',.5,g=.7,at=.2)),B(L('K:6',.38),L('C:scream_02',.42,g=.8,at=.03),L('R:item_gem_03',.45,g=.6,at=.1),L('R:book_04',.5,g=.7,at=.2))],'날개와 유리가 부서짐'),
 'r788BHit_bluelight':('special',.45,'hit-bluelight',[B(L('R:spell_02',.5,d=.15),L(a,.4,g=.7,d=.12),L('C:breath',.9,g=.4,at=.03)) for a in('R:item_stone_04','R:item_stone_02','W:metal_spring_01')],'불빛이 흔들림'),
 'r789MAtk_mercypriest':('special',.6,'atk-mercypriest',[B(L('R:item_gem_04',.5),L('R:spell_02',.5,g=.9),L('R:blade_02',.5,g=.6)),B(L('R:item_gem_03',.45),L('R:spell_02',.42,g=.9),L('R:blade_03',.5,g=.6))],'거울이 번뜩임'),
 'r789MHit_mercypriest':('special',.45,'hit-mercypriest',[B(L(f'R:item_gem_0{a}',.45,d=.15),L(f'C:cough_0{c}',.75,g=.7,d=.15),L('R:stones_04',.5,g=.6,d=.1)) for a,c in((2,1),(3,2),(4,3))],'거울에 금이 감'),
 'r789MDie_mercypriest':('special',1.05,'die-mercypriest',[B(L('R:stones_01',.55),L('R:item_gem_04',.45,g=.7),L('C:hurt_01',.5,g=.8,at=.03),L('R:stones_03',.6,g=.7,at=.25)),B(L('R:stones_02',.55),L('R:item_gem_02',.4,g=.7),L('C:scream_02',.42,g=.7,at=.03),L('R:stones_03',.52,g=.7,at=.25))],'거울이 깨져 쏟아짐'),
 'r789MAtk_slothshell':('special',.75,'atk-slothshell',[B(L('W:wood_cracking_02',.5),L('C:grunt_04',.7,g=.7,at=.02),L('R:item_stone_03',.42,g=.7)),B(L('W:wood_cracking_04',.5),L('C:grunt_04',.56,g=.8,at=.02),L('R:item_stone_02',.4,g=.9))],'껍데기와 신음'),
 'r954Die_mistheart':('special',.9,'die-mistheart',[B(L('R:spell_fire_06',.5),L(f'R:creature_slime_0{a}',.55,g=.8),L('C:breath',.6,g=.7,at=.12)) for a in(1,3,4)],'안개 심장이 꺼짐'),
 # 몹
 'r955Atk_brainwave':('special',.8,'atk-brainwave',[B(L(a,.42),L('R:spell_02',.42,g=.8,at=.02),L('C:alien_05',.32,g=.5)) for a in('C:bug_02','C:bug_03','R:creature_misc_07')],'지직거리는 신호'),
 'r955Die_brainwave':('special',.72,'die-brainwave',[B(L(a,.38,d=.25),L('W:metal_spring_01',.4,g=.7),L('R:spell_02',.38,g=.7,at=.03)) for a in('C:bug_03','C:bug_02','R:creature_misc_08')],'신호가 끊어짐'),
 'r955Atk_crystal':('special',.9,'atk-crystal',[B(L(a,.45),L('R:stones_04',.5,g=.8,at=.02),L('R:spell_02',.45,g=.7,at=.03)) for a in('R:item_gem_04','R:item_gem_03','R:item_gem_02')],'결정이 튐'),
 'r955Hit_crystal':('enemyHit',.4,'hit-crystal',[B(L(a,.48,d=.12),L(b,.5,g=.9,d=.1)) for a,b in(('R:item_gem_02','R:stones_04'),('R:item_gem_03','R:stones_01'),('R:item_gem_01','R:item_stone_02'))],'결정에 금이 감'),
 'r955Die_excision':('special',.5,'die-excision',[B(L(f'W:tools_{t}',.45),L(f'R:blade_0{a}',.5,g=.8),L('C:spit_03',.5,g=.6)) for t,a in(('11',1),('10',2),('06',3))],'끊어짐'),
 'r955Hit_memoryorb':('enemyHit',.4,'hit-memoryorb',[B(L(a,.45,d=.14),L(b,.5,g=.8,d=.1),L('R:spell_02',.5,g=.5,d=.12)) for a,b in(('R:lock_03','R:item_gem_02'),('R:lock_01','R:item_gem_03'),('R:lock_02','R:item_gem_04'))],'봉인구에 닿음'),
 'r955Die_memoryorb':('special',1.0,'die-memoryorb',[B(L(a,.5),L('R:spell_02',.38,g=.8),L('R:book_02',.6,g=.6,at=.1),L('R:item_gem_04',.45,g=.5)) for a in('R:stones_01','R:stones_02','R:stones_04')],'봉인구가 깨짐'),
 'r955Die_trainwave':('special',.95,'die-trainwave',[B(L('R:spell_02',.38),L(a,.42,g=.8),L('R:spell_fire_06',.5,g=.6,at=.05)) for a in('W:metal_falling_01','W:metal_sheet_06','W:metal_sheet_03')],'파동이 꺼짐'),
 'r955Hit_drone':('enemyHit',.4,'hit-drone',[B(L(a,.4,d=.13),L(b,.45,g=.8,d=.1)) for a,b in(('W:metal_hit_05','W:tools_07'),('W:metal_hit_01','W:tools_11'),('W:metal_hit_02','W:tools_08'))],'드론 껍데기'),
 'r955Hit_orderly':('enemyHit',.4,'hit-orderly',[B(L(f'C:cough_0{a}',.78,d=.15),L('R:book_01',.9,g=.9,d=.12),L('W:wood_hit_02',.6,g=.6,d=.07)) for a in(1,2,3)],'흰 옷과 신음'),
}
def tone(y):
    y=band(y,150,3600);n=max(len(y),SR);e=np.abs(np.fft.rfft(y*np.hanning(len(y)),n))**2;b=np.bincount((np.fft.rfftfreq(n,1/SR)//40).astype(int),e);return round(float(np.sort(b)[-3:].sum()/b.sum()),3)
def main():
    old=json.load(open(ROOT/'r96/qa/r4134/before.json'));only=sys.argv[1:];files=[f for f in json.load(open(OUT/'index.json'))['files'] if f['kind'] not in only] if only else []
    for kind,(role,sec,name,vs,why) in MAKE.items():
        if only and kind not in only:continue
        before=round(float(np.mean([tone(dec(RT/p)) for p in old[kind]])),3)
        for v,layers in enumerate(vs,1):
            for dark in(0,1):# 뒤에 밝은 '띡'이 다시 솟으면 잦아드는 부분을 어둡게 해 한 번 더
              used.clear();x=band(render(layers,sec,1+.03*((v%3)-1)),185,2300)
              if dark:w=np.clip((np.arange(len(x))/SR-.1)/.1,0,1);x=x*(1-w)+band(x,185,1050)*w*.9
              ni,no=int(.006*SR),int(min(.16,sec*.35)*SR);x[:ni]*=np.sin(np.linspace(0,np.pi/2,ni))**2;x[-no:]*=np.cos(np.linspace(0,np.pi/2,no))**2;gain=.3/np.abs(x).max();o=OUT/f'{name}-{v}.ogg'
              for _ in range(8):# 재생 사슬을 지난 뒤의 꼭대기를 -11dB 로
                  y=np.clip(x*gain,-.98,.98);run(['-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libvorbis','-q:a','4','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact',str(o)],input=y.astype('<f4').tobytes())
                  m=A.measure({'kind':kind,'cat':'보스','sub':'','role':role,'reach':'쓰임','path':DIR+o.name,'remapTo':None},{},{})
                  if 'error' in m:sys.exit(m['error'])
                  if abs(m['peakDb']+11)<.6:break
                  gain*=10**((-11-m['peakDb'])/20)
              if 'M4_latePing' not in m['violations']:break
            z=dec(o);b=o.read_bytes();a=np.abs(z)
            row={'kind':kind,'path':DIR+o.name,'use':why,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'before':before,'tone':tone(z),'dur':round(len(z)/SR,3),'onsetMs':round(float(np.argmax(a>=.3*a.max())/SR*1000),1),**{k:float(m[k]) for k in('peakDb','riseMs','low150','harsh')},'violations':m['violations'],
                'clipped':int((np.abs(y)>=.979).sum()+(a>=.999).sum()),'endDb':round(float(20*np.log10((a[-int(.005*SR):].max()+1e-9)/a.max())),1),'sources':list(used.values())}
            files.append(row);w=[k for k,bad in(('tone',row['tone']>.45 or(row['tone']>before-.15 if before>=.45 else row['tone']>before+.1)),('low',row['low150']>.08),('harsh',row['harsh']>.35),('viol',row['violations']),('clip',row['clipped']),('end',row['endDb']>-35),('peak',abs(row['peakDb']+11)>1.5),('onset',row['onsetMs']>60 and ('Hit' in kind or 'Blow' in kind or 'Atk' in kind))) if bad]
            print(('!! ' if w else '   ')+o.name.ljust(26),before,'→',row['tone'],'저',row['low150'],'날',row['harsh'],'시작',row['onsetMs'],row['peakDb'],w,row['violations'] or '',flush=True)
    order=list(MAKE);files.sort(key=lambda f:(order.index(f['kind']),f['path']));(OUT/'index.json').write_text(json.dumps({'revision':'R4134','generator':'scripts/build-sfx-r4134.py','note':'OpenGameArt CC0 녹음을 겹치고 다듬음. 귀로 듣는 검증은 하지 못함.','checked':'2027-01-01','files':files},ensure_ascii=False,indent=1)+'\n');print(len(files),sum(f['bytes'] for f in files))
if __name__=='__main__':main()
