const app=document.getElementById('app'),q=s=>app.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const NAMES={F:'⬆️ шаг вперёд',L:'↩️ налево',R:'↪️ направо',A:'🔥 зажечь',tasty:'✨ сделай вкусно',goto:'🧭 иди к плите',abit:'🤏 пройди немного',some:'🌀 повернись куда-нибудь',bored:'♾️ ходи, пока не надоест'};
const DIR=[[1,0],[0,1],[-1,0],[0,-1]]; // восток, юг, запад, север
// kitchens: размер, старт [x,y,направление], плиты, столы
const LV=[
{prop:'Дискретность',title:'По шагам',say:'Дойди до плиты и зажги огонь. Робот делает один шаг за одну команду.',def:'Алгоритм состоит из отдельных шагов, которые выполняются по очереди.',cmds:['F','A'],max:6,kitchens:[{w:5,h:1,s:[0,0,0],stoves:[[3,0]],tables:[]}]},
{prop:'Понятность',title:'Язык повара',say:'Зажги плиту за углом. Не все команды робот знает!',def:'В алгоритме есть только команды, которые понимает исполнитель. Их набор называют системой команд исполнителя.',cmds:['tasty','F','L','goto','R','A'],max:8,kitchens:[{w:4,h:3,s:[0,2,0],stoves:[[2,0]],tables:[[1,1],[1,0]]}]},
{prop:'Определённость',title:'Только точно',say:'Обойди столы и зажги плиту. Неточные команды робот понимает как попало.',def:'Каждая команда понимается однозначно: исполнителю не нужно ничего додумывать.',cmds:['abit','F','some','L','R','A'],max:10,kitchens:[{w:4,h:4,s:[0,0,0],stoves:[[3,3]],tables:[[1,1],[2,1],[1,2],[3,1]]}]},
{prop:'Результативность',title:'Вовремя остановиться',say:'Зажги обе плиты. Программа должна закончиться сама и дать результат.',def:'Алгоритм приводит к результату за конечное число шагов.',cmds:['F','L','R','A','bored'],max:10,kitchens:[{w:3,h:3,s:[0,0,0],stoves:[[2,0],[2,2]],tables:[[1,1]]}]},
{prop:'Массовость',title:'Две кухни — один рецепт',say:'Напиши одну программу для двух кухонь сразу. «Зажечь» там, где нет плиты, ничего не портит.',def:'Один алгоритм годится для целой группы похожих задач, а не только для одной.',cmds:['F','A'],max:8,kitchens:[{w:5,h:1,s:[0,0,0],stoves:[[2,0]],tables:[]},{w:5,h:1,s:[0,0,0],stoves:[[4,0]],tables:[]}]},
{prop:'Свой алгоритм',title:'Открытие кафе',say:'Гости у дверей! Зажги все три плиты. Здесь пригодится всё, что ты узнал.',def:'Алгоритм — это понятная и точная последовательность действий, которая приводит исполнителя к результату.',cmds:['F','L','R','A'],max:14,kitchens:[{w:4,h:4,s:[0,3,3],stoves:[[0,0],[3,0],[3,3]],tables:[[1,1],[2,1],[1,2],[2,2]]}]}];
let n=0,score=[];
const iso=(x,y)=>[(x-y)*50,(x+y)*26];
function board(k){const [x0]=iso(0,k.h-1),[x1]=iso(k.w-1,0),H=(k.w+k.h-2)*26;let s=`<svg viewBox="${x0-58} -80 ${x1-x0+116} ${H+128}" role="img" aria-label="Кухня">`;
for(let d=0;d<k.w+k.h-1;d++)for(let x=0;x<k.w;x++){const y=d-x;if(y<0||y>=k.h)continue;const [a,b]=iso(x,y);
s+=`<g transform="translate(${a} ${b})"><path d="M-50 0L0 26L50 0V12L0 38L-50 12Z" style="fill:var(--side)"/><path d="M0 -26L50 0L0 26L-50 0Z" style="fill:var(--${(x+y)%2?'tileB':'tileA'});stroke:var(--side)"/>`;
if(k.tables.some(t=>t+''===x+','+y))s+=`<path d="M-34 -18L0 0L34 -18V2L0 20L-34 2Z" fill="#8a5a35"/><path d="M0 -36L34 -18L0 0L-34 -18Z" fill="#b57d4d"/>`;
if(k.stoves.some(t=>t+''===x+','+y))s+=`<g class="stove" data-k="${x},${y}"><path d="M0 -19L37 0L0 19L-37 0Z" fill="#4b4b57"/><ellipse rx="18" ry="9" fill="none" stroke="#999" stroke-width="3"/><g class="fire" opacity="0"><ellipse rx="22" ry="11" fill="#ffd24a" opacity=".6"/><path d="M0 4C-16 0-10-16-4-20C-4-11 2-12 1-30C14-20 18-2 0 4Z" fill="#ff6a2b"/></g></g>`;s+='</g>'}
s+=`<path class="arrow" fill="var(--acc)"/><g class="bot" style="transition:transform .35s"><ellipse rx="20" ry="9" fill="#0004"/><rect x="-17" y="-40" width="34" height="34" rx="12" fill="#8fd6d0" stroke="#2d6f70" stroke-width="2"/><rect x="-13" y="-34" width="26" height="17" rx="6" fill="#fff"/><g class="eyes" fill="#22313a"><circle cx="-5" cy="-26" r="3"/><circle cx="5" cy="-26" r="3"/></g><path d="M-14 -40C-24 -52-10 -62-4 -55C-2 -65 12 -64 10 -54C20 -60 24 -46 14 -40Z" fill="#fff" stroke="#bbb"/><image href="../img/chef.webp" x="-32" y="-70" width="64" height="70" onerror="this.remove()" onload="this.parentNode.querySelectorAll(':scope>:not(image):not(ellipse)').forEach(e=>e.remove())"/></g></svg>`;
return el(s)}
function place(v){const [a,b]=iso(v.x,v.y),[dx,dy]=[[1,1],[-1,1],[-1,-1],[1,-1]][v.d];v.bot.style.transform=`translate(${a}px,${b}px)`;
v.arrow.setAttribute('d',`M${a+dx*36} ${b+dy*19}L${a+dx*18-dy*7} ${b+dy*9+dx*4}L${a+dx*18+dy*7} ${b+dy*9-dx*4}Z`);if(v.eyes)v.eyes.style.visibility=v.d<2?'visible':'hidden';
v.svg.querySelectorAll('.stove').forEach(s=>s.querySelector('.fire').setAttribute('opacity',v.lit.has(s.dataset.k)?1:0))}
function level(){const L=LV[n];let prog=[],busy=false,stop=false,fails=0,views=[];
document.getElementById('dots').innerHTML=LV.map((_,i)=>`<i class="${i<n?'done':i===n?'cur':''}"></i>`).join('');
app.innerHTML=`<h1>${n+1}. ${L.title}</h1><div class="game"><div class="stage card"><div class="boards"></div></div><div><div class="card">👩‍🍳 ${L.say}</div><div class="card"><div class="row" id="pal"></div><div class="row" id="prog"></div><div class="mut">Блоков: <span id="cnt">0</span> из ${L.max}. Нажми на блок в программе, чтобы убрать.</div><div class="row" style="margin-top:10px"><button class="go" id="run">▶ Пуск</button><button id="stop" disabled>⏹ Стоп</button><button id="clear">Очистить</button></div></div><div class="card" id="msg" aria-live="polite">Собери программу из команд.</div></div></div>`;
L.kitchens.forEach(k=>{const svg=board(k);q('.boards').append(svg);views.push({k,svg,bot:svg.querySelector('.bot'),eyes:svg.querySelector('.eyes'),arrow:svg.querySelector('.arrow')})});
const reset=()=>views.forEach(v=>{[v.x,v.y,v.d]=v.k.s;v.lit=new Set();place(v)});
const draw=now=>{q('#prog').replaceChildren(...prog.map((c,i)=>{const b=el(`<button class="${i===now?'now':''}">${NAMES[c]}</button>`);b.onclick=()=>{if(!busy){prog.splice(i,1);draw()}};return b}));q('#cnt').textContent=prog.length};
L.cmds.forEach(c=>{const b=el(`<button data-c="${c}">${NAMES[c]}</button>`);b.onclick=()=>{if(!busy&&prog.length<L.max){prog.push(c);draw()}};q('#pal').append(b)});
q('#clear').onclick=()=>{if(!busy){prog=[];draw();reset()}};q('#stop').onclick=()=>stop=true;
const free=(k,x,y)=>x>=0&&y>=0&&x<k.w&&y<k.h&&!k.tables.some(t=>t+''===x+','+y);
function exec(v,c){if(c==='L')v.d=(v.d+3)%4;if(c==='R')v.d=(v.d+1)%4;if(c==='some')v.d=(v.d+1+Math.floor(Math.random()*3))%4;
if(c==='A'&&v.k.stoves.some(t=>t+''===v.x+','+v.y))v.lit.add(v.x+','+v.y);
if(c==='F'||c==='abit'){let steps=c==='F'?1:2+Math.floor(Math.random()*2);while(steps--){const x=v.x+DIR[v.d][0],y=v.y+DIR[v.d][1];if(!free(v.k,x,y))return false;v.x=x;v.y=y}}return true}
const fail=t=>{fails++;q('#msg').textContent=t};
q('#run').onclick=async()=>{if(busy||!prog.length)return;busy=true;stop=false;reset();q('#run').disabled=true;q('#msg').textContent='Повар выполняет…';if(innerWidth<900)q('.stage').scrollIntoView({block:'start'});await wait(350);let err='';
for(let i=0;i<prog.length&&!err;i++){const c=prog[i];draw(i);
if(c==='tasty'||c==='goto'){err=`🤖 «${NAMES[c].slice(2).trim()}»? Не понимаю. Такой команды я не знаю.`;break}
if(c==='bored'){q('#stop').disabled=false;let t=0;while(!stop&&t<60){views.forEach(v=>{if(!exec(v,'F'))v.d=(v.d+1)%4;place(v)});t++;await wait(300)}err='🤖 Мне всё не надоедает! Такая программа сама не закончится.';break}
if(c==='abit'||c==='some')q('#msg').textContent=c==='abit'?'🤖 Немного — это сколько? Ну, пусть будет так…':'🤖 Куда-нибудь так куда-нибудь!';
for(const v of views)if(!exec(v,c))err='💥 Бах! Повар врезался. Проверь, куда он смотрел.';views.forEach(place);await wait(450)}
draw();busy=false;q('#run').disabled=false;q('#stop').disabled=true;
const vague=prog.some(c=>c==='abit'||c==='some'),done=views.every(v=>v.lit.size===v.k.stoves.length);
if(err)return fail(err);if(vague)return fail(done?'Повезло! Но с неточными командами в следующий раз выйдет иначе. Замени их.':'Вышло не то: неточные команды каждый раз выполняются по-разному.');
if(!done)return fail('Не все плиты горят. Что нужно дописать или исправить?');
const s=fails===0?3:fails<3?2:1;score[n]=s;q('#run').disabled=true;busy=true;
const m=q('#msg');m.innerHTML=`${'⭐'.repeat(s)}<br><b>${L.prop}.</b> ${L.def}<br><br>`;const b=el(`<button class="go" id="next">${n+1<LV.length?'Дальше':'Итоги смены'}</button>`);b.onclick=()=>{n++;n<LV.length?level():finish()};m.append(b);b.scrollIntoView({block:'nearest'})};
reset();draw();scrollTo(0,0)}
function finish(){const total=score.reduce((a,b)=>a+b,0);document.getElementById('dots').innerHTML='';
app.innerHTML=`<h1 id="total">Смена закрыта: ${total} из ${LV.length*3} ⭐</h1>${LV.map((L,i)=>`<div class="card"><b>${'⭐'.repeat(score[i])} ${L.prop}</b>${score[i]<3?' — стоит повторить':''}<br>${L.def}</div>`).join('')}<button id="again">Пройти ещё раз</button>`;q('#again').onclick=()=>{n=0;score=[];level()}}
function intro(){app.innerHTML=`<h1>Смена 1: повар понимает буквально</h1><img class="hero" src="../img/cafe.webp" alt="" onerror="this.remove()"><div class="card">Познакомься с роботом-поваром. Он не догадывается и не додумывает: выполняет команды по одной, ровно так, как написано. Набор таких команд для решения задачи называется <b>алгоритмом</b>. Твоя цель — зажигать плиты.</div><button class="go" id="start">Начать смену</button>`;q('#start').onclick=level}
intro();
