'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=path.resolve(__dirname,'..');
class El{constructor(){this.children=[];this.style={};this.dataset={};this.textContent='';this.className='';this.contentWindow={};this.classList={add:c=>{this.className+=' '+c},remove:c=>{this.className=this.className.replace(c,'')},contains:c=>this.className.includes(c)}}append(...a){this.children.push(...a)}replaceChildren(...a){this.children=a}setAttribute(k,v){this[k]=v}focus(){}}
function fixture(){let completed=0, now=0, raf;const elems=new Map();const get=id=>{if(!elems.has(id))elems.set(id,new El());return elems.get(id)};
const events={};const ctx={Atlas:{lang:'en',complete:()=>completed++},document:{getElementById:get,createElement:()=>new El(),documentElement:{}},addEventListener:(k,v)=>events[k]=v,console,Math,performance:{now:()=>now},requestAnimationFrame:cb=>{raf=cb},setTimeout:cb=>{queueMicrotask(cb)}};vm.createContext(ctx);return {get,ctx,events,count:()=>completed,step:n=>{now=n;raf(n)}}}
function run(p,x){vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),x.ctx)}
(async()=>{
 const m=fixture();run('levels/001/game.js',m);const arrows=m.get('controls').children;for(const label of ['→','→','→','↓','↓','↓','↓','→'])arrows.find(x=>x.textContent===label).onclick();assert.equal(m.count(),1);arrows.find(x=>x.textContent==='←').onclick();assert.equal(m.count(),1);
 const s=fixture();s.ctx.Math=Object.create(Math);s.ctx.Math.random=()=>0;run('levels/002/game.js',s);const btn=s.get('controls').children[0];btn.onclick();const flush=()=>new Promise(r=>setImmediate(r));await flush();for(let r=0;r<3;r++){assert.equal(s.get('note').textContent,'Your turn!');for(let j=0;j<3+r;j++)s.get('board').children[0].onclick();await flush()}assert.equal(s.count(),1);
 const w=fixture();run('levels/003/game.js',w);const p=w.get('controls').children[0];for(const n of [950,3550,6150]){w.step(n);p.onclick()}assert.equal(w.count(),1);
 const api=fixture();const messages=[];api.ctx.window={};api.ctx.parent={postMessage:(m)=>messages.push(m)};api.ctx.location={search:'?id=001&nonce=test&lang=zh'};api.ctx.URLSearchParams=URLSearchParams;run('levels/level-api.js',api);assert.equal(api.ctx.window.Atlas.lang,'zh');api.ctx.window.Atlas.complete();api.ctx.window.Atlas.complete();assert.equal(messages.length,1);assert.equal(messages[0].type,'atlas.complete');assert.equal(messages[0].id,'001');
 console.log('PASS: all 3 gameplay win paths; idempotent level bridge.');
})().catch(e=>{console.error(e);process.exit(1)});
