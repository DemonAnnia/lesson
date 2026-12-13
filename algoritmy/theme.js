// тема: авто → светлая → тёмная; общая для всех страниц (память браузера + метка в ссылке)
(()=>{const names={'':'🌗',light:'☀️',dark:'🌙'};let t='';
const read=()=>{const m=location.hash.match(/theme=(light|dark|auto)/);let v=m?(m[1]==='auto'?'':m[1]):null;try{const s=localStorage.getItem('theme');if(s!==null)v=s}catch(e){}return v||''};
const apply=()=>{t?document.documentElement.dataset.theme=t:delete document.documentElement.dataset.theme;window.wireTheme()};
const set=v=>{t=v;try{localStorage.setItem('theme',t)}catch(e){}if(location.hash)history.replaceState(null,'',location.pathname+location.search);apply()};
window.wireTheme=()=>{const b=document.getElementById('theme');if(!b)return;b.textContent=names[t];b.setAttribute('aria-label','Тема: авто, светлая или тёмная');b.onclick=()=>set({'':'light',light:'dark',dark:''}[t])};
addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a)a.hash='theme='+(t||'auto')},true);
addEventListener('pageshow',()=>{t=read();apply()});addEventListener('storage',()=>{t=read();apply()});
t=read();apply()})();
