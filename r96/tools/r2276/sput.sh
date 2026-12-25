# 사몽 몹을 저장소로: bash sput.sh <작업칸> <R번호> <종류> <glb 이름> <이름> <원화 정규식> <px> [돌려세우기=14] [눈높이=12]
cd /tmp/m; w=$1; r=$2; k=$3; g=$4; n=$5; a=$6; R=/tmp/m/wt/r96
mkdir -p $R/runtime-text/assets/r$r $R/tools/r$r; cp gt/$w/out.glb $R/runtime-text/assets/r$r/$g.glb; cp $w/t/model.py $w/t/motion.py $w/tone $w/art $R/tools/r$r/
ROW=",px:$7,samong:true,rim:true" python3 -I /tmp/mkit/wire.py /tmp/m/wt R$r $k assets/r$r/$g.glb "$n" "$a" ${9:-12} ${8:-14} "${Z:-sz115-S06}"; cd wt; node r96/qa/r$r/r$r-cpu-check.cjs 2>&1 | grep -v "^$" | head -2 | cut -c1-300
