// Checks every algorithm with a Square-1 simulation and builds ../index.html
const fs=require('fs'),path=require('path');
const cs=JSON.parse(fs.readFileSync(path.join(__dirname,'cases.json')));
// slot 0 = just right of the cut at front, then going front->right->back->left.
// top seen from above = counterclockwise; bottom seen from below = clockwise.
const F=['G','O','B','R'];
const layer=(l,e)=>{const a=[];for(let i=0;i<4;i++){a.push(l+'e'+e[i]);const c=l+'c'+F[i]+F[(i+1)%4];a.push(c,c)}return a};
const rot=(a,n)=>a.map((_,i)=>a[(((i+n)%12)+12)%12]);
// top cw from above: front->left, i.e. piece slot decreases: new[i]=old[i+x]
// bottom cw from below: front->right, slot increases: new[i]=old[i-y]
function run(T,B,txt){
  let bad=false,sl=0;
  let s=txt.replace(/- (\d)/g,'-$1').replace('*','');
  const pre=(s.match(/\(([^)]*)\)/)||[])[1]||'';s=s.replace(/\([^)]*\)/,'');
  for(const m of pre.split(' ').filter(Boolean)){const n=m.endsWith('2')?6:m.endsWith("'")?-3:3;if(m[0]=='U')T=rot(T,n);else B=rot(B,-n)}
  const split=()=>[T,B].some(a=>a[5]===a[6]||a[11]===a[0]);
  for(const t of s.match(/\/|-?\d+,-?\d+/g)){
    if(t=='/'){sl++;if(split())bad=true;const t0=T.slice(0,6),b0=B.slice(0,6);
      // 180 turn of right half: front<->back & top<->bottom : slot i -> 5-i
      T=[...b0.reverse(),...T.slice(6)];B=[...t0.reverse(),...B.slice(6)];}
    else{const[x,y]=t.split(',').map(Number);T=rot(T,x);B=rot(B,-y)}
  }
  return{T,B,bad,sl}
}
function solvedLayer(a,l){const want=layer(l,F);for(let k=0;k<12;k++)if(rot(a,k).join()===want.join())return k;return -1}
function sl(a,l){const w=layer(l,F).join();for(let k=0;k<12;k++)if(rot(a,k).join()===w)return k;return -1}
const by={};cs.forEach(c=>by[c.row+','+c.col]=c);
const swap={'2,7':['2,8',''],'2,8':['2,7',''],'3,0':['4,0','D2'],'4,0':['3,0','D2'],'3,7':['4,7','D'],'4,7':['3,7',''],'7,8':['8,7',''],'8,7':['7,8','']};
const pre={'2,1':'','3,2':'U D2',"3,4":"U' D'",'3,6':'D','3,8':'D','4,3':'U D','4,6':"D'",'7,1':"U'",'8,1':"U'",'9,3':'U D2','9,5':'D'};
// a layer turn as -5..6
const off=x=>{x=((x%12)+12)%12;return x>6?x-12:x};
const seen=new Set();
const out=cs.map(c=>{const k=c.row+','+c.col,s=swap[k];const src=s?by[s[0]]:c;
 const tx=src.txt.replace(/- (\d)/g,'-$1');
 let p=(tx.match(/\(([^)]*)\)/)||[,''])[1];const old=(c.txt.match(/\(([^)]*)\)/)||[,''])[1];
 if(s)p=s[1];if(k in pre)p=pre[k];
 const a=tx.replace(/\([^)]*\)/,'').replace('*','').match(/\/|-?\d+,-?\d+/g).join(' ');
 const r=run(layer('U',[c.T[2],c.T[1],c.T[0],c.T[3]]),layer('D',[...c.B]),(p?`(${p}) `:'')+a);
 const kt=sl(r.T,'U'),kb=sl(r.B,'D');
 if(r.bad||kt<0||kb<0||kt%3||kb%3)throw k+' unsolved';
 if((r.sl%2==1)!==src.txt.includes('*'))throw k+' star';
 const n={3:'',6:'2',9:"'"},m={3:"'",6:'2',9:''};
 const q=[kt?'U'+n[kt]:'',kb?'D'+m[kb]:''].filter(Boolean).join(' ');
 // re-verify with the closing turn appended as real moves
 const v=(x)=>{let t=0,b=0;x.split(' ').filter(Boolean).forEach(z=>{const d=z.endsWith('2')?6:z.endsWith("'")?-3:3;z[0]=='U'?t=d:b=d});return t+','+b};
 const f=run(layer('U',[c.T[2],c.T[1],c.T[0],c.T[3]]),layer('D',[...c.B]),(p?`(${p}) `:'')+a+' '+v(q));
 if(f.bad||sl(f.T,'U')||sl(f.B,'D'))throw k+' final';
 seen.add(c.T+c.B);
 const amt=l=>{const z=p.split(' ').find(x=>x[0]==l);return !z?0:z.endsWith('2')?2:z.endsWith("'")?3:1};
 const turn=(s,o,k)=>{const r=[];[...s].forEach((ch,i)=>r[(i+k)%4]=o[(o.indexOf(ch)+k)%4]);return r.join('')};
 const T=turn(c.T,'BOGR',amt('U')),B=turn(c.B,'GOBR',amt('D'));
 const z=run(layer('U',[T[2],T[1],T[0],T[3]]),layer('D',[...B]),a),zt=sl(z.T,'U'),zb=sl(z.B,'D');
 if(z.bad||zt<0||zb<0||zt%3||zb%3)throw k+' turned case unsolved';
 // drop the layer turn after the last slash; the case must still be solved up to layer turns
 const cut=a.slice(0,a.lastIndexOf('/')+1),y=run(layer('U',[T[2],T[1],T[0],T[3]]),layer('D',[...B]),cut);
 if(y.bad||sl(y.T,'U')<0||sl(y.B,'D')<0)throw k+' trimmed case unsolved';
 return [c.row,c.col,T,B,cut,s||k in pre?1:0,[off(sl(y.T,'U')),off(-sl(y.B,'D'))]]});
if(seen.size!==99)throw 'dupes';
console.log('checked:',out.length,'corrected:',out.filter(x=>x[5]).length);
// every text must exist in every language with the same placeholders
const L=require('./lang.js'),holes=x=>(x.match(/\{\w\}/g)||[]).sort().join();
for(const[k,v]of Object.entries(L.text))if(v.length!==L.list.length||v.some(x=>!x||holes(x)!==holes(v[0])))throw 'text '+k;
const tpl=fs.readFileSync(path.join(__dirname,'template.html'),'utf8');
for(const m of tpl.matchAll(/(?:data-[ta]="|\btr\(')(\w+)/g))if(!L.text[m[1]])throw 'no text '+m[1];
console.log('languages:',L.list.length,'texts:',Object.keys(L.text).length);
fs.writeFileSync(path.join(__dirname,'../index.html'),fs.readFileSync(path.join(__dirname,'template.html'),'utf8').replace('/*LANGS*/',()=>JSON.stringify(L.list)).replace('/*TEXT*/',()=>JSON.stringify(L.text)).replace('/*DATA*/',out.map(([a,b,c,d,e,,f])=>JSON.stringify([a,b,c,d,e,f])).join(',\n')));
