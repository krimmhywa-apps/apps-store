const $=s=>document.querySelector(s),v=$('#v'),ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},sv=(k,x)=>{try{localStorage.setItem(k,JSON.stringify(x))}catch(e){}};
const S=ls('kids',{sound:true});const save=()=>sv('kids',S);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let _au=null;function play(n){if(!S.sound)return;try{if(_au)_au.pause();_au=new Audio('audio/'+n+'.mp3');_au.play().catch(()=>{})}catch(e){}}
const P={letters:'l',numbers:'n',colors:'c',animals:'a'};
function beep(ok){try{const c=new (window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.frequency.value=ok?880:220;o.type=ok?'sine':'triangle';o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.2,c.currentTime);g.gain.exponentialRampToValueAt(.001,c.currentTime+.4);o.start();o.stop(c.currentTime+.42)}catch(e){}}
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:1.2em;height:1.2em;vertical-align:-.2em"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
const GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:1.2em;height:1.2em;vertical-align:-.2em"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
const back=(fn,label)=>`<p><button class="btn sm" id="bk">→ ${label||'الرئيسية'}</button></p>`;
const bindBack=fn=>{$('#bk').onclick=fn};
const CATS=[['letters','الحروف','أ ب','#3a86ff'],['numbers','الأرقام','١ ٢','#fb8b24'],['colors','الألوان','●','#43aa5b'],['animals','الحيوانات','','#e63946']];
const GAMES=[['match','لعبة التوصيل','#8338ec'],['pick','اختر الصح','#0e9594'],['color','التلوين','#e0702b']];
function home(){v.innerHTML='<h2 class="sec">تعلّم</h2><div class="grid">'+CATS.map(c=>`<button class="big-card" data-k="${c[0]}" style="--ac:${c[3]}"><span class="gl">${c[0]=='animals'?`<span class="mini-animal">${animalSVG('أسد')}</span>`:c[2]}</span><b>${c[1]}</b></button>`).join('')+'</div><h2 class="sec">العب</h2><div class="grid">'+GAMES.map(g=>`<button class="big-card" data-g="${g[0]}" style="--ac:${g[2]}"><span class="gl">${g[0]=='match'?'⇄':g[0]=='pick'?'؟':'✎'}</span><b>${g[1]}</b></button>`).join('')+`</div><p style="text-align:center;margin-top:20px"><button class="btn sm alt" id="st">${GEAR} الإعدادات</button></p>`;
v.onclick=e=>{const c=e.target.closest('[data-k]'),g=e.target.closest('[data-g]');if(c)learn(c.dataset.k,0);if(g)g.dataset.g=='match'?match():g.dataset.g=='pick'?pick():coloring()};$('#st').onclick=settings}
function learn(cat,i){const items=DATA[cat];const it=items[i];
 const cardHtml=cat=='letters'?`<div class="learn-card" id="lc"><div class="huge" style="color:#3a86ff">${it[0]}</div><div class="lword">${it[0]} مثل <b>${it[1]}</b></div></div>`
 :cat=='numbers'?`<div class="learn-card" id="lc"><div class="huge" style="color:#fb8b24">${it[0]}</div><div class="dots">${'●'.repeat(i+1)}</div><div class="lword"><b>${it[1]}</b></div></div>`
 :cat=='colors'?`<div class="learn-card" id="lc"><div class="swatch" style="background:${it[1]}"></div><div class="lword"><b>${it[0]}</b></div></div>`
 :`<div class="learn-card" id="lc"><div class="animal-big">${animalSVG(it)}</div><div class="lword"><b>${it}</b></div></div>`;
 const name={letters:'الحروف',numbers:'الأرقام',colors:'الألوان',animals:'الحيوانات'}[cat];
 v.innerHTML=back(home)+`<h2 class="sec">${name} <small>(${i+1} / ${items.length})</small></h2>`+cardHtml+`<div class="pager"><button class="btn" id="pv" ${i==0?'disabled':''}>السابق</button><button class="btn alt" id="hear">${SPK} اسمع</button><button class="btn" id="nx" ${i==items.length-1?'disabled':''}>التالي</button></div>`;
 const say=()=>play(P[cat]+'-'+i);
 $('#lc').onclick=say;$('#hear').onclick=say;bindBack(home);
 $('#pv').onclick=()=>learn(cat,i-1);$('#nx').onclick=()=>learn(cat,i+1);setTimeout(say,300)}
function match(){const picks=shuf(DATA.animals).slice(0,3),left=shuf(picks),right=shuf(picks);let sel=null,done=0;
 const draw=()=>{v.innerHTML=back(home)+`<h2 class="sec">وصّل الحيوان باسمه</h2><div class="match-wrap"><div class="col">${left.map(a=>`<button class="m-card" data-t="pic" data-a="${a}">${animalSVG(a)}</button>`).join('')}</div><div class="col">${right.map(a=>`<button class="m-card word" data-t="word" data-a="${a}">${a}</button>`).join('')}</div></div><p id="msg" style="text-align:center;font-weight:700;min-height:28px"></p>`;
 v.onclick=e=>{const b=e.target.closest('.m-card');if(!b||b.classList.contains('out'))return;
  if(!sel){sel=b;b.classList.add('sel');return}
  if(sel==b){b.classList.remove('sel');sel=null;return}
  if(sel.dataset.t==b.dataset.t){sel.classList.remove('sel');sel=b;b.classList.add('sel');return}
  if(sel.dataset.a==b.dataset.a){done++;sel.classList.add('out');b.classList.add('out');sel=null;beep(true);play('fx-ok');if(done==3){$('#msg').textContent='برافو! خلصتهم كلهم';play('fx-bravo');const g=Math.random();window._mg=g;setTimeout(()=>{if(window._mg!==g)return;v.innerHTML=back(home)+`<div class="card" style="text-align:center"><div style="font-size:44px;color:#CCA834">★★★</div><p class="lword">برافو عليك!</p><button class="btn" id="ag">العب تاني</button></div>`;bindBack(home);$('#ag').onclick=match},900)}}
  else{beep(false);const w=b;w.classList.add('no');setTimeout(()=>w.classList.remove('no'),500);sel.classList.remove('sel');sel=null}};bindBack(home)};
 draw()}
