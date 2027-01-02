// 사념체 하나의 동작 표: KID=이름 BASE=원본.glb node poseclip.mjs 원본.glb 새모델.glb ./spirit-moves.mjs (R4642)
import fs from 'node:fs';import {spirit,join} from './spirit.mjs';import {who,fall} from './spirit-kinds.mjs';export {join};
const k=process.env.KID,at=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'))[k],J=at('./spirit-adj.json')||{};
/* 원래 깊게 접혀 그려진 팔은 억지로 펴지 않는다(R4645) */export const own=1,flex=J.flex||112,reach=1,ends=['kneelS'],grow=['handR','handL'];
export default spirit(process.env.BASE,{fall:fall(k),pos:at('./spirit-pos.json'),...J,st:{...who(k),...J.st}});
