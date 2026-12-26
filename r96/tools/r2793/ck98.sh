# bash ck98.sh <번호 앞말…> : 짓고 줄여 R2798 자리에 넣고 그 몹만 검사
cd /tmp/h; T="053-dist04-stitched-herald:stitchedHerald:stitched-herald:bbt
104-kair01-first-order-drill-wave:drillKnight:first-order-drill-knight:bat
02-ego-seizing-connector:egoConnector:ego-seizing-connector:qb
01-blindfold-cultist:blindCultist:blindfold-cultist:bbt
02-earcovered-cultist:deafCultist:earcovered-cultist:bbt
03-brainwash-signal-slime:signalSlime:brainwash-signal-slime:bat
05-nerve-cable-devourer:cableDevourer:nerve-cable-devourer:qb
172-kair10-time-gatekeeper-42:gate42:time-gatekeeper-42:ab"
for q in "$@"; do echo "$T" | grep "^$q"; done | tr ':' ' ' | xargs -P ${J:-3} -L 1 sh -c 'bash $3.sh $0 2>&1 | grep -v 높이; bash pk.sh $0 >/dev/null; cp p/$0.glb /tmp/w/wts/r96/runtime-text/assets/mob3d/r2798-$2.glb; cd /tmp/w/wts/r96; echo "$1 $(node qa/r2798/r2798-cpu-check.cjs $1 2>&1 | tail -1 | cut -c1-210)"'
