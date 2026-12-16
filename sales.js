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

/* ---------- availability (used by the page's own code through SALES.status) ---------- */
const cache=LS.get('er4_inv');
if(cache&&cache.units&&cache.url){S.inv=cache.units;S.live=true;S.ts=cache.ts||0}
S.status=(f,k)=>{if(!S.live)return null;const u=S.inv[f+'-'+k];return u&&u.s||'free'};
S.price=(f,k)=>{const u=S.live&&S.inv[f+'-'+k];return u&&u.p>0?u.p:0};

/* ---------- who brought the visitor: ?agent=<id> and utm_* ---------- */
const okId=/^[A-Za-z0-9_-]{1,32}$/;
let agent=qs.get('agent')||'';
if(okId.test(agent))LS.set('er4_agent',{id:agent,t:Date.now()});else{const a=LS.get('er4_agent');agent=a&&okId.test(a.id)&&Date.now()-a.t<30*864e5?a.id:''}
let utm={};try{utm=JSON.parse(sessionStorage.getItem('er4_utm'))||{}}catch(e){}
['source','medium','campaign','term','content'].forEach(k=>{const v=qs.get('utm_'+k);if(v)utm[k]=v.slice(0,80)});
try{sessionStorage.setItem('er4_utm',JSON.stringify(utm))}catch(e){}
const kiosk=qs.get('kiosk')==='1';
S.agent=agent;S.kiosk=kiosk;

function link(hash,favs){const p=new URLSearchParams();if(agent)p.set('agent',agent);if(favs&&favs.length)p.set('fav',favs.join(','));const q=p.toString();return location.origin+location.pathname+(q?'?'+q:'')+(hash||'')}
S.link=link;

/* ---------- analytics: nothing is loaded before the visitor agrees ---------- */
let gaOn=false,gaQ=[];
const gaId=()=>/^G-[A-Z0-9]{6,12}$/.test(cfg.ga4_id||'')&&!/^G-X+$/.test(cfg.ga4_id)?cfg.ga4_id:'';
function track(name,params){const p=Object.assign({},params||{});if(agent)p.agent=agent;S.log.push({name,params:p,t:Date.now()});if(S.log.length>200)S.log.shift();
  if(gaOn)window.gtag('event',name,p);else if(gaQ.length<50)gaQ.push([name,p])}
S.track=track;
function loadGA(){const id=gaId();if(!id||gaOn||kiosk)return;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
  window.gtag('js',new Date());window.gtag('config',id,{anonymize_ip:true});
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(s);
  gaOn=true;gaQ.splice(0).forEach(([n,p])=>window.gtag('event',n,p))}
function consent(){const id=gaId();if(!id||kiosk)return;const c=LS.get('er4_consent');if(c==='yes'){loadGA();return}if(c==='no'){gaQ.length=0;return}
  if(document.getElementById('sCk'))return;
  const b=el('div','sck');b.id='sCk';b.setAttribute('role','dialog');b.setAttribute('aria-label','עוגיות');
  b.innerHTML='<p>האתר משתמש ב-Google Analytics כדי להבין אילו דירות מעניינות את הגולשים. המדידה מתחילה רק אחרי אישור.</p><div><button class="sbtn" data-a="no">לא תודה</button><button class="sbtn go" data-a="yes">אישור</button></div>';
  b.onclick=e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;LS.set('er4_consent',a);b.remove();if(a==='yes')loadGA();else gaQ.length=0};
  document.body.appendChild(b)}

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
const nb=k=>UNITS[k].ph?3:/^חדר שינה אחד/.test(UNITS[k].sh)?1:parseInt(UNITS[k].sh,10)||2;
const title=(f,k)=>(UNITS[k].ph?'':'דירה ')+no(f,k);
const fk=(f,k)=>f+'-'+k;
const parseFk=s=>{const m=/^(\d{1,2})-(\w{1,4})$/.exec(s||'');if(!m)return null;const f=+m[1];return f>=1&&f<=TOP&&keys(f).includes(m[2])?{f,k:m[2]}:null};
function allUnits(){const a=[];for(let f=TOP;f>=1;f--)lkeys(f).forEach(k=>a.push({f,k}));return a}
const stCls=s=>s==='free'?'':' '+s;

/* ---------- WhatsApp ---------- */
function uText(f,k){const u=UNITS[k],p=S.price(f,k);return title(f,k)+' · '+u.name+' · '+cfg.name+'\n'+u.beds+' · '+u.int+' מ״ר + מרפסת '+u.ter+' מ״ר\n'+u.view+(p?'\nמחיר: '+money(p):'')}
function wa(text,toSales,src){const num=String(cfg.sales_whatsapp||'').replace(/\D/g,'');
  if(toSales&&!num)toast('עוד לא הוגדר מספר וואטסאפ של המכירות. אפשר לבחור איש קשר.');
  track('whatsapp_click',{kind:toSales?'talk':'share',source:src||''});
  window.open('https://wa.me/'+(toSales&&num?num:'')+'?text='+encodeURIComponent(text),'_blank','noopener')}
const shareUnit=(f,k,src)=>wa(uText(f,k)+'\n\nלצפייה בדירה ובסיור 360:\n'+link('#f'+f+'-'+k),false,src);
const talkUnit=(f,k,src)=>wa('שלום, אשמח לקבל פרטים על '+title(f,k)+' ב-'+cfg.name+'.\n'+link('#f'+f+'-'+k),true,src);