function pick(){const cat=shuf(['letters','numbers','colors','animals'])[0];const items=DATA[cat];
 const item=cat=='animals'?shuf(items)[0]:shuf(items)[0];
 const label=cat=='animals'?item:item[0];
 const wrong=shuf(items.filter(x=>(cat=='animals'?x:x[0])!=label)).slice(0,3).map(x=>cat=='animals'?x:x[0]);
 const opts=shuf([label,...wrong]);
 const qtext=cat=='letters'?'أين حرف '+label+'؟':cat=='numbers'?'أين رقم '+label+'؟':cat=='colors'?'أين لون '+label+'؟':'أين '+label+'؟';
 const hex=l=>{const c=DATA.colors.find(c=>c[0]==l);return c?c[1]:null};
 v.innerHTML=back(home)+`<h2 class="sec">${qtext}</h2><div class="grid">`+opts.map(o=>{const h=hex(o);return cat=='animals'?`<button class="big-card pick" data-o="${o}"><span class="mini-animal">${animalSVG(o)}</span></button>`:h&&cat=='colors'?`<button class="big-card pick" data-o="${o}"><span class="swatch sm" style="background:${h}"></span></button>`:`<button class="big-card pick" data-o="${o}"><span class="huge sm">${o}</span></button>`}).join('')+`</div><p id="msg" style="text-align:center;font-weight:700;min-height:28px"></p>`;
 const qi=items.findIndex(x=>(cat=='animals'?x:x[0])==label);play('q-'+P[cat]+'-'+qi);
 v.onclick=e=>{const b=e.target.closest('.pick');if(!b)return;
  if(b.dataset.o==label){beep(true);play('fx-correct');$('#msg').textContent='صح! برافو عليك';setTimeout(pick,1200)}
  else{beep(false);play('fx-try');b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500)}};
 bindBack(home)}
function coloring(){let pic=PICS[0],cur=DATA.colors[0][1];const fills={};
 const draw=()=>{v.innerHTML=back(home)+`<h2 class="sec">لوّن الصورة</h2><div class="pic-row">${PICS.map(p=>`<button class="pic-th ${p.id==pic.id?'on':''}" data-p="${p.id}">${p.name}</button>`).join('')}</div><div class="card" style="padding:8px"><svg viewBox="0 0 200 200" id="cv" style="width:100%;height:auto;display:block;touch-action:manipulation">${pic.svg}</svg></div><div class="palette">${DATA.colors.map(c=>`<button class="dot" data-c="${c[1]}" style="background:${c[1]};${c[1]==cur?'outline:3px solid #083F31':''}" title="${c[0]}"></button>`).join('')}<button class="dot eraser" data-c="#f2ede0" title="ممحاة">✕</button></div><p style="text-align:center"><small>اختار لون واضغط على جزء من الصورة</small></p>`;
 for(const[k,c]of Object.entries(fills)){const el=document.querySelector(`[data-r="${k}"]`);if(el){el.setAttribute('fill',c);if(el.tagName=='g')el.querySelectorAll('circle').forEach(x=>x.setAttribute('fill',c))}}
 document.querySelectorAll('#cv [data-r]').forEach(el=>el.addEventListener('click',()=>{el.setAttribute('fill',cur);if(el.tagName=='g')el.querySelectorAll('circle').forEach(x=>x.setAttribute('fill',cur));fills[el.dataset.r]=cur;beep(true)}));
 document.querySelectorAll('.pic-th').forEach(b=>b.onclick=()=>{pic=PICS.find(p=>p.id==b.dataset.p);for(const k of Object.keys(fills))delete fills[k];draw()});
 document.querySelectorAll('.dot').forEach(b=>b.onclick=()=>{cur=b.dataset.c;draw()});bindBack(home)};
 draw()}
function settings(){v.innerHTML=back(home)+`<div class="card"><b>الصوت</b><p><button class="btn ${S.sound?'':'alt'}" id="snd">${S.sound?'يعمل':'مغلق'}</button> <small>قراءة أسماء الحروف والأرقام والألوان والحيوانات بصوت واضح</small></p></div><div class="card" style="text-align:center"><img src="brand/logo-light.png" alt="OmarTopia" style="height:84px;margin:6px auto"><div><b>مقدم من عمر توبيا</b></div><small>تطبيق تعليمي للأطفال من ٣ إلى ٧ سنوات · لا يجمع أي بيانات</small></div>`;
 $('#snd').onclick=()=>{S.sound=!S.sound;save();settings()};bindBack(home)}
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
home();
