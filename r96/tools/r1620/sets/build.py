# 자료 만들기: python3 build.py [꾸러미…] → 꾸러미마다 자료 js 하나 + 묶음 그림(쓰는 조형물만 담는다)
import sys,json,os,glob,re,importlib
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
<<<<<<< /tmp/tmpxt8x6xod
sys.path.insert(0,'/tmp/wc/sets');sys.path.insert(0,'/tmp/wc/bl')
from setkit import *;from pack import pack,cordfade
FIN='/tmp/wc/bl/fin';OUT='/tmp/wc/bl/atlas';URL='assets/r1620/atlas';DEV='/tmp/wc/dev'
=======
sys.path.insert(0,'/tmp/wd/sets');sys.path.insert(0,'/tmp/wd/bl')
from setkit import *;from pack import pack,cordfade
FIN='/tmp/wd/bl/fin';OUT='/tmp/wd/bl/atlas';URL='assets/r1620/atlas';DEV='/tmp/wd/dev'
>>>>>>> /tmp/tmpzk67trow
def tab(name):
    r=[]
    for f in sorted(glob.glob(f'{FIN}/{name}_[0-9]*.json'),key=lambda p:int(re.findall(r'_(\d+)\.json',p)[0])):
        m=json.load(open(f));r.append((m['name'],*m['at']))
    return r
