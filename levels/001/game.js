'use strict';
const zh=Atlas.lang==='zh';document.documentElement.lang=zh?'zh-CN':'en';
const $=id=>document.getElementById(id);
$('title').textContent=zh?'霓虹迷宫':'Neon Escape';$('instruction').textContent=zh?'使用方向键或下方按钮，走到金色出口。':'Use arrow keys or the buttons to reach the gold exit.';
const layout=['#######','#....##','#.##..#','#..#..#','##.#.##','#....E#','#######'];
let x=1,y=1,won=false;const b=$('board');b.style.gridTemplateColumns='repeat(7, 1fr)';b.setAttribute('aria-label',zh?'迷宫':'Maze');
function draw(){b.replaceChildren();for(let j=0;j<layout.length;j++)for(let i=0;i<7;i++){const d=document.createElement('div');d.className='mazeCell'+(layout[j][i]==='#'?' wall':'')+(layout[j][i]==='E'?' exit':'')+(i===x&&j===y?' player':'');b.append(d)}}
function move(dx,dy){if(won)return;let nx=x+dx,ny=y+dy;if(layout[ny]?.[nx]==='#'||!layout[ny]?.[nx])return;x=nx;y=ny;draw();if(layout[y][x]==='E'){won=true;$('note').textContent=zh?'成功逃脱！':'Escaped!';Atlas.complete()}}
const controls=[['',0,0],['↑',0,-1],['',0,0],['←',-1,0],['↓',0,1],['→',1,0]];
for(const [label,dx,dy] of controls){if(!label){$('controls').append(document.createElement('span'));continue}const el=document.createElement('button');el.textContent=label;el.onclick=()=>move(dx,dy);$('controls').append(el)}
addEventListener('keydown',e=>{const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(keys[e.key]){e.preventDefault();move(...keys[e.key])}});draw();
