P=${P:-4500}; B=http://127.0.0.1:$P
ev(){ curl -s -m 170 --data-binary "$1" "$B/eval"; echo; }
go(){ curl -s -m 170 "$B/go?z=$1"; echo; }
st(){ curl -s -m 170 "$B/step?s=$1&ms=${2:-16.7}&draw=${3:-0}"; echo; }
sh_(){ curl -s -m 100 "$B/shot?f=$1${2:+&clip=$2}"; echo; }
er(){ curl -s "$B/errs"; echo; }
wait_(){ for i in $(seq 1 60); do curl -s -m 2 "$B/errs" >/dev/null && return; sleep 1; done; }
# 보스 앞에 세우기: boss 구역 [dx dy]
face(){ ev "(()=>{const D=window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__,e=D.bossOf(room);for(const m of room.enemies)if(m!==e){m.hp=0;m.deadRecorded=true;m.spawnState='dead';}player.maxHp=777;player.hp=777;guide=false;auto=false;room.engaged=true;e.spawnState='active';e.hidden=false;let best=null;for(let r=${1:-4};r<9&&!best;r+=.5)for(let i=0;i<24;i++){const a=i*Math.PI/12,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;if(!blocked(x,y,.5)&&clearLine({x,y},e)){best=[x,y];if(x+y>e.x+e.y+1)break;}}player.x=best[0];player.y=best[1];cam.x=player.x;cam.y=player.y;e.maxHp=e.hp=1e9;window.__e=e;return JSON.stringify([e.name,+e.x.toFixed(1),+e.y.toFixed(1),+player.x.toFixed(1),+player.y.toFixed(1)]);})()"; }
hp(){ ev "(()=>{__e.hp=__e.maxHp*$1;player.hp=777;return 1})()"; }
gi(){ ev 'JSON.stringify([window.__STORYWORLD_BOSS_GIMMICK_R1640__.active(),window.__STORYWORLD_BOSS_GIMMICK_R1640__.inspect().stats,window.__STORYWORLD_BOSS_GIMMICK_R1640__.inspect().lastError,window.__STORYWORLD_BOSS_STAGE_R1641__.inspect()])'; }
