# 짓기: SAT=.9 CON=1.1 bash b.sh <작업칸> [--anim] [끝 몇 줄]
cd /tmp/w/$1/t; [ -f hum.py ] && cp -u ../../kit/*.py .; export M0=${M0:-/home/user/m0} SAT CON GAIN FLAT FLATK TAGG; [ -f ../tone ] && . ../tone; export TAGG SAT=${SAT:-1.0} CON=${CON:-1.0} GAIN=${GAIN:-1.0} FLAT=${FLAT:-1.0} FLATK=${FLATK:-.85}; /tmp/w/venv/bin/python build.py x $2 2>&1 | tail -${3:-3}
