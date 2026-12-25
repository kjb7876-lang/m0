#!/bin/bash
# meter.sh <port> <outdir> hero… : in-game foot meter, three at a time
export P=$1 O=$2; shift 2; mkdir -p $O
one(){ SW_URL=http://127.0.0.1:$P/m0/ timeout 900 node /tmp/w/s/trplay.mjs $1 $O/$1.json > $O/$1.log 2>&1; echo "$1 $(date +%H:%M:%S)" >> $O/done.txt; }; export -f one
printf '%s\n' "$@" | xargs -P3 -I{} bash -c 'one {}'; echo end >> $O/done.txt
