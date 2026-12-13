// тема: авто → светлая → тёмная
(()=>{const names={'':'🌗',light:'☀️',dark:'🌙'};let t='';try{t=localStorage.getItem('theme')||''}catch(e){}
const set=v=>{t=v;t?document.documentElement.dataset.theme=t:delete document.documentElement.dataset.theme;try{localStorage.setItem('theme',t)}catch(e){}window.wireTheme()};
window.wireTheme=()=>{const b=document.getElementById('theme');if(!b)return;b.textContent=names[t];b.setAttribute('aria-label','Тема: авто, светлая или тёмная');b.onclick=()=>set({'':'light',light:'dark',dark:''}[t])};set(t)})();
