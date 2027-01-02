// 사념체 하나의 동작 표: KID=이름 BASE=원본.glb node poseclip.mjs 원본.glb 새모델.glb ./spirit-moves.mjs (R4642)
import fs from 'node:fs';import {spirit,join} from './spirit.mjs';import {who,fall} from './spirit-kinds.mjs';export {join};
export const own=1,flex=112,reach=1,ends=['kneelS'],grow=['handR','handL'];
const k=process.env.KID,at=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'))[k],J=at('./spirit-adj.json')||{};
export default spirit(process.env.BASE,{fall:fall(k),pos:at('./spirit-pos.json'),...J,st:{...who(k),...J.st}});
