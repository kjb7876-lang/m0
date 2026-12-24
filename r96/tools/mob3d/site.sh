# 저장소의 새 3D 관련 파일을 촬영용 사본에 옮긴다: bash site.sh <저장소>
cd $1/r96; cp client-source/mob-3d-*.js client-source/mob3d-master-r1396.js /tmp/w/site-copy/; for d in runtime-text/assets/r1[89]?? runtime-text/assets/r179? runtime-text/assets/r20??; do [ -d $d ] && mkdir -p /tmp/w/site-copy/assets/$(basename $d) && cp $d/*.glb /tmp/w/site-copy/assets/$(basename $d)/ 2>/dev/null; done; echo copied