lk=lambda f,fl=0xffffff,w=0xffffff,**k:{'file':f,'dir':'assets/r1620/tiles/','floor':fl,'wall':w,**k}
#  꾸러미: 파일 이름 → (구역 만드는 모듈, 앞서 실린 꾸러미의 조형물은 다시 담지 않는다)
BOOK=[('samong-set-r1620-data.js','z_first'),('samong-set-r1621-rg.js','z_rg'),('samong-set-r1622-rf.js','z_rf'),('samong-set-r1623-re.js','z_re'),('samong-set-r1624-rd.js','z_rd'),('samong-set-r1625-rc.js','z_rc'),('samong-set-r1626-ra.js','z_ra'),('samong-set-r1627-s07.js','z_s07'),('samong-set-r1628-s06.js','z_s06'),('samong-set-r1629-s06b.js','z_s06b'),('samong-set-r1630-s05.js','z_s05'),('samong-set-r1631-s04.js','z_s04'),('samong-set-r1632-s03.js','z_s03'),('samong-set-r1633-s02.js','z_s02'),('samong-set-r1634-s01.js','z_s01n'),('samong-set-r1636-pathsa.js','z_xa'),('samong-set-r1637-pathsb.js','z_xb'),('samong-set-r1638-b.js','z_xd'),('samong-set-r1638-c.js','z_xe'),('samong-set-r1635-rb.js','z_rb'),('samong-set-r1638-a.js','z_xc')]
#  천장에서 내려온 것은 줄이 어둠 속으로 옅어진다 / 벽·천장에 달린 것은 발밑 그늘이 없다
FOOT={'xb_cutrope':[[round((r+c)*.7071-.30,2),round((c-r)*.7071-.30,2),round((r+c)*.7071+.30,2),round((c-r)*.7071+.30,2)] for r,c in((-2.0,-.9),(-1.3,-1.45),(-.5,-1.7),(.3,-1.65),(.9,-1.2),(-1.4,-.2),(2.3,.5),(1.7,1.15),(1.0,1.45),(.2,1.5),(-.2,1.0))]}          # 밧줄을 따라 놓인 작은 그늘들(둘레 상자 하나로 두면 네모난 그늘이 드러난다)
ROUND=r'xc_(nightbulb|heave|guardlamp|giantspool|tiltcup|floorneedle|bigbutton|pincushion|thimble|gardenpost|linecart|kickboards|drainpump|streetlamp|bballhoop|lanereel|quiltroll)|xd_(cutring|post|waterjar|straw|stretcher|spot|maple|ropepost|medlamp|stump|sheave|cablecoil|buffer|parcel)|xe_(streetclock|snowrick|suitcase|bentwire|firebell|beacon|sled|sensormast|iceblock|robotarm|stoplamp|searchlight|sonichorn|shard|maskpole|relic|onechair|roundtable|saucer|snowtram|newsstand)|xa_(inkwell|pagecurl|typeblock|blotter|ladle|tipdrum|picspot|wcan|semaphore|bigchand|giltchair|waxlump|crystal|docbundle|bentlamp|bluepail|paperwit|fountainpen|crumple|roadslab|slagheap|anvil|forsythia|jars|clothesline|tricycle|yardtap)|xb_(wreck|bassdrum|horn|flagpole|semaphore|wheelset|handcar|blocksig|giantpen|newsroll|inkdrum|sortheap|pot|bigsignal|phonebox|stonelamp|sprout|starpot|coatchair|threadpost|watchchair|waylamp|staysword|stepladder|irondoor)|rb_(medkit|lostcase|tilecol|oldchair|cuptable|cradle|waxclock|tentacle|castlelamp|castletable|soldier|stdbanner|snowglass|paintcan|stepladder|officer|tavtable|barrel|blueflake|chefshade|cleancart|lilac|bedchair|easel|fallbeam|clapper|tornchair|plazalamp|planter|bikerack|brush|painttube|cypress|easelroad|haycart|gaslamp|bellcart|snowbank)|s3_(fallen|pile|wornshoe|weights|plaster|throneover|tipbench|airrift|lampfallen|standbroken|queuepost|watercool|suitrack|medtray|callboard|gearseg|puppet|ropecoil|cart|foldchairs|tentpole|fallencurtain|bandage|dobokpiece|cracked|blade|trash|tubs|matroll|dobokline|under|drape)|s2_(umbrella|yardlamp|tchair|mchair|mstand|wetstool|timpani|cellocase|schoolbag|oneshoe|micstand|rollbox1|mopbucket|deskfall|chairfall|climbchair|duster|xylo|grand|towelchair|heightscale|projector|rollboard|curtain)|s1_(parlortable|wingchair|sugar|tealeaf|needle|tilehand|hatstand|slippers|rosepot|gardener|treerose|spoolcart|watercan|gardenlamp|hedgeball|bigshoe|face|napkin|fork|fallcup|watch|dressform|apronheap|wiltvase|sewbox|fallwing|corecradle|shoerow|crouch|guardchair|nightstand|blankets|nightsac|shade[01]|rootknot|flash|chaser|tendril|brokenslab|ragdoll|paintpot|newel|stairlamp|lap|tableleg)|s4_(scooter|lamp4|weeds|culvert|fridge(?!big)|trash|keepsign|bricks|tires|stake|raincoat|deadplant|umbstand|bettable|maneat|boltchair|hoststand|traycart|water|guardchair|crowbar|ext|cone|lostshoe|slab|brokecol|fallduct|bottles|spooltable|bookpile|easel|artstool|wedtable|collapsed|planks|nailbucket|homeshoes|garlicpot|sawhorse|lantern|drip|labstool|lattice|debate|lectern|wreath|twochairs|mic|bosschair|power|towermodel|cement|mixtub|rebar|worklamp|reel|phone|pyre|firebox|bag|album|charbeam|fire\d|c16_|soup)|s5_(stool|bentchair|coatchair|btable|gramo|coatrack|epole|lamppost|rickshaw|snowheap|jars|laundry|pump|handcart|bicycle|swivel|stove|docladder|washstand|mirror|uniform|fallchair|oilcan|fire(?![3-6])|ashpile|charlamp|lastglass|extra|banquet)|s6_(snowturret|warmech|snowprone|fallroof|holotable|coreshard|farecho|cradle|meter|ivstand|chaser|deaddrone|radiopack|railcart|dustfall|bulkhead1|truss|waterdrum|shoes|rationdrop|timepad|quantum|labchair|spine|puppet|armfreeze|corestand|tank|siren|halfcolumn|gunpile|helm|vestdrop|bluejacket|stretcher|skeleton|relaymast|bentpole|turret|roofturret|ugv|salinecart|deathprint|serverpillar|deckslab|howitzer|carpile|apc|pier[01]|bigpier|cover1|crosscart|steelbundle|ringdoor|culvert)|s7_(guest|empty|host|big(doll|dobok|glass|vial|receipt|napkin)|trace|heap|split|echo|speaker|seatplan|mirror)|ra_(ped|pillarclock|gatebox|dogyeom|fallenbell|castlesteps|halfwreath|viewer|rope|readchair|mealtray|paintbox|vgchair|cdesk|desk31|frozensun|gianteasel|twocanvas|podium|schoolgate|door)|rc_(dobok|bluejar|umbrella|glasses|upole|nails|knives|fallchair|waxhands|goldchair|gild|raincoat|breakfast|emptychairs|papercrown|verdict|stretcher|gavel|briquette|mirror)|rd_(tallchair|watch|crawl|bal|lily|mooring|cleaver|alarm|order|helmets|inkhand|lamp_|rafter|furnace)|re_band|re_spot|re_clock|re_huddled|re_bags|re_rubble|re_turret|re_cables|rf_scale|rf_guestchair|rf_trapchair|rf_paperkid|rf_easelcloth|rf_stool|rf_sixtubes|rf_tablepic|rf_sdesk_c|rg_survivor|rg_deadheart|rg_bookheap|rg_snowlamp|rg_brushbowl|rg_dishtable|rg_signpost|rg_twokids|rg_knight|rg_keeper|rg_trumpet|rg_springpillar|rg_beadtube|rg_lowtable|rg_smilemask|rg_papermask|rg_strawdoll|rg_brokencol|rg_tired|rg_clockhand|rg_powerpole'   # 네모가 아닌 것: 발밑 그늘을 몸 쪽으로 좁힌다
HANG={r'rb_hang_(work|shade|opal)':.6,r'rb_hang_fluor':.52,r'rb_hang_knives':.30,r'rb_hang_tier':.10,r's3_hang_':.6,r's3_puppet':.22,r's2_hang_(tubeb?|off)$':.6,r's2_hang_tubehi$':.75,r's2_hang_offb$':.72,r's1_lap_':.26,r's1_tableleg':.07,r's4_hang_(tube|spot)':.6,r's4_hang_chand':.6,r'(r[ac]|s7)_hang_|s6_hang_cage|s5_hang_milk':.6,r's6_hang_cable0':.14,r's6_hang_cable1':.07,r's6_hang_crane':.09,r's6_hang_magnet':.30,r'rc_chainstone|rc_chandelier|rc_stamp':.14,r'rc_hangtower_':.10,r'rc_hanggallery_|rc_tuberig_':.10,r'rd_eyebeam_|rd_hangmass_':.45,r're_strap_':.24,r're_rig_|s01_clock|s01_hang|rf_hang_(?!brush)':.6};NOFOOT=r'xc_(exitarch|signalbell|threadwall|homedoor|cozywin|poolladder|opengate|flashlight|rootspine)|xa_(upsidepic|openwindow|walldraw|giantbrush|fallpane|crystal)|xd_(wind|shaftlamp|shaftdoor|entrygate|dojogate|frontdoor|yardgate)|xb_(stall|niche|cablebox|exitdoor|gapx|toolrack|shutter|litshop|nightpane|world|lightdoor|giantbook)|rb_(meltschool|stnsign|routemap|gallamp|goldpaint|darkwin|litwin|walllamp|potrack|barmirror|extcab|hang)|s3_(motto|beltrack|walldent|wallpad|holewall|hang|chunk|airrift|puppet|drain|blade)|s2_(halfboard|bigboard|clock|notice|nightwin|classphoto|craftbd|board|roll30|motto|planboard|keycab|fullboard|chalkwall|chalkheap|staffbd|composer|eyechart|studioglass|onair|hornspk|exitsign|sign|guardshade|hang|blindwall|gradmirror|hydrant|facade|classdoor|latchdoor|archopen)|s1_(cupcrack|shears|apronrail|pattern|sixsheets|obeywall|rosearch|shade2)|s4_(ledclock|fl\d|ruleboard|potrail|keyrack|facewall|portrait|exitlight|crackedwall|drawing|curtain|knock|speaker|vent|hang|mic|phone|cushion|fire\d)|s5_(fire[3-6]_|tear|tramwin|beerframe|hang|tracemap|walltel|wallclock|orderframe|burnwin)|s6_(bigscreen|worldscreen|ventwin|intercom|seapic|calendar|tvset|pad|futon|hang|skydrone|floatgun|seamap|eyeview)|s7_(maskrow|curtain)|ra_(saucer|blacksun|board|pic_|starwin|repro|meltclock|sunpatch|gatebox)|rc_(vaultcap|chainstone|chandelier|stamp|hangtower|hanggallery|tuberig|portrait|glasses)|rd_(swing|keyboard|springwin|eyebeam|hangmass|torch|brush|scraps|seam)|re_(banner|timetable|trainwin|rack|emlamp|smudge|rig|strap)_|rf_(blueprint|blackboard|canerack|swindow|paperchain)_|s01_clock|g_frame|rg_vinylwin|rg_brokenwin|rg_stained|rg_stump|rg_log_|.*_wall_|.*_hang_'
def chests(h=(54,74)):
    """보물상자 낱장 두 개(사몽 모든 구역): 게임이 투명한 둘레를 잘라 쓰므로 딱 맞게 자르고, 두 장의 몸통 크기가 같게 높이를 정한다"""
    import numpy as np;from PIL import Image
