/* District opening screen: the whole Serenia District (7 towers of one developer).
   Click a tower: East Residence 4 opens the full tower on this page, East Residence 3 opens the same
   app with its own pictures (?b=er3), the narrow towers and West Residence open their tower picture
   with "coming soon", the two construction sites open a 360 of the site. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const SV='http://www.w3.org/2000/svg';
/* tower outlines in the 1600x900 picture (checked on img/district.jpg) */
const T={
  west:{n:'West Residence',h:'10 דירות בקומה',s:'open',go:'?b=west',poly:'197,341 197,339 209,338 210,329 221,329 222,336 229,336 229,329 253,328 253,326 268,326 268,320 362,320 362,325 376,325 377,327 402,327 405,338 411,339 410,420 410,600 411,618 412,640 401,641 400,639 212,639 210,620 202,617 200,480 199,400',ta:[292.8,320],
        img:'img/b_west.jpg',f:['המגדל הגבוה בשכונה, 30 קומות','10 דירות בקומה: 1 עד 3 חדרי שינה','מועדון דיירים עגול וחזית לאגם']},
  er2:{n:'East Residence 2',h:'5 דירות בקומה',s:'open',go:'?b=er2',poly:'460,467 460,459 466,459 467,449 477,448 478,450 494,450 495,441 502,437 518,437 518,434 524,434 524,437 549,437 550,446 557,446 558,440 561,437 566,437 568,441 568,446 574,446 576,456 576,640 573,652 569,669 560,669 556,689 552,693 500,693 500,686 467,686 466,662 462,661 461,655',ta:[523.3,444],
        img:'img/b_er2.jpg',f:['מגדל צר, 20 קומות','5 דירות בקומה: שתיים עם 2 חדרי שינה, שתיים עם 3 ואחת עם 4','פונה לאגם Serenity']},
  er3:{n:'East Residence 3',h:'8 דירות בקומה',s:'open',poly:'619,409 621,408 628,404 628,400 630,397 633,396 637,396 640,398 667,398 667,390 713,390 713,398 732,397 735,395 746,395 750,397 753,407 754,588 750,601 660,601 655,598 627,597 624,594 624,585 619,584',ta:[689.9,398],go:'?b=er3'},
  er4:{n:'East Residence 4',h:'8 דירות בקומה',s:'open',poly:'779,400 781,398 787,397 789,391 795,391 797,397 803,396 803,392 822,392 822,385 864,385 864,392 902,391 905,399 906,560 902,562 902,582 784,582 784,563 780,561',ta:[870.2,383],go:'er4'},
  er5:{n:'East Residence 5',h:'בבנייה',s:'build',poly:'970,447 1005,445 1006,432 1050,432 1051,445 1092,446 1090,520 1088,596 973,596 972,520 970,470',ta:[1064.7,367],pano:'site_er5'},
  er6:{n:'East Residence 6',h:'בבנייה',s:'build',poly:'1137,490 1157,500 1166,497 1166,475 1184,473 1198,476 1205,480 1207,497 1229,500 1230,604 1176,604 1174,600 1152,600 1149,596 1146,589 1141,580 1137,576',ta:[1185.2,462],pano:'site_er6'},
  er1:{n:'East Residence 1',h:'5 דירות בקומה',s:'open',go:'?b=er1',poly:'1298,437 1300,433 1325,432 1325,423 1381,423 1382,432 1396,434 1398,441 1401,446 1411,448 1412,452 1412,642 1408,643 1408,666 1400,666 1400,671 1362,671 1361,663 1322,663 1309,646 1299,641',ta:[1357.0,421],
        img:'img/b_er1.jpg',f:['מגדל צר, 20 קומות','5 דירות בקומה, כמו East Residence 2','בצד המזרחי של האגם']}
};
const ST={open:'לצפייה בדירות ←',soon:'הדירות: בקרוב',build:'אתר הבנייה ב-\u2066360°\u2069 ←'};
const BLD=window.BLD||'er4';
const BN=document.getElementById('bname'),SB=document.getElementById('sub'),SB0=SB.textContent;
let prevS=document.body.dataset.s;
new MutationObserver(()=>{const st=document.body.dataset.s;if(prevS==='bld'&&st!=='bld'){BN.textContent=(window.BLDN||'East Residence 4').toUpperCase();SB.textContent=typeof TSUB==='function'?TSUB():SB0}prevS=st}).observe(document.body,{attributes:true,attributeFilter:['data-s']});