/* ---------- favourites ---------- */
let favs=(LS.get('er4_fav')||[]).filter(x=>typeof x==='string').slice(0,30),cmpSel=[];
const isFav=(f,k)=>favs.includes(fk(f,k));
function toggleFav(f,k){const id=fk(f,k),i=favs.indexOf(id);if(i>=0)favs.splice(i,1);else{if(favs.length>=30){toast('אפשר לשמור עד 30 דירות.');return}favs.push(id);track('favourite_add',{unit:no(f,k)})}
  cmpSel=cmpSel.filter(x=>favs.includes(x));LS.set('er4_fav',favs);paintFav()}
function paintFav(){const n=favs.length,b=document.getElementById('sFavBtn');if(b){b.classList.toggle('has',n>0);b.querySelector('b').textContent=n||'';b.setAttribute('aria-label','הדירות ששמרתי'+(n?' ('+n+')':''))}
  document.querySelectorAll('[data-fav]').forEach(e=>{const on=favs.includes(e.dataset.fav);e.classList.toggle('on',on);e.setAttribute('aria-pressed',String(on))});
  paintBar();if(drawerMode==='favs')renderFavs()}

/* ---------- drawer (list, unit card, favourites) ---------- */
let drawer,drawerMode='',page,pageMode='';
function mkDrawer(){drawer=el('aside','sdr');drawer.id='sDrawer';drawer.hidden=true;drawer.innerHTML='<div class="sdh"><div><span class="eyebrow" id="sdE"></span><h2 id="sdT"></h2></div><button class="sx" id="sdX" aria-label="סגירה">'+IC.x+'</button></div><div class="sdb" id="sdB"></div>';
  document.body.appendChild(drawer);drawer.querySelector('#sdX').onclick=closeDrawer}
function openDrawer(mode,e,t){closePage();try{closePanel()}catch(x){}drawerMode=mode;drawer.hidden=false;drawer.dataset.m=mode;document.body.classList.add('sdo');document.getElementById('sdE').textContent=e;document.getElementById('sdT').textContent=t;paintTabs();drawer.querySelector('#sdX').focus({preventScroll:true})}
function closeDrawer(){if(!drawer||drawer.hidden)return;drawer.hidden=true;drawerMode='';document.body.classList.remove('sdo');paintTabs()}
function closePage(){if(!page||page.hidden)return;page.hidden=true;pageMode='';document.body.classList.remove('spg');paintTabs()}
function closeAll(){closeLb();closeDrawer();closePage()}
S.closeAll=closeAll;

/* ---------- go to a unit / floor from anywhere ---------- */
function goUnit(f,k){closeAll();stopFly();busy=0;clearTimeout(busyT);closePanel();floor=f;setFloor(f);unit=k;setApt(k);openApt()}
function goHome(f){stopFly();busy=0;clearTimeout(busyT);if(where!=='home'){$('homeStage').classList.remove('dive','in');$('home').classList.remove('hold','snap');show('home')}pick(f||(floor===TOP?15:floor))}

/* ---------- all residences: list + filters ---------- */
const F={st:new Set(),bd:new Set(),fc:new Set(),f0:1,f1:0,sz:0,pm:0,sort:'fd'};
const fActive=()=>F.st.size||F.bd.size||F.fc.size||F.f0>1||F.f1<TOP||F.sz>0||F.pm>0;
function fReset(){F.st.clear();F.bd.clear();F.fc.clear();F.f0=1;F.f1=TOP;F.sz=0;F.pm=0}
const match=u=>{const U=UNITS[u.k];if(F.st.size&&!F.st.has(stat(u.f,u.k)))return false;if(F.bd.size&&!F.bd.has(nb(u.k)))return false;if(F.fc.size&&!F.fc.has(U.face))return false;
  if(u.f<F.f0||u.f>F.f1)return false;if(F.sz&&U.int<F.sz)return false;if(F.pm){const p=S.price(u.f,u.k);if(!p||p>F.pm)return false}return true};
function results(){const r=allUnits().filter(match),s=F.sort;
  r.sort((a,b)=>s==='fa'?a.f-b.f||a.k.localeCompare(b.k):s==='sz'?UNITS[b.k].int-UNITS[a.k].int||b.f-a.f:s==='pa'?(S.price(a.f,a.k)||9e15)-(S.price(b.f,b.k)||9e15)||b.f-a.f:b.f-a.f||a.k.localeCompare(b.k));return r}
