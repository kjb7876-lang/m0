# bash ck97.sh <번호 앞말…> : 짓고 줄여 R2797 자리에 넣고 그 몹만 검사
cd /tmp/h; T="154-kair08-time-gatekeeper-27:gate27:time-gatekeeper-27:ab
119-murder04-concealed-record-link:relief165:concealed-record-link:ab
17-mechanized-stage8-mercy-corrector:relief175:mercy-corrector:bbt
06-late-footsteps:relief233:late-footsteps:ab
08-torn-photo-wraith:relief238:torn-photo-wraith:bbt
202-black-pillar-gargoyle-a:pillarGargoyleBeast:black-pillar-gargoyle-beast:qb
212-fallen-sentinel-mid:fallenSentinel:fallen-sentinel:bbt"
for q in "$@"; do echo "$T" | grep "^$q-"; done | tr ':' ' ' | xargs -P 4 -L 1 sh -c 'bash $3.sh $0 2>&1 | grep -v 높이; bash pk.sh $0 >/dev/null; cp p/$0.glb /tmp/w/wts/r96/runtime-text/assets/mob3d/r2797-$2.glb; cd /tmp/w/wts/r96; echo "$1 $(node qa/r2797/r2797-cpu-check.cjs $1 2>&1 | tail -1 | cut -c1-210)"'
