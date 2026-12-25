// Checks the page's own logic: practice setups and the learning plan. Run after build.js.
const fs=require('fs'),path=require('path'),h=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const cut=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)));
const src=cut('const D=[','const $=')+cut('const HOME','const cycles')+cut('const len=','/*COMBO*/')+cut('/*COMBO*/','/*END*/');
const{D,PT,PB,FREQ,setup,plan,score,better,roadmap}=new Function(src+';return{D,PT,PB,FREQ,setup,plan,score,better,roadmap}')();
const fail=m=>{console.error('FAILED:',m);process.exit(1)};
// a separate simulator, 12 slots per layer
const F=['G','O','B','R'],layer=l=>F.flatMap((f,i)=>[l+'e'+f,l+'c'+f+F[(i+1)%4],l+'c'+f+F[(i+1)%4]]);
const rot=(a,n)=>a.map((_,i)=>a[(((i+n)%12)+12)%12]);
const run=(T,B,s)=>{for(const m of s.split(' '))if(m==='/'){if([T,B].some(a=>a[5]===a[6]||a[11]===a[0]))fail('blocked slash in '+s);const t=T.slice(0,6),b=B.slice(0,6);T=[...b.reverse(),...T.slice(6)];B=[...t.reverse(),...B.slice(6)]}else{const[x,y]=m.split(',').map(Number);T=rot(T,x);B=rot(B,-y)}return[T,B]};
const ok=(a,l)=>[...Array(12).keys()].some(k=>rot(a,k).join()===layer(l).join());
let n=0;D.forEach((c,i)=>{for(let z=0;z<12;z++){const s=setup(i),[T,B]=run(layer('U'),layer('D'),s);if(/\/ \/|\d \S*\d/.test(s))fail('unmerged moves in '+s);
 if(ok(T,'U')&&ok(B,'D'))fail('setup leaves the puzzle solved');
 let hit=0;for(let a=0;a<4;a++)for(let b=0;b<4;b++){const[t,d]=run(rot(T,3*a),rot(B,-3*b),c[4]);hit+=ok(t,'U')&&ok(d,'D')}
 if(!hit)fail('setup '+s+' is not case '+c.slice(0,2));n++}});
console.log('practice setups checked:',n);
const sum=FREQ.reduce((a,b)=>a+b,0);if(sum!==575||Math.min(...FREQ)!==1||Math.max(...FREQ)!==16)fail('case weights');
// the plan's fast scores must match a full recount, and every pick must be the best single choice
const isOdd=i=>[PT[i],PB[i]].reduce((s,p)=>{for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)s+=p[a]>p[b];return s},0)%2;
const even=FREQ.map((w,i)=>isOdd(i)?0:w);if(even.filter(Boolean).length!==49)fail('parity count');
for(const[name,ks,W]of[['none known',[],FREQ],['10 known',[0,2,3,4,9,10,20,29,39,49],FREQ],['no parity',[3,4,10],even]]){
 const g=roadmap(ks,W);g.next();const set=[...ks];let j=0;for(const x of g){
  if(j<3||j%25===0){let b=null;for(let c=0;c<99;c++)if(W[c]&&!set.includes(c)){const s=score(plan([...set,c]),W);if(better(s,b))b=s}if(better(b,x.s))fail(name+': pick '+j+' is not the best')}
  if(!W[x.k])fail('parity pick');set.push(x.k);const s=score(plan(set),W);for(const k of['lw','steps','cost','far','lost'])if(s[k]!==x.s[k])fail(name+': '+k+' at '+j);j++}
 console.log('plan checked:',name,j,'picks')}
