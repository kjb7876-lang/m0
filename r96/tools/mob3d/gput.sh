# 수문장을 저장소로: bash gput.sh <R번호> <구역> g01 g02 … (GLB·모델·동작·색 맞춤)
R=/tmp/w/wt/r96; r=$1; z=$2; shift 2; mkdir -p $R/runtime-text/assets/r$r $R/tools/r$r $R/qa/r$r
for x in "$@"; do n=${x#g}; g=$R/runtime-text/assets/r$r/$z-time-gatekeeper-$n.glb; cp /tmp/w/gt/$x/out.glb $g; mkdir -p $R/tools/r$r/$x; cp /tmp/w/$x/t/model.py /tmp/w/$x/t/motion.py $R/tools/r$r/$x/; cp /tmp/w/$x/tone /tmp/w/$x/art $R/tools/r$r/$x/; echo "$x $(stat -c %s $g)"; done; cp /tmp/w/kit/{gate,gmo,hum}.py $R/tools/mob3d/