/* ---------- screens ---------- */
const dist=document.createElement('section');dist.className='screen';dist.id='dist';dist.setAttribute('aria-label','השכונה');
dist.innerHTML='<div class="stage" id="distStage"><img data-src="img/district.jpg" alt="שכונת Serenia District: שבעה מגדלים של אותו יזם לאורך אגם Serenity" width="3840" height="2160">'+
  '<svg id="dseg" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-label="מגדלי השכונה"></svg></div><div class="shade"></div>'+
  '<div class="dhead"><span class="eyebrow">Serenia District · ג׳ומיירה איילנדס, דובאי</span><h1>בחרו מגדל</h1><p>שבעה מגדלים של אותו יזם לאורך אגם Serenity</p><p class="dswipe">החליקו לצדדים כדי לראות את כל המגדלים</p></div>';
['l','r'].forEach(d=>{const b=document.createElement('button');b.className='dnav d'+d;b.setAttribute('aria-label',d==='l'?'עוד מגדלים משמאל':'עוד מגדלים מימין');b.textContent=d==='l'?'❮':'❯';
  b.addEventListener('click',()=>dist.scrollBy({left:(d==='l'?-1:1)*innerWidth*0.7,behavior:'smooth'}));dist.appendChild(b)});
/* the scroll arrows go dim at the end of the strip (the page reads right to left: scrollLeft runs from 0 to minus the width) */
{const ends=()=>{const m=dist.scrollWidth-dist.clientWidth,x=Math.abs(dist.scrollLeft);dist.querySelectorAll('.dnav').forEach(b=>{const e=m<4||(b.classList.contains('dl')?x>=m-3:x<=3);b.classList.toggle('end',e);b.setAttribute('aria-disabled',String(e))})};dist.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);setTimeout(ends,600)}
const bld=document.createElement('section');bld.className='screen';bld.id='bld';bld.setAttribute('aria-label','מגדל');
bld.innerHTML='<div class="stage"><img id="bldI" alt="" width="3840" height="2160"></div><div class="shade"></div>'+
  '<aside class="bcard"><span class="eyebrow" id="bE">מגדל בשכונה</span><h2 id="bN"></h2><ul id="bF"></ul><p class="soon">תוכניות הדירות וסיור \u2066360°\u2069 במגדל הזה: <b>בקרוב</b></p>'+
  '<button class="cta2" id="bLead">השאירו פרטים ונעדכן ראשונים</button><button class="lnk" id="bBack">‹ חזרה לשכונה</button></aside>';
const home=$('home');home.parentNode.insertBefore(dist,home);home.parentNode.insertBefore(bld,home);
const back=document.createElement('button');back.className='dback';back.id='dback';back.textContent='‹ כל השכונה';
$('bname').after(back);

