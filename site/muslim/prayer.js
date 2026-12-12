// Prayer-time engine. Offline, any place on Earth. Method chosen by country, user can override.
(function(root){
const R=Math.PI/180,D=180/Math.PI;
const sin=a=>Math.sin(a*R),cos=a=>Math.cos(a*R),tan=a=>Math.tan(a*R),asin=x=>Math.asin(x)*D,acos=x=>Math.acos(x)*D,atan2=(y,x)=>Math.atan2(y,x)*D;
const fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
// fajr angle, isha angle or minutes after maghrib; tune = minute offsets {sunrise,dhuhr,asr,maghrib}
const METHODS={
 egypt:{n:'الهيئة المصرية العامة للمساحة',f:19.5,i:17.5,aladhan:5},
 umm:{n:'أم القرى (السعودية)',f:18.5,im:90,aladhan:4},
 mwl:{n:'رابطة العالم الإسلامي',f:18,i:17,aladhan:3},
 isna:{n:'أمريكا الشمالية (ISNA)',f:15,i:15,aladhan:2},
 karachi:{n:'جامعة العلوم الإسلامية بكراتشي',f:18,i:18,aladhan:1},
 kuwait:{n:'الكويت',f:18,i:17.5,aladhan:9},
 qatar:{n:'قطر',f:18,im:90,aladhan:10},
 gulf:{n:'منطقة الخليج',f:19.5,im:90,aladhan:8},
 dubai:{n:'الإمارات',f:18.2,i:18.2,aladhan:16,tune:{dhuhr:3,maghrib:3}},
 turkey:{n:'رئاسة الشؤون الدينية (تركيا)',f:18,i:17,aladhan:13,tune:{sunrise:-7,dhuhr:5,asr:4,maghrib:7}},
 morocco:{n:'المغرب',f:19,i:17,aladhan:21,tune:{dhuhr:5,maghrib:5}},
 france:{n:'اتحاد المنظمات الإسلامية بفرنسا',f:12,i:12,aladhan:12},
 singapore:{n:'سنغافورة',f:20,i:18,aladhan:11}
};
const BY_COUNTRY={EG:'egypt',LY:'egypt',SD:'egypt',SA:'umm',QA:'qatar',KW:'kuwait',AE:'dubai',BH:'gulf',OM:'gulf',YE:'gulf',TR:'turkey',MA:'morocco',FR:'france',PK:'karachi',IN:'karachi',BD:'karachi',AF:'karachi',US:'isna',CA:'isna',MX:'isna',SG:'singapore',MY:'singapore',ID:'singapore'};
function methodFor(cc){return BY_COUNTRY[cc]||'mwl'}
function tzOffsetHours(tz,y,m,d){ // offset in hours of tz at local noon of that date (DST aware)
 if(!tz)return -new Date(y,m-1,d,12).getTimezoneOffset()/60;
 const t=Date.UTC(y,m-1,d,12),p=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(new Date(t)).reduce((o,x)=>(o[x.type]=+x.value,o),{});
 return (Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-t)/36e5}
function jd(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sun(j){const Dd=j-2451545,g=fix(357.529+.98560028*Dd,360),q=fix(280.459+.98564736*Dd,360),L=fix(q+1.915*sin(g)+.02*sin(2*g),360),e=23.439-3.6e-7*Dd,RA=fix(atan2(cos(e)*sin(L),cos(L))/15,24);return{decl:asin(sin(e)*sin(L)),eqt:q/15-RA}}
// opts: {method, asr:1|2, hl:'angle'|'mid'|'seventh'|'none', tz, cc}
function compute(y,m,d,lat,lon,o){
 o=o||{};const M=METHODS[o.method||'mwl'],tz=o.tzOffset!=null?o.tzOffset:tzOffsetHours(o.tz,y,m,d),J=jd(y,m,d)-lon/360,tune=M.tune||{};
 const at=(t,f)=>{const s=sun(J+t/24);return f(s.decl,12-fix(s.eqt+12,24)+ (s.eqt>12?0:0))};
 const mid=(t)=>{const s=sun(J+t/24);return fix(12-s.eqt,24)};
 const ang=(a,t,dir)=>{const s=sun(J+t/24),c=(-sin(a)-sin(lat)*sin(s.decl))/(cos(lat)*cos(s.decl));return Math.abs(c)>1?NaN:fix(12-s.eqt,24)+dir*acos(c)/15};
 const asrT=(f,t)=>{const s=sun(J+t/24);return ang(-Math.atan(1/(f+tan(Math.abs(lat-s.decl))))*D,t,1)};
 let T={fajr:5,sunrise:6,dhuhr:12,asr:13,sunset:18,maghrib:18,isha:18};
 for(let k=0;k<1;k++){
  T={fajr:ang(M.f,T.fajr,-1),sunrise:ang(.833,T.sunrise,-1),dhuhr:mid(T.dhuhr),asr:asrT(o.asr||1,T.asr),sunset:ang(.833,T.sunset,1),maghrib:ang(.833,T.maghrib,1),isha:M.im?T.maghrib:ang(M.i,T.isha,1)}
  for(const q of['fajr','sunrise','dhuhr','asr','sunset','maghrib','isha'])if(!isNaN(T[q]))T[q]+=0;
 }
 // timezone shift
 const sh=tz-lon/15;for(const k in T)T[k]+=sh;
 // high latitude adjustment
 const hl=o.hl||'angle',nan=x=>isNaN(x);
 if(hl!=='none'&&!nan(T.sunrise)&&!nan(T.sunset)){
  const night=fix(T.sunrise-T.sunset,24),port=a=>hl==='mid'?night/2:hl==='seventh'?night/7:a/60*night;
  if(nan(T.fajr)||fix(T.sunrise-T.fajr,24)>port(M.f))T.fajr=T.sunrise-port(M.f);
  if(!M.im&&(nan(T.isha)||fix(T.isha-T.sunset,24)>port(M.i)))T.isha=T.sunset+port(M.i);
 }
 let im=M.im;if(im&&M.aladhan===4&&o.ramadan)im=120;
 if(im)T.isha=T.maghrib+im/60;
 T.sunrise+=(tune.sunrise||0)/60;T.dhuhr+=(tune.dhuhr||0)/60;T.asr+=(tune.asr||0)/60;T.maghrib+=(tune.maghrib||0)/60;
 if(M.aladhan===4||M.aladhan===10||M.aladhan===8){/* isha tied to maghrib */}
 const mn=(n)=>n; T.midnight=T.maghrib+fix(T.sunrise-T.maghrib,24)/2;
 return T}
const api={METHODS,methodFor,compute,tzOffsetHours,BY_COUNTRY};
if(typeof module!=='undefined')module.exports=api;else root.Prayer=api;
})(typeof window!=='undefined'?window:globalThis);