const chips=(name,items)=>'<div class="sch" data-g="'+name+'">'+items.map(([v,t])=>'<button data-v="'+v+'" aria-pressed="false">'+t+'</button>').join('')+'</div>';
function openList(){goHome();const prices=allUnits().map(u=>S.price(u.f,u.k)).filter(Boolean);
  openDrawer('list','כל הדירות בבניין','חיפוש דירה');
  const faces=[...new Set(allUnits().map(u=>UNITS[u.k].face))],fo=[];for(let f=1;f<=TOP;f++)fo.push(f);
  const szs=[0,70,100,120,130,300];
  let pmH='';if(prices.length){const mx=Math.max(...prices),mn=Math.min(...prices),st=[];for(let i=1;i<=5;i++)st.push(Math.ceil((mn+(mx-mn)*i/5)/50000)*50000);
    pmH='<label class="sfl"><span>מחיר עד</span><select id="sfPm"><option value="0">כל מחיר</option>'+[...new Set(st)].map(v=>'<option value="'+v+'">'+money(v)+'</option>').join('')+'</select></label>'}
  $('sdB').innerHTML='<div class="sfs"><div class="sfr"><span>מצב</span>'+chips('st',[['free','פנויה'],['hold','שמורה'],['sold','נמכרה']])+'</div>'+
    '<div class="sfr"><span>חדרי שינה</span>'+chips('bd',[[1,'1'],[2,'2'],[3,'3 (פנטהאוז)']])+'</div>'+
    '<div class="sfr"><span>כיוון</span>'+chips('fc',faces.map(x=>[x,x]))+'</div>'+
    '<div class="sfg"><label class="sfl"><span>מקומה</span><select id="sfF0">'+fo.map(f=>'<option>'+f+'</option>').join('')+'</select></label>'+
    '<label class="sfl"><span>עד קומה</span><select id="sfF1">'+fo.map(f=>'<option>'+f+'</option>').join('')+'</select></label>'+
    '<label class="sfl"><span>שטח</span><select id="sfSz">'+szs.map(v=>'<option value="'+v+'">'+(v?'מ-'+v+' מ״ר':'כל שטח')+'</option>').join('')+'</select></label>'+pmH+
    '<label class="sfl"><span>סדר</span><select id="sfSo"><option value="fd">מהקומה הגבוהה</option><option value="fa">מהקומה הנמוכה</option><option value="sz">מהגדולה</option>'+(prices.length?'<option value="pa">מהזולה</option>':'')+'</select></label></div></div>'+
    '<div class="sfc"><b id="sfN"></b><span class="sfa"><button class="slk" id="sfClr">ניקוי הסינון</button><button class="sbtn go" id="sfShow">הצגה על הבניין</button></span></div><div class="sls" id="sLs"></div><p class="sdn" id="sLn"></p>';
  const B=$('sdB');
  B.querySelectorAll('.sch').forEach(g=>{g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const set=F[g.dataset.g],v=g.dataset.g==='bd'?+b.dataset.v:b.dataset.v;set.has(v)?set.delete(v):set.add(v);fChanged(g.dataset.g)}});
  $('sfF0').onchange=e=>{F.f0=+e.target.value;if(F.f1<F.f0)F.f1=F.f0;fChanged('floor')};$('sfF1').onchange=e=>{F.f1=+e.target.value;if(F.f0>F.f1)F.f0=F.f1;fChanged('floor')};
  $('sfSz').onchange=e=>{F.sz=+e.target.value;fChanged('size')};if($('sfPm'))$('sfPm').onchange=e=>{F.pm=+e.target.value;fChanged('price')};
  $('sfSo').onchange=e=>{F.sort=e.target.value;renderList()};$('sfClr').onclick=()=>{fReset();fChanged('clear')};$('sfShow').onclick=()=>{closeDrawer();goHome()};
  $('sLs').onclick=e=>{const a=e.target.closest('[data-act]'),r=e.target.closest('[data-u]');if(!r)return;const u=parseFk(r.dataset.u);if(!u)return;
    if(a&&a.dataset.act==='fav'){toggleFav(u.f,u.k);return}if(a&&a.dataset.act==='wa'){shareUnit(u.f,u.k,'list');return}goUnit(u.f,u.k)};
  renderList()}
