# 원본을 저장소와 프로젝트 폴더에 보관: bash save.sh
cd /tmp/w; T=/home/user/m0/r96/tools/r2001/two; mkdir -p $T/kit $T/run $T/mobs
cp kit/{art,build,free,hum,moves,worm,quad,proj,lib,cloth,canine,gap,bodycol,sheet6,blob,zoom,cmp,crop,fit,size}.py $T/kit/; cp a61/t/quad.py $T/kit/quad.py; cp kit/quad.py $T/run/filmquad.py; cp cm.sh v.sh ship.sh pk.sh b.sh new.sh q.sh gs.py tone.py g2.py sheet1.py film2.mjs batch.sh save.sh qn2.sh solo.sh realign.sh kit/reach.cjs fq.sh $T/run/ 2>/dev/null
for d in a43 a4[5-9] a5[013-9] b52 a[67][0-9]; do [ -f $d/t/motion.py ] || continue; n=$((1958+${d#?})); mkdir -p $T/mobs/r$n; cp $d/t/model.py $d/t/motion.py $T/mobs/r$n/; cp $d/tone $T/mobs/r$n/ 2>/dev/null; done
M=/mnt/project-files/r2001/src/; mkdir -p $M; cp -r $T $M; cp -r /home/user/m0/r96/tools/r2001/{hull.py,moves.py,make.py,pack.sh,mobs} $M; ls $T/mobs | tr '\n' ' '