const svg=$('dseg');
Object.entries(T).forEach(([k,t])=>{
  const g=document.createElementNS(SV,'g');g.setAttribute('class','dt '+t.s);g.dataset.k=k;g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',t.n+' · '+ST[t.s]);
  const p=document.createElementNS(SV,'polygon');p.setAttribute('points',t.poly);g.appendChild(p);svg.appendChild(g);
  /* ta = tag anchor (kept where the tags always stood); poly = the tower's exact outline, traced on img/district.jpg */
  const [x,y]=t.ta;
  const tag=document.createElement('button');tag.className='dtag '+t.s;tag.dataset.k=k;tag.style.left=(x/16)+'%';tag.style.top=(y/9)+'%';
  tag.innerHTML='<b>'+t.n.replace('East Residence','ER').replace('West Residence','West')+'</b><span>'+(t.s==='open'?t.h:ST[t.s].replace(' ←',''))+'</span>';
  tag.setAttribute('aria-hidden','true');tag.tabIndex=-1;$('distStage').appendChild(tag);
  const go=()=>openT(k);g.addEventListener('click',go);
  /* pointing at tower 4 starts loading its picture, so it is ready when it opens */
  if(t.go==='er4'&&BLD==='er4')[g,tag].forEach(e=>e.addEventListener('pointerenter',()=>{const i=document.querySelector('#homeStage>img');if(i&&!i.getAttribute('src')&&!i._pre){i._pre=1;new Image().src=i.dataset.src}}));tag.addEventListener('click',go);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  const hv=on=>{g.classList.toggle('hv',on);tag.classList.toggle('hv',on)};
  [g,tag].forEach(e=>{e.addEventListener('pointerenter',()=>hv(true));e.addEventListener('pointerleave',()=>hv(false));e.addEventListener('focus',()=>hv(true));e.addEventListener('blur',()=>hv(false))})});

function hideMain(){if($('tour').classList.contains('on'))closeRoom();try{stopFly()}catch(e){}try{closePanel()}catch(e){}
  ['home','fly','flr','apt','arr','dist','bld'].forEach(s=>$(s).classList.remove('on'))}
function push(h){if(popping)return;const u=h||location.pathname+location.search;if((h||'')!==location.hash||h===''&&location.hash){if(window.hPush)hPush(null,u);else try{history.pushState(null,'',u)}catch(e){}}}
function showDist(){hideMain();where='dist';{const i=dist.querySelector('img');if(!i.getAttribute('src'))i.src=i.dataset.src}try{if(mixv)setMix(0,1)}catch(e){}document.body.dataset.s='dist';dist.classList.add('on');push('');if(matchMedia('(orientation:portrait)').matches)requestAnimationFrame(()=>{dist.scrollLeft=(dist.scrollWidth-dist.clientWidth)*-0.5;if(dist.scrollLeft===0)dist.scrollLeft=(dist.scrollWidth-dist.clientWidth)*0.5})}
function showBld(k){const t=T[k];hideMain();where='bld';document.body.dataset.s='bld';$('bldI').src=t.img;$('bldI').alt=t.n+' בשכונת Serenia District';
  $('bN').textContent=t.n;BN.textContent=t.n.toUpperCase();SB.textContent='Serenia District · '+t.h;$('bF').innerHTML=t.f.map(s=>'<li>'+s+'</li>').join('');bld.dataset.k=k;bld.classList.add('on');push('#b-'+k)}
function openPano(k){const t=T[k];if(!window.SALES||!SALES.openDrone)return;const c=SALES.cfg,old=c.drone;
  c.drone={key:t.pano+'_day',night:t.pano+'_night',title:'אתר הבנייה · \u2066'+String(innerHeight<500&&innerWidth>innerHeight?t.n.replace('East Residence','ER'):t.n).replace(/ /g,'\u00a0')+'\u2069'/* phone held sideways: the short name, so the one-line caption is never cut */,sub:'גררו כדי להסתובב · המגדל בבנייה',hotspots:[]};
  SALES.openDrone();c.drone=old;const cap=$('rCap');if(cap)cap.textContent='Serenia District · '+t.n;
  /* the site 360 has a day and a night picture: the day/night slider is there too, at the hour the buyer chose; the visit form knows which site */
  window.SITE360=t.n;try{$('dn').hidden=false;if(wantMix!==mixv)setMix(wantMix,1)}catch(e){}
  /* the 360 has its own place in the history: browser Back closes it, closing it with X steps back */
  const own=location.hash!=='#site-'+k;push('#site-'+k);const tour=$('tour'),mo=new MutationObserver(()=>{if(tour.classList.contains('on'))return;mo.disconnect();window.SITE360=null;try{if(where==='dist'||where==='bld'){$('dn').hidden=true;if(mixv)setMix(0,1)}}catch(e){}if(location.hash==='#site-'+k&&!popping){if(own)history.back();else try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}});mo.observe(tour,{attributes:true,attributeFilter:['class']})}