function fChanged(what){track('filter_use',{filter:what});renderList();paintMatch()}
function renderList(){if(drawerMode!=='list')return;const B=$('sdB');
  B.querySelectorAll('.sch').forEach(g=>g.querySelectorAll('button').forEach(b=>{const v=g.dataset.g==='bd'?+b.dataset.v:b.dataset.v;b.setAttribute('aria-pressed',String(F[g.dataset.g].has(v)))}));
  $('sfF0').value=F.f0;$('sfF1').value=F.f1;$('sfSz').value=F.sz;if($('sfPm'))$('sfPm').value=F.pm;$('sfSo').value=F.sort;
  const r=results();$('sfN').textContent=r.length===1?'דירה אחת מתאימה':r.length+' דירות מתאימות';$('sfClr').hidden=!fActive();
  $('sLs').innerHTML=r.length?r.map(u=>{const U=UNITS[u.k],s=stat(u.f,u.k),p=S.price(u.f,u.k),id=fk(u.f,u.k),on=favs.includes(id);
    return '<div class="srow" data-u="'+id+'"><button class="srm" aria-label="'+title(u.f,u.k)+', '+U.beds+', '+U.int+' מ״ר, '+STN[s]+'"><i style="background-image:url(img/th_'+u.k+'.jpg)"></i><b>'+no(u.f,u.k)+'</b><span>'+U.sh+' · '+U.int+' מ״ר</span><em><u class="sst'+stCls(s)+'"><i class="dot'+stCls(s)+'"></i>'+STN[s]+'</u> · פונה ל'+U.face+(p?' · <strong>'+money(p)+'</strong>':'')+'</em></button>'+
      '<button class="sib'+(on?' on':'')+'" data-act="fav" data-fav="'+id+'" aria-pressed="'+on+'" aria-label="שמירת '+title(u.f,u.k)+'">'+IC.heart+'</button><button class="sib wa" data-act="wa" aria-label="שליחת '+title(u.f,u.k)+' בוואטסאפ">'+IC.wa+'</button></div>'}).join(''):'<p class="sem">אין דירות שמתאימות לסינון הזה. נסו להסיר אחד התנאים.</p>';
  $('sLn').textContent=S.live?'המלאי מתעדכן מגיליון המכירות'+(S.ts?' · עודכן ב-'+new Date(S.ts).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'}):''):'פנויה / שמורה / נמכרה: להדגמה בלבד'}
/* the same filter, shown on the tower: matching floors light up with the number of homes that fit */
function paintMatch(){const on=fActive(),per={};let tot=0;if(on)allUnits().filter(match).forEach(u=>{per[u.f]=(per[u.f]||0)+1;tot++});
  seg.querySelectorAll('text.fmn').forEach(t=>t.remove());
  for(let f=1;f<=TOP;f++){const r=rects[f];r.classList.toggle('fm',!!per[f]);r.classList.toggle('fx',on&&!per[f]);
    if(per[f]){const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('class','fmn');t.setAttribute('x',GEO.x0-12);t.setAttribute('y',GEO.yBot-(f-.5)*BH);t.textContent=per[f];seg.appendChild(t)}}
  let c=$('sChip');if(!c){c=el('div','schip');c.id='sChip';c.innerHTML='<span></span><button class="slk" data-a="edit">שינוי</button><button class="slk" data-a="clr">ניקוי</button>';c.onclick=e=>{const a=e.target.dataset.a;if(a==='edit')openList();if(a==='clr'){fReset();paintMatch();renderList()}};document.body.appendChild(c)}
  c.hidden=!on;c.firstChild.textContent=on?(tot===1?'דירה אחת מתאימה לסינון':tot+' דירות מתאימות לסינון')+' · המספר ליד כל קומה':'';
  if(on)for(const k in tagEls)tagEls[k].classList.toggle('nm',!!shownF&&keys(shownF).includes(k)&&!match({f:shownF,k}));else for(const k in tagEls)tagEls[k].classList.remove('nm')}

/* ---------- unit card: status, price, facts, spec, PDF, WhatsApp ---------- */
function openCard(){const f=floor,k=unit,U=UNITS[k],s=stat(f,k),p=S.price(f,k),pdf=(cfg.pdf||{})[k],id=fk(f,k),on=favs.includes(id);
  openDrawer('unit',(U.ph?'פנטהאוז · ':'דירה · ')+U.name,no(f,k));
  $('sdB').innerHTML='<div class="scs"><u class="sst big'+stCls(s)+'"><i class="dot'+stCls(s)+'"></i>'+STN[s]+(S.live?'':' (הדגמה)')+'</u>'+(p?'<b class="spr">'+money(p)+'</b>':'')+'</div>'+
    '<ul class="sfx"><li><span>חדרים</span><b>'+U.beds+'</b></li><li><span>שטח</span><b>'+U.int+' מ״ר + מרפסת '+U.ter+' מ״ר</b></li><li><span>קומה</span><b>'+f+' מתוך '+TOP+' · בגובה '+up(f)+' מ׳</b></li><li><span>כיוון</span><b>'+U.face+'</b></li><li><span>נוף</span><b>'+U.view.replace('נוף ל','ל')+'</b></li></ul>'+
    (U.ph?'<p class="sdn">הדמיה של איחוד דירות, לא מתוכניות היזם.</p>':'')+
    '<div class="sac"><button class="sbtn wa" data-a="share">'+IC.wa+'שליחת הדירה בוואטסאפ</button><button class="sbtn" data-a="talk">'+IC.wa+'דברו איתנו בוואטסאפ</button><button class="sbtn go" data-a="book">תיאום ביקור</button>'+
    '<button class="sbtn fv'+(on?' on':'')+'" data-a="fav" data-fav="'+id+'" aria-pressed="'+on+'">'+IC.heart+'<span class="t0">שמירה למועדפים</span><span class="t1">נשמרה במועדפים</span></button>'+
    (pdf?'<a class="sbtn" data-a="pdf" href="'+esc(pdf)+'" download>'+IC.dl+'הורדת דף הדירה (PDF)</a>':'')+'</div>'+
    ((cfg.spec||[]).length?'<h5>מפרט טכני</h5>'+(cfg.spec_note?'<p class="sdn">'+esc(cfg.spec_note)+'</p>':'')+cfg.spec.map((g,i)=>'<details class="ssp"'+(i?'':' open')+'><summary>'+esc(g.title)+'</summary><ul>'+(g.items||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>').join(''):'')+
    '<p class="sdn">התמונות הן הדמיות להמחשה בלבד.</p>';
  $('sdB').onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;const x=a.dataset.a;if(x==='share')shareUnit(f,k,'card');else if(x==='talk')talkUnit(f,k,'card');else if(x==='book'){closeDrawer();book()}else if(x==='fav')toggleFav(f,k);else if(x==='pdf')track('pdf_download',{unit_type:k,unit:no(f,k)})}}

/* ---------- unit bar on the apartment screen ---------- */
const bars=[];
function mkBar(host,cls){const b=el('div','sub '+cls);b.innerHTML='<button class="sbtn fv" data-a="fav">'+IC.heart+'<span class="t0">שמירה</span><span class="t1">נשמרה</span></button><button class="sbtn wa" data-a="share">'+IC.wa+'שליחה בוואטסאפ</button><button class="sbtn go" data-a="card">'+IC.info+'<span>פרטים ומפרט</span></button>';
  b.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;const x=a.dataset.a;if(x==='fav')toggleFav(floor,unit);else if(x==='share')shareUnit(floor,unit,'bar');else openCard()};host.appendChild(b);bars.push(b)}
function paintBar(){const inApt=where==='apt';bars.forEach(b=>{b.hidden=!inApt;if(!inApt)return;const on=isFav(floor,unit),h=b.querySelector('.fv');h.classList.toggle('on',on);h.setAttribute('aria-pressed',String(on));h.dataset.fav=fk(floor,unit)})}

/* ---------- favourites and compare ---------- */
function openFavs(){openDrawer('favs','הדירות ששמרתי','מועדפים');renderFavs()}
function renderFavs(){const L=favs.map(parseFk).filter(Boolean);if(!cmpSel.length)cmpSel=favs.slice(0,3);
  $('sdB').innerHTML=L.length?'<div class="sls">'+L.map(u=>{const U=UNITS[u.k],s=stat(u.f,u.k),id=fk(u.f,u.k),p=S.price(u.f,u.k);return '<div class="srow" data-u="'+id+'"><button class="srm"><i style="background-image:url(img/th_'+u.k+'.jpg)"></i><b>'+no(u.f,u.k)+'</b><span>'+U.sh+' · '+U.int+' מ״ר</span><em><u class="sst'+stCls(s)+'"><i class="dot'+stCls(s)+'"></i>'+STN[s]+'</u> · פונה ל'+U.face+(p?' · <strong>'+money(p)+'</strong>':'')+'</em></button>'+
      '<label class="scm"><input type="checkbox" data-act="cmp"'+(cmpSel.includes(id)?' checked':'')+'><span>להשוואה</span></label><button class="sib" data-act="rm" aria-label="הסרת '+title(u.f,u.k)+' מהמועדפים">'+IC.x+'</button></div>'}).join('')+'</div>'+
    '<div class="sac"><button class="sbtn go" data-a="cmp"'+(cmpSel.length<2?' disabled':'')+'>השוואה בין '+(cmpSel.length<2?'2 או 3 דירות':cmpSel.length+' דירות')+'</button><button class="sbtn wa" data-a="share">'+IC.wa+'שליחת הרשימה בוואטסאפ</button></div><p class="sdn">המועדפים נשמרים בדפדפן הזה בלבד. להשוואה מסמנים 2 או 3 דירות.</p>'
    :'<p class="sem">עוד לא שמרתם דירות. לחיצה על הלב ליד דירה שומרת אותה כאן, ואז אפשר להשוות בין דירות ולשלוח את הרשימה בוואטסאפ.</p><div class="sac"><button class="sbtn go" data-a="find">חיפוש דירה</button></div>';
  $('sdB').onclick=e=>{const a=e.target.closest('[data-a]'),act=e.target.closest('[data-act]'),r=e.target.closest('[data-u]');
    if(a){const x=a.dataset.a;if(x==='find')openList();else if(x==='cmp')openCompare();else if(x==='share'){const L2=favs.map(parseFk).filter(Boolean);wa('הדירות ששמרתי ב-'+cfg.name+':\n'+L2.map(u=>'• '+title(u.f,u.k)+' · '+UNITS[u.k].sh+' · '+UNITS[u.k].int+' מ״ר · פונה ל'+UNITS[u.k].face).join('\n')+'\n\nלצפייה ברשימה:\n'+link('',favs),false,'favs')}return}
    if(!r)return;const u=parseFk(r.dataset.u);if(!u)return;
    if(act&&act.dataset.act==='rm'){toggleFav(u.f,u.k);return}
    if(act&&act.dataset.act==='cmp'){const id=r.dataset.u;if(act.checked){if(cmpSel.length>=3){act.checked=false;toast('אפשר להשוות עד 3 דירות.');return}cmpSel.push(id)}else cmpSel=cmpSel.filter(x=>x!==id);
      const b=$('sdB').querySelector('[data-a=cmp]');b.disabled=cmpSel.length<2;b.textContent='השוואה בין '+(cmpSel.length<2?'2 או 3 דירות':cmpSel.length+' דירות');return}
    if(e.target.closest('.scm'))return;goUnit(u.f,u.k)}}
function mkPage(){page=el('section','spage');page.id='sPage';page.hidden=true;page.innerHTML='<div class="sps" id="spS"><div class="spi" id="spI"></div></div>';document.body.appendChild(page)}
function openPage(mode){closeDrawer();try{closePanel()}catch(e){}if($('tour').classList.contains('on'))closeRoom();pageMode=mode;page.hidden=false;page.dataset.m=mode;$('spS').scrollTop=0;document.body.classList.add('spg');paintTabs()}
function openCompare(){const L=cmpSel.map(parseFk).filter(Boolean).slice(0,3);if(L.length<2)return;openPage('cmp');track('compare_open',{count:L.length});
  const anyP=L.some(u=>S.price(u.f,u.k)),row=(t,fn)=>'<tr><th scope="row">'+t+'</th>'+L.map(u=>'<td>'+fn(u,UNITS[u.k])+'</td>').join('')+'</tr>';
  $('spI').innerHTML='<div class="sph"><div><span class="eyebrow">מועדפים</span><h2>השוואת דירות</h2></div><button class="sbtn" data-a="back">חזרה למועדפים</button></div>'+
    '<div class="sct"><table><thead><tr><td></td>'+L.map(u=>'<th scope="col"><i style="background-image:url(img/th_'+u.k+'.jpg)"></i><b>'+no(u.f,u.k)+'</b><span>'+UNITS[u.k].name+'</span></th>').join('')+'</tr></thead><tbody>'+
    row('מצב',u=>{const s=stat(u.f,u.k);return '<u class="sst'+stCls(s)+'"><i class="dot'+stCls(s)+'"></i>'+STN[s]+(S.live?'':' (הדגמה)')+'</u>'})+(anyP?row('מחיר',u=>{const p=S.price(u.f,u.k);return p?money(p):'לא מוצג'}):'')+
    row('חדרים',(u,U)=>U.beds)+row('שטח הדירה',(u,U)=>U.int+' מ״ר')+row('מרפסת',(u,U)=>U.ter+' מ״ר')+row('קומה',u=>u.f+' · בגובה '+up(u.f)+' מ׳')+row('כיוון',(u,U)=>U.face)+row('נוף',(u,U)=>U.view.replace('נוף ל','ל'))+
    '<tr><td></td>'+L.map(u=>'<td><button class="sbtn go" data-go="'+fk(u.f,u.k)+'">כניסה לדירה</button><button class="sbtn wa" data-wa="'+fk(u.f,u.k)+'">'+IC.wa+'שליחה</button></td>').join('')+'</tr></tbody></table></div><p class="sdn">התמונות הן הדמיות להמחשה בלבד.'+(S.live?'':' פנויה / שמורה / נמכרה: להדגמה בלבד.')+'</p>';
  $('spI').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='back'){closePage();openFavs();return}const u=parseFk(b.dataset.go||b.dataset.wa);if(!u)return;if(b.dataset.go)goUnit(u.f,u.k);else shareUnit(u.f,u.k,'compare')}}

/* ---------- project page: about, map, gallery ---------- */
let mapObj=null,leafP=null;
function leaflet(){if(leafP)return leafP;leafP=new Promise((ok,no)=>{const c=document.createElement('link');c.rel='stylesheet';c.href='vendor/leaflet/leaflet.css';document.head.appendChild(c);
  const s=document.createElement('script');s.src='vendor/leaflet/leaflet.js';s.onload=()=>ok(window.L);s.onerror=()=>{leafP=null;no()};document.head.appendChild(s)});return leafP}
function openProject(){openPage('proj');track('project_open',{});const a=cfg.about||{},g=cfg.gallery||[],poi=cfg.poi||[];
  $('spI').innerHTML='<div class="spa"><div><span class="eyebrow">'+esc(a.eyebrow||'על הפרויקט')+'</span><h2>'+esc(a.title||cfg.name)+'</h2><p class="spl">'+esc(a.lead||'')+'</p>'+(a.paragraphs||[]).map(p=>'<p>'+esc(p)+'</p>').join('')+
    '<div class="sac row"><button class="sbtn go" data-a="find">חיפוש דירה</button><button class="sbtn" data-a="talk">'+IC.wa+'דברו איתנו בוואטסאפ</button>'+(cfg.drone&&cfg.drone.key?'<button class="sbtn" data-a="drone">מבט רחפן ⁦360°⁩</button>':'')+'</div></div>'+
    '<ul class="spf">'+(a.facts||[]).map(x=>'<li><b>'+esc(x[1])+'</b><span>'+esc(x[0])+'</span></li>').join('')+'</ul></div>'+
    '<h3>הסביבה</h3><div class="spm"><div class="smap" id="sMap" dir="ltr"><p class="sem">טוען את המפה…</p></div><ol class="spo" id="sPoi">'+poi.map((p,i)=>'<li><button data-i="'+i+'"><b>'+(i+1)+'</b><span>'+esc(p.name)+'</span><em>'+esc(p.type||'')+'</em></button></li>').join('')+'</ol></div>'+(cfg.poi_note?'<p class="sdn">'+esc(cfg.poi_note)+'</p>':'')+
    (g.length?'<h3>גלריה</h3><div class="sgl" id="sGl">'+g.map((x,i)=>'<button data-i="'+i+'" aria-label="'+esc(x.cap||'תמונה')+'"><i style="background-image:url('+esc(x.type==='video'?(x.poster||''):x.src)+')"></i>'+(x.type==='video'?'<u class="spv">▶</u>':'')+'<span>'+esc(x.cap||'')+'</span></button>').join('')+'</div><p class="sdn">התמונות והסרטונים הם הדמיות להמחשה בלבד.</p>':'');
  $('spI').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset.a;if(x==='find'){closePage();openList()}else if(x==='talk')wa('שלום, אשמח לקבל פרטים על '+cfg.name+'.\n'+link(''),true,'project');else if(x==='drone')openDrone();
    else if(b.closest('#sGl'))openLb(+b.dataset.i);else if(b.closest('#sPoi')&&mapObj){const m=mapObj.marks[+b.dataset.i];if(m){mapObj.map.flyTo(m.getLatLng(),14,{duration:.6});m.openPopup()}}};
  mapObj=null;const loc=cfg.location;if(!loc){$('sMap').innerHTML='<p class="sem">לא הוגדר מיקום לפרויקט.</p>';return}
  leaflet().then(L=>{if(pageMode!=='proj'||!$('sMap'))return;$('sMap').textContent='';
    const map=L.map('sMap',{scrollWheelZoom:false,attributionControl:true}).setView([loc.lat,loc.lng],loc.zoom||13);
    L.tileLayer(cfg.tiles||'https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:cfg.tiles_credit||'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);
    const pin=(h,c)=>L.divIcon({className:'spin '+c,html:h,iconSize:[28,28],iconAnchor:[14,14],popupAnchor:[0,-14]});
    L.marker([loc.lat,loc.lng],{icon:pin('★','me'),zIndexOffset:500}).addTo(map).bindPopup('<div dir="rtl"><b>'+esc(loc.label||cfg.name)+'</b></div>');
    const marks=poi.map((p,i)=>L.marker([p.lat,p.lng],{icon:pin(String(i+1),'')}).addTo(map).bindPopup('<div dir="rtl"><b>'+esc(p.name)+'</b><br>'+esc(p.type||'')+'</div>'));
    if(poi.length)map.fitBounds(L.latLngBounds(poi.map(p=>[p.lat,p.lng]).concat([[loc.lat,loc.lng]])).pad(.12));
    mapObj={map,marks};setTimeout(()=>map.invalidateSize(),60)}).catch(()=>{if($('sMap'))$('sMap').innerHTML='<p class="sem">לא הצלחנו לטעון את המפה.</p>'})}

