// тема: авто → светлая → тёмная
(()=>{const get=()=>{try{return localStorage.getItem('theme')||''}catch(e){return''}},names={'':'🌗 Авто',light:'☀️ Светлая',dark:'🌙 Тёмная'};
const set=t=>{t?document.documentElement.dataset.theme=t:delete document.documentElement.dataset.theme;try{localStorage.setItem('theme',t)}catch(e){}const b=document.getElementById('theme');if(b){b.textContent=names[t];b.onclick=()=>set({'':'light',light:'dark',dark:''}[t])}};
set(get())})();
