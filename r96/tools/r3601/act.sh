# act.sh 이름 : 큰 동작 넷을 지어 심고 미리보기 q_<이름>.jpg
export PATH=/tmp/n24/node_modules/node/bin:$PATH; unset NODE_OPTIONS; k=$1; D=/tmp/oD31/$k; mkdir -p $D /tmp/gt/gem/s31; S=${SRC:-/tmp/bkA/out/ts_$k/k0.glb}
[ -n "$NOEX" ] || node /tmp/w/gw/gwex.mjs /tmp/bkA/out/ts_$k/k0.glb $D/ex.json >/dev/null || exit 1
python3 /tmp/sp31/sp31.py $k >$D/b.log 2>&1 || { echo "$k 실패"; tail -3 $D/b.log; exit; }
node /tmp/w/gw/gwpk.mjs $S $D/acts.json $D/new.glb >$D/pk.log 2>&1 || { echo "$k 심기 실패"; tail -3 $D/pk.log; exit; }
/bin/cp $D/new.glb /tmp/gt/gem/s31/$k.glb
[ -n "$NOPV" ] || H=${H:-3.2} CELL=170 bash /tmp/w/fv.sh /gem/s31/$k.glb /tmp/sp31/q_$k.jpg "greetS 90 .3,.6,.95,1.2,1.6,2.0,2.2,2.6,3.0,3.5,4.0" "form1S 90 .3,.62,.86,1.1,1.6,1.9,2.4,2.55,2.7,2.9,3.4" "form2S 90 .3,.6,.9,1.3,1.6,1.96,2.4,2.8,3.1,3.4,3.8" "kneelS 90 .1,.3,.5,.8,1.0,1.4,1.9,2.6,3.6,3.9,4.5" >$D/pv.log 2>&1 || tail -3 $D/pv.log
/bin/rm -f /tmp/gt/gem/s31/$k.glb; echo $k $(stat -c %s $D/new.glb)