/* gallery viewer */
let lb,lbI=0;
function openLb(i){const g=cfg.gallery||[];if(!g.length)return;if(!lb){lb=el('div','slb');lb.id='sLb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','גלריה');
    lb.innerHTML='<button class="sx" data-a="x" aria-label="סגירה">'+IC.x+'</button><button class="snv p" data-a="p" aria-label="הקודם">›</button><div class="slm" id="sLm"></div><button class="snv n" data-a="n" aria-label="הבא">‹</button><p id="sLc"></p>';
    lb.onclick=e=>{const a=e.target.closest('[data-a]');if(a){const x=a.dataset.a;if(x==='x')closeLb();else showLb(lbI+(x==='n'?1:-1));return}if(e.target===lb)closeLb()};document.body.appendChild(lb)}
  lb.hidden=false;showLb(i);lb.querySelector('.sx').focus()}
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
  const inU=where==='apt',inF=inU||where==='flr',d={name:n.slice(0,80),phone:p,consent:true,unit:inU?no(floor,unit):'',floor:inF?floor:'',context:$('dlgCtx').textContent.slice(0,120),agent:agent,path:location.pathname+location.hash,utm:utm,favs:favs.slice(0,30).join(','),hp:form.w.value};
  const done=mode=>{track('lead_submit',{mode,unit:d.unit,floor:String(d.floor)});form.reset()};
  if(form.w.value){msg.textContent='תודה! הפרטים התקבלו.';form.reset();return}
  if(!cfg.backend_url){msg.textContent='מצב הדגמה: הטופס תקין, אבל האתר עוד לא מחובר לגיליון המכירות, ולכן הפרטים לא נשלחו.';done('demo');return}
  msg.textContent='שולח…';btn.disabled=true;
  fetch(cfg.backend_url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d),redirect:'follow'}).then(r=>r.json()).then(r=>{btn.disabled=false;
    if(r&&r.ok){msg.textContent='תודה! הפרטים התקבלו ונחזור אליכם בהקדם.';done('live')}else if(r&&r.error==='rate')msg.textContent='כבר קיבלנו את הפרטים שלכם. נחזור אליכם בהקדם.';else msg.textContent='לא הצלחנו לשלוח את הפרטים. נסו שוב, או כתבו לנו בוואטסאפ.'})
   .catch(()=>{btn.disabled=false;msg.textContent='לא הצלחנו לשלוח את הפרטים. בדקו את החיבור ונסו שוב, או כתבו לנו בוואטסאפ.'})};

