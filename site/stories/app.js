const $=s=>document.querySelector(s),v=$('#v'),ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},sv=(k,x)=>{try{localStorage.setItem(k,JSON.stringify(x))}catch(e){}};
const S=ls('stories',{sound:true});const save=()=>sv('stories',S);
let AU=null;const stopA=()=>{if(AU){try{AU.pause()}catch(e){}AU=null}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function fx(n){if(!S.sound)return;try{const a=new Audio('audio/'+n+'.mp3');a.play().catch(()=>{})}catch(e){}}
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:1.2em;height:1.2em;vertical-align:-.2em"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor" style="width:1.2em;height:1.2em;vertical-align:-.2em"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
const PAUSE='<svg viewBox="0 0 24 24" fill="currentColor" style="width:1.2em;height:1.2em;vertical-align:-.2em"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg>';
const GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:1.2em;height:1.2em;vertical-align:-.2em"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
const back=(fn,label)=>`<p><button class="btn sm" id="bk">→ ${label||'الرئيسية'}</button></p>`;
const bindBack=fn=>{$('#bk').onclick=fn};
function home(){stopA();v.innerHTML='<h2 class="sec">اختر قصة</h2>'+STORIES.map((s,i)=>`<button class="story-card" data-i="${i}"><span class="thumb"><svg viewBox="0 0 200 120">${s.scene}</svg></span><span class="sc-body"><b>${s.name}</b><span class="sc-play" style="color:${s.color}">${PLAY} اسمع القصة</span></span></button>`).join('')+`<p style="text-align:center;margin-top:20px"><button class="btn sm alt" id="st">${GEAR} الإعدادات</button></p>`;
v.querySelectorAll('.story-card').forEach(b=>b.onclick=()=>story(+b.dataset.i));$('#st').onclick=settings}
function story(i){stopA();const s=STORIES[i];
 const opts=shuf(s.q.opts);
 v.innerHTML=back(home)+`<h2 class="sec">قِصَّة ${s.name}</h2>
 <div class="card scene"><svg viewBox="0 0 200 120" style="width:100%;height:auto;display:block">${s.scene}</svg></div>
 <p style="text-align:center"><button class="btn" id="pl">${PLAY} اسمع القصة</button> <button class="btn alt" id="rp">${SPK} من الأول</button></p>
 <p id="msg" style="text-align:center;font-weight:700;min-height:26px;color:#083F31"></p>
 <div class="card story-text">${s.text.map(p=>`<p>${p}</p>`).join('')}</div>
 <div class="lesson"><b>الْعِبْرَة:</b> ${s.lesson}</div>
 <div class="card"><h3 class="sec" style="margin-top:0">سُؤَال الْقِصَّة</h3><p class="qq">${s.q.q}</p>${opts.map(o=>`<button class="qopt" data-ok="${o.ok}">${o.t}</button>`).join('')}<p id="qm" style="text-align:center;font-weight:700;min-height:26px"></p></div>
 <div class="pager"><button class="btn" id="pv" ${i==0?'disabled':''}>القصة السابقة</button><button class="btn" id="nx" ${i==STORIES.length-1?'disabled':''}>القصة التالية</button></div>`;
 const pl=$('#pl');
 const setBtn=()=>pl.innerHTML=(AU&&!AU.paused)?PAUSE+' إيقاف':PLAY+' اسمع القصة';
 pl.onclick=()=>{if(!S.sound){$('#msg').textContent='الصوت مغلق من الإعدادات';return}
  if(AU&&!AU.paused){AU.pause();setBtn();return}
  if(!AU){AU=new Audio(s.audio);AU.onended=()=>{AU=null;setBtn()};AU.onpause=setBtn;AU.onplay=setBtn}
  AU.play().catch(()=>{$('#msg').textContent='اضغط تاني للتشغيل'});setBtn()};
 $('#rp').onclick=()=>{if(!S.sound){$('#msg').textContent='الصوت مغلق من الإعدادات';return}if(AU)AU.currentTime=0;else{AU=new Audio(s.audio);AU.onended=()=>{AU=null;setBtn()};AU.onpause=setBtn;AU.onplay=setBtn}AU.play().catch(()=>{});setBtn()};
 v.querySelectorAll('.qopt').forEach(b=>b.onclick=()=>{if(b.dataset.ok=='1'){b.classList.add('ok');fx('fx-correct');$('#qm').textContent='صح! برافو عليك';v.querySelectorAll('.qopt').forEach(x=>x.style.pointerEvents='none')}else{b.classList.add('no');fx('fx-try');$('#qm').textContent='حاول تاني';setTimeout(()=>b.classList.remove('no'),600)}});
 bindBack(home);
 $('#pv').onclick=()=>story(i-1);$('#nx').onclick=()=>story(i+1)}
function settings(){stopA();v.innerHTML=back(home)+`<div class="card"><b>الصوت</b><p><button class="btn ${S.sound?'':'alt'}" id="snd">${S.sound?'يعمل':'مغلق'}</button> <small>تشغيل القصص والأصوات</small></p></div><div class="card" style="text-align:center"><img src="brand/logo-light.png" alt="OmarTopia" style="height:84px;margin:6px auto"><div><b>مقدم من عمر توبيا</b></div><small>قصص الأنبياء للأطفال · ٥ قصص بالصوت · لا يجمع أي بيانات</small></div>`;
 $('#snd').onclick=()=>{S.sound=!S.sound;save();settings()};bindBack(home)}
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
home();
