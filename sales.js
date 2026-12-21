/* Sales layer: live availability, unit search, favourites and compare, WhatsApp, leads, analytics,
   project page (map, gallery), unit card (spec, PDF, price), agent links, sales-office screen mode.
   Settings come from project.json; live data comes from the Google Sheet behind backend_url (see backend/). */
(function(){
'use strict';
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const qs=new URLSearchParams(location.search);
const S=window.SALES={live:false,inv:{},cfg:{},log:[],ts:0};
let cfg=S.cfg={name:'East Residence 4',currency:'AED',backend_url:'',ga4_id:'',sales_whatsapp:'',privacy_url:'',poll_seconds:60,poi:[],gallery:[],spec:[],pdf:{}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Latin names inside a Hebrew line, isolated so brackets stay on their side */
const bdi=s=>String(s==null?'':s).split(/([A-Za-z][A-Za-z0-9 .'’-]*[A-Za-z0-9])/).map((p,i)=>i%2?'<bdi>'+esc(p).replace(/ /g,'\u00a0')+'</bdi>':esc(p)).join('');

/* ---------- availability (used by the page's own code through SALES.status) ---------- */
/* only the three known states and plain numbers ever leave this function, whatever the sheet or the saved copy holds */
function cleanInv(u){const o={};let n=0;if(!u||typeof u!=='object'||Array.isArray(u))return null;
  for(const k in u){if(!/^\d{1,2}-\w{1,4}$/.test(k)||n>=2000)continue;const v=u[k]||{},s=v.s==='hold'||v.s==='sold'?v.s:'free',p=Number(v.p);o[k]=isFinite(p)&&p>0?{s,p}:{s};n++}return n?o:null}
/* a tab where every home is still "free" with no price is a tab nobody has filled in yet: the site stays on demo for that tower and says so */
const filled=o=>o&&Object.keys(o).some(k=>o[k].s!=='free'||o[k].p>0)?o:null;
const kiosk=qs.get('kiosk')==='1';
/* every tower has its own tab in the sheet: tower 4 = "units", the others = "towers"[er3|er2|er1|west] */
const TW=window.BLD&&window.BLD!=='er4'?window.BLD:'',pick=d=>d?(TW?(d.towers&&typeof d.towers==='object'?d.towers[TW]:null):d.units):null;
const cache=LS.get('er4_inv'),cInv=cache&&typeof cache.url==='string'?filled(cleanInv(pick(cache))):null;
if(cInv){S.inv=cInv;S.live=true;S.ts=+cache.ts||0;S.fresh=false}
S.status=(f,k)=>{if(!S.live)return null;const u=S.inv[f+'-'+k];return u&&u.s||'free'};
/* a sold home never shows its price (not in rows, card, compare, the price filter or the sort) */
S.price=(f,k)=>{const u=S.live&&S.inv[f+'-'+k];return u&&u.p>0&&u.s!=='sold'?u.p:0};
/* the other towers' live rows (for favourites saved in another tower) */
S.all={};const keepAll=d=>{const o={};if(d){const e=filled(cleanInv(d.units));if(e)o.er4=e;if(d.towers&&typeof d.towers==='object')['er3','er2','er1','west'].forEach(t=>{const x=filled(cleanInv(d.towers[t]));if(x)o[t]=x})}S.all=o};
if(cInv)keepAll(cache);

/* ---------- who brought the visitor: ?agent=<id> and utm_* ---------- */
const okId=/^[A-Za-z0-9_-]{1,32}$/;
let agent=qs.get('agent')||'';
if(okId.test(agent))LS.set('er4_agent',{id:agent,t:Date.now()});else{const a=LS.get('er4_agent');agent=a&&okId.test(a.id)&&Date.now()-a.t<30*864e5?a.id:''}
let utm={};try{utm=JSON.parse(sessionStorage.getItem('er4_utm'))||{}}catch(e){}
['source','medium','campaign','term','content'].forEach(k=>{const v=qs.get('utm_'+k);if(v)utm[k]=v.slice(0,80)});
try{sessionStorage.setItem('er4_utm',JSON.stringify(utm))}catch(e){}
S.agent=agent;S.kiosk=kiosk;
if(agent&&qs.get('agent')!==agent){try{const u=new URL(location.href);u.searchParams.set('agent',agent);history.replaceState(history.state,'',u)}catch(e){}}

/* the towers of the district that have homes; every link, favourite and lead names its tower */
const TWN={er4:'East Residence 4',er3:'East Residence 3',er2:'East Residence 2',er1:'East Residence 1',west:'West Residence'};
const TWC=window.BLD&&TWN[window.BLD]?window.BLD:'er4',TWNM=TWN[TWC];
/* short tower names (as on the district tags) and one tower order for every list: ER4, ER3, ER2, ER1, West */
const TWS={er4:'ER4',er3:'ER3',er2:'ER2',er1:'ER1',west:'West'},TWO=['er4','er3','er2','er1','west'];
const TWI={er4:'img/home.jpg',er3:'img/er3/home.jpg',er2:'img/b_er2.jpg',er1:'img/b_er1.jpg',west:'img/b_west.jpg'};   /* a tower picture where a saved home has no picture yet */
const twH=t=>'<bdi class="stn">'+esc((TWN[t]||'').replace(/ /g,'\u00a0'))+'</bdi>';
/* a link to a tower: ER4 gets #er4 (without it the address opens the district screen) */
function towerLink(t,hash,favs,abs){const p=new URLSearchParams();if(agent)p.set('agent',agent);if(favs&&favs.length)p.set('fav',favs.join(','));if(t!=='er4')p.set('b',t);if(kiosk)p.set('kiosk','1');
  const bk=qs.get('backend');if(bk&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname))p.set('backend',bk);   /* local testing only */
  const q=p.toString();return (abs===false?'':location.origin)+location.pathname+(q?'?'+q:'')+(hash||(t==='er4'?'#er4':''))}
function link(hash,favs){return towerLink(TWC,hash,favs)}
S.link=link;

/* ---------- analytics: nothing is loaded before the visitor agrees ---------- */
let gaOn=false,gaQ=[];
const gaId=()=>/^G-[A-Z0-9]{6,12}$/.test(cfg.ga4_id||'')&&!/^G-X+$/.test(cfg.ga4_id)?cfg.ga4_id:'';
function track(name,params){const p=Object.assign({},params||{});if(agent)p.agent=agent;S.log.push({name,params:p,t:Date.now()});if(S.log.length>200)S.log.shift();
  if(gaOn)window.gtag('event',name,p)}
S.track=track;
function loadGA(){const id=gaId();if(!id||gaOn||kiosk)return;window['ga-disable-'+id]=false;if(window.gtag){gaOn=true;return}window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
  window.gtag('js',new Date());window.gtag('config',id);
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(s);
  gaOn=true;gaQ.length=0}
function consent(ask){const id=gaId();if(!id||kiosk)return;const c=ask?null:LS.get('er4_consent');if(c==='yes'){loadGA();return}if(c==='no'){gaQ.length=0;return}
  if(document.getElementById('sCk'))return;
  const b=el('div','sck');b.id='sCk';b.setAttribute('role','dialog');b.setAttribute('aria-label','עוגיות');
  b.innerHTML='<p>האתר משתמש ב-Google Analytics כדי להבין אילו דירות מעניינות את הגולשים. המדידה מתחילה רק אחרי אישור.</p><div><button class="sbtn" data-a="no">לא תודה</button><button class="sbtn go" data-a="yes">אישור</button></div>';
  b.onclick=e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;LS.set('er4_consent',a);b.remove();ckH();if(a==='yes')loadGA();else if(gaOn){gaOn=false;window['ga-disable-'+id]=true}};
  document.body.appendChild(b);ckH();if(window.ResizeObserver)new ResizeObserver(ckH).observe(b)}
/* while the cookie strip is open, the page knows its height and moves its bottom controls above it */
function ckH(){const b=document.getElementById('sCk'),on=!!(b&&b.isConnected&&b.offsetHeight);document.body.classList.toggle('ck',on);if(on)document.body.style.setProperty('--ckh',b.offsetHeight+'px');else document.body.style.removeProperty('--ckh')}

/* ---------- small helpers ---------- */
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const IC={heart:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 13.6S2 10 2 5.9A3.1 3.1 0 0 1 8 4.6a3.1 3.1 0 0 1 6 1.3c0 4.1-6 7.7-6 7.7z"/></svg>',
 wa:'<svg viewBox="0 0 16 16" width="14" height="14"><path d="M8 1.5a6.5 6.5 0 0 0-5.6 9.8L1.5 14.5l3.3-.9A6.5 6.5 0 1 0 8 1.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M5.8 5.2c.3 2.4 2.6 4.7 5 5l.9-1.1-1.5-1-.8.6c-.9-.4-1.7-1.2-2.1-2.1l.6-.8-1-1.5z" fill="currentColor"/></svg>',
 x:'<svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 1l10 10M11 1L1 11"/></svg>',
 dl:'<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2v8M4.5 7L8 10.5 11.5 7M2.5 13.5h11"/></svg>',
 info:'<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="6.3"/><path d="M8 7.3v4M8 4.8v.4"/></svg>'};
let toastT=0;
function toast(t){let e=document.getElementById('sToast');if(!e){e=el('div','stoast');e.id='sToast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),3200)}
const CUR={AED:'דירהם',ILS:'₪',USD:'$',EUR:'€'};
const money=p=>new Intl.NumberFormat('he-IL').format(Math.round(p))+' '+(cfg.currency_label||CUR[cfg.currency]||cfg.currency||'');
const nb=k=>UNITS[k].bd||(/^חדר שינה אחד/.test(UNITS[k].sh||'')?1:parseInt(UNITS[k].sh,10)||(UNITS[k].ph?3:2));
/* the bedroom counts of this tower's regular homes, smallest first */
const bdList=()=>[...new Set(Object.keys(UNITS).filter(k=>!UNITS[k].ph).map(nb))].sort((a,b)=>a-b);
const bdText=a=>!a.length?'':a.length===1?(a[0]===1?'חדר שינה אחד':a[0]+' חדרי שינה'):a.length===2&&a[0]===1&&a[1]===2?'חדר שינה אחד או שניים':a[0]+' עד '+a[a.length-1]+' חדרי שינה';
/* directions in compass order */
const CMP=['צפון','צפון-מזרח','מזרח','דרום-מזרח','דרום','דרום-מערב','מערב','צפון-מערב'],cmpI=x=>{const i=CMP.indexOf(x);return i<0?99:i};
const title=(f,k)=>(UNITS[k].ph?'':'דירה ')+no(f,k);
const fk=(f,k)=>f+'-'+k;
const parseFk=s=>{const m=/^(\d{1,2})-(\w{1,4})$/.exec(s||'');if(!m)return null;const f=+m[1];return f>=1&&f<=TOP&&keys(f).includes(m[2])?{f,k:m[2]}:null};
function allUnits(){const a=[];for(let f=TOP;f>=1;f--)lkeys(f).forEach(k=>a.push({f,k}));return a}
const stCls=s=>s==='free'?'':' '+s;
const STM={free:'פנוי',hold:'שמור',sold:'נמכר'},stN=(k,s)=>(UNITS[k].ph?STM:STN)[s];
const nUnits=n=>n===1?'דירה אחת':n===2?'שתי דירות':n+' דירות';
const sqm=n=>n+'\u00a0מ״ר';

/* ---------- WhatsApp ---------- */
function uText(f,k){const u=UNITS[k],p=S.price(f,k);return title(f,k)+' · '+u.name+' · '+TWNM+'\n'+u.beds+' · '+u.int+' מ״ר + מרפסת '+u.ter+' מ״ר\n'+u.view+(p?'\nמחיר: '+money(p):'')+(u.ph?'\nהפנטהאוז הוא הדמיה של איחוד דירות, לא מתוכניות היזם.':'')+(cfg.share_note?'\n'+cfg.share_note:'')}
function wa(text,toSales,src){const num=String(cfg.sales_whatsapp||'').replace(/\D/g,'');
  if(toSales&&!num&&!kiosk)toast('אין עדיין מספר וואטסאפ של המכירות.');
  track('whatsapp_click',{kind:toSales?'talk':'share',source:src||''});
  const url='https://wa.me/'+(toSales&&num?num:'')+'?text='+encodeURIComponent(text);
  if(kiosk){const m=/https?:\/\/\S+/.exec(text);showQR(toSales&&num?url:(m?m[0]:url),toSales?'סרקו בטלפון כדי לכתוב לנו בוואטסאפ':'סרקו בטלפון כדי לקבל את הקישור');return}
  window.open(url,'_blank','noopener')}
/* sales-office screen: instead of opening WhatsApp on the office computer, show a code the buyer scans */
let qrP=null;
function showQR(url,cap){if(!qrP)qrP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/qrcode/qrcode.js';s.onload=()=>ok();s.onerror=()=>{qrP=null;no()};document.head.appendChild(s)});
  qrP.then(()=>{const q=window.qrcode(0,'M');q.addData(url);q.make();let o=document.getElementById('sQr');if(!o){o=el('div','sqr');o.id='sQr';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.onclick=e=>{if(e.target===o||e.target.closest('.sx'))o.hidden=true};document.body.appendChild(o)}
    o.innerHTML='<div><button class="sx" aria-label="סגירה">'+IC.x+'</button>'+q.createSvgTag({cellSize:6,margin:3,scalable:true})+'<p></p></div>';o.querySelector('p').textContent=cap;o.hidden=false}).catch(()=>toast('לא הצלחנו להציג את הקוד.'))}
const shareUnit=(f,k,src)=>wa(uText(f,k)+'\n\nלצפייה בדירה ובסיור 360:\n'+link('#f'+f+'-'+k),false,src);
const talkUnit=(f,k,src)=>wa('שלום, אשמח לקבל פרטים על '+title(f,k)+' ב-'+TWNM+'.\n'+link('#f'+f+'-'+k),true,src);

/* ---------- favourites ---------- */
/* one list for the whole district: each id names its tower ("er2:12-04"), so a home saved in one tower is still there in another
   tower and on the district screen, and the same number in two towers never mixes. A short copy of each home's facts is kept
   with it, so the list can show homes of other towers too. */
const FAVK='er4_favs',FAVD='er4_favd';
const qid=(f,k)=>TWC+':'+fk(f,k);
function parseQ(s){const m=/^(er4|er3|er2|er1|west):(\d{1,2})-(\w{1,4})$/.exec(s||'');if(!m)return null;const t=m[1],f=+m[2],k=m[3];
  if(t===TWC){const u=parseFk(f+'-'+k);return u?{t,f,k}:null}return f>=1&&f<=40&&/^(\d\d|PA|PB)$/.test(k)?{t,f,k}:null}
function loadFavs(){if(kiosk)return [];let a=LS.get(FAVK);a=Array.isArray(a)?a.filter(x=>typeof x==='string'&&/^(er4|er3|er2|er1|west):\d{1,2}-\w{1,4}$/.test(x)):[];
  /* lists kept per tower by the earlier version of the site are moved into the one list */
  [['er4','er4_fav'],['er3','er4_fav_er3'],['er2','er4_fav_er2'],['er1','er4_fav_er1'],['west','er4_fav_west']].forEach(([t,key])=>{const o=LS.get(key);if(!Array.isArray(o))return;
    o.forEach(x=>{if(typeof x==='string'&&/^\d{1,2}-\w{1,4}$/.test(x)){const q=t+':'+x;if(!a.includes(q)&&a.length<30)a.push(q)}});LS.del(key)});
  return a.slice(0,30)}
let favs=loadFavs(),favD=kiosk?{}:(LS.get(FAVD)||{}),cmpSel=[],cmpInit=false;if(!favD||typeof favD!=='object'||Array.isArray(favD))favD={};
const snap=(f,k)=>{const U=UNITS[k];return {no:no(f,k),ti:title(f,k),name:U.name,sh:U.sh,beds:U.beds,int:U.int,ter:U.ter,face:U.face,view:U.view,ph:U.ph?1:0,tw:U.tw||undefined,o:ORDER.indexOf(k),up:up(f),th:window.IP?IP('img/th_'+k+'.jpg'):'img/th_'+k+'.jpg'}};
const saveFav=()=>{if(kiosk)return;Object.keys(favD).forEach(x=>{if(!favs.includes(x))delete favD[x]});LS.set(FAVK,favs);LS.set(FAVD,favD)};
const isFav=(f,k)=>favs.includes(qid(f,k));
function toggleFav(f,k){const id=qid(f,k),i=favs.indexOf(id);if(i>=0)favs.splice(i,1);else{if(favs.length>=30){toast('אפשר לשמור עד 30 דירות.');return}favs.push(id);favD[id]=snap(f,k);track('favourite_add',{unit:no(f,k),tower:TWC})}
  cmpSel=cmpSel.filter(x=>favs.includes(x));saveFav();paintFav()}
function rmFav(id){const i=favs.indexOf(id);if(i<0)return;favs.splice(i,1);cmpSel=cmpSel.filter(x=>x!==id);saveFav();paintFav()}
/* one saved home, from this tower's own data or from the copy kept with it (another tower) */
/* homes of other towers with no copy saved on this device (they came in a shared link): their fixed facts from units.json */
let UJ=null,UJp=null;function loadUJ(){if(UJ||UJp)return;UJp=fetch('units.json?v=2').then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>{UJ=j&&typeof j==='object'?j:{};if(drawerMode==='favs')renderFavs();if(pageMode==='cmp')openCompare()})}
const ujSnap=(t,f,k)=>{const T=UJ&&UJ[t],U=T&&T.u&&T.u[k];if(!U||f<1||f>T.top||(!!U.ph)!==(f===T.top))return null;const n=U.ph?(k==='PA'?'פנטהאוז 1':'פנטהאוז 2'):String(f)+k;return Object.assign({},U,{no:n,ti:(U.ph?'':'דירה ')+n,up:Math.round(6+f*3.6)})};
function favInfo(id){const q=parseQ(id);if(!q)return null;const here=q.t===TWC;let D=here?snap(q.f,q.k):favD[id]||ujSnap(q.t,q.f,q.k);if(!D&&!here)loadUJ();
  let s='free',p=0,demo=false;
  if(here){s=stat(q.f,q.k);p=S.price(q.f,q.k);demo=!S.live}
  else{const L=S.all[q.t],u=L&&L[q.f+'-'+q.k];if(L){s=u&&u.s||'free';p=u&&u.p>0&&s!=='sold'?u.p:0}
    else{demo=true;if(D&&!D.ph&&D.o>=0){const f=q.f,o=D.o;s=(f*7+o*5)%9===0?'sold':(f*5+o*3)%11===0?'hold':'free'}}}
  return {id,t:q.t,f:q.f,k:q.k,here,D,s,p,demo,ph:D?!!D.ph:/^P/.test(q.k)}}
const favStN=x=>(x.ph?STM:STN)[x.s];
function openFav(x){if(x.here){goUnit(x.f,x.k);return}closeAll();location.href=towerLink(x.t,'#f'+x.f+'-'+x.k,null,false)}
function paintFav(){const n=favs.length,b=document.getElementById('sFavBtn');if(b){b.classList.toggle('has',n>0);b.querySelector('b').textContent=n||'';b.setAttribute('aria-label','הדירות ששמרתי'+(n?' ('+n+')':''))}
  document.querySelectorAll('[data-fav]').forEach(e=>{const on=favs.includes(e.dataset.fav);e.classList.toggle('on',on);e.setAttribute('aria-pressed',String(on))});
  paintBar();if(drawerMode==='favs')renderFavs()}

/* ---------- drawer (list, unit card, favourites) ---------- */
let drawer,drawerMode='',page,pageMode='';
function mkDrawer(){drawer=el('aside','sdr');drawer.id='sDrawer';drawer.hidden=true;drawer.innerHTML='<div class="sdh"><div><span class="eyebrow" id="sdE"></span><h2 id="sdT"></h2></div><button class="sx" id="sdX" aria-label="סגירה">'+IC.x+'</button></div><div class="sdb" id="sdB"></div>';
  document.body.appendChild(drawer);drawer.querySelector('#sdX').onclick=closeDrawer}
/* history entries: a sales panel or dialog owns one entry ({sp:1}); closing it steps back. While that step back is on its way,
   new entries wait (S.q), so a screen change or a dialog opened right after a close is not undone by the late popstate. */
S.q=[];const flushQ=()=>{S.spBack=0;clearTimeout(S.spT);S.q.splice(0).forEach(a=>hPush(a[0],a[1]))};
window.hPush=(st,u)=>{if(S.spBack){S.q.push([st,u]);return}try{u==null?history.pushState(st,''):history.pushState(st,'',u)}catch(e){}};
const pushSp=S.pushSp=()=>{if(S.q.some(a=>a[0]&&a[0].sp))return;if(S.spBack||!(history.state&&history.state.sp))hPush({sp:1})},dropSp=S.dropSp=()=>{if(S.spBack){S.q=S.q.filter(a=>!(a[0]&&a[0].sp));return}if(history.state&&history.state.sp){S.spBack=1;S.spT=setTimeout(flushQ,800);try{history.back()}catch(e){flushQ()}}};
function openDrawer(mode,e,t){closePage(1);try{closePanel()}catch(x){}pushSp();$('sdB').onclick=null;$('sdB').scrollTop=0;drawerMode=mode;drawer.hidden=false;$('sdB').scrollTop=0;requestAnimationFrame(()=>{if(drawerMode===mode&&mode!=='list')$('sdB').scrollTop=0});drawer.dataset.m=mode;document.body.classList.add('sdo');document.getElementById('sdE').textContent=e;document.getElementById('sdT').textContent=t;paintTabs();drawer.querySelector('#sdX').focus({preventScroll:true})}
/* a home opened from the search results: the search keeps its place in the history (same filters and scroll), so Back returns to it */
function keepList(){if(drawerMode==='list')S.keepL={y:$('sdB').scrollTop}}
function closeDrawer(keep){if(!drawer||drawer.hidden)return;const m=drawerMode;drawer.hidden=true;drawerMode='';document.body.classList.remove('sdo');
  if(keep!==1){if(m==='list'&&S.keepL&&!S.spBack&&history.state&&history.state.sp){try{history.replaceState({sl:1,y:S.keepL.y},'')}catch(e){dropSp()}}else dropSp()}S.keepL=null;paintTabs()}
function closePage(keep){if(!page||page.hidden)return;page.hidden=true;pageMode='';document.body.classList.remove('spg');if(keep!==1)dropSp();try{if(where!=='fly'&&!$('tour').classList.contains('on'))show(where)}catch(e){}paintTabs()}
function closeAll(){closeLb();closeDrawer();closePage()}S.closeAll=closeAll;
S.closeAll=closeAll;

/* ---------- go to a unit / floor from anywhere ---------- */
/* from the district screen too: its screens are closed first */
const offDist=()=>['dist','bld'].forEach(i=>{const e=$(i);if(e)e.classList.remove('on')});
function goUnit(f,k){closeAll();offDist();stopFly();busy=0;clearTimeout(busyT);closePanel();floor=f;setFloor(f);unit=k;setApt(k);openApt()}
function goHome(f){offDist();stopFly();busy=0;clearTimeout(busyT);if(where!=='home'){$('homeStage').classList.remove('dive','in');$('home').classList.remove('hold','snap');show('home')}window.pick(f||(floor===PHT?15:floor))}/* the tower's floor picker (this file has its own local pick for the inventory) */

/* ---------- all residences: list + filters ---------- */
const F={st:new Set(),bd:new Set(),fc:new Set(),f0:1,f1:0,sz:0,pm:0,sort:'fd'};
const fActive=()=>F.st.size||F.bd.size||F.fc.size||F.f0>1||F.f1<TOP||F.sz>0||F.pm>0;
function fReset(){F.st.clear();F.bd.clear();F.fc.clear();F.f0=1;F.f1=TOP;F.sz=0;F.pm=0}
const match=u=>{const U=UNITS[u.k];if(F.st.size&&!F.st.has(stat(u.f,u.k)))return false;if(F.bd.size&&!F.bd.has(U.ph?'ph':nb(u.k)))return false;if(F.fc.size&&!F.fc.has(U.face))return false;
  if(u.f<F.f0||u.f>F.f1)return false;if(F.sz&&U.int<F.sz)return false;if(F.pm){const p=S.price(u.f,u.k);if(!p||p>F.pm)return false}return true};
function results(){const r=allUnits().filter(match),s=F.sort;
  r.sort((a,b)=>s==='fa'?a.f-b.f||a.k.localeCompare(b.k):s==='sz'?UNITS[b.k].int-UNITS[a.k].int||b.f-a.f:s==='pa'?(S.price(a.f,a.k)||9e15)-(S.price(b.f,b.k)||9e15)||b.f-a.f:b.f-a.f||a.k.localeCompare(b.k));return r}
const bdv=(g,v)=>g==='bd'&&v!=='ph'?+v:v;
const chips=(name,items)=>'<div class="sch" data-g="'+name+'">'+items.map(([v,t])=>'<button data-v="'+v+'" aria-pressed="false">'+t+'</button>').join('')+'</div>';
function openList(){goHome();const prices=allUnits().map(u=>S.price(u.f,u.k)).filter(Boolean);
  openDrawer('list','כל הדירות במגדל · \u2068'+TWNM+'\u2069','חיפוש דירה');
  const faces=[...new Set(allUnits().map(u=>UNITS[u.k].face))].sort((a,b)=>cmpI(a)-cmpI(b)),fo=[];for(let f=1;f<=TOP;f++)fo.push(f);
  /* size steps from this tower's own sizes: only steps that change the result */
  const szs=[0];{const all=allUnits().map(u=>+UNITS[u.k].int).filter(isFinite),cand=[...new Set(all.map(x=>Math.floor(x/10)*10))].sort((a,b)=>a-b).filter(x=>x>Math.min(...all));let last=all.length;
    cand.forEach(x=>{const n=all.filter(v=>v>=x).length;if(n&&n<last){szs.push(x);last=n}});while(szs.length>7)szs.splice(Math.ceil(szs.length/2),1)}
  if(F.sz&&!szs.includes(F.sz))F.sz=0;
  let pmH='';if(prices.length){const mx=Math.max(...prices),mn=Math.min(...prices),st=[];for(let i=1;i<=5;i++)st.push(Math.ceil((mn+(mx-mn)*i/5)/50000)*50000);
    pmH='<label class="sfl"><span>מחיר עד</span><select id="sfPm"><option value="0">כל מחיר</option>'+[...new Set(st)].map(v=>'<option value="'+v+'">'+money(v)+'</option>').join('')+'</select></label>'}
  $('sdB').innerHTML='<div class="sfs"><div class="sfr"><span>מצב</span>'+chips('st',[['free','פנויה'],['hold','שמורה'],['sold','נמכרה']])+'</div>'+
    '<div class="sfr"><span>חדרי שינה</span>'+chips('bd',bdList().map(n=>[n,String(n)]).concat(PHK.length?[['ph','פנטהאוז']]:[]))+'</div>'+
    '<div class="sfr"><span>כיוון</span>'+chips('fc',faces.map(x=>[x,x]))+'</div>'+
    '<div class="sfg"><label class="sfl"><span>מקומה</span><select id="sfF0">'+fo.map(f=>'<option>'+f+'</option>').join('')+'</select></label>'+
    '<label class="sfl"><span>עד קומה</span><select id="sfF1">'+fo.map(f=>'<option>'+f+'</option>').join('')+'</select></label>'+
    '<label class="sfl"><span>שטח</span><select id="sfSz">'+szs.map(v=>'<option value="'+v+'">'+(v?'מ-'+v+' מ״ר':'כל שטח')+'</option>').join('')+'</select></label>'+pmH+
    '<label class="sfl"><span>מיון</span><select id="sfSo"><option value="fd">קומה: מהגבוהה לנמוכה</option><option value="fa">קומה: מהנמוכה לגבוהה</option><option value="sz">שטח: מהגדולה לקטנה</option>'+(prices.length?'<option value="pa">מחיר: מהזולה ליקרה</option>':'')+'</select></label></div></div>'+
    '<div class="sfc"><span><b id="sfN"></b><em class="sdn" id="sLn"></em></span><span class="sfa"><button class="slk" id="sfClr">ניקוי הסינון</button><button class="sbtn go" id="sfShow">הצגה על הבניין</button></span></div><div class="sls" id="sLs"></div>';
  const B=$('sdB');
  B.querySelectorAll('.sch').forEach(g=>{g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const set=F[g.dataset.g],v=bdv(g.dataset.g,b.dataset.v);set.has(v)?set.delete(v):set.add(v);fChanged(g.dataset.g)}});
  $('sfF0').onchange=e=>{F.f0=+e.target.value;if(F.f1<F.f0)F.f1=F.f0;fChanged('floor')};$('sfF1').onchange=e=>{F.f1=+e.target.value;if(F.f0>F.f1)F.f0=F.f1;fChanged('floor')};
  $('sfSz').onchange=e=>{F.sz=+e.target.value;fChanged('size')};if($('sfPm'))$('sfPm').onchange=e=>{F.pm=+e.target.value;fChanged('price')};
  $('sfSo').onchange=e=>{F.sort=e.target.value;renderList()};$('sfClr').onclick=()=>{fReset();fChanged('clear')};$('sfShow').onclick=()=>{closeDrawer();goHome()};listP=prices.length>0;if(!listP)F.pm=0;
  $('sLs').onclick=e=>{const a=e.target.closest('[data-act]'),r=e.target.closest('[data-u]');if(!r)return;const u=parseFk(r.dataset.u);if(!u)return;
    if(a&&a.dataset.act==='fav'){toggleFav(u.f,u.k);return}if(a&&a.dataset.act==='wa'){shareUnit(u.f,u.k,'list');return}keepList();goUnit(u.f,u.k)};
  renderList()}
let listP=false;
function fChanged(what){track('filter_use',{filter:what});renderList();paintMatch()}
function renderList(){if(drawerMode!=='list')return;const B=$('sdB');
  B.querySelectorAll('.sch').forEach(g=>g.querySelectorAll('button').forEach(b=>{const v=bdv(g.dataset.g,b.dataset.v);b.setAttribute('aria-pressed',String(F[g.dataset.g].has(v)))}));
  $('sfF0').value=F.f0;$('sfF1').value=F.f1;$('sfSz').value=F.sz;if($('sfPm'))$('sfPm').value=F.pm;$('sfSo').value=F.sort;
  const r=results();$('sfN').textContent=r.length===1?'דירה אחת מתאימה':nUnits(r.length)+' מתאימות';$('sfClr').hidden=!fActive();
  $('sLs').innerHTML=r.length?r.map(u=>{const U=UNITS[u.k],s=stat(u.f,u.k),p=S.price(u.f,u.k),id=fk(u.f,u.k),q=qid(u.f,u.k),on=favs.includes(q);
    return '<div class="srow" data-u="'+id+'"><button class="srm" aria-label="'+title(u.f,u.k)+', '+U.beds+', '+U.int+' מ״ר, '+stN(u.k,s)+(p?', '+money(p):'')+'">'+rowH(window.IP?IP('img/th_'+u.k+'.jpg'):'img/th_'+u.k+'.jpg',no(u.f,u.k),'',U.sh,U.int,s,stN(u.k,s),U.face,p)+'</button>'+
      '<button class="sib'+(on?' on':'')+'" data-act="fav" data-fav="'+q+'" aria-pressed="'+on+'" aria-label="שמירת '+title(u.f,u.k)+'">'+IC.heart+'</button><button class="sib wa" data-act="wa" aria-label="שליחת '+title(u.f,u.k)+' בוואטסאפ">'+IC.wa+'</button></div>'}).join(''):'<p class="sem">אין דירות שמתאימות לסינון הזה. נסו להסיר אחד מהתנאים.</p>';
  {const n=liveNote().split(' · ');$('sLn').innerHTML=esc(n[0])+n.slice(1).map(x=>' <span class="nw">· '+esc(x)+'</span>').join('')}}
const liveNote=()=>{if(!S.live)return 'הזמינות להדגמה בלבד';const d=new Date(S.ts),ok=S.ts>1e11&&!isNaN(d),today=ok&&d.toDateString()===new Date().toDateString(),t=ok?(today?'':d.toLocaleDateString('he-IL',{day:'numeric',month:'numeric'})+' ')+d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'}):'';
  return S.fresh?'הזמינות מתעדכנת ממשרד המכירות'+(t?' · עודכן ב-'+t:''):'אין כרגע חיבור לעדכון'+(t?' · הזמינות נכונה ל-'+t:'')};
/* one row of a list: picture, number, (tower), type and size, status and direction, and the price on a line of its own */
function rowH(th,num,tw,sh,int,s,sn,face,p){return '<i style="background-image:url('+esc(th)+')"></i><b>'+esc(num)+'</b><span class="stx">'+(tw?'<small>'+tw+'</small>':'')+(sh?'<span>'+esc(sh)+(int?' · '+sqm(int):'')+'</span>':'')+
  '<em>'+(sn?'<u class="sst'+stCls(s)+'"><i class="dot'+stCls(s)+'"></i>'+sn+'</u>':'')+(face?(sn?' · ':'')+'פונה\u00a0ל'+esc(face):'')+'</em>'+(p?'<strong class="spp"><bdi>'+money(p)+'</bdi></strong>':'')+'</span>'}
/* the same filter, shown on the tower: matching floors light up with the number of homes that fit */
function paintMatch(){const on=fActive(),per={};let tot=0;if(on)allUnits().filter(match).forEach(u=>{per[u.f]=(per[u.f]||0)+1;tot++});
  seg.querySelectorAll('text.fmn').forEach(t=>t.remove());
  for(let f=1;f<=TOP;f++){const r=rects[f];r.classList.toggle('fm',!!per[f]);r.classList.toggle('fx',on&&!per[f]);
    if(per[f]){const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('class','fmn');t.setAttribute('x',GEO.x0-12);t.setAttribute('y',GEO.yBot-(f-.5)*BH);t.textContent=per[f];seg.appendChild(t)}}
  let c=$('sChip');if(!c){c=el('div','schip');c.id='sChip';c.innerHTML='<span></span><button class="slk" data-a="edit">שינוי</button><button class="slk" data-a="clr">ניקוי</button>';c.onclick=e=>{const a=e.target.dataset.a;if(a==='edit')openList();if(a==='clr'){fReset();paintMatch();renderList()}};document.body.appendChild(c)}
  const was=c.hidden;c.hidden=!on;c.dataset.n=tot;paintChip();if(was!==c.hidden&&window.lay)requestAnimationFrame(()=>lay());/* the tower picture makes room for the chip (phone upright) */
  for(const k in tagEls)tagEls[k].classList.toggle('mt',on&&!!shownF&&keys(shownF).includes(k)&&match({f:shownF,k}))}
function paintChip(){const c=$('sChip');if(!c||c.hidden)return;const tot=+c.dataset.n,fl=where==='flr',sm=innerWidth<=900||innerHeight<500,n=fl?keys(floor).filter(k=>match({f:floor,k})).length:0;
  c.firstChild.textContent=fl?(n?(n===1?'דירה אחת בקומה מתאימה':nUnits(n)+' בקומה מתאימות')+(sm?'':' לסינון')+' · מסומנות בצהוב':'אין בקומה דירות מתאימות'):(tot===1?'דירה אחת מתאימה':nUnits(tot)+' מתאימות')+(sm?'':' לסינון · ליד כל קומה: כמה דירות מתאימות')}

/* ---------- unit card: status, price, facts, spec, PDF, WhatsApp ---------- */
let cardSig='';
function openCard(){const f=floor,k=unit,U=UNITS[k],s=stat(f,k),p=S.price(f,k),pdf=kiosk?null:(cfg.pdf||{})[k],id=qid(f,k),on=favs.includes(id);cardSig=fk(f,k)+s+p+S.live;
  openDrawer('unit',(U.ph?'פנטהאוז · ':'דירה · ')+U.name,no(f,k));
  $('sdB').innerHTML='<div class="scs"><u class="sst big'+stCls(s)+'"><i class="dot'+stCls(s)+'"></i>'+stN(k,s)+(S.live?'':' (הדגמה)')+'</u>'+(p?'<b class="spr">'+money(p)+'</b>':'')+'</div>'+
    '<ul class="sfx"><li><span>חדרים</span><b>'+U.beds+'</b></li><li><span>שטח</span><b>'+U.int+' מ״ר + מרפסת '+U.ter+' מ״ר</b></li><li><span>קומה</span><b>'+f+' מתוך '+TOP+' · בגובה '+up(f)+' מ׳</b></li><li><span>כיוון</span><b>'+U.face+'</b></li><li><span>נוף</span><b>'+bdi(U.view.replace('נוף ל','ל'))+'</b></li>'+(U.tw?'<li><span>תכנון</span><b>זהה לדירה '+U.tw+' (אותה הדמיה)</b></li>':'')+'</ul>'+
    (U.ph?'<p class="sdn">הדמיה של איחוד דירות, לא מתוכניות היזם.</p>':'')+
    '<div class="sac"><button class="sbtn wa" data-a="share">'+IC.wa+'שליחת הדירה בוואטסאפ</button><button class="sbtn" data-a="talk">'+IC.wa+'דברו איתנו בוואטסאפ</button><button class="sbtn go" data-a="book">תיאום ביקור</button>'+
    '<button class="sbtn fv'+(on?' on':'')+'" data-a="fav" data-fav="'+id+'" aria-pressed="'+on+'">'+IC.heart+'<span class="t0">שמירה במועדפים</span><span class="t1">נשמרה במועדפים</span></button>'+
    (pdf?'<a class="sbtn" data-a="pdf" href="'+esc(pdf)+'" download>'+IC.dl+'הורדת דף הדירה (PDF)</a>':'')+'</div>'+
    ((cfg.spec||[]).length?'<h5>מפרט טכני</h5>'+(cfg.spec_note?'<p class="sdn">'+esc(cfg.spec_note)+'</p>':'')+cfg.spec.map((g,i)=>'<details class="ssp"'+(i?'':' open')+'><summary>'+esc(g.title)+'</summary><ul>'+(g.items||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>').join(''):'')+
    '<p class="sdn">התמונות הן הדמיות להמחשה בלבד.</p>';
  $('sdB').onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;const x=a.dataset.a;if(x==='share')shareUnit(f,k,'card');else if(x==='talk')talkUnit(f,k,'card');else if(x==='book'){closeDrawer();book()}else if(x==='fav')toggleFav(f,k);else if(x==='pdf')track('pdf_download',{unit_type:k,unit:no(f,k)})}}

/* ---------- unit bar on the apartment screen ---------- */
const bars=[];
function mkBar(host,cls){const b=el('div','sub '+cls);b.innerHTML='<button class="sbtn fv" data-a="fav" aria-label="שמירה במועדפים">'+IC.heart+'<span class="t0">שמירה</span><span class="t1">נשמרה</span></button><button class="sbtn wa" data-a="share">'+IC.wa+'שליחה בוואטסאפ</button><button class="sbtn go" data-a="card">'+IC.info+'<span>פרטי הדירה</span></button>';
  b.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;const x=a.dataset.a;if(x==='fav')toggleFav(floor,unit);else if(x==='share')shareUnit(floor,unit,'bar');else openCard()};host.appendChild(b);bars.push(b)}
function paintBar(){const inApt=where==='apt';bars.forEach(b=>{b.hidden=!inApt;if(!inApt)return;const on=isFav(floor,unit),h=b.querySelector('.fv');h.classList.toggle('on',on);h.setAttribute('aria-pressed',String(on));h.dataset.fav=qid(floor,unit)})}

/* ---------- favourites and compare ---------- */
function openFavs(){openDrawer('favs','הדירות ששמרתי · כל המגדלים','מועדפים');renderFavs()}
function renderFavs(){const L=favs.map(favInfo).filter(Boolean),ok=new Set(L.filter(x=>x.D).map(x=>x.id));/* facts of other towers still loading: keep the choice */if(UJ||L.every(x=>x.D))cmpSel=cmpSel.filter(x=>ok.has(x));if(!cmpInit&&favs.length){cmpInit=true;if(!cmpSel.length)cmpSel=favs.filter(x=>ok.has(x)).slice(0,3)}
  /* this tower's homes first, then the other towers */
  L.sort((x,y)=>(y.here-x.here)||(TWO.indexOf(x.t)-TWO.indexOf(y.t)));
  const cmpTxt=()=>'השוואה בין '+(cmpSel.length<2?'2 או 3 דירות':nUnits(cmpSel.length));
  $('sdB').innerHTML=L.length?'<div class="sls">'+L.map(x=>{const D=x.D||{},num=D.no||(x.ph?(x.k==='PA'?'פנטהאוז 1':'פנטהאוז 2'):x.f+x.k),nm=(x.ph?'':'דירה ')+num;
      return '<div class="srow" data-q="'+esc(x.id)+'"><button class="srm" aria-label="'+esc(nm+', '+TWN[x.t]+(D.sh?', '+D.sh:'')+', '+favStN(x)+(x.here?'':', פתיחה בעמוד המגדל'))+'">'+
      rowH(D.th||TWI[x.t],num,twH(x.t)+(x.here?'':' ↗'),D.sh||'',D.int||0,x.s,favStN(x)+(x.demo?' (הדגמה)':''),D.face||'',x.p)+'</button>'+
      '<label class="scm"><input type="checkbox" data-act="cmp"'+(cmpSel.includes(x.id)?' checked':'')+(x.D?'':' disabled')+'><span>להשוואה</span></label><button class="sib" data-act="rm" aria-label="הסרת '+esc(nm)+' מהמועדפים">'+IC.x+'</button></div>'}).join('')+'</div>'+
    '<div class="sac"><button class="sbtn go" data-a="cmp"'+(cmpSel.length<2?' disabled':'')+'>'+cmpTxt()+'</button><button class="sbtn wa" data-a="share">'+IC.wa+'שליחת הרשימה בוואטסאפ</button></div><p class="sdn">המועדפים נשמרים רק במכשיר הזה, מכל המגדלים יחד. דירה ממגדל אחר נפתחת בעמוד של המגדל שלה. להשוואה מסמנים 2 או 3 דירות.</p>'
    :'<p class="sem">עוד לא שמרתם דירות. לחיצה על הלב ליד דירה שומרת אותה כאן, ואז אפשר להשוות בין דירות ולשלוח את הרשימה בוואטסאפ.</p><div class="sac"><button class="sbtn go" data-a="find">'+(where==='dist'?'בחירת מגדל':'חיפוש דירה ב-\u2068'+esc(TWNM)+'\u2069')+'</button></div>';
  $('sdB').onclick=e=>{const a=e.target.closest('[data-a]'),act=e.target.closest('[data-act]'),r=e.target.closest('[data-q]');
    if(a){const x=a.dataset.a;if(x==='find'){if(where==='dist')closeDrawer();else openList()}else if(x==='cmp')openCompare();else if(x==='share'){const L2=favs.map(favInfo).filter(Boolean).sort((x,y)=>TWO.indexOf(x.t)-TWO.indexOf(y.t)),many=new Set(L2.map(u=>u.t)).size>1;
      wa('הדירות ששמרתי ב-Serenia District:\n'+L2.map(u=>{const D=u.D||{};return '• '+TWN[u.t]+' · '+(D.ti||(u.f+u.k))+(D.sh?' · '+D.sh:'')+(D.int?' · '+D.int+' מ״ר':'')+(D.face?' · פונה ל'+D.face:'')}).join('\n')+'\n\nלצפייה ברשימה:\n'+(many?towerLink('er4','#district',favs):link('',favs)),false,'favs')}return}
    if(!r)return;const id=r.dataset.q,x=favInfo(id);if(!x)return;
    if(act&&act.dataset.act==='rm'){rmFav(id);return}
    if(act&&act.dataset.act==='cmp'){if(act.checked){if(cmpSel.length>=3){act.checked=false;toast('אפשר להשוות עד 3 דירות.');return}cmpSel.push(id)}else cmpSel=cmpSel.filter(y=>y!==id);
      const b=$('sdB').querySelector('[data-a=cmp]');b.disabled=cmpSel.length<2;b.textContent=cmpTxt();return}
    if(e.target.closest('.scm'))return;openFav(x)}}
function mkPage(){page=el('section','spage');page.id='sPage';page.hidden=true;page.innerHTML='<div class="sps" id="spS"><div class="spi" id="spI"></div></div>';document.body.appendChild(page)}
function openPage(mode){closeDrawer(1);try{closePanel()}catch(e){}if($('tour').classList.contains('on'))closeRoom();pushSp();$('sub').textContent=mode==='cmp'?'השוואת דירות':'על הפרויקט · הסביבה · גלריה';pageMode=mode;page.hidden=false;page.dataset.m=mode;$('spS').scrollTop=0;document.body.classList.add('spg');paintTabs()}
function openCompare(){const L=cmpSel.map(favInfo).filter(x=>x&&x.D).slice(0,3);if(L.length<2)return;openPage('cmp');track('compare_open',{count:L.length});
  const anyP=L.some(x=>x.p),row=(t,fn)=>'<tr><th scope="row">'+t+'</th>'+L.map(x=>'<td>'+fn(x,x.D)+'</td>').join('')+'</tr>';
  $('spI').innerHTML='<div class="sph"><div><span class="eyebrow">מועדפים</span><h2>השוואת דירות</h2></div><button class="sbtn" data-a="back">חזרה למועדפים</button></div>'+
    '<div class="sct" data-n="'+L.length+'"><table><thead><tr><td></td>'+L.map(x=>'<th scope="col"><i style="background-image:url('+esc(x.D.th)+')"></i><b>'+esc(x.D.no)+'</b><span>'+esc(x.D.name)+'</span><small>'+twH(x.t)+'</small>'+(x.D.tw?'<small class="ctw">תכנון: זהה לדירה '+esc(x.D.tw)+'</small>':'')+'</th>').join('')+'</tr></thead><tbody>'+
    row('מצב',x=>'<u class="sst'+stCls(x.s)+'"><i class="dot'+stCls(x.s)+'"></i>'+favStN(x)+(x.demo?' (הדגמה)':'')+'</u>')+(anyP?row('מחיר',x=>x.p?'<bdi>'+money(x.p)+'</bdi>':'לא מוצג'):'')+
    row('חדרים',(x,D)=>esc(D.beds))+row('שטח',(x,D)=>sqm(D.int))+row('מרפסת',(x,D)=>sqm(D.ter))+row('קומה',(x,D)=>x.f+' · בגובה '+D.up+' מ׳')+row('כיוון',(x,D)=>esc(D.face))+row('נוף',(x,D)=>bdi(String(D.view||'').replace('נוף ל','ל')))+
    '<tr><td></td>'+L.map(x=>'<td><button class="sbtn go" data-go="'+esc(x.id)+'">כניסה לדירה</button>'+(x.here?'<button class="sbtn wa" data-wa="'+esc(x.id)+'">'+IC.wa+'שליחה</button>':'')+'</td>').join('')+'</tr></tbody></table></div><p class="sdn">התמונות הן הדמיות להמחשה בלבד.'+(L.some(x=>x.demo)?' הזמינות להדגמה בלבד.':'')+(cfg.site_note?' '+esc(cfg.site_note):'')+'</p>';
  $('spI').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='back'){closePage();openFavs();return}const x=favInfo(b.dataset.go||b.dataset.wa);if(!x)return;if(b.dataset.go)openFav(x);else if(x.here)shareUnit(x.f,x.k,'compare')}}

/* ---------- project page: about, map, gallery ---------- */
/* the project page tells each tower's own facts: types of homes, views by direction (from the homes' own data), map point and pictures */
const LOC={er4:[25.0662,55.1455],er3:[25.0662,55.1445],er2:[25.0649,55.1442],er1:[25.0647,55.1470],west:[25.0652,55.1427]};   /* approximate */
function viewsText(){const by={},items=t=>String(t).split(/,\s*|;\s*|\s+ו-?(?=\S)/).map(x=>x.trim()).filter(Boolean);
  /* every home and penthouse, grouped by the direction its own view text names; each place once per direction (no "JLT; JLT; JLT") */
  Object.keys(UNITS).forEach(k=>{const U=UNITS[k],m=/\(([^)]*)\)/.exec(U.view||''),v=m?m[1]:'';if(!v)return;const d=(/^נוף ל(.+?)\s*\(/.exec(U.view)||[])[1]||U.face;const L=by[d]=by[d]||[];items(v).forEach(x=>{if(!L.includes(x))L.push(x)})});
  let fs=Object.keys(by).sort((a,b)=>cmpI(a.split(' ')[0])-cmpI(b.split(' ')[0]));if(!fs.length)return '';
  /* a direction that only repeats places already named for another direction joins it ("למזרח ולצפון-מזרח – …") */
  const grp=fs.map(f=>({d:[f],L:by[f]}));for(let i=grp.length-1;i>=0;i--){const g=grp[i],o=!/\s/.test(g.d[0])&&grp.find(h=>h!==g&&!/\s/.test(h.d[0])&&g.L.every(x=>h.L.includes(x)));if(o){o.d.push(...g.d);grp.splice(i,1)}}
  const and=x=>/^[A-Za-z0-9]/.test(x)?'ו-'+x:'ו'+x,list=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' '+and(L[L.length-1]);
  return 'הנוף משתנה לפי הכיוון של הדירה: '+grp.map(g=>g.d.map((f,i)=>(i?'ול':'ל')+f).join(' ')+' – '+list(g.L)).join(' · ')+'. באתר אפשר לבחור קומה, לראות את הקומה מלמעלה, להיכנס לכל דירה ולהסתובב בחדרים בתצוגת 360.'}
function towerCfg(){const nm=TWNM,ks=Object.keys(UNITS),R=ks.filter(k=>!UNITS[k].ph),P=ks.filter(k=>UNITS[k].ph),sz=R.map(k=>+UNITS[k].int).filter(isFinite),
  h=Math.round(6+TOP*3.6)+8,a=cfg.about||{},I=p=>window.IP?IP(p):p,vt=viewsText();
  cfg.about=Object.assign({},a,{lead:nm+' הוא מגדל של '+TOP+' קומות בגובה של כ-'+h+' מ׳, עם '+NU+' דירות בקומה'+(P.length?' ושני פנטהאוזים בקומה העליונה (הפנטהאוזים הם הדמיה).':'.'),
    paragraphs:[vt,(a.paragraphs||[])[1]||''].filter(Boolean),
    facts:[['קומות',String(TOP)],['גובה','כ-'+h+' מ׳'],['דירות בקומה',String(NU)],['סוגי דירות',bdText(bdList())]].concat(P.length?[['פנטהאוזים',P.length+' (הדמיה)']]:[]).concat(sz.length?[['שטח דירה',Math.min(...sz)+' עד '+Math.max(...sz)+' מ״ר']]:[])});
  const L=LOC[TWC];if(cfg.location)cfg.location=Object.assign({},cfg.location,L?{lat:L[0],lng:L[1]}:{},{label:nm+' (מיקום משוער)'});
  /* pictures: this tower's own, each picture once */
  const own=k=>{const p=I('img/apt_'+k+'.jpg');return p!=='img/apt_'+k+'.jpg'},cand=ORDER.filter(own).concat(ORDER.filter(k=>!own(k))),seen=new Set(),g=[];
  const add=(src,cap,x)=>{if(seen.has(src))return;seen.add(src);g.push(Object.assign({src,cap},x||{}))};
  add(I('img/home.jpg'),'המגדל מהחזית');add(I('img/arrival.jpg'),'רחבת הכניסה');add(I('img/floor.jpg'),'קומה שלמה מלמעלה');
  [cand[0],cand[Math.floor(cand.length/2)]].forEach(k=>{if(k)add(I('img/apt_'+k+'.jpg'),'דירה '+k+' · '+UNITS[k].name)});
  if(P.length){if(window.BD)add(I('img/apt_PA.jpg'),'הפנטהאוזים · '+UNITS.PA.name+' ו'+UNITS.PB.name);
    else add(I('img/floor_ph.jpg'),'קומת הפנטהאוזים')}
  /* each tower's own film, also where a floor click has no flight (D.FLY=0) */g.push({src:window.BD&&!/^fly\/\w+\//.test(I('fly/floor.mp4'))?'fly/'+TWC+'/floor.mp4?v=61':I('fly/floor.mp4'),type:'video',poster:(TWC==='er4'?'img/':'img/'+TWC+'/')+'fly_poster.jpg',cap:'סרטון: טיסה אל הקומה'});/* a frame of the film, not the floor picture next to it */cfg.gallery=g}
/* tower 4 (the settings file holds its texts): the views line also comes from the homes' data, so it can never disagree with them */
function er4Cfg(){const a=cfg.about||{},vt=viewsText();if(vt&&a.paragraphs&&a.paragraphs.length)cfg.about=Object.assign({},a,{paragraphs:[vt].concat(a.paragraphs.slice(1))})}
let mapObj=null,leafP=null;
function leaflet(){if(leafP)return leafP;leafP=new Promise((ok,no)=>{const c=document.createElement('link');c.rel='stylesheet';c.href='vendor/leaflet/leaflet.css';document.head.appendChild(c);
  const s=document.createElement('script');s.src='vendor/leaflet/leaflet.js';s.onload=()=>ok(window.L);s.onerror=()=>{leafP=null;no()};document.head.appendChild(s)});return leafP}
function openProject(){openPage('proj');track('project_open',{});const a=cfg.about||{},g=cfg.gallery||[],poi=cfg.poi||[];
  $('spI').innerHTML='<div class="spa"><div><span class="eyebrow">'+esc(a.eyebrow||'על הפרויקט')+'</span><h2>'+esc(a.title||cfg.name)+'</h2><p class="spl">'+esc(a.lead||'')+'</p>'+(a.paragraphs||[]).map(p=>'<p>'+esc(p)+'</p>').join('')+
    '<div class="sac row"><button class="sbtn go" data-a="find">חיפוש דירה</button><button class="sbtn" data-a="talk">'+IC.wa+'דברו איתנו בוואטסאפ</button>'+(cfg.drone&&cfg.drone.key?'<button class="sbtn" data-a="drone">מבט רחפן ⁦360°⁩</button>':'')+'</div></div>'+
    '<ul class="spf">'+(a.facts||[]).map(x=>'<li><b>'+esc(x[1])+'</b><span>'+esc(x[0])+'</span></li>').join('')+'</ul></div>'+
    '<h3>הסביבה</h3><div class="spm"><div class="smap" id="sMap" dir="ltr"><p class="sem">טוען את המפה…</p></div><ol class="spo" id="sPoi">'+poi.map((p,i)=>'<li><button data-i="'+i+'"><b>'+(i+1)+'</b><span>'+esc(p.name)+'</span><em>'+esc(p.type||'')+'</em></button></li>').join('')+'</ol></div>'+(cfg.poi_note&&!S.poiLive?'<p class="sdn">'+esc(cfg.poi_note)+'</p>':'')+
    (g.length?'<h3>גלריה</h3><div class="sgl" id="sGl">'+g.map((x,i)=>'<button data-i="'+i+'" aria-label="'+esc(x.cap||'תמונה')+'"><i style="background-image:url('+esc(x.type==='video'?(x.poster||''):x.src)+')"></i>'+(x.type==='video'?'<u class="spv">▶</u>':'')+'<span>'+esc(x.cap||'')+'</span></button>').join('')+'</div><p class="sdn">התמונות והסרטונים הם הדמיות להמחשה בלבד.</p>':'')+'<p class="sdn sft">'+esc(cfg.site_note||'')+(gaId()&&!kiosk?' <button class="slk" data-a="ck">הגדרות עוגיות</button>':'')+'</p>';
  $('spI').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset.a;if(x==='find'){closePage();openList()}else if(x==='talk')wa('שלום, אשמח לקבל פרטים על '+cfg.name+'.\n'+link(''),true,'project');else if(x==='drone')openDrone();else if(x==='ck')consent(1);
    else if(b.closest('#sGl'))openLb(+b.dataset.i);else if(b.closest('#sPoi')&&mapObj){const m=mapObj.marks[+b.dataset.i];if(m){mapObj.map.flyTo(m.getLatLng(),14,{duration:.6});m.openPopup()}}};
  mapObj=null;const loc=cfg.location;if(!loc){$('sMap').innerHTML='<p class="sem">לא הוגדר מיקום לפרויקט.</p>';return}
  leaflet().then(L=>{if(pageMode!=='proj'||!$('sMap'))return;$('sMap').textContent='';
    const map=L.map('sMap',{scrollWheelZoom:false,attributionControl:true,zoomControl:false}).setView([loc.lat,loc.lng],loc.zoom||13);L.control.zoom({zoomInTitle:'הגדלה',zoomOutTitle:'הקטנה'}).addTo(map);map.attributionControl.setPrefix(false);
    L.tileLayer(cfg.tiles||'https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:cfg.tiles_credit||'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);
    const pin=(h,c,o)=>{o=o||[0,0];return L.divIcon({className:'spin '+c,html:h,iconSize:[28,28],iconAnchor:[14-o[0],14-o[1]],popupAnchor:[o[0],o[1]-14]})};
    L.marker([loc.lat,loc.lng],{icon:pin('★','me'),zIndexOffset:500}).addTo(map).bindPopup('<div dir="rtl"><b>'+esc(loc.label||cfg.name)+'</b></div>',{closeButton:false});
    const marks=poi.map((p,i)=>L.marker([p.lat,p.lng],{icon:pin(String(i+1),'')}).addTo(map).bindPopup('<div dir="rtl"><b>'+esc(p.name)+'</b><br>'+esc(p.type||'')+'</div>',{closeButton:false}));
    /* points close to each other (or to the star) are moved apart on the screen, so every marker can be seen and clicked */
    const spread=()=>{const D=31,st=map.latLngToContainerPoint([loc.lat,loc.lng]),placed=[st];marks.forEach((m,i)=>{const p0=map.latLngToContainerPoint(m.getLatLng()),a0=Math.atan2(p0.y-st.y,p0.x-st.x);let x=p0.x,y=p0.y;
      /* the nearest free spot: rings around the true point, starting on the side away from the star */
      search:for(let r=0;r<=D*4;r+=D/2)for(let j=0;j<(r?16:1);j++){const a=a0+(j%2?1:-1)*Math.ceil(j/2)*Math.PI/8,cx=p0.x+r*Math.cos(a),cy=p0.y+r*Math.sin(a);if(placed.every(q=>Math.hypot(q.x-cx,q.y-cy)>=D)){x=cx;y=cy;break search}}
      placed.push({x,y});m.setIcon(pin(String(i+1),'',[Math.round(x-p0.x),Math.round(y-p0.y)]))})};
    map.on('zoomend',spread);
    if(poi.length)map.fitBounds(L.latLngBounds(poi.map(p=>[p.lat,p.lng]).concat([[loc.lat,loc.lng]])).pad(.12));spread();
    mapObj={map,marks};setTimeout(()=>{map.invalidateSize();spread()},60)}).catch(()=>{if($('sMap'))$('sMap').innerHTML='<p class="sem">לא הצלחנו לטעון את המפה.</p>'})}

/* gallery viewer */
let lb,lbI=0;
function openLb(i){const g=cfg.gallery||[];if(!g.length)return;if(!lb){lb=el('div','slb');lb.id='sLb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','גלריה');
    lb.innerHTML='<button class="sx" data-a="x" aria-label="סגירה">'+IC.x+'</button><button class="snv p" data-a="p" aria-label="הקודם"><svg viewBox="0 0 10 10" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 1l4 4-4 4"/></svg></button><div class="slm" id="sLm"></div><button class="snv n" data-a="n" aria-label="הבא"><svg viewBox="0 0 10 10" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 1L3 5l4 4"/></svg></button><p id="sLc"></p>';
    lb.onclick=e=>{const a=e.target.closest('[data-a]');if(a){const x=a.dataset.a;if(x==='x')closeLb();else showLb(lbI+(x==='n'?1:-1));return}if(e.target===lb)closeLb()};document.body.appendChild(lb)}
  pushSp();lb.hidden=false;showLb(i);lb.querySelector('.sx').focus()}
function showLb(i){const g=cfg.gallery||[];lbI=(i+g.length)%g.length;const x=g[lbI];$('sLm').innerHTML=x.type==='video'?'<video src="'+esc(x.src)+'" poster="'+esc(x.poster||'')+'" controls autoplay muted playsinline></video>':'<img src="'+esc(x.src)+'" alt="'+esc(x.cap||'')+'">';
  $('sLc').textContent=(x.cap||'')+' · הדמיה להמחשה בלבד · '+(lbI+1)+' מתוך '+g.length;track('gallery_view',{item:x.src})}
function closeLb(){if(lb&&!lb.hidden){lb.hidden=true;$('sLm').textContent=''}}

/* ---------- 360 view with clickable markers (ready for a real drone panorama: project.json "drone") ---------- */
let droneRaf=0,droneEls=[];
function openDrone(){const d=cfg.drone;if(!d||!d.key)return;closeAll();room='drone';cur.d=loadTex(d.key);cur.n=d.night?loadTex(d.night):cur.d;
  $('rCap').textContent=cfg.name+' · מבט מלמעלה';$('rName').textContent=d.title||'מבט רחפן';$('rSub').textContent=d.sub||'גררו כדי להסתובב · לחצו על סימון כדי להיכנס';
  const T=$('tour');T.classList.add('lob','drn','on');win=0;yaw=d.yaw||0;pitch=d.pitch||0;auto=false;document.body.classList.add('tour');cancelAnimationFrame(raf);loop();
  droneEls.forEach(e=>e.remove());droneEls=(d.hotspots||[]).map(h=>{const b=el('button','sdh2');b.textContent=h.label||'';b.onclick=()=>{closeRoom();if(/^#/.test(h.go||''))location.hash=h.go;else if(/^https:\/\//.test(h.go||''))location.href=h.go};cv.parentNode.appendChild(b);return b});
  cancelAnimationFrame(droneRaf);const tick=()=>{if(!T.classList.contains('on')||room!=='drone'){droneEls.forEach(e=>e.remove());droneEls=[];T.classList.remove('drn');return}droneRaf=requestAnimationFrame(tick);
    const W=cv.clientWidth,H=cv.clientHeight,asp=W/H,cp=Math.cos(pitch),f=[Math.sin(yaw)*cp,Math.cos(yaw)*cp,Math.sin(pitch)],r=[Math.cos(yaw),-Math.sin(yaw),0],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
    (d.hotspots||[]).forEach((h,i)=>{const cl=Math.cos(h.pitch||0),v=[Math.sin(h.yaw)*cl,Math.cos(h.yaw)*cl,Math.sin(h.pitch||0)],z=v[0]*f[0]+v[1]*f[1]+v[2]*f[2],e=droneEls[i];if(!e)return;
      if(z<=.05){e.style.display='none';return}const x=(v[0]*r[0]+v[1]*r[1])/z/(TANF*asp),y=(v[0]*u[0]+v[1]*u[1]+v[2]*u[2])/z/TANF;
      if(Math.abs(x)>1.05||Math.abs(y)>1.05){e.style.display='none';return}e.style.display='';e.style.left=(x+1)/2*W+'px';e.style.top=(1-y)/2*H+'px'})};tick();track('pano_open',{room:'drone'});$('rClose').focus()}
S.openDrone=openDrone;

/* ---------- leads ---------- */
S.lead=function(form,msg){const n=form.n.value.trim(),p=form.p.value.trim(),btn=form.querySelector('.go');
  if(!n){msg.textContent='נא למלא שם.';form.n.focus();return}if(!/^[0-9+()\-\s]{7,20}$/.test(p)||p.replace(/\D/g,'').length<7){msg.textContent='נא למלא מספר טלפון תקין.';form.p.focus();return}
  if(!form.c.checked){msg.textContent='כדי שנוכל לחזור אליכם צריך לסמן את האישור.';form.c.focus();return}
  const inU=where==='apt'&&!pageMode,inF=!pageMode&&(inU||where==='flr'),dist=where==='dist'||where==='bld'||/^#site-/.test(location.hash),ctx=$('dlgCtx').textContent.replace(/[\u2066-\u2069]/g,'').trim(),
    cL=pageMode==='cmp'?cmpSel.map(favInfo).filter(x=>x&&x.D).slice(0,3):[],cT=[...new Set(cL.map(x=>TWN[x.t]))],
    d={name:n.slice(0,80),phone:p,consent:true,tower:cL.length?(cT.length===1?cT[0]:'Serenia District'):dist?'':TWNM,unit:inU?TWS[TWC]+' · '+no(floor,unit):'',floor:inF?floor:'',context:(cL.length||dist||/Residence|Serenia/.test(ctx)?ctx:TWNM+' · '+ctx).slice(0,160),agent:agent,path:(location.pathname+location.search+location.hash).slice(0,200),utm:utm,favs:favs.slice(0,30).join(','),hp:form.w.value};
  const done=mode=>{track('lead_submit',{mode,unit:d.unit,floor:String(d.floor)});form.reset()};
  if(form.w.value){msg.textContent='תודה! הפרטים התקבלו.';form.reset();return}
  if(!cfg.backend_url){msg.textContent='מצב הדגמה: הפרטים לא נשלחו.';done('demo');return}
  msg.textContent='שולחים…';btn.disabled=true;
  fetch(cfg.backend_url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d),redirect:'follow'}).then(r=>r.json()).then(r=>{btn.disabled=false;
    if(r&&r.ok){msg.textContent='תודה! הפרטים התקבלו ונחזור אליכם בהקדם.';done('live')}else if(r&&r.error==='rate')msg.textContent='שלחתם כבר הרבה פניות בשעה האחרונה, ולכן הפנייה הזו לא נשמרה. כתבו לנו בוואטסאפ ונחזור אליכם.';else msg.textContent='לא הצלחנו לשלוח את הפרטים. נסו שוב, או כתבו לנו בוואטסאפ.'})
   .catch(()=>{btn.disabled=false;msg.textContent='לא הצלחנו לשלוח את הפרטים. בדקו את החיבור ונסו שוב, או כתבו לנו בוואטסאפ.'})};

/* ---------- live data ---------- */
function useCfg(c){c=c&&typeof c==='object'?c:{};['sales_whatsapp','ga4_id','privacy_url'].forEach(k=>{if(typeof c[k]==='string'&&c[k])cfg[k]=c[k].slice(0,300)});paintCfg();consent()}
function applyInv(d){const units=filled(cleanInv(pick(d))),ts=+(d&&d.ts);if(!d||d.ok!==true||!isFinite(ts)||ts<=0)throw new Error('bad answer');
  if(!(S.fresh&&ts<S.ts)){keepAll(d);if(drawerMode==='favs')renderFavs()}
  if(!units){if(S.live){S.live=false;S.inv={};S._sig='';refreshUI()}return}   /* the sheet has no tab for this tower yet: stay on demo */
  if(S.fresh&&ts<S.ts)return;                                   /* an older answer that arrived late */
  const sig=JSON.stringify(units),ch=!S.live||sig!==S._sig||!S.fresh;S._sig=sig;S.inv=units;S.live=true;S.ts=ts;S.fresh=true;
  const c=d.config&&typeof d.config==='object'?{sales_whatsapp:d.config.sales_whatsapp,ga4_id:d.config.ga4_id,privacy_url:d.config.privacy_url}:{};
  LS.set('er4_inv',{url:cfg.backend_url,ts,units:d.units,towers:d.towers,config:c});useCfg(c);
  if(Array.isArray(d.poi)){const P=d.poi.filter(p=>p&&typeof p.name==='string'&&p.name&&isFinite(p.lat)&&isFinite(p.lng)).slice(0,40).map(p=>({name:p.name.slice(0,80),type:String(p.type||'').slice(0,80),lat:+p.lat,lng:+p.lng}));if(P.length){cfg.poi=P;S.poiLive=true}}
  if(ch)refreshUI()}
let pulling=false;
function pull(){if(!cfg.backend_url||document.hidden||pulling)return Promise.resolve();pulling=true;const ac=window.AbortController?new AbortController():null,t=setTimeout(()=>ac&&ac.abort(),20000);
  return fetch(cfg.backend_url,{cache:'no-store',redirect:'follow',signal:ac?ac.signal:undefined}).then(r=>r.json()).then(applyInv).catch(e=>{S.err=String(e);if(S.fresh){S.fresh=false;renderList()}}).then(()=>{clearTimeout(t);pulling=false})}
S.pull=pull;
function refreshUI(){document.body.classList.toggle('live',S.live);if($('tour').classList.contains('on')){S._dirty=true;return}S._dirty=false;
  try{const f0=floor,po=$('panel').classList.contains('open');if(shownF){setFloor(shownF);floor=f0;if(po)$('panel').classList.add('open')}
  for(let f=1;f<=TOP;f++)if(f!==PHT)rects[f].setAttribute('aria-label','קומה '+f+', '+free(f)+' דירות פנויות מתוך '+NU);
  if(where==='home'&&!busy)window.pick(floor);else if((where==='apt'||where==='flr')&&!pageMode){if(where==='apt'&&!UNITS[unit].ph){const li=$('asL').lastChild;if(li&&li.lastChild)li.lastChild.textContent=stT(floor,unit)}show(where)}}catch(e){}
  if(drawerMode==='list'){const hp=allUnits().some(u=>S.price(u.f,u.k));if(hp!==listP){const y=$('sdB').scrollTop;openList();$('sdB').scrollTop=y}else renderList()}
  paintMatch();if(drawerMode==='unit'&&where==='apt'&&cardSig!==fk(floor,unit)+stat(floor,unit)+S.price(floor,unit)+S.live){const y=$('sdB').scrollTop,o=[...$('sdB').querySelectorAll('details')].map(x=>x.open);openCard();$('sdB').querySelectorAll('details').forEach((x,i)=>{x.open=!!o[i]});$('sdB').scrollTop=y}
  if(drawerMode==='favs')renderFavs();if(pageMode==='cmp'){const y=$('spS').scrollTop;openCompare();$('spS').scrollTop=y}}
function paintCfg(){const demo=!cfg.backend_url,n=$('dlgNote'),p=$('dlgPriv');if(n)n.textContent='השאירו פרטים ונחזור אליכם לתיאום ביקור.'+(cfg.site_note?' '+cfg.site_note+'.':'')+(demo?' מצב הדגמה: שום דבר לא נשלח.':'');
  if(p){p.textContent='הפרטים נמסרים לצוות המכירות של הפרויקט בלבד, כדי לחזור אליכם. ';if(/^https:\/\/|^[\w-]+\.html$/.test(cfg.privacy_url||'')){const a=el('a');a.href=cfg.privacy_url;a.target='_blank';a.rel='noopener';a.textContent='מדיניות הפרטיות';p.appendChild(a)}}}

/* ---------- header: two more tabs and the favourites button ---------- */
let tFind,tProj;
function paintTabs(){if(!tFind)return;const l=drawerMode==='list',p=pageMode==='proj';tFind.setAttribute('aria-selected',String(l));tProj.setAttribute('aria-selected',String(p));
  if(l||p)['tRes','tPh','tArr'].forEach(i=>$(i).setAttribute('aria-selected','false'));else if(!drawerMode&&!pageMode&&where&&where!=='fly'){const d=where==='apt'||where==='flr';$('tRes').setAttribute('aria-selected',String(where==='home'&&floor!==PHT||(d&&floor!==PHT)));$('tPh').setAttribute('aria-selected',String((d||where==='home')&&floor===PHT));$('tArr').setAttribute('aria-selected',String(where==='arr'))}}
function mkHeader(){const tabs=document.querySelector('.tabs');
  tFind=el('button');tFind.id='tFind';tFind.setAttribute('role','tab');tFind.textContent='חיפוש דירה';tFind.onclick=()=>{if(drawerMode==='list'){closeDrawer();return}openList()};
  tProj=el('button');tProj.id='tProj';tProj.setAttribute('role','tab');tProj.textContent='הפרויקט';tProj.onclick=()=>{if(pageMode==='proj'){closePage();return}if(where==='fly'||busy)goHome();openProject()};
  tabs.appendChild(tFind);tabs.appendChild(tProj);paintTabs();
  ['tRes','tPh','tArr'].forEach(i=>$(i).addEventListener('click',closeAll,true));
  const w=el('div','shx'),b=el('button','sfb');b.id='sFavBtn';b.innerHTML=IC.heart+'<b></b>';b.onclick=()=>{if(drawerMode==='favs')closeDrawer();else openFavs()};
  const cta=$('book');cta.parentNode.insertBefore(w,cta);w.appendChild(b);w.appendChild(cta);
  cta.addEventListener('click',()=>{if(pageMode==='cmp'){const L=cmpSel.map(favInfo).filter(x=>x&&x.D).slice(0,3);if(L.length){$('dlgCtx').textContent='השוואה · '+L.map(x=>x.D.no+' ב-\u2066'+String(TWN[x.t]||TWS[x.t]).replace(/ /g,'\u00a0')+'\u2069').join(' · ');return}}if(pageMode)$('dlgCtx').textContent=cfg.name});
  new MutationObserver(()=>{if(dlg.open)pushSp();else if(!drawerMode&&!pageMode)dropSp()}).observe(dlg,{attributes:true,attributeFilter:['open']});
  $('pill').addEventListener('click',()=>closeDrawer(),true)}

/* ---------- what the visitor looks at (for analytics, the unit bar and the filter marks) ---------- */
let lastSeen='';
function seen(){if(pageMode)return;const key=where+'|'+floor+'|'+(where==='apt'?unit:'');paintBar();paintTabs();paintChip();if(key===lastSeen)return;lastSeen=key;
  if(fActive())paintMatch();
  if(where==='flr')track('floor_open',{floor:String(floor)});
  else if(where==='apt'){track('unit_open',{unit:no(floor,unit),floor:String(floor),unit_type:unit,status:stat(floor,unit)});if(drawerMode==='unit')openCard()}
  if(where!=='apt'&&drawerMode==='unit')closeDrawer()}

/* ---------- sales-office screen: ?kiosk=1 ---------- */
function mkKiosk(){document.body.classList.add('kiosk');const root=document.documentElement,bump=()=>{const z=parseFloat(root.style.getPropertyValue('--z'))||1;root.style.setProperty('--z',Math.min(1.6,z*1.15).toFixed(3))};bump();addEventListener('resize',bump);
  let t=0,fs=0;const home=()=>{closeAll();if(dlg.open)dlg.close();if($('tour').classList.contains('on'))closeRoom();{const q=$('sQr');if(q)q.hidden=true}try{closePanel()}catch(e){}favs=[];cmpSel=[];cmpInit=false;fReset();paintFav();paintMatch();if(mixv)setMix(0);goHome(15)};
  const arm=()=>{clearTimeout(t);t=setTimeout(home,Math.min(3600,Math.max(3,+qs.get('idle')||120))*1000)};
  ['pointerdown','pointermove','keydown','wheel','touchstart'].forEach(e=>addEventListener(e,arm,{passive:true,capture:true}));arm();
  addEventListener('pointerdown',()=>{if(fs||document.fullscreenElement)return;fs=1;const r=root.requestFullscreen||root.webkitRequestFullscreen;if(r)try{const p=r.call(root);if(p&&p.catch)p.catch(()=>{})}catch(e){}},true)}

/* ---------- start ---------- */
function init(){
  mkDrawer();mkPage();mkHeader();
  mkBar(document.body,'fix');const sh=document.querySelector('#aptSide .sh');if(sh){const h=el('div');sh.parentNode.insertBefore(h,sh.nextSibling);mkBar(h,'ins')}
  /* favourites sent in a link (?fav=15-04,12-07) are added and opened */
  const inc=(qs.get('fav')||'').split(',').map(x=>/^\d/.test(x)?TWC+':'+x:x).map(parseQ).filter(Boolean).map(u=>u.t+':'+u.f+'-'+u.k);favs=favs.filter(x=>parseQ(x));
  if(inc.length){inc.forEach(x=>{if(!favs.includes(x)&&favs.length<30)favs.push(x)});saveFav();cmpSel=inc.filter(x=>favs.includes(x)).slice(0,3);cmpInit=true;
    try{const u=new URL(location.href);u.searchParams.delete('fav');history.replaceState(history.state,'',u)}catch(e){}}
  /* this tower's saved homes: refresh the copy of their facts that the other towers' pages show */
  favs.forEach(x=>{const q=parseQ(x);if(q&&q.t===TWC)favD[x]=snap(q.f,q.k)});saveFav();
  paintFav();fReset();document.body.classList.toggle('live',S.live);
  new MutationObserver(seen).observe($('sub'),{childList:true,characterData:true,subtree:true});seen();
  new MutationObserver(()=>{const on=$('tour').classList.contains('on');if(on&&!S._t&&room!=='drone')track('pano_open',{room:room,unit:room==='lobby'?'lobby':no(floor,unit)});if(!on&&S._t&&S._dirty)setTimeout(refreshUI,0);S._t=on}).observe($('tour'),{attributes:true,attributeFilter:['class']});
  $('dnRange').addEventListener('change',e=>track('daynight_toggle',{value:String(e.target.value)}));
  addEventListener('keydown',e=>{if(e.key!=='Escape'||dlg.open)return;if(lb&&!lb.hidden){closeLb();e.stopImmediatePropagation()}else if(!$('tour').classList.contains('on')&&(drawerMode||pageMode)){closeAll()}else return},true);
  addEventListener('keydown',e=>{if(!lb||lb.hidden)return;if(e.key==='ArrowLeft')showLb(lbI+1);else if(e.key==='ArrowRight')showLb(lbI-1)});
  addEventListener('popstate',()=>{if(S.spBack){setTimeout(flushQ,0);return}try{if(dlg.open)dlg.close()}catch(e){}closeLb();closeDrawer(1);closePage(1);
    const st=history.state;if(st&&st.sl){try{history.replaceState({sp:1},'')}catch(e){}openList();const y=+st.y||0;$('sdB').scrollTop=y;requestAnimationFrame(()=>{if(drawerMode==='list')$('sdB').scrollTop=y})}});
  if(kiosk)mkKiosk();
  fetch('project.json?v=8',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({})).then(j=>{Object.assign(cfg,j||{});if(window.BLD==='er3'){cfg.name='East Residence 3';const q={};for(const k in cfg.pdf||{})q[k]=String(cfg.pdf[k]).replace('ER4-','ER3-');cfg.pdf=q}if(window.BD){cfg.name=BLDN;const q={};Object.keys(UNITS).forEach(k=>{q[k]='pdf/'+BLD.toUpperCase()+'-'+k+'.pdf'});cfg.pdf=q}if(window.BLD&&BLD!=='er4')towerCfg();else er4Cfg();const o=qs.get('backend');if(o&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(o))cfg.backend_url=o;   /* local testing only */
    if(S.live&&(!cfg.backend_url||!cache||cache.url!==cfg.backend_url)){S.live=false;S.inv={};S._sig='';refreshUI()}else if(S.live&&cache)useCfg(cache.config);
    paintCfg();consent();if(inc.length)openFavs();
    if(cfg.backend_url){pull();setInterval(pull,Math.max(20,+cfg.poll_seconds||60)*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()})}})}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',init);else init();
})();