/* ---------- live data ---------- */
function applyInv(d,fresh){const sig=JSON.stringify(d.units),ch=!S.live||sig!==S._sig;S._sig=sig;S.inv=d.units;S.live=true;S.ts=d.ts||Date.now();S.fresh=fresh;
  if(fresh){LS.set('er4_inv',{url:cfg.backend_url,ts:S.ts,units:d.units});const c=d.config||{};['sales_whatsapp','ga4_id','privacy_url'].forEach(k=>{if(c[k])cfg[k]=String(c[k])});
    if(Array.isArray(d.poi)&&d.poi.length)cfg.poi=d.poi.filter(p=>p&&p.name&&isFinite(p.lat)&&isFinite(p.lng)).slice(0,40);paintCfg();consent()}
  if(ch)refreshUI()}
function pull(){if(!cfg.backend_url||document.hidden)return Promise.resolve();return fetch(cfg.backend_url,{cache:'no-store',redirect:'follow'}).then(r=>r.json()).then(d=>{if(!d||!d.ok||!d.units)throw new Error('bad');applyInv(d,true)}).catch(e=>{S.err=String(e)})}
S.pull=pull;
function refreshUI(){document.body.classList.toggle('live',S.live);try{const f0=floor;if(shownF){setFloor(shownF);floor=f0}
  if(where==='home'&&!busy)pick(floor);else if((where==='apt'||where==='flr')&&!$('tour').classList.contains('on')){if(where==='apt'&&!UNITS[unit].ph){const li=$('asL').lastChild;if(li&&li.lastChild)li.lastChild.textContent=stT(floor,unit)}show(where)}}catch(e){}
  renderList();paintMatch();if(drawerMode==='unit')openCard();if(drawerMode==='favs')renderFavs()}
