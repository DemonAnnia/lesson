const app=document.getElementById('app'),q=s=>app.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const IMG='../img/',pic=(n,c,alt='')=>`<img class="${c}" src="${IMG}${n}.webp" alt="${alt}" draggable="false">`;
const CMD={F:['','вперёд'],L:['','налево'],R:['','направо'],A:['','зажечь'],tasty:['✨','сделай вкусно'],goto:['🧭','иди к плите'],abit:['🤏','пройди немного'],some:['🌀','куда-нибудь повернись'],bored:['♾️','ходи, пока не надоест']};
['F','L','R','A'].forEach(c=>CMD[c][0]=pic('ic-'+c,'turn'));
const SAY={F:'Шагаю!',L:'Налево!',R:'Направо!',A:'Огонь!',abit:'Немного — это сколько?',some:'Куда-нибудь так куда-нибудь!'};
const GUEST=[['Мишка','яичницу'],['Лиса','блинчики'],['Зайчик','морковный суп'],['Лягушонок','похлёбку'],['Панды-близнецы','пельмени'],['Львёнок и вся компания','праздничный торт']];
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
const LS=window.LESSON,LV=LS.levels;
let n=0,score=[],sound=true,sides=true,ac;
try{sides=localStorage.getItem('sides')!=='off'}catch(e){}
function beep(f,d=.09,t='triangle'){if(!sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.08,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const iso=(x,y)=>[(x-y)*50,(x+y)*26];
const P=a=>'M'+a.map(p=>p.join(' ')).join('L')+'Z';
function board(k,i){const L=iso(-.5,k.h-.5),T=iso(-.5,-.5),R=iso(k.w-.5,-.5),B=iso(k.w-.5,k.h-.5),H=104;
const x0=L[0]-10,x1=R[0]+10,y0=T[1]-H-24,y1=B[1]+20,night=LS.look==='evening',win=night?'win-night':'win-day';
let s=`<svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" role="img" aria-label="Кухня">`;
// плоская картинка, «положенная» на стену или пол: u и v — стороны параллелограмма
const tex=(n,o,u,v,crop=1)=>`<svg x="0" y="0" width="1.004" height="1.004" viewBox="${(1-crop)/2} 0 ${crop} 1" preserveAspectRatio="none" overflow="hidden"><image href="${IMG}${n}.webp" width="1" height="1" preserveAspectRatio="none"/></svg>`;
// стена из секций по две клетки; окна и полки — объёмные спрайты поверх гладкой стены.
// Они нарисованы для правой стены; для левой зеркалятся, skewY доводит наклон до изометрии.
const DECOR={'win-day':[205,300],'win-night':[205,300],'shelf':[300,193]};
const wall=(a,tiles,up,names)=>{let out='',t=0,j=0;while(t<tiles){const len=Math.min(2,tiles-t),ux=50*len,uy=(up?-26:26)*len,x=a[0]+50*t,y=a[1]+(up?-26:26)*t;
out+=`<g transform="matrix(${ux} ${uy} 0 ${H} ${x} ${y-H})">${tex('wall-plain','0 0','1 0','0 1',len===2?1:.56)}</g>`;
const d=names[j++%names.length];
if(d&&!(len===1&&d==='shelf')){const [iw,ih]=DECOR[d],w=Math.min(d==='shelf'?78:52,42*len),h=w*ih/iw;
out+=`<g transform="translate(${x+ux/2} ${y+uy/2-H*(d==='shelf'?.55:.5)}) scale(${up?-1:1} 1) skewY(9)"><image href="${IMG}${d}.webp" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"/></g>`}
t+=len}return out};
s+=`<g class="room">${wall(L,k.h,true,[win,null])}<path d="${P([L,T,[T[0],T[1]-H],[L[0],L[1]-H]])}" fill="#3a1d05" opacity=".13"/>${wall(T,k.w,false,['shelf',win])}<path class="haze" d="${P([L,T,R,[R[0],R[1]-H],[T[0],T[1]-H],[L[0],L[1]-H]])}"/></g>`;
s+=`<path d="M${L[0]} ${L[1]-H}L${T[0]} ${T[1]-H}L${R[0]} ${R[1]-H}" fill="none" stroke="var(--beam)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
const sum=k.w+k.h-1,cells=[];for(let d=0;d<sum;d++)for(let x=0;x<k.w;x++){const y=d-x;if(y>=0&&y<k.h)cells.push([x,y])}
for(const [x,y] of cells){const [a,b]=iso(x,y);s+=`<g transform="translate(${a} ${b})"><path d="M-50 0L0 26L50 0V11L0 37L-50 11Z" style="fill:var(--side)"/><g class="room"><g transform="matrix(50 26 -50 26 0 -26)">${tex('floor-a','0 0','1 0','0 1')}</g>${(x+y)%2?`<g opacity=".42" transform="matrix(50 26 -50 26 0 -26)">${tex('floor-b','0 0','1 0','0 1')}</g>`:''}</g><path d="M0 -26L50 0L0 26L-50 0Z" class="haze" stroke="var(--side)" stroke-width="1.6"/></g>`}
const img=(n,x,y,w,h,c='')=>`<image ${c?`class="${c}"`:''} href="${IMG}${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
for(const [x,y] of cells)if([...k.tables,...k.stoves].some(q=>q+''===x+','+y)){const [a,b]=iso(x,y);s+=`<ellipse cx="${a}" cy="${b+6}" rx="36" ry="17" fill="#2a1200" opacity=".3"/>`}
s+='<path class="arrow" fill="var(--acc)" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><g class="objects">';let t=0;
for(const [x,y] of cells){const [a,b]=iso(x,y),key=x+','+y;
if(k.tables.some(q=>q+''===key))s+=`<g data-d="${x+y}" transform="translate(${a} ${b})">${(t++)%2?img('crate',-37,-40,76,58):img('table',-40,-48,80,71)}</g>`;
if(k.stoves.some(q=>q+''===key))s+=`<g class="stove" data-k="${key}" data-d="${x+y}" transform="translate(${a} ${b})">${img('stove-off',-31,-43.5,62,63.5,'off')}${img('stove-on',-31,-55.2,62,75.2,'on')}<g class="dish">${img('dish'+i,9,-68,28,27)}<g class="steam" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"><path d="M18 -68q-4-4 0-8"/><path d="M28 -68q-4-4 0-8"/></g></g></g>`}
s+=`<g class="bot"><ellipse rx="21" ry="9" cy="6" fill="#0004"/><g class="body">${[0,1,2,3].map(d=>img('bot'+d,-27,-91,54,101,'v'+d)).join('')}</g></g></g><g class="compass">${['l','r'].map(k=>`<g class="s${k}"><image href="${IMG}sign-${k}.webp" x="-14" y="-14" width="28" height="28"/></g>`).join('')}</g></svg>`;
return el(s)}
function place(v){const [a,b]=iso(v.x,v.y),[ux,uy]=DIR[v.d];v.bot.style.transform=`translate(${a}px,${b}px)`;
const at=(f,w)=>{const [i,j]=iso(ux*f-uy*w,uy*f+ux*w);return (a+i)+' '+(b+j)};
v.arrow.setAttribute('d',`M${at(.88,0)}L${at(.5,.24)}L${at(.5,-.24)}Z`);
[['.sl',3],['.sr',1]].forEach(([k,t])=>{const [ox,oy]=DIR[(v.d+t)%4],[i,j]=iso(ox*.68,oy*.68);v.svg.querySelector(k).style.transform=`translate(${a+Math.sign(i)*39}px,${b-36+j*.4}px)`});
// у каждого направления свой рисунок
v.bot.dataset.dir=v.d;
// кто ближе к зрителю, тот рисуется поверх робота (двигаем предметы, а не робота, чтобы не рвать анимацию)
const layer=v.bot.parentNode,d=v.x+v.y;[...layer.querySelectorAll(':scope>[data-d]')].sort((p,r)=>p.dataset.d-r.dataset.d).forEach(o=>o.dataset.d<=d?layer.insertBefore(o,v.bot):layer.append(o));
v.svg.querySelectorAll('.stove').forEach(s=>s.classList.toggle('lit',v.lit.has(s.dataset.k)))}
const tools=()=>`<button id="snd" aria-label="Звук">${sound?'🔊':'🔇'}</button><button id="theme"></button>`;
function wireTools(){const b=q('#snd');b.onclick=()=>{sound=!sound;b.textContent=sound?'🔊':'🔇'};window.wireTheme()}
function level(){const L=LV[n],g=GUEST[n];let prog=[],busy=false,stop=false,fails=0,views=[],step=0,stepping=false;
app.innerHTML=`<div class="play ${LS.look||''}${sides?'':' nosides'}"><div class="top"><a class="btn" href="../index.html" aria-label="В кафе">←</a><button class="order" id="task">${pic('guest'+n,'face')}<span><b>${g[0]}: ${g[1]}</b><small>Уровень ${n+1} из ${LV.length} · задание ⓘ</small></span></button><div class="dots">${LV.map((_,i)=>`<i class="${i<n?'done':i===n?'cur':''}"></i>`).join('')}</div>${L.cmds.includes('L')?'<button id="sides" aria-label="Компас: где у робота лево и право">🧭 Компас</button>':''}${tools()}</div>
<div class="stage"><div class="boards"></div><div class="bubble" id="msg" aria-live="polite">Шеф, диктуйте рецепт!</div></div>
<div class="panel"><div class="pal" id="pal"></div><div id="prog"></div><div class="ctrl"><button class="go" id="run">${pic('ic-run','tok')} Пуск</button><button id="step">${pic('ic-step','tok')} Шаг</button><button id="del" aria-label="Убрать последний блок">${pic('ic-del','tok')}</button><button id="clear" aria-label="Мусорка: перетащите блок сюда или нажмите, чтобы очистить всё">${pic('ic-bin','tok')}</button>${L.cmds.includes('bored')?'<button id="stop" hidden>⏹ Стоп</button>':''}</div></div></div>`;
wireTools();
L.kitchens.forEach(k=>{const svg=board(k,n);q('.boards').append(svg);views.push({k,svg,bot:svg.querySelector('.bot'),arrow:svg.querySelector('.arrow')})});
const msg=t=>{const m=q('#msg');m.textContent=t;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')};
const reset=()=>{step=0;views.forEach(v=>{[v.x,v.y,v.d]=v.k.s;v.lit=new Set();place(v)})};
let drag=null;
function draw(now){const box=q('#prog');box.replaceChildren(...prog.map((c,i)=>{const b=el(`<button class="tile b-${c}${i===now?' now':''}" title="${CMD[c][1]}" aria-label="${i+1}: ${CMD[c][1]}"><i>${i+1}</i>${CMD[c][0]}</button>`);b.onpointerdown=e=>grab(e,c,i);b.onclick=e=>{if(!e.detail)tap(c,i)};return b}));
for(let i=prog.length;i<L.max;i++)box.append(el('<span class="empty"></span>'));box.children[now??Math.max(prog.length-1,0)]?.scrollIntoView({block:'nearest'})}
const edited=()=>{reset();draw()};
function tap(c,from){if(busy)return;if(from!==null)return msg(`«${CMD[c][1]}». Перетащите блок на новое место или в мусорку, чтобы убрать.`);
if(prog.length>=L.max)return msg('Программа заполнена: сначала уберите лишний блок.');prog.push(c);beep(520);edited()}
function grab(e,c,from){if(busy||drag||e.button>0)return;const src=e.currentTarget,id=e.pointerId,x0=e.clientX,y0=e.clientY;let ghost,slot,at=null;
const bin=q('#clear');const move=ev=>{if(ev.pointerId!==id)return;if(!ghost){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<7)return;if(from===null&&prog.length>=L.max){msg('Программа заполнена: сначала уберите лишний блок.');return end()}
ghost=el(`<div class="ghost b-${c}">${CMD[c][0]}<small>${CMD[c][1]}</small></div>`);slot=el('<span class="slot"></span>');document.body.append(ghost);if(from!==null){src.hidden=true;bin.classList.add('drop')}beep(440,.04)}
ev.preventDefault();ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';
const box=q('#prog'),r=box.getBoundingClientRect(),x=ev.clientX,y=ev.clientY;slot.remove();box.querySelectorAll('.empty').forEach(n=>n.hidden=false);
at=null;const z=bin.getBoundingClientRect(),over=x>z.left-12&&x<z.right+12&&y>z.top-20&&y<z.bottom+12;bin.classList.toggle('hot',over&&from!==null);if(!over&&x>r.left-16&&x<r.right+16&&y>r.top-24&&y<r.bottom+16){const tiles=[...box.querySelectorAll('.tile:not([hidden])')];
at=tiles.findIndex(t=>{const b=t.getBoundingClientRect();return y<b.top||(y<=b.bottom+3&&x<b.left+b.width/2)});if(at<0)at=tiles.length;
box.insertBefore(slot,tiles[at]||box.querySelector('.empty'));const spare=box.querySelectorAll('.empty');if(from===null&&spare.length)spare[spare.length-1].hidden=true}
ghost.classList.toggle('out',at===null&&from!==null)};
const up=ev=>{if(ev.pointerId!==id)return;end();if(!ghost){if(ev.type==='pointerup'){const tg=document.elementFromPoint(ev.clientX,ev.clientY);if(tg&&src.contains(tg))tap(c,from)}return}ghost.remove();
if(!busy&&ev.type==='pointerup'){if(from!==null)prog.splice(from,1);if(at!==null){prog.splice(at,0,c);beep(520)}else if(from!==null){beep(300);if(prog.length===0)msg('Программа пуста. Соберём заново!')}
if(at===null&&from===null)return draw();return edited()}draw()};
function end(){drag=null;bin.classList.remove('drop','hot');removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)}
drag=true;addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)}
L.cmds.forEach(c=>{const b=el(`<button class="b-${c}" data-c="${c}"><span>${CMD[c][0]}</span><small>${CMD[c][1]}</small></button>`);b.onpointerdown=e=>grab(e,c,null);b.onclick=e=>{if(!e.detail)tap(c,null)};q('#pal').append(b)});
q('#del').onclick=()=>{if(busy||!prog.length)return;prog.pop();beep(300);edited()};
q('#clear').onclick=()=>{if(!busy){prog=[];edited();msg('Чистый лист. Начнём заново!')}};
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
const o=el(`<div class="modal"><div class="card"><div class="party">${pic('guest'+n,'')}${pic('dish'+n,'')}</div><div class="stars">${'⭐'.repeat(s)}</div><h2>${L.prop||'Заказ готов!'}</h2><p>${L.def||`Уровень «${L.title}» пройден.`}</p><button class="go" id="next">${n+1<LV.length?'Следующий гость →':'Итоги смены'}</button></div></div>`);
for(let i=0;i<28;i++){const c=el('<i class="conf"></i>');c.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 85% 60%);animation-delay:${Math.random()*.8}s`;o.append(c)}
app.append(o);o.querySelector('#next').onclick=()=>{n++;n<LV.length?level():finish()}}
q('#run').onclick=async()=>{if(busy||!prog.length)return;stepping=false;reset();lock(true);await wait(250);
for(let i=0;i<prog.length;i++){const e=await one(i);if(e)return fail(e)}draw();result()};
q('#step').onclick=async()=>{if(busy||!prog.length)return;if(!stepping||step===0){stepping=true;reset()}lock(true);q('#step').disabled=true;const e=await one(step);if(e)return fail(e);step++;
if(step>=prog.length){stepping=false;step=0;draw();lock(false);q('#step').disabled=false;return result()}const at=step;lock(false);q('#step').disabled=false;step=at};
const brief=()=>{const o=el(`<div class="modal"><div class="card brief"><div class="party">${pic('guest'+n,'')}${pic('dish'+n,'')}</div><h2>${g[0]} ${n>3?'заказывают':'заказывает'} ${g[1]}</h2>${L.prop?`<p class="badge">Проверяем свойство: <b>${L.prop}</b></p>`:''}<p>${L.say}</p><button class="go" id="go">Готовить!</button></div></div>`);app.append(o);o.querySelector('#go').onclick=()=>{o.remove();beep(600)}};
q('#task').onclick=()=>{if(!busy)brief()};
if(q('#sides')){const b=q('#sides'),show=()=>{b.setAttribute('aria-pressed',sides);q('.play').classList.toggle('nosides',!sides)};show();b.onclick=()=>{sides=!sides;try{localStorage.setItem('sides',sides?'on':'off')}catch(e){}show();msg(sides?'Компас включён: «Л» и «П» — лево и право робота.':'Компас выключен. Ориентируйся сам!')}}
if(q('#stop'))q('#stop').onclick=()=>stop=true;
reset();draw();msg('Тащите блоки в программу или нажимайте на них.');brief()}
function finish(){const total=score.reduce((a,b)=>a+b,0);
app.innerHTML=`<div class="wrap"><header><a class="btn" href="../index.html">← Кафе</a><div>${tools()}</div></header><h1 id="total">Смена закрыта: ${total} из ${LV.length*3} ⭐</h1><div class="map">${LV.map((L,i)=>`<div class="card">${pic('guest'+i,'mini')}<br><b>${L.prop||L.title}</b><br>${'⭐'.repeat(score[i])}${score[i]<3?' — стоит повторить':''}${L.def?'<br>'+L.def:''}</div>`).join('')}</div><p><button id="again">Пройти ещё раз</button></p></div>`;wireTools();q('#again').onclick=()=>{n=0;score=[];level()}}
function intro(){app.innerHTML=`<div class="wrap intro"><header><a class="btn" href="../index.html">← Кафе</a><div>${tools()}</div></header><img class="hero" src="../img/cafe.webp" alt="Робот-повар готовит, гости ждут за столиками"><h1>${LS.title}</h1><p class="card">${LS.intro}</p><button class="go" id="start">Открыть кафе</button></div>`;wireTools();q('#start').onclick=()=>{beep(600);level()}}
const rot=document.getElementById('rotate');rot.querySelector('button').onclick=()=>rot.classList.add('off');
intro();
