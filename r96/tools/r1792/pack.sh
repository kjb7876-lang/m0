#!/bin/sh
# raw.glb -> 게임용(동작 줄이기 → 안 쓰는 것 빼기 → webp → meshopt). 쓰는 법: pack.sh raw.glb out.glb [gltf-transform 자리]
set -e
G=${3:-gltf-transform}; T=$(mktemp -d)
"$G" resample "$1" "$T/a.glb"; "$G" prune "$T/a.glb" "$T/b.glb"; "$G" webp "$T/b.glb" "$T/c.glb" --quality "${Q:-88}"; "$G" meshopt "$T/c.glb" "$2" --level medium
rm -rf "$T"; ls -l "$2"
