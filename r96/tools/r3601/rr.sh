# rr.sh : rl0~3 을 나란히 잰다
export PATH=/tmp/n24/node_modules/node/bin:$PATH; unset NODE_OPTIONS; cd /tmp/w; rm -rf /tmp/sp31/reach_[0-9]*
for i in 0 1 2 3; do SW_URL=http://127.0.0.1:4430/m0/ timeout 590 node reach31.mjs 3d /tmp/sp31/reach_$i.jsonl "$(cat /tmp/sp31/rl$i)" > /tmp/sp31/reach_$i.log 2>&1 & done; wait
