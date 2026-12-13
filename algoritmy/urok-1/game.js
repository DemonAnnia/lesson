const app=document.getElementById('app'),q=s=>app.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const IMG='../img/',pic=(n,c,alt='')=>`<img class="${c}" src="${IMG}${n}.webp" alt="${alt}" draggable="false">`;
const CMD={F:['','вперёд'],L:['','налево'],R:['','направо'],A:['','зажечь'],tasty:['✨','сделай вкусно'],goto:['🧭','иди к плите'],abit:['🤏','пройди немного'],some:['🌀','куда-нибудь повернись'],bored:['♾️','ходи, пока не надоест']};
const turn=(c,m)=>`<svg class="turn" viewBox="0 0 32 32" aria-hidden="true"><g ${m?'transform="matrix(-1 0 0 1 32 0)"':''} fill="none" stroke="var(--${c})" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 27V17q0-7-7-7H8"/><path d="M14 3L7 10L14 17"/></g></svg>`;
CMD.L[0]=turn('cl');CMD.R[0]=turn('cr',1);
CMD.F[0]=`<svg class="turn" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V6M7 15L16 6L25 15" fill="none" stroke="var(--ok)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
CMD.A[0]=`<svg class="turn" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2C20 9 27 12 27 20a11 10 0 0 1-22 0C5 14 9 12 10 8c2 2 3 4 3 6C16 11 17 7 16 2Z" fill="#ff6a2b"/><path d="M16 15c3 4 6 5 6 9a6 5 0 0 1-12 0c0-4 4-5 6-9Z" fill="#ffc93c"/></svg>`;
const SAY={F:'Шагаю!',L:'Налево!',R:'Направо!',A:'Огонь!',abit:'Немного — это сколько?',some:'Куда-нибудь так куда-нибудь!'};
const GUEST=[['Мишка','яичницу'],['Лиса','блинчики'],['Зайчик','морковный суп'],['Лягушонок','похлёбку'],['Панды-близнецы','пельмени'],['Львёнок и вся компания','праздничный торт']];
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
const LV=[
{prop:'Дискретность',hint:'FFFA',title:'По шагам',say:'Подойди к плите и зажги огонь: робот зажигает плиту перед собой.',def:'Алгоритм состоит из отдельных шагов, которые выполняются по очереди.',cmds:['F','A'],max:6,kitchens:[{w:5,h:1,s:[0,0,0],stoves:[[4,0]],tables:[]}]},
{prop:'Понятность',hint:'FFLFA',title:'Язык повара',say:'Обойди столы и зажги плиту. Не все команды робот знает!',def:'В алгоритме есть только команды, которые понимает исполнитель. Их набор называют системой команд исполнителя.',cmds:['tasty','F','L','goto','R','A'],max:8,kitchens:[{w:4,h:3,s:[0,2,0],stoves:[[2,0]],tables:[[1,1],[1,0]]}]},
{prop:'Определённость',hint:'RFFFLFFA',title:'Только точно',say:'Обойди столы и зажги плиту. Неточные команды робот понимает как попало.',def:'Каждая команда понимается однозначно: исполнителю не нужно ничего додумывать.',cmds:['abit','F','some','L','R','A'],max:10,kitchens:[{w:4,h:4,s:[0,0,0],stoves:[[3,3]],tables:[[1,1],[2,1],[1,2],[3,1]]}]},
{prop:'Результативность',hint:'FARFFLA',title:'Вовремя остановиться',say:'Зажги обе плиты. Программа должна закончиться сама и дать результат.',def:'Алгоритм приводит к результату за конечное число шагов.',cmds:['F','L','R','A','bored'],max:10,kitchens:[{w:3,h:3,s:[0,0,0],stoves:[[2,0],[2,2]],tables:[[0,1]]}]},
{prop:'Массовость',hint:'LFRFLFRFA',title:'Две кухни — один рецепт',say:'У близнецов кухни обставлены по-разному. Придумай один рецепт, который сработает на обеих!',def:'Один алгоритм годится для целой группы похожих задач, а не только для одной.',cmds:['F','L','R','A'],max:12,kitchens:[{w:4,h:3,s:[0,2,0],stoves:[[3,0]],tables:[[0,0],[2,1]]},{w:4,h:3,s:[0,2,0],stoves:[[3,0]],tables:[[1,2],[2,2]]}]},
{prop:'Свой алгоритм',hint:'LARFFALFFA',title:'Открытие кафе',say:'Гости у дверей! Зажги все три плиты. Здесь пригодится всё, что ты узнал.',def:'Алгоритм — это понятная и точная последовательность действий, которая приводит исполнителя к результату.',cmds:['F','L','R','A'],max:14,kitchens:[{w:4,h:4,s:[0,3,0],stoves:[[0,2],[2,0],[3,3]],tables:[[1,1],[1,2],[3,1],[3,2]]}]}];
let n=0,score=[],sound=true,ac;
function beep(f,d=.09,t='triangle'){if(!sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.08,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const iso=(x,y)=>[(x-y)*50,(x+y)*26];
const P=a=>'M'+a.map(p=>p.join(' ')).join('L')+'Z';
function board(k,i){const L=iso(-.5,k.h-.5),T=iso(-.5,-.5),R=iso(k.w-.5,-.5),B=iso(k.w-.5,k.h-.5),H=92;
const x0=L[0]-10,x1=R[0]+10,y0=T[1]-H-24,y1=B[1]+20;let s=`<svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" role="img" aria-label="Кухня">`;
const wall=(a,b,f)=>`<path d="${P([a,b,[b[0],b[1]-H],[a[0],a[1]-H]])}" fill="var(--${f})"/><path d="M${a[0]} ${a[1]-H}L${b[0]} ${b[1]-H}" stroke="var(--beam)" stroke-width="6" stroke-linecap="round"/>`;
const at=(a,b,t,up)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-up];
const win=(a,b,t)=>{const d=13/Math.hypot(b[0]-a[0],b[1]-a[1]),p=at(a,b,t-d,28),r=at(a,b,t+d,28);return `<path d="M${p}L${r}l0 -30Q${(p[0]+r[0])/2} ${(p[1]+r[1])/2-52} ${p[0]} ${p[1]-30}Z" fill="var(--glass)" stroke="var(--beam)" stroke-width="3.5"/><path d="M${at(a,b,t,28)}l0 -40" stroke="var(--beam)" stroke-width="2.5"/>`};
const lamp=(a,b,t)=>{const p=at(a,b,t,H);return `<path d="M${p}v20" stroke="var(--beam)" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]+27}" r="17" fill="#ffd97a" opacity=".25"/><circle cx="${p[0]}" cy="${p[1]+27}" r="7.5" fill="#ffe9ad"/>`};
s+=wall(L,T,'wallA')+wall(T,R,'wallB')+win(L,T,.5)+win(T,R,.3)+win(T,R,.72)+lamp(L,T,.82)+lamp(T,R,.5);
const sum=k.w+k.h-1,cells=[];for(let d=0;d<sum;d++)for(let x=0;x<k.w;x++){const y=d-x;if(y>=0&&y<k.h)cells.push([x,y])}
for(const [x,y] of cells){const [a,b]=iso(x,y);s+=`<g transform="translate(${a} ${b})"><path d="M-50 0L0 26L50 0V11L0 37L-50 11Z" style="fill:var(--side)"/><path d="M0 -26L50 0L0 26L-50 0Z" style="fill:var(--${(x+y)%2?'tileB':'tileA'});stroke:var(--side)"/></g>`}
const img=(n,x,y,w,h,c='')=>`<image ${c?`class="${c}"`:''} href="${IMG}${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
s+='<path class="arrow" fill="var(--acc)" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><g class="objects">';let t=0;
for(const [x,y] of cells){const [a,b]=iso(x,y),key=x+','+y;
if(k.tables.some(q=>q+''===key))s+=`<g data-d="${x+y}" transform="translate(${a} ${b})">${(t++)%2?img('crate',-37,-40,76,58):img('table',-40,-48,80,71)}</g>`;
if(k.stoves.some(q=>q+''===key))s+=`<g class="stove" data-k="${key}" data-d="${x+y}" transform="translate(${a} ${b})"><g ${y===0&&x>0?'transform="scale(-1 1)"':''}>${img('stove-off',-32,-59,64,76,'off')}${img('stove-on',-32,-63,64,80.5,'on')}</g><g class="dish">${img('dish'+i,-20,-102,40,38)}<g class="steam" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"><path d="M-6 -102q-5-5 0-10"/><path d="M7 -102q-5-5 0-10"/></g></g></g>`}
s+=`<g class="bot"><ellipse rx="21" ry="9" cy="6" fill="#0004"/><g class="body">${[0,1,2,3].map(d=>img('bot'+d,-27,-91,54,101,'v'+d)).join('')}</g></g></g><g class="compass">${[['sl','cl','Л'],['sr','cr','П']].map(([k,c,t])=>`<g class="${k}"><circle r="11" fill="var(--${c})" stroke="#fff" stroke-width="2"/><text y="4.5" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">${t}</text></g>`).join('')}</g></svg>`;
return el(s)}
function place(v){const [a,b]=iso(v.x,v.y),[ux,uy]=DIR[v.d];v.bot.style.transform=`translate(${a}px,${b}px)`;
const at=(f,w)=>{const [i,j]=iso(ux*f-uy*w,uy*f+ux*w);return (a+i)+' '+(b+j)};
v.arrow.setAttribute('d',`M${at(.88,0)}L${at(.5,.24)}L${at(.5,-.24)}Z`);
[['.sl',3],['.sr',1]].forEach(([k,t])=>{const [ox,oy]=DIR[(v.d+t)%4],[i,j]=iso(ox*.68,oy*.68);v.svg.querySelector(k).style.transform=`translate(${a+i}px,${b+j}px)`});
// у каждого направления свой рисунок
v.bot.dataset.dir=v.d;
// кто ближе к зрителю, тот рисуется поверх робота (двигаем предметы, а не робота, чтобы не рвать анимацию)
const layer=v.bot.parentNode,d=v.x+v.y;[...layer.querySelectorAll(':scope>[data-d]')].sort((p,r)=>p.dataset.d-r.dataset.d).forEach(o=>o.dataset.d<=d?layer.insertBefore(o,v.bot):layer.append(o));
v.svg.querySelectorAll('.stove').forEach(s=>s.classList.toggle('lit',v.lit.has(s.dataset.k)))}
const tools=()=>`<button id="snd" aria-label="Звук">${sound?'🔊':'🔇'}</button><button id="theme"></button>`;
function wireTools(){const b=q('#snd');b.onclick=()=>{sound=!sound;b.textContent=sound?'🔊':'🔇'};window.wireTheme()}
function level(){const L=LV[n],g=GUEST[n];let prog=[],busy=false,stop=false,fails=0,views=[],step=0,stepping=false;
app.innerHTML=`<div class="play"><div class="top"><a class="btn" href="../index.html" aria-label="В кафе">←</a><div class="order">${pic('guest'+n,'face')}<span><b>${g[0]} ${n>3?'заказывают':'заказывает'} ${g[1]}</b><small>${L.say}</small></span>${pic('dish'+n,'face plate')}</div><div class="dots">${LV.map((_,i)=>`<i class="${i<n?'done':i===n?'cur':''}"></i>`).join('')}</div>${tools()}</div>
<div class="stage"><div class="boards"></div><div class="bubble" id="msg" aria-live="polite">Шеф, диктуйте рецепт!</div></div>
<div class="panel"><div class="pal" id="pal"></div><div id="prog"></div><div class="ctrl"><button class="go" id="run">▶ Пуск</button><button id="step">👣 Шаг</button><button id="del" aria-label="Убрать последний блок">⌫</button><button id="clear" aria-label="Очистить">🗑</button><button id="stop" hidden>⏹ Стоп</button></div></div></div>`;
wireTools();
L.kitchens.forEach(k=>{const svg=board(k,n);q('.boards').append(svg);views.push({k,svg,bot:svg.querySelector('.bot'),arrow:svg.querySelector('.arrow')})});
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
const free=(k,x,y)=>x>=0&&y>=0&&x<k.w&&y<k.h&&![...k.tables,...k.stoves].some(t=>t+''===x+','+y);
function exec(v,c){if(c==='L')v.d=(v.d+3)%4;if(c==='R')v.d=(v.d+1)%4;if(c==='some')v.d=(v.d+1+Math.floor(Math.random()*3))%4;
if(c==='A'){const key=(v.x+DIR[v.d][0])+','+(v.y+DIR[v.d][1]);if(v.k.stoves.some(t=>t+''===key))v.lit.add(key)}
if(c==='F'||c==='abit'){let s=c==='F'?1:2+Math.floor(Math.random()*2);while(s--){const x=v.x+DIR[v.d][0],y=v.y+DIR[v.d][1];if(!free(v.k,x,y))return false;v.x=x;v.y=y}}return true}
const lock=b=>{busy=b;['#run','#del','#clear'].forEach(s=>q(s).disabled=b);if(!stepping)q('#step').disabled=b};
const fail=t=>{fails++;step=0;stepping=false;lock(false);q('#step').disabled=false;draw();msg(fails<2?t:`${t} Подсказка, начни так: ${[...LV[n].hint.slice(0,Math.ceil(LV[n].hint.length*(fails<4?.4:.7)))].map(c=>CMD[c][1]).join(', ')}.`);beep(150,.3,'sawtooth');q('.boards').classList.add('shake');setTimeout(()=>q('.boards')?.classList.remove('shake'),400)};
async function one(i){const c=prog[i];draw(i);
if(c==='tasty'||c==='goto')return `«${CMD[c][1]}»? Не понимаю! Такой команды я не знаю.`;
if(c==='bored'){q('#stop').hidden=false;stop=false;let t=0;while(!stop&&t<60){views.forEach(v=>{if(!exec(v,'F'))v.d=(v.d+1)%4;place(v)});msg(['Хожу…','Всё ещё хожу…','Мне не надоело!'][t++%3]);await wait(350)}q('#stop').hidden=true;return 'Такая программа сама не закончится!'}
msg(SAY[c]);const before=views.reduce((a,v)=>a+v.lit.size,0);
for(const [j,v] of views.entries())if(!exec(v,c))return views.length>1?`Бах! Врезался на ${j?'правой':'левой'} кухне. Там столы стоят иначе.`:'Бах! Я врезался. Проверь, куда я смотрел.';views.forEach(place);
if(views.reduce((a,v)=>a+v.lit.size,0)>before){beep(660,.12);setTimeout(()=>beep(990,.15),110)}else if(c==='A')msg('Передо мной нет плиты…');else beep(400,.05);
await wait(430);return ''}
function result(){const vague=prog.some(c=>c==='abit'||c==='some'),done=views.every(v=>v.lit.size===v.k.stoves.length);
if(vague)return fail(done?'Повезло! Но неточные команды в другой раз сработают иначе. Замените их.':'Неточные команды каждый раз выполняются по-разному!');
if(!done)return fail('Не все плиты горят. Что дописать или исправить?');win()}
function win(){const s=fails===0?3:fails<3?2:1;score[n]=s;lock(true);q('#step').disabled=true;[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.18),i*120));
const o=el(`<div class="modal"><div class="card"><div class="party">${pic('guest'+n,'')}${pic('dish'+n,'')}</div><div class="stars">${'⭐'.repeat(s)}</div><h2>${L.prop}</h2><p>${L.def}</p><button class="go" id="next">${n+1<LV.length?'Следующий гость →':'Итоги смены'}</button></div></div>`);
for(let i=0;i<28;i++){const c=el('<i class="conf"></i>');c.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 85% 60%);animation-delay:${Math.random()*.8}s`;o.append(c)}
app.append(o);o.querySelector('#next').onclick=()=>{n++;n<LV.length?level():finish()}}
q('#run').onclick=async()=>{if(busy||!prog.length)return;stepping=false;reset();lock(true);await wait(250);
for(let i=0;i<prog.length;i++){const e=await one(i);if(e)return fail(e)}draw();result()};
q('#step').onclick=async()=>{if(busy||!prog.length)return;if(!stepping||step===0){stepping=true;reset()}lock(true);q('#step').disabled=true;const e=await one(step);if(e)return fail(e);step++;
if(step>=prog.length){stepping=false;step=0;draw();lock(false);q('#step').disabled=false;return result()}const at=step;lock(false);q('#step').disabled=false;step=at};
reset();draw();msg(L.cmds.includes('L')?'«Л» и «П» на полу: это лево и право робота, а не ваши.':'Тащите блоки в программу или просто нажимайте на них.')}
function finish(){const total=score.reduce((a,b)=>a+b,0);
app.innerHTML=`<div class="wrap"><header><a class="btn" href="../index.html">← Кафе</a><div>${tools()}</div></header><h1 id="total">Смена закрыта: ${total} из ${LV.length*3} ⭐</h1><div class="map">${LV.map((L,i)=>`<div class="card">${pic('guest'+i,'mini')}<br><b>${L.prop}</b><br>${'⭐'.repeat(score[i])}${score[i]<3?' — стоит повторить':''}<br>${L.def}</div>`).join('')}</div><p><button id="again">Пройти ещё раз</button></p></div>`;wireTools();q('#again').onclick=()=>{n=0;score=[];level()}}
function intro(){app.innerHTML=`<div class="wrap intro"><header><a class="btn" href="../index.html">← Кафе</a><div>${tools()}</div></header><img class="hero" src="../img/cafe.webp" alt="Робот-повар готовит, гости ждут за столиками"><h1>Смена 1: повар понимает буквально</h1><p class="card">Робот-повар не догадывается и не додумывает: выполняет команды по одной, ровно так, как написано. Набор команд для решения задачи — это <b>алгоритм</b>. Накорми шестерых гостей!</p><button class="go" id="start">Открыть кафе</button></div>`;wireTools();q('#start').onclick=()=>{beep(600);level()}}
const rot=document.getElementById('rotate');rot.querySelector('button').onclick=()=>rot.classList.add('off');
intro();
