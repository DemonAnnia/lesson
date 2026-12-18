// тема: авто → светлая → тёмная. Все экраны — одна страница, поэтому выбор действует везде
(()=>{const names={'':'🌗',light:'☀️',dark:'🌙'};let t='';try{t=localStorage.getItem('theme')||''}catch(e){}
const apply=()=>{t?document.documentElement.dataset.look=t:delete document.documentElement.dataset.look;window.wireTheme()};
window.wireTheme=()=>{const b=document.getElementById('theme');if(!b)return;b.textContent=names[t];b.setAttribute('aria-label','Тема: авто, светлая или тёмная');b.onclick=()=>{t={'':'light',light:'dark',dark:''}[t];try{localStorage.setItem('theme',t)}catch(e){}apply()}};
addEventListener('storage',()=>{try{t=localStorage.getItem('theme')||''}catch(e){}apply()});
apply()})();

// на больших экранах (интерактивные панели) интерфейс крупнее: поле и так масштабируется, а текст — нет
(()=>{const f=()=>document.documentElement.style.setProperty('--ui',Math.min(3,Math.max(1,innerHeight/700)).toFixed(2));f();addEventListener('resize',f)})();