function openT(k){const t=T[k];if(!t)return;if(t.go==='er4'&&BLD==='er4'&&window.preFly)try{preFly()}catch(e){}
  if(t.go==='er4'){if(BLD!=='er4'){location.href=toPage('','#er4');return}hideMain();where='home';show('home');pick(floor);push('#er4');return}
  if(t.go){location.href=toPage(t.go);return}
  if(t.pano){openPano(k);return}
  showBld(k)}
back.addEventListener('click',()=>{if(BLD!=='er4'){location.href=toPage('');return}showDist()});
$('bBack').addEventListener('click',showDist);
/* the visit form opened from the district, a tower picture or a construction site names that place (not a home nobody chose) */
['book','rBook'].forEach(id=>$(id).addEventListener('click',()=>{const c=$('dlgCtx');if(!c)return;if(where==='dist')c.textContent=window.SITE360&&$('tour').classList.contains('on')?SITE360+' · אתר הבנייה':'Serenia District';else if(where==='bld'&&T[bld.dataset.k])c.textContent=T[bld.dataset.k].n+' · בקרוב'}));
$('bLead').addEventListener('click',()=>{$('book').click();const c=$('dlgCtx');if(c)c.textContent=T[bld.dataset.k].n+' · בקרוב'});

/* routes: '' or #district = district, #b-<tower> = tower picture, #er4 = tower 4 (other hashes belong to the tower app) */
/* district hashes on another tower's page (?b=er2#district, ?b=er3#b-west, #site-er5, #er4) belong to the district page */
/* go to another tower page and keep the visitor's own settings (kiosk, agent, utm, local backend): only b changes */
const toPage=(go,h)=>{const p=new URLSearchParams(location.search);p.delete('b');const b=/[?&]b=(\w+)/.exec(go||'');if(b)p.set('b',b[1]);const q=p.toString();return location.pathname+(q?'?'+q:'')+(h||'')};
const distHash=h=>h==='#district'||h==='#er4'||/^#(b|site)-\w+$/.test(h);
window.DIST={route(){const h=location.hash;
  if(BLD!=='er4'){if(!distHash(h))return false;location.replace(toPage('',h==='#district'?'':h));return true}
  if(!h||h==='#district'){showDist();return true}
  const sm=/^#site-(\w+)$/.exec(h);if(sm&&T[sm[1]]&&T[sm[1]].pano){popping=1;showDist();popping=0;if(!$('tour').classList.contains('on'))openPano(sm[1]);return true}
  const m=/^#b-(\w+)$/.exec(h);if(m&&T[m[1]]&&T[m[1]].go&&T[m[1]].go[0]==='?'){location.replace(toPage(T[m[1]].go));return true}
  if(m&&T[m[1]]&&T[m[1]].img){popping=1;showBld(m[1]);popping=0;return true}
  return false}};
