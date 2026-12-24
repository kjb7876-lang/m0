# 짓기: SAT=.9 CON=1.1 bash b.sh <작업칸> [--anim]
cd /tmp/w/$1/t; export M0=${M0:-/home/user/m0} SAT CON GAIN; [ -f ../tone ] && . ../tone; export HI=${HI:-1} SAT=${SAT:-.9} CON=${CON:-1.15} GAIN=${GAIN:-1.0} PYTHONPATH=/tmp/w/kit; /tmp/w/venv/bin/python /tmp/w/kit/b2.py $2 2>&1 | tail -${3:-14}
