# 몹 3D 검사 한꺼번에: bash chk.sh <저장소> <기록> <동시 개수> [파일 …]
cd $1; L=$2; P=$3; shift 3; [ $# = 0 ] && set -- $(ls r96/qa/r13{12,15,16,17,22,26,29,30,31,42,43,72,82,85,89,96}*/*cpu-check.cjs r96/qa/r1322c/*cpu-check.cjs r96/qa/r1410/*cpu-check.cjs r96/qa/r1484/*cpu-check.cjs r96/qa/r178[01]/*cpu-check.cjs r96/qa/r179*/r*-cpu-check.cjs r96/qa/r180*/r*-cpu-check.cjs r96/qa/r19[678]*/r*-cpu-check.cjs 2>/dev/null | sort -u)
: > $L; printf '%s\n' "$@" | xargs -P $P -I{} bash -c 'o=$(nice -n 10 node {} 2>&1);c=$?;echo "$c {} $(echo "$o" | grep -v "^$" | tail -1 | cut -c1-140)" >> '$L; echo END >> $L
