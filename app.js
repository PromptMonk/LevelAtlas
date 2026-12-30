'use strict';
const $ = id => document.getElementById(id);
const KEY = 'levelatlas.v01';
const strings = {
 en:{headline:'100 Levels.<br>100 Visions.<br><em>One World.</em>',tagline:'An adventure made by the world, one level at a time.',built:'BUILT',cleared:'CLEARED',map:'The Level Atlas',hint:'Choose an available prototype. Every unfinished slot is an invitation.',reset:'Reset progress',future:'Unbuilt',next:'Next level →',back:'← Atlas',restart:'Restart ↻',win:'Level cleared! Progress saved on this device.',credit:'Created by',footer:'Made for everyone. Built together.',resetConfirm:'Clear local progress?',language:'中文',level:'LEVEL'},
 zh:{headline:'百关无界<br>百种创意<br><em>一个世界</em>',tagline:'来自全球的独立创作，每一关都有新的惊喜。',built:'已制作',cleared:'已通关',map:'百关地图',hint:'选择可玩的关卡。每个待建关卡都是一份创作邀请。',reset:'清除进度',future:'待共创',next:'下一关 →',back:'← 地图',restart:'重新开始 ↻',win:'恭喜通关！进度已保存到当前设备。',credit:'作者',footer:'人人可玩，一起创作。',resetConfirm:'确定清除本机进度？',language:'English',level:'关卡'}
};
let state={lang:'en',done:[]}, levels=[], active=null;
try{const old=JSON.parse(localStorage.getItem(KEY)||'{}');state={lang:old.lang==='zh'?'zh':'en',done:Array.isArray(old.done)?old.done.filter(x=>typeof x==='string'):[]}}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}}
const t=()=>strings[state.lang];
function render(){
 const tr=t();document.documentElement.lang=state.lang==='zh'?'zh-CN':'en';
 ['headline','tagline','mapHint','footerText'].forEach((id,i)=>{if(id==='headline')$(id).innerHTML=tr.headline;else $(id).textContent=tr[['headline','tagline','hint','footer'][i]]});
 $('language').textContent=tr.language;$('builtLabel').textContent=tr.built;$('clearLabel').textContent=tr.cleared;$('mapTitle').textContent=tr.map;$('reset').textContent=tr.reset;$('back').textContent=tr.back;$('restart').textContent=tr.restart;$('next').textContent=tr.next;
 $('built').textContent=levels.length+'/100';$('cleared').textContent=state.done.length+'/100';$('fill').style.width=state.done.length+'%';
 const grid=$('grid');grid.replaceChildren();for(let n=1;n<=100;n++){const id=String(n).padStart(3,'0'),level=levels.find(x=>x.id===id); const b=document.createElement('button');b.className='tile';const num=document.createElement('strong');num.textContent=id;const small=document.createElement('small');small.textContent=level?(level.title[state.lang]||level.title.en):tr.future;b.append(num,small);if(!level){b.disabled=true}else{b.classList.add('available');if(state.done.includes(id))b.classList.add('done');b.onclick=()=>start(level);b.setAttribute('aria-label',id+' '+small.textContent+(state.done.includes(id)?' ✓':''));}grid.append(b)}
 if(active)renderPlayMeta();
}
function renderPlayMeta(){const l=active.level,tr=t();$('levelNo').textContent=tr.level+' '+l.id;$('levelTitle').textContent=l.title[state.lang]||l.title.en;$('levelDesc').textContent=l.description[state.lang]||l.description.en;$('credits').textContent=tr.credit+': '+l.author+(l.country?' · '+l.country:'');if(active.completed)$('status').textContent=active.saved?tr.win:(state.lang==='zh'?'通关成功；本机存储不可用。':'Level cleared; local storage is unavailable.')}
function nonce(){const a=new Uint32Array(4);crypto.getRandomValues(a);return Array.from(a,x=>x.toString(16).padStart(8,'0')).join('')}
function start(level){const frame=document.createElement('iframe');const token=nonce();const u=new URL(level.path,location.href);u.searchParams.set('id',level.id);u.searchParams.set('nonce',token);u.searchParams.set('lang',state.lang);frame.src=u.href;frame.title='Level '+level.id;frame.setAttribute('sandbox','allow-scripts');active={level,token,frame,completed:false,saved:false};$('status').textContent='';$('next').hidden=true;$('game').replaceChildren(frame);$('lobby').hidden=true;$('play').hidden=false;renderPlayMeta();$('back').focus();}
window.addEventListener('message',e=>{const a=active,d=e.data;if(!a||a.completed||e.source!==a.frame.contentWindow||e.origin!=='null'||!d||d.type!=='atlas.complete'||d.version!==1||d.id!==a.level.id||d.nonce!==a.token)return;a.completed=true;if(!state.done.includes(a.level.id))state.done.push(a.level.id);a.saved=save();render();$('next').hidden=!levels.some(x=>Number(x.id)>Number(a.level.id));});
$('language').onclick=()=>{state.lang=state.lang==='zh'?'en':'zh';save();if(active&&!active.completed)start(active.level);render()};
$('back').onclick=()=>{active=null;$('game').replaceChildren();$('play').hidden=true;$('lobby').hidden=false;render()};
$('restart').onclick=()=>{if(active)start(active.level)};
$('next').onclick=()=>{if(active){const n=levels.find(x=>Number(x.id)>Number(active.level.id));if(n)start(n)}};
$('reset').onclick=()=>{if(confirm(t().resetConfirm)){state.done=[];save();render()}};
fetch('./levels.json').then(r=>{if(!r.ok)throw Error('manifest');return r.json()}).then(data=>{const used=new Set();levels=data.filter(l=>l&&/^\d{3}$/.test(l.id)&&Number(l.id)>=1&&Number(l.id)<=100&&l.path==='levels/'+l.id+'/index.html'&&l.title?.en&&l.description?.en&&l.author&&!used.has(l.id)&&used.add(l.id)).sort((a,b)=>a.id.localeCompare(b.id));state.done=[...new Set(state.done)].filter(id=>used.has(id));render()}).catch(()=>{$('mapHint').textContent='Could not load levels. Serve this folder over HTTP.'});
