import re
s=open('/tmp/w/m-out.js').read();B=re.findall(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',s,re.S);assert len(B)==7
def rep(a,b,t):
    assert t.count(a)==1,(t.count(a),a[:70]);return t.replace(a,b)
R=[]
t,m=B[0];R.append(t.replace("const shells=id=>Object.hasOwn(RIM,id)?[...INK,RIM[id]]:INK.slice();\n",'')+m[m.index('// R1988'):])
t,m=B[1];R.append(rep("for(const c of main){const f=visibleFrac(c),q=quadH(c);","for(const c of main){const card=kinds[i.kind]?.card,f=card?1:visibleFrac(c),q=card?cardSize(c.points,card):quadH(c);",t))
t,m=B[2];cam=m[:m.index('function scaleFor')];R.append(rep("function scaleFor(",cam+"function scaleFor(",t)+m[m.index(' if(k.card)return'):])
t,m=B[3];R.append(m.rstrip('\n')+"i.flip=flipped(i.kind,i.yaw,i.flip);\n")
t,m=B[4];R.append(m[:m.index('function place')]+rep("i.g.position.set(x,h,y);","let up=0;if(i.card&&i.lift){const u=upPx(r,x,y,h);if(u>1)up=i.lift*pxPerUnit(r)/u;}i.g.position.set(x,h+up,y);",rep(" if(i.target>8"," if(!i.card&&i.target>8",t)))
t,m=B[5];R.append(rep("dead?1:b.alpha);place(","dead?1:b.alpha);if(i.card)liftCard(i,r,b.rows,dead,t);place(",t))
t,m=B[6];R.append(rep("fadeBody,warm","fadeBody,isCard,cardView,cardArt,cardMap,cardSize,cardLift,warm",t))
it=iter(R);s=re.sub(r'<<<<<<< [^\n]*\n.*?>>>>>>> [^\n]*\n',lambda _:next(it),s,flags=re.S)
open('/tmp/w/m-final.js','w').write(s)
