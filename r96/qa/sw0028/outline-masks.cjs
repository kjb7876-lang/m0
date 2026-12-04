'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.resolve(__dirname,'../../client-source/combat-read-r409.js'),'utf8');
const ctx = {window:{},setInterval(){}};
vm.runInNewContext(source.replace('/* R492 검사용 */','morph,rimField, /* test access */'),ctx);
const {distanceField,morph,rimField} = ctx.window.__STORYWORLD_COMBAT_READ_R409__;

function bruteMorph(mask,w,h,r,grow){
 const output = new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let v=grow?0:1;
  for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++){
   const sample=xx>=0&&xx<w&&yy>=0&&yy<h?mask[yy*w+xx]:0;
   v=grow?(v|sample):(v&sample);
  }
  output[y*w+x]=v;
 }
 return output;
}
let seed=20028;
const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
let comparisons=0;
for(const [w,h] of [[1,1],[2,11],[17,3],[23,28],[80,63]]){
 for(const shape of ['empty','full','edges','line','noise','offset']){
  const mask=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)mask[y*w+x]={
   empty:false,full:true,edges:x===0||y===0||x===w-1||y===h-1,line:x===0&&y<h/3,
   noise:random()<.25,offset:x>=w*.54&&x<=w*.76&&y>=h*.67&&y<=h*.86
  }[shape];
  for(const r of [1,2,4,9,20]){
   for(const grow of [false,true]){
    assert.deepEqual(Buffer.from(morph(mask,w,h,r,grow)),Buffer.from(bruteMorph(mask,w,h,r,grow)));
    comparisons++;
   }
   // A thin blade has a smaller outline than its parent canvas padding.
   for(const pad of [r-1,r+1,r+7]){
    const width=w+2*pad,height=h+2*pad;
    const d=distanceField(mask,w,h,width,height,pad),rim=rimField(mask,w,h,width,height,pad,r);
    for(let i=0;i<d.length;i++){
     if(d[i]<=r+.5)assert.equal(rim[i],d[i]);
     else assert(rim[i]>r+.5);
    }
    comparisons++;
   }
  }
 }
}
console.log('PASS',comparisons,'equivalent outline distance bands and binary masks');