<<<<<<< /tmp/tmpxt8x6xod
    os.makedirs('/tmp/wc/bl/prop',exist_ok=True);o={};k=None
    for n in('closed','open'):
        im=Image.open(f'{FIN}/g_chest_{n}.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());m=json.load(open(f'{FIN}/g_chest_{n}.json'));k=k or h[0]/im.size[1];p=f'/tmp/wc/bl/prop/chest-{n}.webp';im.save(p,quality=92,method=6,alpha_quality=100);o[n]=[f'assets/r1620/prop/chest-{n}.webp',round(im.size[1]*k,1)]
=======
    os.makedirs('/tmp/wd/bl/prop',exist_ok=True);o={};k=None
    for n in('closed','open'):
        im=Image.open(f'{FIN}/g_chest_{n}.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());m=json.load(open(f'{FIN}/g_chest_{n}.json'));k=k or h[0]/im.size[1];p=f'/tmp/wd/bl/prop/chest-{n}.webp';im.save(p,quality=92,method=6,alpha_quality=100);o[n]=[f'assets/r1620/prop/chest-{n}.webp',round(im.size[1]*k,1)]
>>>>>>> /tmp/tmpzk67trow
    return o
def clues():
    """단서 받침 네 가지(사몽 모든 구역): 딱 맞게 자르고, 그린 배율 그대로의 높이"""
    from PIL import Image
    o={}
    for n in('wood','steel','stone','rock','back','next','lamp','save'):
<<<<<<< /tmp/tmpxt8x6xod
        im=Image.open(f'{FIN}/g_clue_{n}.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());k=json.load(open(f'{FIN}/g_clue_{n}.json'))['k'];im.save(f'/tmp/wc/bl/prop/clue-{n}.webp',quality=92,method=6,alpha_quality=100);o[n]=[f'assets/r1620/prop/clue-{n}.webp',round(im.size[1]/k,1)]
=======
        im=Image.open(f'{FIN}/g_clue_{n}.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());k=json.load(open(f'{FIN}/g_clue_{n}.json'))['k'];im.save(f'/tmp/wd/bl/prop/clue-{n}.webp',quality=92,method=6,alpha_quality=100);o[n]=[f'assets/r1620/prop/clue-{n}.webp',round(im.size[1]/k,1)]
>>>>>>> /tmp/tmpzk67trow
    return o
def small(k,q=.62):
    m=json.load(open(f'{FIN}/{k}.json'));x0,x1,y0,y1=m['lo'][0],m['hi'][0],-m['hi'][1],-m['lo'][1];cx,cy,w,h=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2*q,(y1-y0)/2*q
    return [[round(v,2) for v in(cx-w,cy-h,cx+w,cy+h)]]
def darkfade(part=.62,lo=.30,cf=.10):
    """천장에서 거꾸로 내려온 덩치: 위로 갈수록 어둠에 묻힌다(비치지 않고 색만 어두워진다)"""
    def f(im):
        h=im.shape[0];r_=np.clip(np.arange(h)/(h*part),0,1);r_=(lo+(1-lo)*r_*r_*(3-2*r_))[:,None,None];o=im.copy();o[...,:3]=(o[...,:3]*r_).astype(np.uint8);return cordfade(cf)(o)
    return f
def goldup(k=1.5):
    """게임의 어두운 물들임에 바래는 금빛만 미리 짙게(주황~노랑 색조의 채도)"""
    def f(im):
        import cv2
        o=im.copy();h=cv2.cvtColor(o[...,:3].copy(),cv2.COLOR_BGR2HSV).astype('f4');m=np.clip(1-np.abs(h[...,0]-20)/12,0,1)*np.clip((h[...,1]-40)/40,0,1);h[...,1]=np.clip(h[...,1]*(1+(k-1)*m),0,205);h[...,2]=np.clip(h[...,2]*(1+.10*m),0,250);o[...,:3]=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR);return o
    return f
def gain(k=1.2,lift=0,hue=0):
    """어두운 방에서 주인공이 되는 물건만 조금 밝게"""
    def f(im):
        o=im.copy();v=im[...,:3].astype('f4')
        if hue: g=v*k+lift*(v.max(-1,keepdims=True)>6);m=g.max(-1,keepdims=True);o[...,:3]=np.clip(g*np.minimum(1,248/np.maximum(m,1)),0,250).astype(np.uint8);return o
        o[...,:3]=np.clip(v*k+lift*(v.max(-1,keepdims=True)>6),0,250).astype(np.uint8);return o
    return f
def despeck(im,n=12):
    """본체에서 떨어진 몇 픽셀짜리 부스러기를 지운다"""
    import cv2;o=im.copy()
    for T in(8,30,60,100):
        c,lab,st,_=cv2.connectedComponentsWithStats((o[...,3]>T).astype(np.uint8),connectivity=4)
        for i in range(1,c):
            if st[i,cv2.CC_STAT_AREA]<n:o[cv2.dilate((lab==i).astype(np.uint8),np.ones((3,3),np.uint8))*(o[...,3]<=np.maximum(T,o[lab==i][...,3].max()))>0]=0
    return o
GAIN={r"xc_rootspine":(np.array((.60,.66,.82)),0,0),r"xc_nightbulb":(1.25,6,1),r"xc_(tiltcup|teaboard|exitarch|opengate|cozywin|gardengate|picket|flashlight)":(1.0,0),r"xc_giantspool":(1.12,4),r"xc_":(1.18,6,1),r"xd_(liftcab|stump|sheave|cablecoil|slabfall|parcel)":(1.35,10),r"xd_(winch|shaftdoor|counterweight|buffer|shaftlamp)":(1.45,13),r"xd_(mail|wind|frontdoor)":(1.4,12),r"xd_(stand|spot|stretcher)":(1.75,20),r"xd_entrygate":(1.45,14),r"xd_(post|waterjar|straw|yardgate)":(1.72,20),r"xd_cutring":(1.45,18),r"xd_(maple|ropepost|dobokbench|medlamp|dojogate)":(1.5,14),r"xe_(charfront|bentwire|newsstand|firebell)":(1.45,13),r"xe_(hangframe|robotarm|partbin|stampgate|sonichorn|searchlight|saucer|shard|sensormast)":(1.38,11),r"xe_(roundtable|onechair|maskpole|relic|shade)":(1.34,9),r"xe_(litresid|darkresid|sentrybox|streetclock)":(1.24,7),r"xe_":(1.14,4),r"xa_(lowtable|jars|clothesline|tricycle|yardtap|openwindow|homegate|forsythia|walldraw)":(1.28,8),r"xa_(papercascade|shelfladder|stamppress|clerkdesk|whitechair)":(1.25,8),r"xa_(gearwall|bellows|roadslab|anvil|ladle)":(1.55,16),r"xa_furnace":(1.42,14),r"xa_(typeblock|inkwell|blotter|fountainpen)":(1.30,8),r"xa_bigchand":(1.25,6),r"xa_(cubehouse|twinscreen|paperwit)":(1.22,8),r"xa_(sunbox0|bloombed)":(1.30,6),r"xa_(sunbox1|potbench|paintcart|picspot|semaphore|ptlever|tieheap|turnhut|yestersign)":(1.35,9),r"xa_upsidepic":(1.18,6),r'xb_blocksig':(2.1,26),r'xb_(gear|hammer|furnace|irondoor|toolrack|bigsignal|policebox|press|blocksig|wreck|niche|knot|semaphore|cablebox)':(1.45,12),r'xb_(waylamp|lightdoor|world|coatchair|plinth|exitdoor|canvas|giantbook|door)':(1.10,3),r'xb_':(1.24,7),r'rb_(snowglass|blueflake|lilac|hang_|walllamp|litwin|goldpaint|gallamp|easel|sickbed)':(1.06,2),r'rb_(darkwin|keepgate|soldier|drapeclock|waxclock|stdbanner|sealarch|castle|smokedoor|roomdoor|barrel|tavtable|clapper|burn|fallbeam)':(1.28,9),r'rb_':(1.16,6),r"s3_sedan":(1.12,5),r's3_(shadowstand|podium)':(1.7,20),r's3_(blackring|door16|ringpeek|puppet|airrift|gearseg|holewall)':(1.45,14),r's3_(fallen(curtain|3)|drape|under|dobokline1|suitrack|waitrow|regdesk|formtable|refdesk|throneover|tipbench|locker|booth|vending|shop|backdoor|callboard|cart|foldchairs|fusebox)':(1.35,11),r's3_(fallen|pile|dobok)':(1.12,9),r's3_walldent':(1.0,0),r's3_':(1.18,7),r's2_(roll30|classphoto|gradmirror|motto|clock|planboard|latchdoor|blindwall|composer|staffbd|eyechart|onair|studioglass)':(1.62,9),r's2_(shoeshelf|trophy|classdoor|desk|podium|cubby|tvcab|tdesk|archshelf|openroll|grand|riser|instshelf|xylo|latchdoor|nursedesk|refshelf|tapeshelf|console|dustdesk|archopen|monspk|craftbd|board|roll30|nightwin|classphoto|gradmirror|hornspk|composer|cellocase|motto|amprack|mchair|mstand)':(1.30,4),r's2_(faceless|facade|fence|gate|hedge|sofa|teatable|filecab|rollbox|tchair|broomcab|schoolbag)':(1.20,3),r's1_opendoor':(1.7,10),r's1_(corecradle|corepipe|guardchair)':(1.30,3),r's1_nightsac':(1.55,8),r's1_(greatroot|rootknot|rootwound)':(1.30,3),r's5_(backbar|bar\d|piano|beerframe|gramo|coatrack|desk|recorddesk|wardrobe|filecab|docshelf|docbox|walltel|wallclock|docladder|bardoor|swivel)':(1.42,5),r's5_(shop|residwall|eaves|noticeboard|epole|policebox|residgate|woodpile|dustbin|bicycle|rickshaw|handcart|ruinshop|brickstand|gateruin|charlamp|burntram|jars|pump)':(1.30,4),r's5_tramwin':(1.5,4),r's5_(burn(beam|post|win|screen)|rubwall|oilcan|ashpile)':(1.25,3),r'rg_(stump|log)':(1.22,2),r'rf_(blackboard|blueprint)_':(1.32,4),r'rf_hang_hook':(1.45,6),r's7_host':(1.42,6),r's7_table_[017]':(1.34,3),r's7_table_':(1.24,2),r's7_(masktable|empty|guest)':(1.22,2),r's7_echo':(1.12,0),r's7_bigdobok':(1.75,8),r's7_bigdoll':(1.18,2),r's7_heap':(1.95,9),r's6_(bigscreen|worldscreen)':(1.55,5),r's6_(tvset|calendar)':(1.3,3),r's6_(apc1|carpile1|pier|bigpier|bentpole|skydrone|relaymast|culvert|howitzer1|cover|alienboard|seamap)':(1.42,5),r's6_(ugv|floatgun|deckslab|gunpile|corestand|siren|roofturret|steelbundle|cmdtent)':(1.22,3),r's7_trace_belt':(1.35,4)}
def pool(name,L,a=.75,rx=1.55,z=.74,tint=(1.0,.86,.62)):
    """탁자 위에 떨어진 등불 웅덩이: 등 자리 L(탁자 가운데에서 잰 칸)을 조각 그림 자리로 옮겨 그만큼만 밝힌다"""
    m=json.load(open(f'{FIN}/{name}.json'));s_=m['k'];at=m.get('at',[0,0])
    def f(im):
        h,w=im.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype('f4');r=w/m['w'];g=np.zeros((h,w),'f4')
        for lx,ly in L:
            dx,dy=lx-at[0],ly-at[1];px=(m['ox']+(dx-dy)*34*s_)*r;py=(m['oy']+((dx+dy)*17-z*41.64)*s_)*r;g+=np.exp(-(((xx-px)/(rx*48*s_*r))**2+((yy-py)/(rx*24*s_*r))**2)*1.3)
        o=im.copy();v=im[...,:3].astype('f4');o[...,:3]=np.clip(v*(1+a*.62*g[...,None])+g[...,None]*np.minimum(1,v.max(-1,keepdims=True)/60)*np.array((-6,21,40),'f4'),0,246).astype(np.uint8);return o
    return f
MELT={r's3_walldent':(.20,.55),r's4_facewall':(.17,.62),r's4_knock':(.15,.55)}   # 벽에 돋은 것: 둘레가 벽 빛깔로 가라앉고 가장자리는 우글우글하게 뜯긴다(오려 붙인 판처럼 보이지 않게)
def melt(q,lo):
    def f(im):
        import cv2
        h,w=im.shape[:2];o=im.copy();a=o[...,3];p=cv2.copyMakeBorder((a>24).astype(np.uint8),1,1,1,1,cv2.BORDER_CONSTANT,value=0);d=cv2.distanceTransform(p,cv2.DIST_L2,5)[1:-1,1:-1];r=np.random.RandomState(w);n=cv2.GaussianBlur(r.rand(h,w).astype('f4'),(0,0),3.2);n=(n-n.min())/(n.max()-n.min());e=d-n*w*q*.62;keep=cv2.morphologyEx((e>0).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));c,L,S,_=cv2.connectedComponentsWithStats(keep,connectivity=4);keep=(L==1+int(np.argmax(S[1:,4]))) if c>1 else keep>0
        t=np.clip(e/(w*q),0,1);t=t*t*(3-2*t);o[...,:3]=(o[...,:3]*(lo+(1-lo)*t)[...,None]).astype(np.uint8);o[...,3]=np.where(keep,a*np.clip(e/1.6,0,1),0).astype(np.uint8);return o
    return f
def creased(seed=1,n=30,s=.19,push=4.2):
    """구겨진 종이: 무작위 접힌 금마다 기울기가 꺾이는 면으로 나누어, 면마다 밝기를 달리하고 그만큼 그림을 밀어 줄이 어긋나게 한다"""
    def f(im):
        import cv2
        h,w=im.shape[:2];r=np.random.RandomState(seed*97+w);yy,xx=np.mgrid[0:h,0:w].astype('f4');x,y=(xx-w/2)/(w/2),(yy-h/2)/(h/2);gx=np.zeros((h,w),'f4');gy=gx.copy()
        for i in range(n):
            a=r.uniform(0,2*np.pi);o=r.uniform(-.85,.85);k=r.uniform(.5,1.0)*r.choice((-1,1));t=np.sign(x*np.cos(a)+y*np.sin(a)-o)
            if i%2: b_=a+np.pi/2;o2=r.uniform(-.6,.6);t=t*(x*np.cos(b_)+y*np.sin(b_)>o2)                  # 반쪽만 접힌 금
            gx+=t*np.cos(a)*k;gy+=t*np.sin(a)*k
        gx-=gx.mean();gy-=gy.mean();sd=float(np.sqrt((gx**2+gy**2).mean()));gx,gy=[cv2.GaussianBlur(v/sd,(0,0),.8) for v in(gx,gy)];p=push*w/110
        o=cv2.remap(im,((xx-w/2)*1.12+w/2+gx*p),((yy-h/2)*1.12+h/2+gy*p),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0);sh=np.clip(1-(gx*.6+gy*.8)*s*1.5,.50,1.16);e=np.abs(cv2.Laplacian(sh.astype('f4'),cv2.CV_32F));sh=sh*(1-np.clip(e*1.1,0,.30));m=(o[...,3]>30).astype(np.uint8);c,L,S,_=cv2.connectedComponentsWithStats(m,connectivity=4)
        if c>1: o[...,3]=np.where(L==1+int(np.argmax(S[1:,4])),o[...,3],0)
        o[...,:3]=np.clip(o[...,:3].astype('f4')*sh[...,None],0,250).astype(np.uint8);return o
    return f
def bgr(f): return lambda im:f(im[...,[2,1,0,3]].copy())[...,[2,1,0,3]].copy()      # 꾸러미 그림은 색 순서가 거꾸로(BGRA)다
def inside(kind,side):
    """문·창 너머 풍경: 열쇠 빛깔(주황)로 구운 빈 자리를 벽 기울기에 맞춰 그린 그림으로 채운다. gate=노을 든 마당과 옛집, window=등불 켜진 방"""
    def f(im):
        import cv2
        h,w=im.shape[:2];R,G,B,A=[im[...,i].astype(int) for i in range(4)];m=((A>200)&(R>225)&(G>150)&(B<185)&(G-B>42)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));c,L,S,_=cv2.connectedComponentsWithStats(m)
        for i in range(1,c):
            if S[i,4]<60: m[L==i]=0
        if m.sum()<200: return im
        k=3;yy,xx=np.nonzero(m);sg=.5 if side=='n' else -.5;t0=yy-sg*xx;u0,u1=xx.min(),xx.max()+1;lo,hi=np.percentile(t0,.4),np.percentile(t0,99.6);W,H=int((u1-u0)*k*1),int((hi-lo)*k);P=Image.new('RGB',(W,H));d=ImageDraw.Draw(P);g=lambda a,b,q:tuple(int(a[i]+(b[i]-a[i])*q) for i in range(3));r=np.random.RandomState(7)
        X=lambda p:[(x*W,y*H) for x,y in p]
        if kind=='gate':
            for y in range(H):
                q=y/H;d.line([(0,y),(W,y)],fill=g((255,224,158),(248,186,112),q/.50) if q<.50 else g((176,126,78),(226,176,112),(q-.50)/.50))
            d.polygon(X([(0,.40),(.18,.36),(.42,.41),(.70,.35),(1,.41),(1,.56),(0,.56)]),fill=(206,150,104));d.rectangle([.24*W,.38*H,.80*W,.62*H],fill=(222,178,126));d.polygon(X([(.16,.40),(.27,.27),(.78,.27),(.88,.40)]),fill=(142,84,66))
            for i in range(9): x=.19+.076*i;d.line(X([(x,.40),(x+(.5-x)*.18,.275)]),fill=(116,66,54),width=max(1,W//90))
            d.rectangle([.33*W,.45*H,.47*W,.62*H],fill=(126,82,58));d.rectangle([.57*W,.45*H,.73*W,.55*H],fill=(255,238,176));d.line(X([(.65,.45),(.65,.55)]),fill=(150,96,62),width=max(1,W//70));d.line(X([(.57,.50),(.73,.50)]),fill=(150,96,62),width=max(1,W//70));d.polygon(X([(.36,.62),(.46,.62),(.74,1.0),(.20,1.0)]),fill=(240,204,146))
            for cx,cy,s,n in((.07,.60,.13,70),(.95,.62,.12,64)):
                for _ in range(n): x,y=cx+r.normal(0,s*.55),cy+r.normal(0,s*.62);q=r.uniform(.010,.022)*W;d.ellipse([x*W-q,y*H-q,x*W+q,y*H+q],fill=((250,204,58),(228,168,36),(255,224,104),(120,132,60))[r.randint(4)])
        else:
            for y in range(H): d.line([(0,y),(W,y)],fill=g((250,206,136),(206,136,82),(y/H)**1.2))
            for i in range(12): d.line(X([(i/11,0),(i/11,1)]),fill=(236,184,116),width=1)
            d.rectangle([.28*W,.24*H,.42*W,.44*H],fill=(120,74,50));d.rectangle([.305*W,.27*H,.395*W,.41*H],fill=(238,214,166));d.rectangle([.50*W,.52*H,.86*W,1.0*H],fill=(112,66,46));[d.rectangle([.53*W,y*H,.83*W,(y+.13)*H],fill=(140,86,58)) for y in(.57,.74,.90)];[d.ellipse([.665*W,(y+.05)*H,.695*W,(y+.08)*H],fill=(232,190,110)) for y in(.57,.74,.90)];d.line(X([(.60,0),(.60,.12)]),fill=(96,60,44),width=2);d.polygon(X([(.52,.22),(.56,.12),(.64,.12),(.68,.22)]),fill=(255,240,186))
        a=np.asarray(P.filter(ImageFilter.GaussianBlur(.8*k))).astype('f4');Y,Xx=np.mgrid[0:h,0:w].astype('f4');mu=((Xx-u0)*k).astype('f4');mv=((Y-sg*Xx-lo)*k).astype('f4');o=cv2.remap(a,mu,mv,cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);e=cv2.distanceTransform(m,cv2.DIST_L2,5);o=o*(.80+.20*np.clip(e/7,0,1))[...,None];M=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),np.uint8)).astype('f4'),(0,0),.7)[...,None];im=im.copy();im[...,:3]=np.clip(im[...,:3]*(1-M)+o*M,0,255).astype(np.uint8);return im
    return f
def molten(rad=.05):
    """쇳물·불씨: 누렇게 날아간 빛을 가장자리는 붉은 주황, 속은 노란 주황으로 다시 칠한다"""
    def f(im):
        import cv2
        h,w=im.shape[:2];R,G,B,A=[im[...,i].astype(int) for i in range(4)];m=((A>120)&(R>196)&(G>92)&(R-B>40)&(R>=G-2)).astype(np.uint8)|((A>120)&(R>236)&(G>226)).astype(np.uint8);d=cv2.distanceTransform(cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT,value=0),cv2.DIST_L2,5)[1:-1,1:-1];r=np.random.RandomState(3);n=cv2.resize(r.rand(max(2,h//9),max(2,w//9)).astype('f4'),(w,h),interpolation=cv2.INTER_CUBIC);t=np.clip(d/(w*rad),0,1)*.72+n*.30;K=np.array([(168,44,14),(226,88,22),(250,146,42),(255,206,104)],'f4');q=np.clip(t,0,.999)*3;i=q.astype(int);c=K[i]+(K[np.minimum(i+1,3)]-K[i])*(q-i)[...,None];D=(cv2.dilate(m,np.ones((3,3),np.uint8))*((A>60)&(R>130)&(R+G+B>330))).astype(np.uint8)|m;M=np.maximum(D.astype('f4'),cv2.GaussianBlur(D.astype('f4'),(0,0),.6))[...,None];im=im.copy();im[...,:3]=np.clip(im[...,:3]*(1-M)+c*M,0,255).astype(np.uint8);return im
    return f
POOL=[(-7.9,.05),(-.2,.1),(7.6,.05)]
def chain_(fs):
    def f(im):
        for q in fs: im=q(im)
        return im
    return f
GOLDUP=r'xa_(sunbox0|bloombed|giltchair|bigchand|opbox|forsythia)|s7_(mirror|maskrow|echo|curtain|big(plate|vial|roll)|sideboard|table_|trace_(lip|pencil))|ra_(pic_|podium|rope|emptythrone|vgchair|sunbed|sunpatch|frozensun|blacksun|starwin|repro)|rc_(gild|gold|vaultdoor|vaultcap|chandelier|portrait|raincoat|papercrown|fallchair|mirror|judgebench|emptychairs)'
def posts(ks):
    d={}
    for k in ks:
        fs=[goldup()] if re.match(GOLDUP,k) else []
        fs+=[cordfade(v) for r,v in HANG.items() if re.match(r,k) and not re.match('|'.join(DARK),k)]+[darkfade(*v) if isinstance(v,tuple) else darkfade(v) for r,v in DARK.items() if re.match(r,k)]
        fs+=next(([gain(*v)] for r,v in GAIN.items() if re.match(r,k)),[])
        fs+=next(([melt(*v)] for r,v in MELT.items() if re.match(r,k)),[])
        if re.match(r's7_table_\d+$',k): fs.append(pool(k,POOL))
        if re.match(r'xa_(homegate|openwindow)_',k): fs.insert(0,bgr(inside('gate' if 'gate' in k else 'window',k[-1])))
        if re.match(r'xa_(ladle|slagheap|furnace)',k): fs.insert(0,bgr(molten(.03 if 'furn' in k else .06)))
        if re.match(r'xa_crumple\d',k): fs.append(creased((11,8,7)[int(k[-1])]))
        if k.startswith('xc_ginkgotree'): fs.append(despeck)
        if fs: d[k]=chain_(fs)
    return d
DARK={r'rb_hang_tier':.66,r'rc_hangtower_':.66}
def packof(k,name,rules):
    for r,n in rules:
        if re.match(r,k):return n
    return None
if __name__=='__main__':
    want=sys.argv[1:];known={};books=[]   # 인자 = 만들 모듈 이름들(없으면 모두)
    for i,(file,mod) in enumerate(BOOK):
        if want and mod not in want:                              # 만들지 않는 꾸러미의 조형물도 이름은 안다(다른 꾸러미가 빌려 쓴다)
<<<<<<< /tmp/tmpxt8x6xod
            if os.path.exists(f'/tmp/wc/sets/.pack-{mod}.json'):
                for p in json.load(open(f'/tmp/wc/sets/.pack-{mod}.json'))['pack'].values(): known.update({k:p for k in p['art']})
            continue
        if not os.path.exists(f'/tmp/wc/sets/{mod}.py'):continue
=======
            if os.path.exists(f'/tmp/wd/sets/.pack-{mod}.json'):
                for p in json.load(open(f'/tmp/wd/sets/.pack-{mod}.json'))['pack'].values(): known.update({k:p for k in p['art']})
            continue
        if not os.path.exists(f'/tmp/wd/sets/{mod}.py'):continue
>>>>>>> /tmp/tmpzk67trow
        M=importlib.import_module(mod);zones=M.zones(tab);rules=M.PACK;looks={z.look:(lk(*v[:3],**(v[3] if len(v)>3 else {}))) if isinstance(v,tuple) else lk(v) for z in zones for v in [M.LOOK[z.id]]}
        used=sorted({k for z in zones for q in z.d['props'] for k in(q[0],*([q[3]['alt']] if len(q)>3 and 'alt' in q[3] else []),*(q[3].get('seq',[]) if len(q)>3 else []))}-set(known));groups={}
        for k in used:
            n=packof(k,file,rules);assert n,(k,'묶음 규칙이 없다');groups.setdefault(n,[]).append(k)
<<<<<<< /tmp/tmpxt8x6xod
        cache=f'/tmp/wc/sets/.pack-{mod}.json';sig={n:[(k,os.path.getmtime(f'{FIN}/{k}.png')) for k in ks] for n,ks in groups.items()};old=json.load(open(cache)) if os.path.exists(cache) else {};packs=[]
=======
        cache=f'/tmp/wd/sets/.pack-{mod}.json';sig={n:[(k,os.path.getmtime(f'{FIN}/{k}.png')) for k in ks] for n,ks in groups.items()};old=json.load(open(cache)) if os.path.exists(cache) else {};packs=[]
>>>>>>> /tmp/tmpzk67trow
        for n,ks in sorted(groups.items()):
            if old.get('sig',{}).get(n)==json.loads(json.dumps(sig[n])) and os.path.exists(f'{OUT}/{n}.webp'):packs.append(old['pack'][n]);continue
            packs.append(pack(n,ks,2,OUT,URL,q=90,post=posts(ks),foot={k:[] for k in ks if re.match(NOFOOT,k)}|{k:small(k) for k in ks if re.match(ROUND,k)}|{k:FOOT[k] for k in ks if k in FOOT}))
        json.dump({'sig':sig,'pack':{next(iter(p['atlas'])):p for p in packs}},open(cache,'w'))
        for p in packs:known.update({k:p for k in p['art']})
        dump(zones,packs,looks,f'{DEV}/{file}',shade={'a':.55,'soft':.26},filt='saturate(.86) brightness(.92)',base=i==0,known=known,chest=chests() if i==0 else None,clue=clues() if mod=='z_rg' else None)