function paintCfg(){const demo=!cfg.backend_url,n=$('dlgNote'),p=$('dlgPriv');if(n)n.textContent='השאירו פרטים ונחזור אליכם לתיאום ביקור.'+(demo?' מצב הדגמה: הטופס עוד לא מחובר, ושום דבר לא נשלח.':'');
  if(p){p.textContent='הפרטים נמסרים לצוות המכירות של הפרויקט בלבד, כדי לחזור אליכם. ';if(/^https:\/\//.test(cfg.privacy_url||'')){const a=el('a');a.href=cfg.privacy_url;a.target='_blank';a.rel='noopener';a.textContent='מדיניות הפרטיות';p.appendChild(a)}}}

/* ---------- header: two more tabs and the favourites button ---------- */
let tFind,tProj;
function paintTabs(){if(!tFind)return;const l=drawerMode==='list',p=pageMode==='proj';tFind.setAttribute('aria-selected',String(l));tProj.setAttribute('aria-selected',String(p));
  if(l||p)['tRes','tPh','tArr'].forEach(i=>$(i).setAttribute('aria-selected','false'));else if(!drawerMode&&!pageMode&&where&&where!=='fly'){const d=where==='apt'||where==='flr';$('tRes').setAttribute('aria-selected',String(where==='home'&&floor<TOP||(d&&floor<TOP)));$('tPh').setAttribute('aria-selected',String((d||where==='home')&&floor===TOP));$('tArr').setAttribute('aria-selected',String(where==='arr'))}}
function mkHeader(){const tabs=document.querySelector('.tabs');
  tFind=el('button');tFind.id='tFind';tFind.setAttribute('role','tab');tFind.textContent='חיפוש דירה';tFind.onclick=()=>{if(drawerMode==='list'){closeDrawer();return}openList()};
  tProj=el('button');tProj.id='tProj';tProj.setAttribute('role','tab');tProj.textContent='הפרויקט';tProj.onclick=()=>{if(pageMode==='proj'){closePage();return}stopFly();busy=0;clearTimeout(busyT);if(where==='fly')goHome();openProject()};
  tabs.appendChild(tFind);tabs.appendChild(tProj);paintTabs();
  ['tRes','tPh','tArr'].forEach(i=>$(i).addEventListener('click',closeAll,true));
  const w=el('div','shx'),b=el('button','sfb');b.id='sFavBtn';b.innerHTML=IC.heart+'<b></b>';b.onclick=()=>{if(drawerMode==='favs')closeDrawer();else openFavs()};
  const cta=$('book');cta.parentNode.insertBefore(w,cta);w.appendChild(b);w.appendChild(cta)}

/* ---------- what the visitor looks at (for analytics, the unit bar and the filter marks) ---------- */
let lastSeen='';
function seen(){const key=where+'|'+floor+'|'+(where==='apt'?unit:'');paintBar();paintTabs();if(key===lastSeen)return;lastSeen=key;
  if(where==='flr'){track('floor_open',{floor:String(floor)});if(fActive())paintMatch()}
  else if(where==='apt'){track('unit_open',{unit:no(floor,unit),floor:String(floor),unit_type:unit,status:stat(floor,unit)});if(drawerMode==='unit')openCard()}
  if(where!=='apt'&&drawerMode==='unit')closeDrawer()}

/* ---------- sales-office screen: ?kiosk=1 ---------- */
function mkKiosk(){document.body.classList.add('kiosk');const root=document.documentElement,bump=()=>{const z=parseFloat(root.style.getPropertyValue('--z'))||1;root.style.setProperty('--z',Math.min(1.6,z*1.15).toFixed(3))};bump();addEventListener('resize',bump);
  let t=0,fs=0;const home=()=>{closeAll();if(dlg.open)dlg.close();if($('tour').classList.contains('on'))closeRoom();try{closePanel()}catch(e){}favs=[];cmpSel=[];LS.del('er4_fav');fReset();paintFav();paintMatch();if(mixv)setMix(0);goHome(15)};
  const arm=()=>{clearTimeout(t);t=setTimeout(home,(+qs.get('idle')||120)*1000)};
  ['pointerdown','pointermove','keydown','wheel','touchstart'].forEach(e=>addEventListener(e,arm,{passive:true,capture:true}));arm();
  addEventListener('pointerdown',()=>{if(fs||document.fullscreenElement)return;fs=1;const r=root.requestFullscreen||root.webkitRequestFullscreen;if(r)try{const p=r.call(root);if(p&&p.catch)p.catch(()=>{})}catch(e){}},true)}

/* ---------- start ---------- */
function init(){
  mkDrawer();mkPage();mkHeader();
  mkBar(document.body,'fix');const sh=document.querySelector('#aptSide .sh');if(sh){const h=el('div');sh.parentNode.insertBefore(h,sh.nextSibling);mkBar(h,'ins')}
  /* favourites sent in a link (?fav=15-04,12-07) are added and opened */
  const inc=(qs.get('fav')||'').split(',').map(parseFk).filter(Boolean).map(u=>fk(u.f,u.k));favs=favs.filter(x=>parseFk(x));
  if(inc.length){inc.forEach(x=>{if(!favs.includes(x)&&favs.length<30)favs.push(x)});LS.set('er4_fav',favs);cmpSel=inc.slice(0,3)}
  paintFav();fReset();document.body.classList.toggle('live',S.live);
  new MutationObserver(seen).observe($('sub'),{childList:true,characterData:true,subtree:true});seen();
  new MutationObserver(()=>{const on=$('tour').classList.contains('on');if(on&&!S._t&&room!=='drone')track('pano_open',{room:room,unit:room==='lobby'?'lobby':no(floor,unit)});S._t=on}).observe($('tour'),{attributes:true,attributeFilter:['class']});
  $('dnRange').addEventListener('change',e=>track('daynight_toggle',{value:String(e.target.value)}));
  addEventListener('keydown',e=>{if(e.key!=='Escape'||dlg.open)return;if(lb&&!lb.hidden){closeLb();e.stopImmediatePropagation()}else if(!$('tour').classList.contains('on')&&(drawerMode||pageMode)){closeAll()}else return},true);
  addEventListener('keydown',e=>{if(!lb||lb.hidden)return;if(e.key==='ArrowLeft')showLb(lbI+1);else if(e.key==='ArrowRight')showLb(lbI-1)});
  addEventListener('popstate',closeAll);
  if(kiosk)mkKiosk();
  fetch('project.json?v=1',{cache:'no-cache'}).then(r=>r.json()).catch(()=>({})).then(j=>{Object.assign(cfg,j||{});const o=qs.get('backend');if(o&&/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(o))cfg.backend_url=o;
    if(S.live&&(!cfg.backend_url||!cache||cache.url!==cfg.backend_url)){S.live=false;S.inv={};S._sig='';refreshUI()}
    paintCfg();consent();if(inc.length)openFavs();
    if(cfg.backend_url){pull();setInterval(pull,Math.max(20,+cfg.poll_seconds||60)*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()})}})}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',init);else init();
})();
