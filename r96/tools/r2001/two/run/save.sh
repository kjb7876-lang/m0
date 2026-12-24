# 원본을 저장소와 프로젝트 폴더에 보관: bash save.sh
cd /tmp/w; T=/home/user/m0/r96/tools/r2001/two; mkdir -p $T/kit $T/run $T/mobs
cp kit/{art,build,free,hum,moves,worm,quad,proj,lib,cloth}.py $T/kit/; cp v.sh ship.sh pk.sh b.sh new.sh q.sh gs.py tone.py g2.py sheet1.py film2.mjs batch.sh save.sh qn2.sh solo.sh $T/run/ 2>/dev/null
for d in a43 a4[5-9] a[5-7][0-9]; do [ -f $d/t/motion.py ] || continue; n=$((1958+${d#a})); mkdir -p $T/mobs/r$n; cp $d/t/model.py $d/t/motion.py $T/mobs/r$n/; cp $d/tone $T/mobs/r$n/ 2>/dev/null; done
M=/mnt/project-files/r2001/src/; mkdir -p $M; cp -r $T $M; cp -r /home/user/m0/r96/tools/r2001/{hull.py,moves.py,make.py,pack.sh,mobs} $M; ls $T/mobs | tr '\n' ' '
