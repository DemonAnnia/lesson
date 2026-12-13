const app=document.getElementById('app'),q=s=>app.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const CMD={F:['⬆️','вперёд'],L:['','налево'],R:['','направо'],A:['🔥','зажечь'],tasty:['✨','сделай вкусно'],goto:['🧭','иди к плите'],abit:['🤏','пройди немного'],some:['🌀','куда-нибудь повернись'],bored:['♾️','ходи, пока не надоест']};
const turn=(c,m)=>`<svg class="turn" viewBox="0 0 32 32" aria-hidden="true"><g ${m?'transform="matrix(-1 0 0 1 32 0)"':''} fill="none" stroke="var(--${c})" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 27V17q0-7-7-7H8"/><path d="M14 3L7 10L14 17"/></g></svg>`;
CMD.L[0]=turn('cl');CMD.R[0]=turn('cr',1);
const SAY={F:'Шагаю!',L:'Налево!',R:'Направо!',A:'Огонь!',abit:'Немного — это сколько?',some:'Куда-нибудь так куда-нибудь!'};
const GUEST=[['🐻','Мишка','🍳','яичницу'],['🦊','Лиса','🥞','блинчики'],['🐰','Зайчик','🥕','морковный суп'],['🐸','Лягушонок','🍲','похлёбку'],['🐼','Панды-близнецы','🥟','пельмени'],['🦁','Вся компания','🎂','праздничный торт']];
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
const LV=[
{prop:'Дискретность',title:'По шагам',say:'Дойди до плиты и зажги огонь. Робот делает один шаг за одну команду.',def:'Алгоритм состоит из отдельных шагов, которые выполняются по очереди.',cmds:['F','A'],max:6,kitchens:[{w:5,h:1,s:[0,0,0],stoves:[[3,0]],tables:[]}]},
{prop:'Понятность',title:'Язык повара',say:'Зажги плиту за углом. Не все команды робот знает!',def:'В алгоритме есть только команды, которые понимает исполнитель. Их набор называют системой команд исполнителя.',cmds:['tasty','F','L','goto','R','A'],max:8,kitchens:[{w:4,h:3,s:[0,2,0],stoves:[[2,0]],tables:[[1,1],[1,0]]}]},
{prop:'Определённость',title:'Только точно',say:'Обойди столы и зажги плиту. Неточные команды робот понимает как попало.',def:'Каждая команда понимается однозначно: исполнителю не нужно ничего додумывать.',cmds:['abit','F','some','L','R','A'],max:10,kitchens:[{w:4,h:4,s:[0,0,0],stoves:[[3,3]],tables:[[1,1],[2,1],[1,2],[3,1]]}]},
{prop:'Результативность',title:'Вовремя остановиться',say:'Зажги обе плиты. Программа должна закончиться сама и дать результат.',def:'Алгоритм приводит к результату за конечное число шагов.',cmds:['F','L','R','A','bored'],max:10,kitchens:[{w:3,h:3,s:[0,0,0],stoves:[[2,0],[2,2]],tables:[[1,1]]}]},
{prop:'Массовость',title:'Две кухни — один рецепт',say:'Напиши одну программу для двух кухонь сразу. «Зажечь» там, где нет плиты, ничего не портит.',def:'Один алгоритм годится для целой группы похожих задач, а не только для одной.',cmds:['F','A'],max:8,kitchens:[{w:5,h:1,s:[0,0,0],stoves:[[2,0]],tables:[]},{w:5,h:1,s:[0,0,0],stoves:[[4,0]],tables:[]}]},
{prop:'Свой алгоритм',title:'Открытие кафе',say:'Гости у дверей! Зажги все три плиты. Здесь пригодится всё, что ты узнал.',def:'Алгоритм — это понятная и точная последовательность действий, которая приводит исполнителя к результату.',cmds:['F','L','R','A'],max:14,kitchens:[{w:4,h:4,s:[0,3,3],stoves:[[0,0],[3,0],[3,3]],tables:[[1,1],[2,1],[1,2],[2,2]]}]}];
let n=0,score=[],sound=true,ac;
function beep(f,d=.09,t='triangle'){if(!sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.08,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const iso=(x,y)=>[(x-y)*50,(x+y)*26];
const P=a=>'M'+a.map(p=>p.join(' ')).join('L')+'Z';
function board(k,g){const L=iso(-.5,k.h-.5),T=iso(-.5,-.5),R=iso(k.w-.5,-.5),B=iso(k.w-.5,k.h-.5),H=78;
const x0=L[0]-8,x1=R[0]+8,y0=T[1]-H-10,y1=B[1]+22;let s=`<svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" role="img" aria-label="Кухня">`;
s+=`<path d="${P([L,T,[T[0],T[1]-H],[L[0],L[1]-H]])}" fill="var(--wallA)"/><path d="${P([T,R,[R[0],R[1]-H],[T[0],T[1]-H]])}" fill="var(--wallB)"/>`;
const on=(a,b,t,up,e,size)=>`<text x="${a[0]+(b[0]-a[0])*t}" y="${a[1]+(b[1]-a[1])*t-up}" font-size="${size}" text-anchor="middle">${e}</text>`;
s+=on(L,T,.3,34,'🪟',30)+on(L,T,.75,30,'🧄',20)+on(T,R,.25,38,'🕰️',24)+on(T,R,.55,30,'🫙',22)+on(T,R,.82,30,'🪴',26);
for(let d=0;d<k.w+k.h-1;d++)for(let x=0;x<k.w;x++){const y=d-x;if(y<0||y>=k.h)continue;const [a,b]=iso(x,y);
s+=`<g transform="translate(${a} ${b})"><path d="M-50 0L0 26L50 0V12L0 38L-50 12Z" style="fill:var(--side)"/><path d="M0 -26L50 0L0 26L-50 0Z" style="fill:var(--${(x+y)%2?'tileB':'tileA'});stroke:var(--side)"/>`;
if(k.tables.some(t=>t+''===x+','+y))s+=`<path d="M-34 -18L0 0L34 -18V2L0 20L-34 2Z" fill="#8a5a35"/><path d="M0 -36L34 -18L0 0L-34 -18Z" fill="#c4895a"/><text y="-12" font-size="22" text-anchor="middle">${['🍅','🥖','🧀','🥬'][(x+y*3)%4]}</text>`;
if(k.stoves.some(t=>t+''===x+','+y))s+=`<g class="stove" data-k="${x},${y}"><path d="M0 -20L39 0L0 20L-39 0Z" fill="#4b4b57"/><ellipse class="ring" rx="19" ry="10" fill="none" stroke="#bbb" stroke-width="3"/><g class="fire"><ellipse rx="26" ry="13" fill="#ffb52e" opacity=".75"/><path d="M-16 4q-5-9 2-15q0 7 5 6q2-10 7-12q-1 10 6 10q5-3 4-9q9 10 3 20z" fill="#ff6a2b"/><g class="dish"><text y="-8" font-size="28" text-anchor="middle">${g[2]}</text><text class="steam" y="-32" x="4" font-size="16">♨️</text></g></g></g>`;s+='</g>'}
s+=`<g class="bot"><ellipse rx="20" ry="9" fill="#0004"/><g class="body"><rect x="-19" y="-44" width="38" height="38" rx="14" fill="#8fd6d0" stroke="#2d6f70" stroke-width="2.5"/><rect x="-14" y="-38" width="28" height="20" rx="8" fill="#fff"/><g class="eyes" fill="#22313a"><circle cx="-6" cy="-29" r="3.5"/><circle cx="6" cy="-29" r="3.5"/><path d="M-5 -23q5 4 10 0" fill="none" stroke="#22313a" stroke-width="2"/></g><path d="M-15 -44C-27 -57-12 -68-4 -60C-2 -72 14 -71 11 -59C23 -66 27 -50 15 -44Z" fill="#fff" stroke="#bbb"/></g></g><g class="compass"><path class="arrow" fill="var(--acc)" stroke="#fff" stroke-width="1.5"/>${[['sl','cl','Л'],['sr','cr','П']].map(([k,c,t])=>`<g class="${k}"><circle r="11" fill="var(--${c})" stroke="#fff" stroke-width="2"/><text y="4.5" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">${t}</text></g>`).join('')}</g></svg>`;
return el(s)}
function place(v){const [a,b]=iso(v.x,v.y),[dx,dy]=[[1,1],[-1,1],[-1,-1],[1,-1]][v.d];v.bot.style.transform=`translate(${a}px,${b}px)`;
v.arrow.setAttribute('d',`M${a+dx*38} ${b+dy*20}L${a+dx*18-dy*8} ${b+dy*9+dx*4}L${a+dx*18+dy*8} ${b+dy*9-dx*4}Z`);[['.sl',3],['.sr',1]].forEach(([k,t])=>{const [ox,oy]=DIR[(v.d+t)%4],[i,j]=iso(ox*.68,oy*.68);v.svg.querySelector(k).style.transform=`translate(${a+i}px,${b+j}px)`});v.eyes.style.visibility=v.d<2?'visible':'hidden';
v.svg.querySelectorAll('.stove').forEach(s=>s.classList.toggle('lit',v.lit.has(s.dataset.k)))}
const tools=()=>`<button id="snd" aria-label="Звук">${sound?'🔊':'🔇'}</button><button id="theme"></button>`;
function wireTools(){const b=q('#snd');b.onclick=()=>{sound=!sound;b.textContent=sound?'🔊':'🔇'};window.wireTheme()}
function level(){const L=LV[n],g=GUEST[n];let prog=[],busy=false,stop=false,fails=0,views=[],step=0,stepping=false;
app.innerHTML=`<div class="play"><div class="top"><a class="btn" href="../index.html" aria-label="В кафе">←</a><div class="order"><span class="face">${g[0]}</span><span><b>${g[1]} заказывает ${g[3]} ${g[2]}</b><small>${L.say}</small></span></div><div class="dots">${LV.map((_,i)=>`<i class="${i<n?'done':i===n?'cur':''}"></i>`).join('')}</div>${tools()}</div>
<div class="stage"><div class="boards"></div><div class="bubble" id="msg" aria-live="polite">Шеф, диктуйте рецепт!</div></div>
<div class="panel"><div class="pal" id="pal"></div><div id="prog"></div><div class="ctrl"><button class="go" id="run">▶ Пуск</button><button id="step">👣 Шаг</button><button id="del" aria-label="Убрать последний блок">⌫</button><button id="clear" aria-label="Очистить">🗑</button><button id="stop" hidden>⏹ Стоп</button></div></div></div>`;
wireTools();
L.kitchens.forEach(k=>{const svg=board(k,g);q('.boards').append(svg);views.push({k,svg,bot:svg.querySelector('.bot'),eyes:svg.querySelector('.eyes'),arrow:svg.querySelector('.arrow')})});
const msg=t=>{const m=q('#msg');m.textContent=t;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')};
const reset=()=>{step=0;views.forEach(v=>{[v.x,v.y,v.d]=v.k.s;v.lit=new Set();place(v)})};
let drag=null;
function draw(now){const box=q('#prog');box.replaceChildren(...prog.map((c,i)=>{const b=el(`<button class="tile b-${c}${i===now?' now':''}" title="${CMD[c][1]}" aria-label="${i+1}: ${CMD[c][1]}"><i>${i+1}</i>${CMD[c][0]}</button>`);b.onpointerdown=e=>grab(e,c,i);b.onclick=e=>{if(!e.detail)tap(c,i)};return b}));
for(let i=prog.length;i<L.max;i++)box.append(el('<span class="empty"></span>'));box.children[now??Math.max(prog.length-1,0)]?.scrollIntoView({block:'nearest'})}
const edited=()=>{reset();draw()};
function tap(c,from){if(busy)return;if(from!==null)return msg(`«${CMD[c][1]}». Перетащите блок на новое место или за пределы программы, чтобы убрать.`);
if(prog.length>=L.max)return msg('Программа заполнена: сначала уберите лишний блок.');prog.push(c);beep(520);edited()}
function grab(e,c,from){if(busy||drag||e.button>0)return;const src=e.currentTarget,id=e.pointerId,x0=e.clientX,y0=e.clientY;let ghost,slot,at=null;
const move=ev=>{if(ev.pointerId!==id)return;if(!ghost){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<7)return;if(from===null&&prog.length>=L.max){msg('Программа заполнена: сначала уберите лишний блок.');return end()}
ghost=el(`<div class="ghost b-${c}">${CMD[c][0]}<small>${CMD[c][1]}</small></div>`);slot=el('<span class="slot"></span>');document.body.append(ghost);if(from!==null)src.hidden=true;beep(440,.04)}
ev.preventDefault();ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';
const box=q('#prog'),r=box.getBoundingClientRect(),x=ev.clientX,y=ev.clientY;slot.remove();box.querySelectorAll('.empty').forEach(n=>n.hidden=false);
at=null;if(x>r.left-16&&x<r.right+16&&y>r.top-24&&y<r.bottom+16){const tiles=[...box.querySelectorAll('.tile:not([hidden])')];
at=tiles.findIndex(t=>{const b=t.getBoundingClientRect();return y<b.top||(y<=b.bottom+3&&x<b.left+b.width/2)});if(at<0)at=tiles.length;
box.insertBefore(slot,tiles[at]||box.querySelector('.empty'));const spare=box.querySelectorAll('.empty');if(from===null&&spare.length)spare[spare.length-1].hidden=true}
ghost.classList.toggle('out',at===null&&from!==null)};
const up=ev=>{if(ev.pointerId!==id)return;end();if(!ghost){if(ev.type==='pointerup'){const tg=document.elementFromPoint(ev.clientX,ev.clientY);if(tg&&src.contains(tg))tap(c,from)}return}ghost.remove();
if(!busy&&ev.type==='pointerup'){if(from!==null)prog.splice(from,1);if(at!==null){prog.splice(at,0,c);beep(520)}else if(from!==null){beep(300);if(prog.length===0)msg('Программа пуста. Соберём заново!')}
if(at===null&&from===null)return draw();return edited()}draw()};
function end(){drag=null;removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)}
drag=true;addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)}
L.cmds.forEach(c=>{const b=el(`<button class="b-${c}" data-c="${c}"><span>${CMD[c][0]}</span><small>${CMD[c][1]}</small></button>`);b.onpointerdown=e=>grab(e,c,null);b.onclick=e=>{if(!e.detail)tap(c,null)};q('#pal').append(b)});
q('#del').onclick=()=>{if(busy||!prog.length)return;prog.pop();beep(300);edited()};
q('#clear').onclick=()=>{if(!busy){prog=[];edited();msg('Чистый лист. Начнём заново!')}};
q('#stop').onclick=()=>stop=true;
const free=(k,x,y)=>x>=0&&y>=0&&x<k.w&&y<k.h&&!k.tables.some(t=>t+''===x+','+y);
function exec(v,c){if(c==='L')v.d=(v.d+3)%4;if(c==='R')v.d=(v.d+1)%4;if(c==='some')v.d=(v.d+1+Math.floor(Math.random()*3))%4;
if(c==='A'&&v.k.stoves.some(t=>t+''===v.x+','+v.y))v.lit.add(v.x+','+v.y);
if(c==='F'||c==='abit'){let s=c==='F'?1:2+Math.floor(Math.random()*2);while(s--){const x=v.x+DIR[v.d][0],y=v.y+DIR[v.d][1];if(!free(v.k,x,y))return false;v.x=x;v.y=y}}return true}
const lock=b=>{busy=b;['#run','#del','#clear'].forEach(s=>q(s).disabled=b);if(!stepping)q('#step').disabled=b};
const fail=t=>{fails++;step=0;stepping=false;lock(false);q('#step').disabled=false;draw();msg(t);beep(150,.3,'sawtooth');q('.boards').classList.add('shake');setTimeout(()=>q('.boards')?.classList.remove('shake'),400)};
async function one(i){const c=prog[i];draw(i);
if(c==='tasty'||c==='goto')return `«${CMD[c][1]}»? Не понимаю! Такой команды я не знаю.`;
if(c==='bored'){q('#stop').hidden=false;stop=false;let t=0;while(!stop&&t<60){views.forEach(v=>{if(!exec(v,'F'))v.d=(v.d+1)%4;place(v)});msg(['Хожу…','Всё ещё хожу…','Мне не надоело!'][t++%3]);await wait(350)}q('#stop').hidden=true;return 'Такая программа сама не закончится!'}
msg(SAY[c]);const before=views.reduce((a,v)=>a+v.lit.size,0);
for(const v of views)if(!exec(v,c))return 'Бах! Я врезался. Проверь, куда я смотрел.';views.forEach(place);
if(views.reduce((a,v)=>a+v.lit.size,0)>before){beep(660,.12);setTimeout(()=>beep(990,.15),110)}else if(c==='A')msg('Тут нет плиты…');else beep(400,.05);
await wait(430);return ''}
function result(){const vague=prog.some(c=>c==='abit'||c==='some'),done=views.every(v=>v.lit.size===v.k.stoves.length);
if(vague)return fail(done?'Повезло! Но неточные команды в другой раз сработают иначе. Замените их.':'Неточные команды каждый раз выполняются по-разному!');
if(!done)return fail('Не все плиты горят. Что дописать или исправить?');win()}
function win(){const s=fails===0?3:fails<3?2:1;score[n]=s;lock(true);q('#step').disabled=true;[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.18),i*120));
const o=el(`<div class="modal"><div class="card"><div class="party">${g[0]}${g[2]}</div><div class="stars">${'⭐'.repeat(s)}</div><h2>${L.prop}</h2><p>${L.def}</p><button class="go" id="next">${n+1<LV.length?'Следующий гость →':'Итоги смены'}</button></div></div>`);
for(let i=0;i<28;i++){const c=el('<i class="conf"></i>');c.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 85% 60%);animation-delay:${Math.random()*.8}s`;o.append(c)}
app.append(o);o.querySelector('#next').onclick=()=>{n++;n<LV.length?level():finish()}}
q('#run').onclick=async()=>{if(busy||!prog.length)return;stepping=false;reset();lock(true);await wait(250);
for(let i=0;i<prog.length;i++){const e=await one(i);if(e)return fail(e)}draw();result()};
q('#step').onclick=async()=>{if(busy||!prog.length)return;if(!stepping||step===0){stepping=true;reset()}lock(true);q('#step').disabled=true;const e=await one(step);if(e)return fail(e);step++;
if(step>=prog.length){stepping=false;step=0;draw();lock(false);q('#step').disabled=false;return result()}const at=step;lock(false);q('#step').disabled=false;step=at};
reset();draw();msg(L.cmds.includes('L')?'«Л» и «П» на полу: это лево и право робота, а не ваши.':'Тащите блоки в программу или просто нажимайте на них.')}
function finish(){const total=score.reduce((a,b)=>a+b,0);
app.innerHTML=`<div class="wrap"><header><a class="btn" href="../index.html">← Кафе</a><div>${tools()}</div></header><h1 id="total">Смена закрыта: ${total} из ${LV.length*3} ⭐</h1><div class="map">${LV.map((L,i)=>`<div class="card"><b>${GUEST[i][0]} ${L.prop}</b><br>${'⭐'.repeat(score[i])}${score[i]<3?' — стоит повторить':''}<br>${L.def}</div>`).join('')}</div><p><button id="again">Пройти ещё раз</button></p></div>`;wireTools();q('#again').onclick=()=>{n=0;score=[];level()}}
function intro(){app.innerHTML=`<div class="wrap intro"><header><a class="btn" href="../index.html">← Кафе</a><div>${tools()}</div></header><div class="party">👩‍🍳🤖🍳</div><h1>Смена 1: повар понимает буквально</h1><p class="card">Робот-повар не догадывается и не додумывает: выполняет команды по одной, ровно так, как написано. Набор команд для решения задачи — это <b>алгоритм</b>. Накорми шестерых гостей!</p><button class="go" id="start">Открыть кафе</button></div>`;wireTools();q('#start').onclick=()=>{beep(600);level()}}
const rot=document.getElementById('rotate');rot.querySelector('button').onclick=()=>rot.classList.add('off');
intro();
