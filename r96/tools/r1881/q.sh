#!/bin/bash
# q.sh : /tmp/bk/q/ 에 놓인 일감(.job, 한 줄 = shoot.sh 인자)을 하나씩 처리하는 촬영 줄. 끝난 일감은 .done
mkdir -p /tmp/bk/q;cd /tmp/bk/q;while true;do j=$(ls *.job 2>/dev/null | head -1);[ -z "$j" ] && { sleep 5;[ -f stop ] && exit;continue; };mv $j ${j%.job}.run;t0=$(date +%s);bash -c "bash /tmp/bk/shoot.sh $(cat ${j%.job}.run)" > ${j%.job}.log 2>&1;echo "초 $(( $(date +%s)-t0 ))" >> ${j%.job}.log;[ -x /tmp/bk/after.sh ] && bash /tmp/bk/after.sh ${j%.job} >> ${j%.job}.log 2>&1;mv ${j%.job}.run ${j%.job}.done;done
