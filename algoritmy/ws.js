// Мастерская: игрок собирает программу с нуля из команд, циклов и ветвлений.
// Программа — дерево: {c:'F'} — команда; {t:'times',n,a} · {t:'while',cond,a} · {t:'until',cond,a} · {t:'if',cond,a} · {t:'else',cond,a,b}
const WS_COND=['free','nofree','front','stove','nostove','left','lstove','rstove'];
const WS_NAME={times:'нц N раз',while:'нц пока',until:'до тех пор','if':'если',else:'если — иначе'};
function workshop(x){
const {L,q,msg,views,reset,exec,place,fail,lock,win,free,store}=x,pal=q('#pal');
let P=[],cur={l:'',i:0},back=[],running=false,stop=false,hot=null,bad=null;
try{const s=JSON.parse(localStorage.getItem(store));if(Array.isArray(s))P=s}catch(e){}
cur.i=P.length;
// адрес списка: '' — вся программа, '2.a' — тело третьего блока, '2.a.0.b' — ветка «иначе» внутри него
const list=l=>l===''?P:l.split('.').reduce((o,k)=>o[k],P),join=(l,i)=>l===''?''+i:l+'.'+i,count=a=>a.reduce((s,b)=>s+1+(b.a?count(b.a):0)+(b.b?count(b.b):0),0);
const save=()=>{try{localStorage.setItem(store,JSON.stringify(P))}catch(e){}};
const change=f=>{back.push(JSON.stringify([P,cur]));if(back.length>40)back.shift();bad=null;f();save();draw()};
const make=k=>k.length===1?{c:k}:{t:k,...(k==='times'?{n:null}:{cond:null}),a:[],...(k==='else'?{b:[]}:{})};
const add=(k,l,i)=>change(()=>{list(l).splice(i,0,typeof k==='string'?make(k):k);const t=typeof k==='string'&&k.length>1;cur=t?{l:join(l,i)+'.a',i:0}:{l,i:i+1};beep(520)});
const remove=(l,i)=>change(()=>{list(l).splice(i,1);cur={l,i};beep(300)});
function rows(a,l){let h='';const gap=i=>{const z=i===a.length&&i?a[i-1].t:'',t=!a.length?'сюда нужны команды':z?`+ сюда, после «${z==='if'||z==='else'?'все':'кц'}»`:'';return `<div class="gap${cur.l===l&&cur.i===i?' wcur':''}${t?' empty':''}${z?' tail':''}" data-l="${l}" data-i="${i}"><i>${t}</i></div>`};
a.forEach((b,i)=>{const p=join(l,i),cls=(hot===p?' hot':'')+(bad===p?' bad':''),x=`<button class="del" data-del="${l}|${i}" aria-label="Убрать блок">×</button>`,
cond=`<button class="pick${b.cond?' set':''}" data-cond="${p}">${b.cond?SEE[b.cond]:'условие ▾'}</button>`;h+=gap(i);
if(b.c){h+=`<div class="rw cmd c-${b.c}${cls}" data-l="${l}" data-i="${i}">${pic('ic-'+b.c,'tok')}<span>${REC[b.c][0]}</span>${x}</div>`;return}
const head={times:`<b>нц</b> <button class="pick${b.n?' set':''}" data-num="${p}">${b.n||'сколько ▾'}</button> <b>раз</b>`,while:`<b>нц пока</b> ${cond}`,until:'<b>нц</b>',if:`<b>если</b> ${cond} <b>то</b>`}[b.t==='else'?'if':b.t];
h+=`<div class="blk k-${b.t}"><div class="rw hd${cls}" data-l="${l}" data-i="${i}">${head}${x}</div><div class="in">${rows(b.a,p+'.a')}</div>${b.b?`<div class="rw md" data-to="${p}.b|0"><b>иначе</b></div><div class="in">${rows(b.b,p+'.b')}</div>`:''}<div class="rw ft${b.t==='until'?cls:''}" data-to="${l}|${i+1}"><b>${b.t==='until'?'кц при</b> '+cond+'<b>':b.t==='if'||b.t==='else'?'все':'кц'}</b></div></div>`});
return h+gap(a.length)}
pal.innerHTML=`<div class="wsp"><div>${['F','L','R','A'].map(k=>`<button data-add="${k}">${pic('ic-'+k,'tok')}<span>${REC[k][0]}</span></button>`).join('')}</div><div>${Object.keys(WS_NAME).map(k=>`<button class="k-${k}" data-add="${k}"><span>${WS_NAME[k]}</span></button>`).join('')}</div></div><div class="wse"></div>`;
const box=pal.querySelector('.wse');
function draw(){const n=count(P);box.innerHTML=`<div class="fix">алг «Заказ»</div><div class="fix">нач</div><div class="in">${rows(P,'')}</div><div class="fix" data-to="|${P.length}">кон</div>`;
const u=q('#undo'),m=q('#cnt');if(u)u.disabled=running||!back.length;if(m){m.textContent=L.max?`Блоков: ${n} из ${L.max}`:`Блоков: ${n}`;m.classList.toggle('over',!!L.max&&n>L.max)}
const k=box.querySelector(hot?'.hot':'.gap.wcur');if(k)k.scrollIntoView({block:'nearest'})}
// выпадающий список условий или чисел
function choose(b,opts,set){document.querySelector('.pickpop')?.remove();const pop=el(`<div class="pickpop ws" role="listbox">${opts.map(([k,t])=>`<button type="button" data-k="${k}"><span>${t}</span></button>`).join('')}</div>`);document.body.append(pop);
const r=rc(b),w=pop.offsetWidth*UI(),h=pop.offsetHeight*UI();pop.style.left=Math.max(6,Math.min(r.left,innerWidth-w-6))+'px';pop.style.top=(r.bottom+h+8>innerHeight?Math.max(6,r.top-h-4):r.bottom+4)+'px';
const away=e=>{if(!pop.contains(e.target))close()},close=()=>{pop.remove();removeEventListener('pointerdown',away,true)};setTimeout(()=>addEventListener('pointerdown',away,true));
pop.onclick=e=>{const o=e.target.closest('[data-k]');if(!o)return;close();change(()=>set(o.dataset.k));beep(520)}}
const node=p=>{const a=p.split('.'),i=a.pop();return list(a.join('.'))[i]};
let dragged=false;
pal.addEventListener('click',e=>{if(running)return;if(dragged){dragged=false;return}const t=e.target,A=t.closest('[data-add]'),D=t.closest('[data-del]'),C=t.closest('[data-cond]'),N=t.closest('[data-num]'),G=t.closest('.gap'),R=t.closest('.rw[data-l]'),T=t.closest('[data-to]');
if(A)return add(A.dataset.add,cur.l,cur.i);
if(D){const [l,i]=D.dataset.del.split('|');return remove(l,+i)}
if(C)return choose(C,WS_COND.map(k=>[k,SEE[k]]),k=>{node(C.dataset.cond).cond=k});
if(N)return choose(N,[2,3,4,5,6].map(k=>[k,k]),k=>{node(N.dataset.num).n=+k});
if(G)cur={l:G.dataset.l,i:+G.dataset.i};else if(R)cur=R.classList.contains('hd')?{l:join(R.dataset.l,R.dataset.i)+'.a',i:0}:{l:R.dataset.l,i:+R.dataset.i+1};else if(T){const [l,i]=T.dataset.to.split('|');cur={l,i:+i}}else return;draw()});
// перетаскивание: новый блок из палитры или готовый блок на другое место
pal.addEventListener('pointerdown',e=>{if(running||e.button>0)return;const A=e.target.closest('[data-add]'),R=e.target.closest('.rw[data-l]');if(!A&&(!R||e.target.closest('button')))return;
const from=A?null:[R.dataset.l,+R.dataset.i],src=A||R,x0=e.clientX,y0=e.clientY;let ghost=null,at=null;dragged=false;
const own=l=>from&&(l+'.').startsWith(join(...from)+'.');
const mv=v=>{if(!ghost){if(Math.hypot(v.clientX-x0,v.clientY-y0)<7)return;dragged=true;ghost=el(`<div class="wsg">${A?A.innerHTML:src.classList.contains('hd')?`<b>${WS_NAME[node(join(...from)).t]}</b>`:src.innerHTML}</div>`);document.body.append(ghost);box.classList.add('drag')}
v.preventDefault();ghost.style.transform=`translate(${v.clientX+10}px,${v.clientY+8}px)`;box.querySelectorAll('.gap.at').forEach(g=>g.classList.remove('at'));at=null;
const under=document.elementFromPoint(v.clientX,v.clientY);if(!under||!box.contains(under))return;
let g=under.closest('.gap');if(!g){const r=under.closest('.rw'),B=r&&r.parentNode;if(r){const c=rc(r),low=v.clientY>c.top+c.height*(r.classList.contains('hd')?.3:.5),last=k=>k.querySelector(':scope>.gap:last-child');
g=r.classList.contains('hd')?(low?r.nextElementSibling.querySelector('.gap'):B.previousElementSibling):r.classList.contains('md')?(low?r.nextElementSibling.querySelector('.gap'):last(r.previousElementSibling)):r.classList.contains('ft')?(low?B.nextElementSibling:last(r.previousElementSibling)):low?r.nextElementSibling:r.previousElementSibling}
else g=under.closest('.in')?.querySelector(':scope>.gap:last-child')||box.querySelector(':scope>.in>.gap:last-child')}
if(g&&!own(g.dataset.l)){g.classList.add('at');at=[g.dataset.l,+g.dataset.i]}};
const up=v=>{off();if(!ghost)return;ghost.remove();box.classList.remove('drag');setTimeout(()=>dragged=false);if(v.type!=='pointerup')return draw();
if(!at){if(from&&!pal.querySelector('.wse').contains(document.elementFromPoint(v.clientX,v.clientY)))return remove(...from);return draw()}
if(A)return add(A.dataset.add,...at);
change(()=>{const [l,i]=from,[tl,ti]=at,src=list(l),b=src[i],mark={m:1};list(tl).splice(ti,0,mark);src.splice(src.indexOf(b),1);
const find=(a,p)=>{const k=a.indexOf(mark);if(k>=0){a[k]=b;return {l:p,i:k+1}}for(let j=0;j<a.length;j++)for(const s of ['a','b'])if(a[j][s]){const r=find(a[j][s],join(p,j)+'.'+s);if(r)return r}return null};cur=find(P,'')||{l:'',i:P.length};beep(520)})};
const off=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};
addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)});
// кнопки под программой
q('#step').hidden=true;q('#run').insertAdjacentHTML('afterend','<button id="undo" aria-label="Отменить последнее действие">↶</button><button id="wipe" aria-label="Очистить программу">'+pic('ic-bin','tok')+'</button><span id="cnt"></span>');
q('#undo').onclick=()=>{if(running||!back.length)return;[P,cur]=JSON.parse(back.pop());bad=null;save();draw()};
q('#wipe').onclick=()=>{if(running||!P.length)return;change(()=>{P=[];cur={l:'',i:0}});msg('Чистый лист. Стрелка ↶ вернёт программу.')};
const label=q('#run').innerHTML;
// проверка перед запуском: пустые места и пустые блоки
function hole(a,l){for(let i=0;i<a.length;i++){const b=a[i],p=join(l,i);if(b.c)continue;
if(b.t==='times'&&!b.n)return [p,'Выбери, сколько раз повторять.'];if(b.t!=='times'&&!b.cond)return [p,`Выбери условие в блоке «${WS_NAME[b.t]}».`];
if(!b.a.length)return [p,b.t==='if'||b.t==='else'?'Ветка «то» пустая: добавь в неё команды.':'Тело цикла пустое: добавь в него команды.'];if(b.b&&!b.b.length)return [p,'Ветка «иначе» пустая. Если она не нужна, возьми блок «если».'];
const r=hole(b.a,p+'.a')||(b.b&&hole(b.b,p+'.b'));if(r)return r}return null}
const STOP={};
async function run(){if(running){stop=true;return}
if(!P.length)return msg('Программа пустая. Добавь блоки сверху.');const h=hole(P,'');if(h){bad=h[0];draw();return msg(h[1])}
if(L.max&&count(P)>L.max)return msg(`Блоков ${count(P)}, а можно не больше ${L.max}. Что повторяется? Убери повторы в цикл.`);
running=true;stop=false;bad=null;reset();lock(true);q('#run').disabled=false;q('#run').innerHTML='■ Стоп';q('#wipe').disabled=true;pal.classList.add('busy');let steps=0,err='',where=0;
const nap=ms=>wait(steps>40?60:steps>18?ms*.45:ms),alive=()=>views[0].svg.isConnected,N=j=>views.length>1?`Кухня ${j+1}. `:'';
const see=(v,k)=>{const at=t=>{const d=DIR[(v.d+t)%4];return [v.x+d[0],v.y+d[1]]};switch(k){case 'free':return free(v,...at(0));case 'nofree':return !free(v,...at(0));case 'stove':return inList(v.k.stoves,...at(0));case 'nostove':return !inList(v.k.stoves,...at(0));case 'lstove':return inList(v.k.stoves,...at(3));case 'rstove':return inList(v.k.stoves,...at(1));case 'left':return inList(v.k.tables,...at(3));default:return inList(v.k.tables,...at(0))}};
const mark=p=>{hot=p;draw()},tick=()=>{if(!alive())throw STOP;if(stop)throw 'Программа остановлена.';if(++steps>160)throw 'Программа не заканчивается. Проверь условие цикла.'};
const test=async(v,b,p,j)=>{tick();mark(p);const r=see(v,b.cond);msg(`${N(j)}${SEE[b.cond][0].toUpperCase()+SEE[b.cond].slice(1)}? — ${r?'да':'нет'}.`);await nap(750);return r};
const seq=async(v,a,l,j)=>{for(let i=0;i<a.length;i++){const b=a[i],p=join(l,i);
if(b.c){tick();mark(p);if(b.c==='A'){const d=DIR[v.d];if(!inList(v.k.stoves,v.x+d[0],v.y+d[1]))throw 'Передо мной нет плиты, зажигать нечего.'}
const e=exec(v,b.c);if(e)throw e;msg(N(j)+SAY[b.c]);place(v);b.c==='A'?beep(660,.12):beep(400,.05);await nap(430);continue}
if(b.t==='times'){for(let k=1;k<=b.n;k++){tick();mark(p);msg(`${N(j)}Повтор ${k} из ${b.n}.`);await nap(450);await seq(v,b.a,p+'.a',j)}continue}
if(b.t==='while'){for(let k=0;await test(v,b,p,j);k++){if(k>14)throw 'Цикл не заканчивается: ответ всё время «да».';await seq(v,b.a,p+'.a',j)}continue}
if(b.t==='until'){for(let k=0;;k++){if(k>14)throw 'Цикл не заканчивается: ответ всё время «нет».';await seq(v,b.a,p+'.a',j);if(await test(v,b,p,j))break}continue}
if(await test(v,b,p,j))await seq(v,b.a,p+'.a',j);else if(b.b)await seq(v,b.b,p+'.b',j)}};
try{for(const [j,v] of views.entries()){where=j;steps=0;v.svg.classList.add('look');await wait(250);await seq(v,P,'',j);hot=null;if(v.lit.size<v.k.stoves.length)throw `Программа закончилась, но горят не все плиты: ${v.lit.size} из ${v.k.stoves.length}.`;
if(views.length>1&&j<views.length-1){msg(`Кухня ${j+1} готова! Та же программа на кухне ${j+2}.`);await wait(1100)}v.svg.classList.remove('look');if(!alive())throw STOP}}
catch(e){if(e!==STOP&&typeof e!=='string')throw e;err=e}
if(err===STOP||!alive())return;
bad=err&&hot?hot:null;hot=null;running=false;pal.classList.remove('busy');views.forEach(v=>v.svg.classList.remove('look'));q('#run').innerHTML=label;q('#wipe').disabled=false;lock(false);draw();
if(!err)return win();if(stop)return msg(err);fail(N(where)+err)}
q('#run').onclick=run;draw()}
