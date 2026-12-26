const app=document.getElementById('app'),q=s=>app.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const UI=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui'))||1;
// в старых Chromium (панели в классах) координаты внутри увеличенного блока приходят без учёта zoom: проверяем и поправляем
let zoomOld=null;const rc=e=>{if(zoomOld===null){const d=el('<div style="zoom:2;position:fixed;left:0;top:0;width:10px;height:1px;visibility:hidden"></div>');document.body.append(d);zoomOld=d.getBoundingClientRect().width<15;d.remove()}
const r=e.getBoundingClientRect(),k=zoomOld?UI():1;return {left:r.left*k,right:r.right*k,top:r.top*k,bottom:r.bottom*k,width:r.width*k,height:r.height*k}};
const IMG='img/',pic=(n,c,alt='')=>`<img class="${c}" src="${IMG}${n}.webp" alt="${alt}" draggable="false">`;
const CMD={F:['','вперёд'],L:['','налево'],R:['','направо'],A:['','зажечь'],J:['⤴️','прыжок'],T:['✋','взять'],
P2:['🔁×2','повторить ×2'],P3:['🔁×3','повторить ×3'],P4:['🔁×4','повторить ×4'],PU:['🔁🔥?','повторять до плиты'],PX:['♾️','повторять без конца'],
whole:['🍲','приготовь всё'],abit:['🤏','пройди немного'],wj:['🐇','где-то прыгни'],stir:['🥄','мешай суп']};
const isLoop=c=>c[0]==='P',HZ=24;
// виды записи алгоритма: словами, блок-схема, на алгоритмическом языке
const REC={F:['вперёд','Сделай шаг вперёд.'],L:['налево','Повернись налево.'],R:['направо','Повернись направо.'],A:['зажечь','Зажги плиту.'],J:['прыжок','Прыгни на ступень.'],T:['взять','Возьми продукт.']};
function recHTML(r,edit){const t=r.kind==='words'?1:0,cell=(i,c)=>edit&&r.blanks.includes(i)?`<button type="button" class="pick" data-i="${i}" data-v="" aria-label="Шаг ${i+1}: выбрать команду">выбери ▾</button>`:REC[c][t];
if(r.kind==='words')return `<ol class="rec words">${r.steps.map((c,i)=>`<li>${cell(i,c)}</li>`).join('')}</ol>`;
if(r.kind==='flow')return `<div class="rec flow${r.steps.length>5?' many':''}"><span class="fl oval">Начало</span>${r.steps.map((c,i)=>`<span class="ar">↓</span><span class="fl box">${cell(i,c)}</span>`).join('')}<span class="ar">↓</span><span class="fl oval">Конец</span></div>`;
return `<div class="rec code"><div>алг «Рецепт»</div><div>нач</div>${r.steps.map((c,i)=>`<div class="in">${cell(i,c)}</div>`).join('')}<div>кон</div></div>`}
// условие: 'table' — «впереди стол»; {op:'и'|'или',a,b} или {op:'не',a} — составное; ask — слово выбирает игрок
const SEE={front:'впереди стол',left:'слева стол',right:'справа стол',free:'впереди свободно',nostove:'не (впереди плита)',stove:'впереди плита',lstove:'слева плита',rstove:'справа плита',nofree:'не (впереди свободно)'};
function condText(b){const c=b.cond;if(c==='table')return SEE.front;if(c.op==='не')return `не (${SEE[c.a]})`;
const w=c.ask?'<button type="button" class="pick op" data-s="op" data-i="0" aria-label="Слово в условии: выбрать «и» или «или»">выбери ▾</button>':b.kind==='flow'?c.op:`<b>${c.op}</b>`;return `${SEE[c.a]}${b.kind==='flow'?'<br>':' '}${w} ${SEE[c.b]}`}
// ветвление: заготовка записи, команды для веток «то» и «иначе» выбирает игрок
// цикл «пока»: в теле, в командах после цикла и в условии знаком «?» отмечены места, которые заполняет игрок
function loopHTML(b){const t=b.kind==='words'?1:0,hole=(s,i,n)=>`<button type="button" class="pick" data-s="${s}" data-i="${i}" aria-label="${n}: выбрать">выбери ▾</button>`,
txt=(s,a,n)=>a.map((c,i)=>c==='?'?hole(s,i,n):REC[c][s==='body'?0:t]),un=b.type==='until',nn=b.type==='times'?(b.n==='?'?hole('n',0,'Число повторов'):b.n):'',cd=b.cond==='?'?hole('cond',0,'Условие цикла'):SEE[b.cond],pre=txt('pre',b.pre,''),bd=txt('body',b.body,'Тело цикла'),po=txt('post',b.post,'После цикла');
if(b.kind==='words')return `<ol class="rec words">${pre.map(c=>`<li>${c}</li>`).join('')}<li>${un?`Повторяй: ${bd.join(', ')} — до тех пор, пока не станет «${cd}»`:`Пока ${cd}, повторяй: ${bd.join(', ')}`}.</li>${po.map(c=>`<li>${c}</li>`).join('')}</ol>`;
if(b.kind==='code')return `<div class="rec code"><div>алг «Рецепт»</div><div>нач</div>${pre.map(c=>`<div class="in">${c}</div>`).join('')}<div class="in">нц${nn?` ${nn} раз`:un?'':` пока ${cd}`}</div>${bd.map(c=>`<div class="in2">${c}</div>`).join('')}<div class="in">кц${un?` при ${cd}`:''}</div>${po.map(c=>`<div class="in">${c}</div>`).join('')}<div>кон</div></div>`;
const v='<i class="vl a"></i>',box=c=>c.startsWith('<')?c:`<span class="fl box">${c}</span>`;
if(un)return `<div class="rec flow br fc"><span class="fl oval">Начало</span>${pre.length?v+pre.map(box).join(v):''}<i class="vl s"></i><div class="lw un"><i class="bt"></i><i class="bu"></i>${v}${bd.map(box).join(v)}${v}<span class="fl dec"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,0 100,50 50,100 0,50" vector-effect="non-scaling-stroke"/></svg><span>${cd}?</span></span><b class="yn y">Да</b><b class="yn n">Нет</b></div>${v}${po.map(box).join(v)}${v}<span class="fl oval">Конец</span></div>`;
return `<div class="rec flow br fc"><span class="fl oval">Начало</span>${pre.length?v+pre.map(box).join(v):''}<i class="vl s"></i><div class="lw"><i class="bk"></i><i class="ex"></i>${v}<span class="fl dec"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,0 100,50 50,100 0,50" vector-effect="non-scaling-stroke"/></svg><span>${cd}?</span></span><b class="yn y">Да</b><b class="yn n">Нет</b>${v}${bd.map(box).join(v)}<i class="vl"></i></div><i class="lg"></i>${v}${po.map(box).join(v)}${v}<span class="fl oval">Конец</span></div>`}
function brHTML(b){if(b.loop)return loopHTML(b);const t=b.kind==='words'?1:0,txt=c=>REC[c][t],sl=(side,n)=>Array.from({length:n},(_,i)=>`<button type="button" class="pick" data-s="${side}" data-i="${i}" aria-label="Ветка «${side==='then'?'то':'иначе'}», команда ${i+1}: выбрать">выбери ▾</button>`),
th=sl('then',b.then),el=sl('else',b.else),cd=condText(b);
if(b.kind==='words')return `<ol class="rec words">${b.pre.map(c=>`<li>${txt(c)}</li>`).join('')}<li>Если ${cd}, то ${th.join(', ')}${b.else?`, иначе ${el.join(', ')}`:''}.</li>${b.post.map(c=>`<li>${txt(c)}</li>`).join('')}</ol>`;
if(b.kind==='flow'){const v='<i class="vl a"></i>',end='<i class="vl g"></i>',boxes=a=>a.map(c=>`<span class="fl box">${txt(c)}</span>`).join(v),
side=(y,p)=>`<div class="sd">${p.length?v+p.join(v)+end:end}<b class="yn">${y}</b></div>`;
return `<div class="rec flow br fc${b.cond.b?' big':''}"><span class="fl oval">Начало</span>${v}${boxes(b.pre)}${v}<span class="fl dec"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,0 100,50 50,100 0,50" vector-effect="non-scaling-stroke"/></svg><span>${cd}?</span></span><div class="sp">${side('Да',th)}${side('Нет',el)}</div><i class="mg"></i>${v}${boxes(b.post)}${v}<span class="fl oval">Конец</span></div>`}
return `<div class="rec code"><div>алг «Рецепт»</div><div>нач</div>${b.pre.map(c=>`<div class="in">${txt(c)}</div>`).join('')}<div class="in">если ${cd}</div><div class="in2">то ${th.join(', ')}</div>${b.else?`<div class="in2">иначе ${el.join(', ')}</div>`:''}<div class="in">все</div>${b.post.map(c=>`<div class="in">${txt(c)}</div>`).join('')}<div>кон</div></div>`}
['F','L','R','A','J','T','stir'].forEach(c=>CMD[c][0]=pic('ic-'+c,'turn'));
const SAY={F:'Шагаю!',L:'Налево!',R:'Направо!',J:'Прыг!',T:'Беру!',A:'Огонь!',abit:'Немного — это сколько?',wj:'Где-то — это где?'};
const GUEST=[['Мишка','яичницу'],['Лиса','блинчики'],['Зайчик','морковный суп'],['Лягушонок','похлёбку'],['Панды-близнецы','пельмени'],['Львёнок и вся компания','праздничный торт']];
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
let LS,LV,sid='';
let n=0,sound=false,sides=true,ac;
// прогресс хранится только в этом браузере: done[уровень]={stars,first,short}, quiz[вопрос]=верно ли
let save,KEY;
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
try{sides=localStorage.getItem('sides')!=='off';sound=localStorage.getItem('sound')==='on'}catch(e){}
const cache={};
function openShift(id){sid=id;LS=LESSONS[id];LV=LS.levels;KEY='cafe-'+LS.id;
save=cache[id]||(cache[id]={done:{},quiz:{},name:''});try{Object.assign(save,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}}
function beep(f,d=.09,t='triangle'){if(!sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.08,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const iso=(x,y)=>[(x-y)*50,(x+y)*26];
const P=a=>'M'+a.map(p=>p.join(' ')).join('L')+'Z';
function board(k,i){const L=iso(-.5,k.h-.5),T=iso(-.5,-.5),R=iso(k.w-.5,-.5),B=iso(k.w-.5,k.h-.5),H=104;
const x0=L[0]-10,x1=R[0]+10,y0=T[1]-H-24,y1=B[1]+20,win='win';
let s=`<svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" role="img" aria-label="Кухня">`+`<defs><filter id="wsh0" x="-30%" y="-30%" width="170%" height="170%"><feDropShadow dx="4" dy="5" stdDeviation="3" flood-color="#3a1d05" flood-opacity=".3"/></filter><filter id="wsh1" x="-30%" y="-30%" width="170%" height="170%"><feDropShadow dx="-4" dy="5" stdDeviation="3" flood-color="#3a1d05" flood-opacity=".3"/></filter></defs>`;
// плоская картинка, «положенная» на стену или пол: u и v — стороны параллелограмма
const tex=(n,o,u,v,crop=1)=>`<svg x="0" y="0" width="1.004" height="1.004" viewBox="${(1-crop)/2} 0 ${crop} 1" preserveAspectRatio="none" overflow="hidden"><image href="${IMG}${n}.webp" width="1" height="1" preserveAspectRatio="none"/></svg>`;
// стена из секций по две клетки; окна и полки — объёмные спрайты поверх гладкой стены.
// Они нарисованы для правой стены; для левой зеркалятся, skewY доводит наклон до изометрии.
const DECOR={'win':[205,300],'shelf':[300,193]};
const wall=(a,tiles,up,names)=>{let out='',dec='',t=0,j=0;while(t<tiles){const len=Math.min(2,tiles-t),ux=50*len,uy=(up?-26:26)*len,x=a[0]+50*t,y=a[1]+(up?-26:26)*t;
out+=`<g transform="matrix(${ux} ${uy} 0 ${H} ${x} ${y-H})">${tex('wall-plain','0 0','1 0','0 1',len===2?1:.56)}</g>`;
const d=names[j++%names.length];
if(d&&!(len===1&&d==='shelf')){const [iw,ih]=DECOR[d],w=Math.min(d==='shelf'?78:52,42*len),h=w*ih/iw;
dec+=`<g filter="url(#wsh${up?1:0})" transform="translate(${x+ux/2} ${y+uy/2-H*(d==='shelf'?.55:.5)}) scale(${up?-1:1} 1) skewY(9)">${d==='win'?['day','night'].map(m=>`<image class="w${m[0]}" href="${IMG}win-${m}.webp" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"/>`).join(''):`<image href="${IMG}${d}.webp" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"/>`}</g>`}
t+=len}return [out,dec]};
const wl=wall(L,k.h,true,[win,null]),wt=wall(T,k.w,false,['shelf',win]);
s+=`<g class="room">${wl[0]}<path d="${P([L,T,[T[0],T[1]-H],[L[0],L[1]-H]])}" fill="#3a1d05" opacity=".13"/>${wt[0]}<path class="haze" d="${P([L,T,R,[R[0],R[1]-H],[T[0],T[1]-H],[L[0],L[1]-H]])}"/>${wl[1]}${wt[1]}</g>`;
s+=`<path d="M${L[0]} ${L[1]-H}L${T[0]} ${T[1]-H}L${R[0]} ${R[1]-H}" fill="none" stroke="var(--beam)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
const sum=k.w+k.h-1,cells=[];for(let d=0;d<sum;d++)for(let x=0;x<k.w;x++){const y=d-x;if(y>=0&&y<k.h)cells.push([x,y])}
const has=(a,x,y)=>(a||[]).some(q=>q+''===x+','+y),hz=(x,y)=>has(k.up,x,y)?HZ:0;
const floor=(x,y)=>`<g class="room"><g transform="matrix(50 26 -50 26 0 -26)">${tex('floor-a','0 0','1 0','0 1')}</g>${(x+y)%2?`<g opacity=".42" transform="matrix(50 26 -50 26 0 -26)">${tex('floor-b','0 0','1 0','0 1')}</g>`:''}</g><path d="M0 -26L50 0L0 26L-50 0Z" class="haze" stroke="var(--side)" stroke-width="1.6"/>`;
for(const [x,y] of cells){const [a,b]=iso(x,y);s+=`<g transform="translate(${a} ${b})"><path d="M-50 0L0 26L50 0V11L0 37L-50 11Z" style="fill:var(--side)"/>${floor(x,y)}</g>`}
const img=(n,x,y,w,h,c='')=>`<image ${c?`class="${c}"`:''} href="${IMG}${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
s+='<g class="objects">';let t=0;
const shadow='<ellipse cy="6" rx="36" ry="17" fill="#2a1200" opacity=".3"/>';
for(const [x,y] of cells){const [a,b]=iso(x,y),key=x+','+y,z=hz(x,y),at=`data-d="${x+y}" transform="translate(${a} ${b-z})"`;
// ступень помоста рисуется вместе с предметами, чтобы закрывать робота, стоящего за ней
if(z)s+=`<g data-d="${x+y}" transform="translate(${a} ${b})"><path d="M-50 ${-z}L0 ${26-z}V26L-50 0Z" fill="#8a5632"/><path d="M0 ${26-z}L50 ${-z}V0L0 26Z" fill="#6d4024"/><g transform="translate(0 ${-z})">${floor(x,y)}<path d="M0 -26L50 0L0 26L-50 0Z" fill="#ffd27a" opacity=".22" stroke="#ffe2a8" stroke-width="2"/></g></g>`;
if(has(k.tables,x,y))s+=`<g ${at}>${shadow}${(t++)%2?img('crate',-37,-40,76,58):img('table',-40,-48,80,71)}</g>`;
if(has(k.stoves,x,y))s+=`<g class="stove target" data-k="${key}" ${at}>${shadow}${img('stove-off',-31,-43.5,62,63.5,'off')}${img('stove-on',-31,-55.2,62,75.2,'on')}<g class="dish">${img('dish'+i,9,-68,28,27)}<g class="steam" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"><path d="M18 -68q-4-4 0-8"/><path d="M28 -68q-4-4 0-8"/></g></g></g>`;
if(has(k.guests,x,y))s+=`<g class="target" data-k="${key}" ${at}>${shadow}${img('guest'+i,-30,-58,60,68)}<g class="dish">${img('dish'+i,4,-22,32,31)}</g></g>`;
const it=(k.items||[]).find(q=>q.at+''===key);if(it)s+=`<g class="item" data-k="${key}" ${at}>${img('item-'+({'🥕':'carrot','🥔':'potato','🧅':'onion'}[it.e]||'carrot'),-36,-50,72,63)}</g>`}
s+=`<g class="bot"><ellipse rx="21" ry="9" cy="6" fill="#0004"/><g class="body">${[0,1,2,3].map(d=>img('bot'+d,-27,-91,54,101,'v'+d)).join('')}${k.tray?`<image href="${IMG}dish${i}.webp" x="4" y="-50" width="28" height="27"/>`:''}</g></g></g><path class="arrow" fill="var(--acc)" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><g class="compass">${['l','r'].map(k=>`<g class="s${k}"><image href="${IMG}sign-${k}.webp" x="-14" y="-14" width="28" height="28"/></g>`).join('')}</g></svg>`;
return el(s)}
const inList=(a,x,y)=>(a||[]).some(q=>q+''===x+','+y),high=(k,x,y)=>inList(k.up,x,y)?HZ:0;
function place(v){const [a,b0]=iso(v.x,v.y),b=b0-high(v.k,v.x,v.y),[ux,uy]=DIR[v.d];v.bot.style.transform=`translate(${a}px,${b}px)`;
const lift=b0-high(v.k,v.x+ux,v.y+uy),at=(f,w)=>{const [i,j]=iso(ux*f-uy*w,uy*f+ux*w);return (a+i)+' '+(lift+j)};
v.arrow.setAttribute('d',`M${at(.88,0)}L${at(.5,.24)}L${at(.5,-.24)}Z`);
[['.sl',3],['.sr',1]].forEach(([k,t])=>{const [ox,oy]=DIR[(v.d+t)%4],[i,j]=iso(ox*.68,oy*.68);v.svg.querySelector(k).style.transform=`translate(${a+Math.sign(i)*39}px,${b-36+j*.4}px)`});
// у каждого направления свой рисунок
v.bot.dataset.dir=v.d;
// кто ближе к зрителю, тот рисуется поверх робота (двигаем предметы, а не робота, чтобы не рвать анимацию)
const layer=v.bot.parentNode,d=v.x+v.y;[...layer.querySelectorAll(':scope>[data-d]')].sort((p,r)=>p.dataset.d-r.dataset.d).forEach(o=>o.dataset.d<=d?layer.insertBefore(o,v.bot):layer.append(o));
v.svg.querySelectorAll('.target').forEach(s=>s.classList.toggle('lit',v.lit.has(s.dataset.k)));
v.svg.querySelectorAll('.item').forEach(s=>s.style.display=v.got.has(s.dataset.k)?'none':'')}
const tools=()=>`<button id="snd" aria-label="Звук">${sound?'🔊':'🔇'}</button><button id="theme"></button>`;
function wireTools(){const b=q('#snd');b.onclick=()=>{sound=!sound;b.textContent=sound?'🔊':'🔇';try{localStorage.setItem('sound',sound?'on':'off')}catch(e){}};window.wireTheme()}
function level(){const L=LV[n],g=GUEST[n];
// на некоторых уровнях у команды другой смысл: официант вместо «зажечь» «подаёт»
const C=c=>c==='A'&&L.act?[pic('dish'+n,'turn'),L.act]:CMD[c],icon=c=>String(C(c)[0]).startsWith('<img')?C(c)[0]:`<span>${C(c)[0]}</span>`;
let it=null,next=null;
const bad=c=>['whole','abit','wj','stir'].includes(c)||(L.unknown||[]).includes(c);let prog=[...(L.start||[])],busy=false,fails=0,views=[],step=0,stepping=false;
app.innerHTML=`<div class="play ${LS.look||''}${sides?'':' nosides'}${L.kitchens.length>1?' two':''}${L.ws?' ws':''}"><div class="top"><button data-go="${sid}" aria-label="К списку уровней">←</button><button class="order" id="task">${pic('guest'+n,'face')}<span><b>${g[0]}: ${g[1].replace('яичницу','яичница')}</b><small>Уровень ${n+1} из ${LV.length} <span class="zd">· задание</span> ⓘ</small></span></button><div class="dots">${LV.map((_,i)=>`<i class="${i===n?'cur':save.done[i]?'done':''}"></i>`).join('')}</div>${L.rec&&!L.write?'<button id="recbtn">Рецепт</button>':''}${L.kitchens[0]?'<button id="sides" aria-label="Компас: где у робота лево и право">🧭 Компас</button>':''}${tools()}</div>
<div class="stage"><div class="boards"></div><div class="bubble" id="msg" aria-live="polite">Шеф, диктуйте рецепт!</div></div>
<div class="panel${L.write||L.br||L.ws?' wr':''}"><div class="pal${L.cmds.length>6?' many':''}${L.write||L.br||L.ws?' recpal':''}" id="pal"></div><div id="prog"></div><div class="ctrl"><button class="go" id="run">${pic('ic-run','tok')} Пуск</button><button id="step">${pic('ic-step','tok')} Шаг</button><button id="del" aria-label="Убрать последний блок"${L.write||L.br||L.ws?' hidden':''}>${pic('ic-del','tok')}</button><button id="clear" aria-label="Мусорка: перетащите блок сюда или нажмите, чтобы очистить всё"${L.write||L.br||L.ws?' hidden':''}>${pic('ic-bin','tok')}</button>${L.write?'<button class="go" id="chk">Проверить запись</button>':''}</div></div></div>`;
wireTools();
L.kitchens.forEach(k=>{const svg=board(k,n);q('.boards').append(svg);svg.style.flex=`${svg.viewBox.baseVal.width} 1 0`;views.push({k,svg,bot:svg.querySelector('.bot'),arrow:svg.querySelector('.arrow')})});
const msg=t=>{const m=q('#msg');m.textContent=t;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')};
const reset=()=>{step=0;next=null;views.forEach(v=>{[v.x,v.y,v.d]=v.k.s;v.lit=new Set();v.got=new Set();v.out=false;place(v)})};
let drag=null;
const num=i=>prog.slice(0,i+1).filter(t=>t!=='Z').length;
function draw(now){const box=q('#prog');let inb=false;const body=prog.map(c=>{if(isLoop(c)){inb=true;return false}if(c==='Z'){inb=false;return false}return inb});box.replaceChildren(...prog.map((c,i)=>{if(c==='Z')return el(`<span class="tile cap${i===now?' now':''}" aria-hidden="true">↩</span>`);const b=el(`<button class="tile b-${c}${isLoop(c)?' loop':bad(c)?' bad':''}${body[i]?' in':''}${i===now?' now':''}" title="${C(c)[1]}" aria-label="${num(i)}: ${C(c)[1]}"><i>${num(i)}</i>${isLoop(c)?`<span>${C(c)[1]}${prog[i+1]==='Z'?'<br><small>тяни команды сюда</small>':''}</span>`:bad(c)?`<span>${String(C(c)[0]).startsWith('<img')?C(c)[0]:''}${C(c)[1]}</span>`:icon(c)}</button>`);b.onpointerdown=e=>grab(e,c,i);b.onclick=e=>{if(!e.detail)tap(c,i)};return b}));
for(let i=prog.length;i<L.max;i++)box.append(el('<span class="empty"></span>'));box.children[now??Math.max(prog.length-1,0)]?.scrollIntoView({block:'nearest'})}
const edited=()=>{reset();draw()};
function tap(c,from){if(busy||L.write||L.br||L.ws)return;if(from!==null)return msg(`«${C(c)[1]}». Перетащите блок на новое место или в мусорку, чтобы убрать.`);
if(prog.length+(isLoop(c)?1:0)>=L.max)return msg('Программа заполнена: сначала уберите лишний блок.');prog.push(c);if(isLoop(c))prog.push('Z');beep(520);edited()}
function grab(e,c,from){if(busy||drag||L.write||L.br||L.ws||e.button>0)return;const src=e.currentTarget,id=e.pointerId,x0=e.clientX,y0=e.clientY;let ghost,slot,at=null;
const bin=q('#clear');const move=ev=>{if(ev.pointerId!==id)return;if(!ghost){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<7)return;if(from===null&&prog.length+(isLoop(c)?1:0)>=L.max){msg('Программа заполнена: сначала уберите лишний блок.');return end()}
ghost=el(`<div class="ghost b-${c}">${C(c)[0]}<small>${C(c)[1]}</small></div>`);slot=el('<span class="slot"></span>');document.body.append(ghost);if(from!==null){src.hidden=true;bin.classList.add('drop')}beep(440,.04)}
ev.preventDefault();ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';
const box=q('#prog'),r=rc(box),x=ev.clientX,y=ev.clientY;slot.remove();box.querySelectorAll('.empty').forEach(n=>n.hidden=false);
at=null;const z=rc(bin),over=x>z.left-12&&x<z.right+12&&y>z.top-20&&y<z.bottom+12;bin.classList.toggle('hot',over&&from!==null);if(!over&&x>r.left-16&&x<r.right+16&&y>r.top-24&&y<r.bottom+16){const tiles=[...box.querySelectorAll('.tile:not([hidden])')];
const hd=tiles.findIndex(t=>{if(!t.classList.contains('loop'))return false;const b=rc(t);return y>=b.top&&y<=b.bottom&&x>=b.left&&x<=b.right});
at=hd>=0?hd+1:tiles.findIndex(t=>{const b=rc(t);return y<b.top||(y<=b.bottom+3&&x<b.left+b.width/2)});if(at<0)at=tiles.length;
box.insertBefore(slot,tiles[at]||box.querySelector('.empty'));const spare=box.querySelectorAll('.empty');if(from===null&&spare.length)spare[spare.length-1].hidden=true}
ghost.classList.toggle('out',at===null&&from!==null)};
const up=ev=>{if(ev.pointerId!==id)return;end();if(!ghost){if(ev.type==='pointerup'){const tg=document.elementFromPoint(ev.clientX,ev.clientY);if(tg&&src.contains(tg))tap(c,from)}return}ghost.remove();
if(!busy&&ev.type==='pointerup'){if(from!==null&&isLoop(c)){if(at===null){prog.splice(from,prog.indexOf('Z',from)-from+1);beep(300);return edited()}return draw()}if(from!==null)prog.splice(from,1);if(at!==null){prog.splice(at,0,...(isLoop(c)&&from===null?[c,'Z']:[c]));beep(520)}else if(from!==null){beep(300);if(prog.length===0)msg('Программа пуста. Соберём заново!')}
if(at===null&&from===null)return draw();return edited()}draw()};
function end(){drag=null;bin.classList.remove('drop','hot');removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)}
drag=true;addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)}
(L.write||L.br||L.ws?[]:L.cmds).forEach(c=>{const b=el(`<button class="b-${c}" data-c="${c}"><span>${C(c)[0]}</span><small>${C(c)[1]}</small></button>`);b.onpointerdown=e=>grab(e,c,null);b.onclick=e=>{if(!e.detail)tap(c,null)};q('#pal').append(b)});
q('#del').onclick=()=>{if(busy||!prog.length)return;if(prog.at(-1)==='Z'){const j=prog.length-2;prog.splice(j,isLoop(prog[j])?2:1)}else prog.pop();beep(300);edited()};
q('#clear').onclick=()=>{if(!busy){prog=[];edited();msg('Чистый лист. Начнём заново!')}};
const free=(v,x,y)=>x>=0&&y>=0&&x<v.k.w&&y<v.k.h&&![...v.k.tables,...v.k.stoves,...(v.k.guests||[])].some(t=>t+''===x+','+y)&&!(v.k.items||[]).some(t=>t.at+''===x+','+y&&!v.got.has(x+','+y));
const ahead=v=>{const x=v.x+DIR[v.d][0],y=v.y+DIR[v.d][1];return {x,y,key:x+','+y,dz:high(v.k,x,y)-high(v.k,v.x,v.y)}};
const atGoal=v=>{const f=ahead(v);return !f.dz&&inList([...v.k.stoves,...(v.k.guests||[])],f.x,f.y)};
const bump='Бах! Я врезался. Проверь, куда я смотрел.';
// одна команда на одной кухне; возвращает текст ошибки или пустую строку
function exec(v,c){const f=ahead(v);
if(c==='L')v.d=(v.d+3)%4;if(c==='R')v.d=(v.d+1)%4;
if(c==='wj'){if(Math.random()<.5)v.d=(v.d+1+Math.floor(Math.random()*3))%4;else c='J'}
if(c==='T'){if((v.k.items||[]).some(t=>t.at+''===f.key)&&!f.dz)v.got.add(f.key)}
if(c==='A'){if(atGoal(v)){if(v.got.size<(v.k.items||[]).length)return 'Сначала возьми все продукты, а потом зажигай. Порядок шагов важен!';v.lit.add(f.key)}}
if(c==='J'){if(!free(v,f.x,f.y))return bump;if(!f.dz)return 'Тут ровно: прыгать некуда.';v.x=f.x;v.y=f.y;const b=v.bot.querySelector('.body');b.classList.remove('hop');void b.getBoundingClientRect();b.classList.add('hop')}
if(c==='F'||c==='abit'){let s=c==='F'?1:1+Math.floor(Math.random()*3);while(s--){const f=ahead(v);if(!free(v,f.x,f.y))return bump;if(f.dz)return 'Тут ступенька: шагом не пройти, нужен «прыжок».';v.x=f.x;v.y=f.y}}
return ''}
// программа с повторами: отдаёт по одной команде; блок «повторить» выполняет сама
function walker(){let i=0,loop=null;const endOf=s=>{const e=prog.indexOf('Z',s);return e<0?prog.length:e};
return ()=>{for(;;){
if(loop&&i>=loop.end){loop.k++;const c=loop.c;if(c==='PU')views.forEach(v=>v.out=v.out||atGoal(v));
const more=c==='PX'?loop.k<5:c==='PU'?views.some(v=>!v.out)&&loop.k<8:loop.k<loop.n;
if(more){i=loop.from;continue}
if(c==='PX')return {err:'Такая программа сама не закончится!'};
if(c==='PU'&&views.some(v=>!v.out))return {err:'Я так и не дошёл до плиты. Проверь, что повторяется.'};
views.forEach(v=>v.out=false);loop=null;continue}
if(i>=prog.length)return null;
const c=prog[i];
if(c==='Z'){i++;continue}
if(isLoop(c)){loop={c,from:i+1,k:0,n:+c[1],end:endOf(i)};views.forEach(v=>v.out=false);i++;continue}
return {i:i++,wander:!!loop&&loop.c==='PX'}}}}
function broken(){for(let i=0;i<prog.length;i++){if(!isLoop(prog[i]))continue;if(prog[i+1]==='Z'||prog[i+1]===undefined)return 'Внутри повтора пусто: перетащи в него команды.'}return ''}
const lock=b=>{busy=b;['#run','#del','#clear'].forEach(s=>q(s).disabled=b);if(!stepping)q('#step').disabled=b};
// запуск нетронутой сломанной программы — это наблюдение, а не ошибка
const untouched=()=>L.start&&prog.join()===L.start.join();
const fail=t=>{if(!untouched())fails++;step=0;stepping=false;lock(false);q('#step').disabled=false;draw();msg(untouched()?`${t} ${L.fix||`Это нарушает свойство «${L.prop}»:`} ${L.todo}`:fails<(L.ws?3:2)?t:L.tips?`${t} Подсказка: ${L.tips[fails<(L.ws?6:4)?0:L.tips.length-1]}`:L.br?.cond.ask&&fails<4?`${t} Подсказка: в условии нужно слово «${L.br.cond.op}».`:L.br?`${t} Подсказка: в ветке «то» ${fails<4&&L.br.then>1?'первая команда —':'нужно:'} ${L.hint.slice(0,fails<4?1:L.br.then).map(c=>C(c)[1]).join(', ')}.`:`${t} Подсказка, начни так: ${[...LV[n].hint].slice(0,Math.ceil(LV[n].hint.length*(fails<4?.4:.7))).map(c=>C(c)[1]).join(', ')}.`);beep(150,.3,'sawtooth');q('.boards').classList.add('shake');setTimeout(()=>q('.boards')?.classList.remove('shake'),400)};
async function one(p){const c=prog[p.i];draw(p.i);
if(c==='stir')return 'Мешаю суп, мешаю… Когда остановиться, не сказано. Такая программа сама не закончится!';
if(c==='whole')return '«Приготовь всё»? Это не один шаг! Разбей на команды, которые я делаю по одной.';
if((L.unknown||[]).includes(c))return `«${C(c)[1]}»? Не понимаю! Официант такой команды не знает.`;
msg(SAY[c]);const count=()=>views.reduce((a,v)=>a+v.lit.size+v.got.size,0),before=count();
for(const [j,v] of views.entries()){if(v.out)continue;const e=exec(v,c);if(e){if(p.wander){v.d=(v.d+1)%4;continue}
return prog.some(c=>c==='abit'||c==='wj')?'Бах! Неточная команда увела меня не туда. В другой раз будет иначе.':views.length>1?`${e} (${j?"правая":"левая"} кухня)`:e}}
views.forEach(place);
if(count()>before){beep(660,.12);setTimeout(()=>beep(990,.15),110)}else if(c==='A'){msg(L.act?'Передо мной нет гостя…':'Передо мной нет плиты…')}else if(c==='T')msg('Передо мной нечего брать…');else beep(400,.05);
await wait(430);return ''}
function result(){if(L.write){lock(false);return msg('Программа выполнена. Теперь запиши её в рамке рядом!')}
const vague=prog.some(c=>c==='abit'||c==='wj'),done=views.every(v=>v.lit.size===v.k.stoves.length+(v.k.guests||[]).length);
if(vague)return fail(done?'Повезло! Но неточные команды в другой раз сработают иначе. Замените их.':'Неточные команды каждый раз выполняются по-разному!');
if(!done)return fail(L.act?'Заказ ещё не у гостя. Что дописать или исправить?':'Не все плиты горят. Что дописать или исправить?');win()}
function win(){const s=L.ws?(fails<5?3:fails<9?2:1):fails===0?3:fails<3?2:1,short=prog.length<=L.hint.length,was=save.done[n];
save.done[n]={stars:Math.max(s,was?.stars||0),first:was?was.first:fails,short:short||!!was?.short};keep();
lock(true);q('#step').disabled=true;[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.18),i*120));
const o=el(`<div class="modal"><div class="card"><div class="party">${pic('guest'+n,'')}${pic('dish'+n,'')}</div><div class="stars">${'⭐'.repeat(s)}</div><h2>${L.prop||'Заказ готов!'}</h2><p>${L.def||`Уровень «${L.title}» пройден.`}</p>${L.br||L.ws?'':`<p class="mut">${short?'🏅 Самый короткий рецепт!':`🏅 Медаль ждёт: можно уложиться в ${L.hint.length} команд.`}</p>`}<div class="pair"><button id="replay">${L.ws?'К программе':'Ещё раз'}</button><button class="go" id="next">${n+1<LV.length?'Следующий гость →':'Итоги смены'}</button></div></div></div>`);
o.querySelector('#replay').onclick=()=>{if(!L.ws)return level();o.remove();lock(false);msg('Заказ выполнен! Программу можно переписать в отчёт или улучшить.')};
for(let i=0;i<28;i++){const c=el('<i class="conf"></i>');c.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 85% 60%);animation-delay:${Math.random()*.8}s`;o.append(c)}
app.append(o);o.querySelector('#next').onclick=()=>{n++;n<LV.length?level():(save.quiz={},keep(),quiz(0))}}
q('#run').onclick=async()=>{if(busy||!prog.length)return;stepping=false;reset();const b=broken();if(b)return msg(b);lock(true);await wait(250);
const alive=()=>views[0].svg.isConnected,go=walker();
for(let p=go();p;p=go()){if(!alive())return;if(p.err)return fail(p.err);const e=await one(p);if(!alive())return;if(e)return fail(e)}draw();result()};
q('#step').onclick=async()=>{if(busy||!prog.length)return;if(!stepping||!next){reset();const b=broken();if(b)return msg(b);stepping=true;it=walker();next=it()}
lock(true);q('#step').disabled=true;const p=next;const e=p.err||await one(p);if(!views[0].svg.isConnected)return;if(e){next=null;return fail(e)}
next=it();if(!next){stepping=false;draw();lock(false);q('#step').disabled=false;return result()}const keepNext=next;lock(false);q('#step').disabled=false;next=keepNext};
const DT=L.dt||['Это значит','Что не так','Что сделать'],brief=()=>{const o=el(`<div class="modal"><div class="card brief${L.rec&&!L.write?' hasrec':''}"><div class="party">${pic('guest'+n,'')}${pic('dish'+n,'')}</div><h2>${g[0]} ${n>3?'заказывают':'заказывает'} ${g[1]}</h2>${L.about?`<h3 class="prop">${L.prop}</h3><dl><dt>Что сделать</dt><dd>${L.todo}</dd></dl><details class="more"><summary>Подробнее</summary><dl><dt>${DT[0]}</dt><dd>${L.about}</dd><dt>${DT[1]}</dt><dd>${L.bad}</dd></dl></details>${L.rec&&!L.write?`<div class="reccard">${recHTML(L.rec)}</div>`:''}`:`<p>${L.say}</p>`}${L.write?'<p class="mut">Нажми «Пуск» и посмотри, как идёт робот.</p>':L.start?'<p class="mut">Сначала нажми «Пуск» и посмотри, что получится.</p>':''}<div class="pair"><button data-cheat>Шпаргалка</button><button class="go" id="go">Готовить!</button></div></div></div>`);app.append(o);o.querySelector('#go').onclick=()=>{o.remove();beep(600)}};
q('#task').onclick=()=>{if(!busy)brief()};
if(q('#recbtn'))q('#recbtn').onclick=()=>modal(`<h2>Рецепт</h2><div class="reccard">${recHTML(L.rec)}</div><button class="go" data-close>Закрыть</button>`);
if(L.write){q('#pal').innerHTML=recHTML(L.rec,true);const T=L.rec.kind==='words'?1:0;
const openPick=b=>{document.querySelector('.pickpop')?.remove();
const pop=el(`<div class="pickpop" role="listbox">${['F','L','R','A'].map(k=>`<button type="button" data-k="${k}">${pic('ic-'+k,'tok')}<span>${REC[k][T]}</span></button>`).join('')}</div>`);document.body.append(pop);
const r=rc(b),w=pop.offsetWidth*UI(),h=pop.offsetHeight*UI();pop.style.left=Math.max(6,Math.min(r.left,innerWidth-w-6))+'px';pop.style.top=(r.bottom+h+8>innerHeight?Math.max(6,r.top-h-4):r.bottom+4)+'px';
const close=()=>{pop.remove();removeEventListener('pointerdown',away,true)},away=ev=>{if(!pop.contains(ev.target))close()};setTimeout(()=>addEventListener('pointerdown',away,true));
pop.onclick=ev=>{const o=ev.target.closest('[data-k]');if(!o)return;b.dataset.v=o.dataset.k;b.innerHTML=`${pic('ic-'+o.dataset.k,'tok')}<span>${REC[o.dataset.k][T]}</span>`;b.classList.remove('wrong');b.classList.add('set');beep(520);close();const nx=app.querySelector('#pal .pick:not(.set)');if(nx){nx.scrollIntoView({block:'nearest'});setTimeout(()=>openPick(nx),80)}}};
q('#pal').addEventListener('click',e=>{const b=e.target.closest('.pick');if(b)openPick(b)});
q('#chk').onclick=()=>{if(busy)return;if([...app.querySelectorAll('#pal .pick')].some(s=>!s.dataset.v))return msg('Сначала заполни все места в записи, потом проверяй.');const bad=[];app.querySelectorAll('#pal .pick').forEach(s=>{const i=+s.dataset.i,ok=s.dataset.v===L.rec.steps[i];s.classList.toggle('wrong',!ok);if(!ok)bad.push(i)});
if(bad.length){fails++;return msg(`Неверных мест: ${bad.length}. Запусти программу, нажми «Шаг» и сверь.`)}win()}}
if(L.ws)workshop({L,q,msg,views,reset,exec,place,fail,lock,win,free,store:KEY+'-p'+n});
if(L.br){const B=L.br,T=B.kind==='words'?1:0,pal=q('#pal');pal.innerHTML=brHTML(B);q('#step').hidden=true;
const openPick=b=>{document.querySelector('.pickpop')?.remove();
const pop=el(`<div class="pickpop" role="listbox">${b.dataset.s==='n'?B.nopts.map(k=>`<button type="button" data-k="${k}"><span>${k}</span></button>`).join(''):b.dataset.s==='cond'?B.opts.map(k=>`<button type="button" data-k="${k}"><span>${SEE[k]}</span></button>`).join(''):b.dataset.s==='op'?['и','или'].map(k=>`<button type="button" data-k="${k}"><span>${k}</span></button>`).join(''):L.cmds.map(k=>`<button type="button" data-k="${k}">${pic('ic-'+k,'tok')}<span>${REC[k][0]}</span></button>`).join('')}</div>`);document.body.append(pop);
const r=rc(b),w=pop.offsetWidth*UI(),h=pop.offsetHeight*UI();pop.style.left=Math.max(6,Math.min(r.left,innerWidth-w-6))+'px';pop.style.top=(r.bottom+h+8>innerHeight?Math.max(6,r.top-h-4):r.bottom+4)+'px';
const close=()=>{pop.remove();removeEventListener('pointerdown',away,true)},away=ev=>{if(!pop.contains(ev.target))close()};setTimeout(()=>addEventListener('pointerdown',away,true));
pop.onclick=ev=>{const o=ev.target.closest('[data-k]');if(!o)return;b.dataset.v=o.dataset.k;b.innerHTML=b.dataset.s==='n'?`<span>${o.dataset.k}</span>`:b.dataset.s==='cond'?`<span>${SEE[o.dataset.k]}</span>`:b.dataset.s==='op'?`<span>${o.dataset.k}</span>`:`${pic('ic-'+o.dataset.k,'tok')}<span>${REC[o.dataset.k][0]}</span>`;b.classList.add('set');beep(520);close()}};
pal.addEventListener('click',e=>{const b=e.target.closest('.pick');if(b&&!busy)openPick(b)});
const get=s=>[...pal.querySelectorAll(`.pick[data-s="${s}"]`)].map(b=>b.dataset.v);
const blocked=v=>{const f=ahead(v);return (v.k.tables||[]).some(t=>t+''===f.key)||f.x<0||f.y<0||f.x>=v.k.w||f.y>=v.k.h};
const count=()=>views.reduce((a,v)=>a+v.lit.size,0);
const alive=()=>views[0].svg.isConnected;
const stepAll=async cs=>{const c0=cs.find(Boolean);if(c0)msg(SAY[c0]);const before=count();
for(const [j,v] of views.entries()){if(!cs[j])continue;const e=exec(v,cs[j]);if(e)return views.length>1?`${e} (${j?'вторая':'первая'} кухня)`:e}
views.forEach(place);if(count()>before){beep(660,.12);setTimeout(()=>beep(990,.15),110)}else beep(400,.05);await wait(430);return ''};
q('#run').onclick=async()=>{if(busy)return;if([...pal.querySelectorAll('.pick')].some(b=>!b.dataset.v))return msg(B.loop?'Сначала заполни все места «выбери».':B.cond.ask?'Сначала выбери слово в условии и команды для ветки «то».':B.else?'Сначала выбери команды для веток «то» и «иначе».':'Сначала выбери команды для ветки «то».');
reset();lock(true);await wait(250);
for(const c of B.pre){const e=await stepAll(views.map(()=>c));if(!alive())return;if(e)return fail(e)}
if(B.loop){const fill=(s,a)=>{const g=get(s);let i=0;return a.map(c=>c==='?'?g[i++]:c)},body=fill('body',B.body),post=fill('post',B.post),key=B.cond==='?'?get('cond')[0]:B.cond;
const at=(v,k)=>{const d=DIR[(v.d+k)%4];return [v.x+d[0],v.y+d[1]]},see=v=>key==='free'?free(v,...at(v,0)):key==='nofree'?!free(v,...at(v,0)):key==='nostove'?!inList(v.k.stoves,...at(v,0)):key==='stove'?inList(v.k.stoves,...at(v,0)):key==='lstove'?inList(v.k.stoves,...at(v,3)):inList(v.k.tables,...at(v,{front:0,right:1,left:3}[key]));
if(B.type==='times'){const N=B.n==='?'?+get('n')[0]:B.n;
for(let k=1;k<=N;k++){msg(`Повтор ${k} из ${N}.`);await wait(k<3?1000:700);if(!alive())return;
for(const c of body){const e=await stepAll(views.map(()=>c));if(!alive())return;if(e)return fail(`Повтор ${k}. ${e}`)}}
msg(`Цикл закончен. Повторов: ${N}.`);await wait(1300);if(!alive())return}
else{const until=B.type==='until',out=views.map(()=>false),reps=views.map(()=>0),yn=b=>b?'да':'нет',N=['Первая кухня','вторая'],Q=SEE[key][0].toUpperCase()+SEE[key].slice(1);
const doBody=async go=>{go.forEach((y,j)=>{if(y)reps[j]++});for(const c of body){const e=await stepAll(go.map(y=>y?c:null));if(!alive())return false;if(e){views.forEach(v=>v.svg.classList.remove('look'));fail(e);return false}}return true};
if(until){msg('Сначала выполняем тело цикла, проверка будет после.');await wait(1500);if(!alive())return}
for(let k=1;;k++){if(until&&!await doBody(out.map(o=>!o)))return;const was=[...out],yes=views.map((v,j)=>!out[j]&&see(v));
msg(`Проверка ${k}. ${Q}? ${views.map((v,j)=>`${N[j]} — ${was[j]?'уже вышла из цикла':yn(yes[j])}`).join(', ')}.`);
yes.forEach((y,j)=>{if(y===until)out[j]=true;views[j].svg.classList.toggle('look',!out[j])});await wait(k<3?1900:1300);if(!alive())return;
if(out.every(Boolean))break;
if(k>12){views.forEach(v=>v.svg.classList.remove('look'));return fail(`Цикл не заканчивается: ответ всё время «${until?'нет':'да'}». Тело цикла должно привести к ответу «${until?'да':'нет'}».`)}
if(!until&&!await doBody(yes))return}
msg(`Выход из цикла. Повторов: первая кухня — ${reps[0]}, вторая — ${reps[1]}.`);await wait(1900);if(!alive())return}
for(const c of post){const e=await stepAll(views.map(()=>c));if(!alive())return;if(e)return fail(e)}
draw();return result()}
const X=B.cond,op=X.ask?get('op')[0]:X.op,near=(v,k)=>{const d=DIR[(v.d+{front:0,right:1,left:3}[k])%4];return v.k.tables.some(t=>t+''===(v.x+d[0])+','+(v.y+d[1]))};
let yes;if(X==='table')yes=views.map(blocked);else{yes=[];const yn=b=>b?'да':'нет';
for(const [j,v] of views.entries()){const p=near(v,X.a),r=X.b&&near(v,X.b),all=op==='не'?!p:op==='и'?p&&r:p||r;yes.push(all);v.svg.classList.add('look');
msg(`${j?'Вторая':'Первая'} кухня. ${SEE[X.a][0].toUpperCase()+SEE[X.a].slice(1)} — ${yn(p)}${X.b?`, ${SEE[X.b]} — ${yn(r)}`:''}. ${op==='не'?'С «не»':`С «${op}»`} всё условие — ${yn(all)}.`);await wait(2600);v.svg.classList.remove('look');if(!alive())return}}
if(X==='table'){msg(views.length>1?`Проверяю: впереди стол? На первой кухне — ${yes[0]?'да':'нет'}, на второй — ${yes[1]?'да':'нет'}.`:`Проверяю: впереди стол? ${yes[0]?'Да':'Нет'}.`);await wait(1100);if(!alive())return}
const th=get('then'),el_=get('else'),n=Math.max(th.length,el_.length);
for(let i=0;i<n;i++){const e=await stepAll(views.map((v,j)=>(yes[j]?th:el_)[i]));if(!alive())return;if(e)return fail(e)}
for(const c of B.post){const e=await stepAll(views.map(()=>c));if(!alive())return;if(e)return fail(e)}
draw();result()}}
if(q('#sides')){const b=q('#sides'),show=()=>{b.setAttribute('aria-pressed',sides);q('.play').classList.toggle('nosides',!sides)};show();b.onclick=()=>{sides=!sides;try{localStorage.setItem('sides',sides?'on':'off')}catch(e){}show();msg(sides?'Компас включён: «Л» и «П» — лево и право робота.':'Компас выключен. Ориентируйся сам!')}}
reset();draw();msg(L.about?`${L.prop}: ${L.todo}`:'Тащите блоки в программу или нажимайте на них.');brief()}
const header=()=>`<header><button data-go="">← Кафе</button><div><button data-cheat aria-label="Шпаргалка">📖<span class="wide"> Шпаргалка</span></button>${tools()}</div></header>`;
const stars=i=>save.done[i]?'⭐'.repeat(save.done[i].stars)+(save.done[i].short?' 🏅':''):'<span class="mut">не пройден</span>';
const solved=()=>LV.filter((_,i)=>save.done[i]).length;
function finish(){const total=LV.reduce((a,_,i)=>a+(save.done[i]?.stars||0),0),all=solved()===LV.length,asked=LS.quiz.every((_,i)=>i in save.quiz);
app.innerHTML=`<div class="wrap">${header()}<h1 id="total">${all?`Смена закрыта: ${total} из ${LV.length*3} ⭐`:`Пройдено уровней: ${solved()} из ${LV.length}`}</h1>
<p><button class="go" id="quiz">${asked?'Ответить на вопросы заново':`Проверь себя: ${LS.quiz.length} вопросов`}</button> <button data-go="${sid}">К уровням</button></p></div>`;
wireTools();q('#quiz').onclick=()=>{save.quiz={};keep();quiz(0)};}
function quiz(i){if(i>=LS.quiz.length)return finish();const x=LS.quiz[i],order=x.a.map((_,j)=>j).sort(()=>Math.random()-.5);
app.innerHTML=`<div class="wrap intro">${header()}<p class="mut">Вопрос ${i+1} из ${LS.quiz.length}</p><h2>${x.q}</h2><div class="answers">${order.map(j=>`<button data-j="${j}">${x.a[j]}</button>`).join('')}</div><p class="card" id="why" hidden></p><button class="go" id="nextq" hidden>Дальше →</button></div>`;
wireTools();app.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;save.quiz[i]=j===0;keep();app.querySelectorAll('[data-j]').forEach(o=>{o.disabled=true;if(o.dataset.j==='0')o.classList.add('right')});if(j)b.classList.add('wrong');beep(j?150:880,.2);
q('#why').hidden=false;q('#why').textContent=(j?'Не так. ':'Верно! ')+x.why;q('#nextq').hidden=false});
q('#nextq').onclick=()=>quiz(i+1)}
function intro(){const k=solved(),first=LV.findIndex((_,i)=>!save.done[i]);
app.innerHTML=`<div class="wrap intro">${header()}<img class="hero" src="img/cafe.webp" alt="Робот-повар готовит, гости ждут за столиками"><h1>${LS.title}</h1><p class="card">${LS.intro}</p><p><button class="go" id="start">${first<0?'Итоги смены':k?'Продолжить':'Открыть кафе'}</button> ${k&&first>=0?'<button id="res">Мой результат</button> ':''}${k?'<button id="again">Начать заново</button>':''}</p>
<div class="map">${LV.map((L,i)=>`<button class="card lvl" data-i="${i}">${pic('guest'+i,'mini')}<b>${i+1}. ${L.prop||L.title}</b><span>${stars(i)}</span></button>`).join('')}</div></div>`;
wireTools();q('#start').onclick=()=>{beep(600);if(first<0)return finish();n=first;level()};
app.querySelectorAll('.lvl').forEach(b=>b.onclick=()=>{n=+b.dataset.i;level()});
if(q('#res'))q('#res').onclick=finish;
if(q('#again'))q('#again').onclick=()=>ask('Стереть звёзды и ответы этой смены?','Стереть',()=>{save.done={};save.quiz={};keep();intro()})}
// свои окна вместо системных: те могут не открыться внутри чужой страницы
function modal(html){const o=el(`<div class="modal over"><div class="card">${html}</div></div>`);app.append(o);o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-close]'))o.remove()});return o}
const ask=(text,yes,then)=>modal(`<p>${text}</p><div class="pair"><button data-close>Отмена</button><button class="go" data-close id="yes">${yes}</button></div>`).querySelector('#yes').addEventListener('click',then);
const cheat=()=>modal(`<div class="sheet"><h2>Шпаргалка</h2>${CHEAT.replace(/^<h1>.*<\/h1>/,'')}</div><button class="go" data-close>Закрыть</button>`).classList.add('wide-modal');
function hub(){app.innerHTML=`<div class="wrap"><header><b>Информатика · алгоритмы</b><button id="theme"></button></header>
<h1>Кафе «Буквально»</h1><img class="hero" src="img/cafe.webp" alt=""><p class="card">Наш робот-повар делает только то, что ему сказали, и ровно так, как сказали. Чтобы кафе работало, нужно научиться писать алгоритмы.</p>
<div class="map hub"><button class="card" data-go="1"><b>Смена 1</b><br>Первые алгоритмы: шесть уровней</button>
<button class="card" data-go="2"><b>Смена 2</b><br>Свойства алгоритма</button>
<button class="card" data-go="3"><b>Смена 3</b><br>Виды записи алгоритма</button>
<button class="card" data-go="4"><b>Смена 4</b><br>Линейные алгоритмы и ветвление</button>
<button class="card" data-go="5"><b>Смена 5</b><br>Неполное ветвление</button>
<button class="card" data-go="6"><b>Смена 6</b><br>Составные условия: «и», «или», «не»</button>
<button class="card" data-go="7"><b>Смена 7</b><br>Цикл «пока»</button>
<button class="card" data-go="8"><b>Смена 8</b><br>Циклы «до тех пор» и «N раз»</button>
<button class="card" data-go="9"><b>Смена 9</b><br>Мастерская: собери программу сам</button>
<button class="card" data-cheat><b>Шпаргалка</b><br>Алгоритм, исполнитель, свойства</button></div></div>`;window.wireTheme()}
// адрес после # : пусто — кафе, 1 — смена, 1-3 — уровень
function route(){const h=location.hash.slice(1),m=h.match(/^([123456789])(?:-([1-6]))?$/);scrollTo(0,0);
if(m){openShift(m[1]);if(m[2]){n=m[2]-1;level()}else intro()}else{hub();if(h==='shpargalka')cheat()}}
const go=h=>{if(location.hash.slice(1)===h)route();else location.hash=h};
app.addEventListener('click',e=>{if(e.target.closest('[data-cheat]'))return cheat();const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});
addEventListener('hashchange',route);
const rot=document.getElementById('rotate');rot.querySelector('button').onclick=()=>rot.classList.add('off');
route();
