# bg.sh 이름 [동작…] : boss_gen 으로 굽고 심고 잰다
cd /tmp/e1; unset NODE_OPTIONS; n=$1; shift; B=/tmp/w/old/$n.glb; [ -f /tmp/gt/r38/${n}R.glb ] && B=/tmp/gt/r38/${n}R.glb
[ $# -gt 0 ] && [ -f /tmp/gt/r38/${n}N.glb ] && B=/tmp/gt/r38/${n}N.glb
python3 -W ignore boss_gen.py $n "$@" || exit 1; case $n in beel) export HALF='^(ar[0-9]|sk|ty|k[RmL]|c[0-9]|tw|tl|st|sb|cn)' SLOW='^idle';; seoyun) export HALF='^(k[0-9]|sk|r[st]|h[ABC])' SLOW='^idle';; esac; node gwpk.mjs $B out_$n.json /tmp/w/tmp_$n.glb && mv /tmp/w/tmp_$n.glb /tmp/gt/r38/${n}N.glb
k=$(case $n in mammon) echo mammonAdult;; boy) echo mammonBoy;; wrath) echo wrathEar;; beel) echo beelzebub;; *) echo $n;; esac)
. /tmp/oC/env.sh; GLB=/tmp/gt/r38/${n}N.glb ONLY=$k PROBE=$PROBE node /tmp/wtF/r96/qa/r3380/body-sense-cpu-check.cjs | grep -E "FAIL|검사|breath"
