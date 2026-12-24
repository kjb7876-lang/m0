# bash q.sh <몹> "spec" <이름> <칸 수>
cd /tmp/w; NODE_PATH=$(npm root -g) node look.mjs o/$1/raw.glb o/$1/${3:-q}.png "${2:-Idle,0,90,12,480,240;Idle,0,65,12,480,240;Idle,0,0,12,480,240;Idle,0,180,12,480,240;Idle,0,30,12,480,240;Idle,0,-60,12,480,240}" ${4:-3} | cut -c1-300