if(BLD==='er4'){if(!location.hash||location.hash==='#district'||/^#(b|site)-/.test(location.hash)){popping=1;DIST.route();popping=0}}
else if(distHash(location.hash))DIST.route();   /* the tower page read its hash before this file was loaded */
/* Back / Forward from the district to a tower screen (#f12, #f12-04, #lobby): the tower app shows that screen, the district screens are closed */
if(BLD==='er4')addEventListener('popstate',()=>{const h=location.hash;if(h&&h!=='#district'&&!/^#(b|site)-/.test(h)){dist.classList.remove('on');bld.classList.remove('on')}});
})();
/* the other towers: same app, their own pictures (East Residence 3 has the same homes as 4; ER2, ER1 and West use bld.js) */
(function(){if(window.BLD==='er4')return;const $=id=>document.getElementById(id);
  document.querySelector('#homeStage>img').alt='מגדל '+BLDN+' מהחזית';
  $('bname').textContent=BLDN.toUpperCase();
  if(window.BD&&BD.UP){const e=document.getElementById('lgReg');if(e)e.innerHTML=e.innerHTML.replace('צפון למעלה',BD.UP);document.querySelectorAll('.kpn').forEach(p=>{if(p.closest('#apt,#kpI'))return;/* the home screen says its own picture's orientation */p.innerHTML=p.innerHTML.replace('צפון למעלה',BD.UP)})}
  if(window.BD&&BD.ARR){const st=document.createElement('style');st.textContent='.chip i{background-image:url('+IP('img/arrival.jpg')+')}';document.head.appendChild(st)}
  if(window.BD){$('tPh').hidden=!BD.PH}if(typeof where==='undefined'||!['apt','arr','flr'].includes(where))$('sub').textContent=TSUB()   /* a deep link to a home, the lobby or a floor keeps its own line */})();
/* Light hints: one short line per screen telling what to do here and how to go back.
   Shown once per visit for each kind of screen, fades out by itself or at the first touch.
   A hidden live region also tells screen readers which screen opened. */
(function(){
const $=id=>document.getElementById(id),body=document.body,T360='\u2066360°\u2069';
const touch=()=>matchMedia('(hover:none)').matches,tap=()=>touch()?'הקישו':'לחצו',sm=()=>touch()&&matchMedia('(max-width:760px),(max-height:499px)').matches,
  port=()=>matchMedia('(orientation:portrait)').matches,side=()=>!port()&&innerHeight<500,eb=()=>document.querySelector('#fcard .eyebrow');
const H={
  dist:()=>touch()?'הקישו על מגדל כדי להיכנס אליו':'לחצו על מגדל כדי להיכנס אליו',
  home:()=>sm()?'החליקו אצבע על המגדל ובחרו קומה':(touch()?'החליקו אצבע על המגדל ובחרו קומה':'עברו עם העכבר על המגדל ולחצו על קומה')+' · חזרה: ״כל השכונה״ משמאל למעלה',
  flr:()=>{const ph=typeof floor!=='undefined'&&floor===PHT,w=ph?' על פנטהאוז כדי לראות אותו':' על דירה כדי לראות אותה';return sm()?'הקישו'+w:tap()+w+' · חזרה: ״חזרה למגדל״'},
  apt:()=>sm()?'הקישו על מספר כדי להיכנס לחדר':tap()+' על מספר בתמונה כדי להיכנס לחדר ב-'+T360+' · חזרה: ״חזרה לקומה״',
  arr:()=>sm()?'הקישו על נקודה כדי להיכנס אליה':tap()+' על נקודה כדי להיכנס אליה ב-'+T360+' · חזרה: ״חזרה למגדל״',
  tour:()=>touch()?'לסגירה הקישו על ✕ למעלה':'✕ או Esc סוגרים את התצוגה'
};
const hint=document.createElement('div');hint.id='hint';hint.setAttribute('aria-hidden','true');body.appendChild(hint);
const sr=document.createElement('div');sr.className='sr';sr.setAttribute('role','status');sr.setAttribute('aria-live','polite');body.appendChild(sr);
/* once per visit for the whole site, not again in every tower; the penthouse floor has its own line */
const hk=k=>k==='flr'&&typeof floor!=='undefined'&&floor===PHT?'flrph':k;
const seen=k=>{k=hk(k);try{return sessionStorage.getItem('hint_'+k)}catch(e){return hint['s_'+k]}},mark=k=>{k=hk(k);try{sessionStorage.setItem('hint_'+k,'1')}catch(e){}hint['s_'+k]=1};
const state=()=>$('tour')&&$('tour').classList.contains('on')?'tour':body.dataset.s||($('home')&&$('home').classList.contains('on')?'home':'');
const busy=()=>body.classList.contains('sdo')||body.classList.contains('spg')||($('dlg')&&$('dlg').open);
const txt=e=>e?e.textContent.trim():'';
const NAME={dist:()=>'השכונה, בחירת מגדל',home:()=>txt($('bname'))+', בחירת קומה',bld:()=>txt($('bN')),flr:()=>txt($('fsT')),apt:()=>(document.body.classList.contains('ph')?'':'דירה ')+txt($('asT')),arr:()=>'לובי וכניסה',tour:()=>'תצוגת '+T360+', '+txt($('rName'))};
/* where the hint goes: never on the picture's points, the tags, the tower's floors or the buttons
   - desktop: under the header (tower screen: at the bottom, under the tower)
   - held upright: in the bottom bar above the slider, in place of the small print (floor, home), above the picture (arrival)
   - held sideways: in the bottom row, between the slider and the small print */
function place(k){hint.classList.remove('nor');let top=0;const z=parseFloat(getComputedStyle(hint).zoom)||1,l=innerWidth/2-150,r=innerWidth/2+150,hh=()=>hint.getBoundingClientRect().height,vis=e=>{if(!e||e.hidden)return false;const cs=getComputedStyle(e);return cs.display!=='none'&&cs.visibility!=='hidden'};
  const set=(t,x)=>{hint.style.top=(t/z)+'px';hint.style.left=x==null?'':(x/z)+'px'};hint.style.top='0px';hint.style.left='';
  const safeB=()=>{const p=document.createElement('i');p.style.cssText='position:fixed;bottom:0;height:env(safe-area-inset-bottom,0px)';body.appendChild(p);const v=p.getBoundingClientRect().height;p.remove();return v};
  if(k==='tour'){const c=$('gl'),b=c?c.getBoundingClientRect():null,f=document.querySelector('.rfoot'),bk=$('rBook'),w=hint.getBoundingClientRect().width;
    /* in the dark strip under the picture, between the button and the room name, when there is room: never on the picture */
    if(f&&vis(bk)){const fb=f.getBoundingClientRect(),kb=bk.getBoundingClientRect(),tx=[...f.querySelectorAll('h3,p')].filter(vis).map(e=>e.getBoundingClientRect()).filter(r=>r.width),x0=kb.right+12,x1=(tx.length?Math.min(...tx.map(r=>r.left)):fb.right)-12;if(fb.height&&x1-x0>=w){set(fb.top+(fb.height-hh())/2,(x0+x1)/2);return}}
    top=(b&&b.height?b.bottom:innerHeight*.7)-hh()-16;set(top);return}
  if(port()){
    if(k==='flr'||k==='apt'){const d=$('dn').getBoundingClientRect();set((d.height?d.top:innerHeight-60)-6-hh());body.classList.add('hon');return}
    if(k==='arr'){const p=document.querySelector('.arrbar'),b=(vis(p)?p:$('pill')).getBoundingClientRect();set((b.height?b.bottom:120)+10);return}
    let bot=innerHeight-12;['dn','fcard'].concat(k==='dist'?['dhd']:[]).forEach(id=>{const e=id==='dhd'?document.querySelector('.dhead'):$(id);if(!vis(e))return;
      const b=e.getBoundingClientRect();if(b.height&&b.top>innerHeight/2)bot=Math.min(bot,b.top-10)});set(bot-hh());return}
  if(side()){const d=$('dn').getBoundingClientRect(),n=document.querySelector('.note').getBoundingClientRect(),w=hint.getBoundingClientRect().width;
    if(k==='home'){set(innerHeight-safeB()-10-hh());return}
    if(k==='arr'){const h=document.querySelector('header').getBoundingClientRect();set(h.bottom+8);return}
    const sd=[...document.querySelectorAll('.side')].filter(vis).map(e=>e.getBoundingClientRect()).filter(b=>b.width&&b.bottom>innerHeight-90)[0],ng=$('navg'),gr=ng&&vis(ng)?ng.getBoundingClientRect():null,x0=Math.max(d.width&&vis($('dn'))?d.right+10:20,gr&&gr.width&&gr.top>innerHeight/2?gr.right+10:0),x1=Math.min(n.width?n.left-10:innerWidth-20,sd?sd.left-10:1e9);if(x1-x0>=w){set((d.height?d.top+d.height/2:innerHeight-30)-hh()/2,(x0+x1)/2);return}
    /* no room in the bottom row (the back buttons are there): no hint, it would lie on the picture's points (the screen reader line still says it) */
    hint.classList.add('nor');return}
  if(k==='home'){const c=document.querySelector('.schip:not([hidden])'),cb=c&&vis(c)?c.getBoundingClientRect():null;set((cb&&cb.height?cb.top-8:innerHeight-22*z)-hh());return}
  /* under every top row it would touch at its real width (the back buttons too: tablets held sideways) */
  const hw=hint.getBoundingClientRect().width||300,L=Math.min(l,innerWidth/2-hw/2-8),R=Math.max(r,innerWidth/2+hw/2+8);
  [document.querySelector('header'),$('pill'),$('back2'),$('navg')].forEach(e=>{if(!vis(e))return;
    const b=e.getBoundingClientRect();if(b.height&&b.top<innerHeight/3&&b.right>L&&b.left<R)top=Math.max(top,b.bottom)});set(top+12)}
let tShow=0,tHide=0,last='';
function hide(){clearTimeout(tHide);hint.classList.remove('on');body.classList.remove('hon');const e=eb();if(e&&e.dataset.t){e.textContent=e.dataset.t;delete e.dataset.t;e.classList.remove('hint')}}
function on(){const k=state();if(k===last)return;last=k;clearTimeout(tShow);hide();
  if(NAME[k])setTimeout(()=>{if(state()===k)sr.textContent=NAME[k]()+(H[k]&&!seen(k)?'. '+H[k]():'')},400);
  if(!H[k]||seen(k))return;
  tShow=setTimeout(function go(){if(state()!==k||busy())return;/* the cookie strip is open: wait for the answer, so the hint is never under or over it */if(body.classList.contains('ck')){tShow=setTimeout(go,600);return}mark(k);
    /* phone held upright, tower screen: the hint takes the floor card's small title, so nothing covers the tower */
    if(k==='home'&&port()&&touch()){const e=eb();if(e){e.dataset.t=e.textContent;e.textContent=H[k]();e.classList.add('hint');tHide=setTimeout(hide,8000)}return}
    hint.textContent=H[k]();place(k);hint.classList.add('on');/* phone held upright, home screen: the hint sits in the bottom bar right under the room list, so it goes sooner */tHide=setTimeout(hide,k==='apt'&&port()?3000:6500)},k==='tour'?1200:900)}
new MutationObserver(on).observe(body,{attributes:true,attributeFilter:['data-s']});
if($('tour'))new MutationObserver(on).observe($('tour'),{attributes:true,attributeFilter:['class']});
['pointerdown','keydown','wheel','scroll'].forEach(e=>addEventListener(e,()=>{if(hint.classList.contains('on')||body.classList.contains('hon'))hide()},{capture:true,passive:true}));
addEventListener('resize',()=>{if(hint.classList.contains('on'))place(state())});
/* turning the phone: a hint written for the other way of holding it goes away */
matchMedia('(orientation:portrait)').addEventListener('change',()=>{const e=eb();if(hint.classList.contains('on')||body.classList.contains('hon')||(e&&e.dataset.t))hide()});
on();
})();
