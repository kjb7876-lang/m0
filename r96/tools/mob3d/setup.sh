# 작업칸 차리기(새 컨테이너에서 한 번). bash setup.sh <m0 저장소> → /tmp/w
set -e; M0=${1:-/home/user/m0}; K=$(cd "$(dirname "$0")"; pwd); mkdir -p /tmp/w/{kit,srv/g,srv2,gt,film,cmpo}; cd /tmp/w
cp $K/*.sh $K/*.mjs $K/*.cjs $K/*.py /tmp/w/; mv {lib,proj,build,art,hum,flo,strch}.py kit/; cp $K/look.html srv/
[ -d venv ] || { python3 -m venv venv && venv/bin/pip -q install bpy numpy opencv-python-headless pillow scipy; }
[ -f gt/package.json ] || (cd gt && npm init -y >/dev/null && npm i @gltf-transform/cli >/dev/null)
ln -sfn $M0/r96/runtime-text srv/m0; ln -sfn $M0/docs/vendor/three/build srv/three          # 모델 보기 서버 4410
[ -d site-copy ] || cp -r $M0/r96/runtime-text site-copy; ln -sfn /tmp/w/site-copy srv2/m0    # 게임 촬영 서버 4411: 저장소가 아니라 사본(촬영 중 저장소를 고쳐도 안전)
bash serve.sh
