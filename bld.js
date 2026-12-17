/* the other towers of the district that have their own homes: East Residence 2 (narrow, 5 homes a floor, from the developer's plans),
   East Residence 1 (a copy of ER2 on the other side of the lake: same homes and pictures, own window views and surroundings)
   and West Residence (30 floors). index.html reads window.BD instead of its built-in East Residence 4 tables. */
(function(){
const B=window.BLD;if(!['er2','er1','west'].includes(B))return;
const R5=['living','kitchen','bedroom','bedroom2','bedroom3','bathroom','balcony'];
/* narrow tower: one plate for ER2 and ER1 (booklet even floor, north up) */
function narrow(V){
 const U={
  '01':{name:V['01'][0],face:'מזרח',view:V['01'][1],beds:'3 חדרי שינה + חדר עזרה',sh:'3 חדרי שינה',int:189,ter:20,head:90,pos:[59,45],
    rooms:R5,hs:{living:[50,58],kitchen:[51,68],bedroom:[53,44],bedroom2:[51,19],bedroom3:[52,37],bathroom:[46,45],balcony:[57.5,52]}},
  '02':{name:V['02'][0],face:'דרום ומזרח',view:V['02'][1],beds:'4 חדרי שינה + חדר עזרה',sh:'4 חדרי שינה',int:231,ter:32,head:180,rh:{bedroom:90,bedroom2:90,bedroom3:90,bedroom4:90},pos:[52,86],
    rooms:['living','kitchen','bedroom','bedroom2','bedroom3','bedroom4','bathroom','balcony'],hs:{living:[47,69],kitchen:[35,72],bedroom:[63,61],bedroom2:[61,41],bedroom3:[61,31],bedroom4:[61,22],bathroom:[54,24],balcony:[66,75]}},
  '03':{name:V['03'][0],face:'דרום-מערב',view:V['03'][1],beds:'3 חדרי שינה + חדר עזרה',sh:'3 חדרי שינה',int:197,ter:17,head:225,pos:[41.5,66],
    rooms:R5,hs:{living:[44,66],kitchen:[54,74],bedroom:[41,36],bedroom2:[42,21],bedroom3:[40,55],bathroom:[48,34],balcony:[35,77]}},
  '04':{name:V['04'][0],face:'מערב',view:V['04'][1],beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:114,ter:11,head:270,pos:[42.5,43],
    rooms:['living','kitchen','bedroom','bedroom2','bathroom','balcony'],hs:{living:[42,80],kitchen:[60,67],bedroom:[44,49],bedroom2:[44,27],bathroom:[60,35],balcony:[33,53]}},
  '05':{name:V['05'][0],face:'צפון',view:V['05'][1],beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:116,ter:16,head:0,pos:[50,28.5],
    rooms:['living','kitchen','bedroom','bedroom2','bathroom','balcony'],hs:{living:[64,40],kitchen:[63,66],bedroom:[39,42],bedroom2:[24,46],bathroom:[40,66],balcony:[50,23]}}};
 return {TOP:20,ORDER:['04','05','01','02','03'],UNITS:U,RX:{},KY:{},
  GEO:{x0:535,x1:785,yTop:197,yBot:748},
  sub:'דובאי · ג׳ומיירה איילנדס · 20 קומות · 5 דירות בקומה',
  fcL2:'2 עד 4 חדרי שינה',
  INFRA:[['מעליות',[51.3,43]],['לובי קומתי · מעליות ומדרגות',[51.3,53],1],['מדרגות',[49.3,37.5]]],
  DOORS:{'05':[51.5,35],'04':[47.9,44],'01':[55.1,48],'03':[47.9,58],'02':[51.5,66.3]},
  ZN:{lob:[[48,35],[55,35],[55,66],[48,66]],
   foot:[[43.9,23.5],[56.3,23.5],[56.3,30.5],[61.9,30.5],[61.9,80],[58.5,80],[58.5,93.5],[44.4,93.5],[44.4,80],[36.9,80],[36.9,51],[39.4,51],[39.4,34.5],[43.9,34.5]],
   u:{'05':[[43.9,23.5],[56.3,23.5],[56.3,35],[43.9,35]],
    '01':[[56.3,30.5],[61.9,30.5],[61.9,60],[55,60],[55,35],[56.3,35]],
    '04':[[39.4,35],[48,35],[48,51.1],[39.4,51.1]],
    '03':[[36.9,51.1],[48,51.1],[48,80],[36.9,80]],
    '02':[[55,60],[61.9,60],[61.9,80],[58.5,80],[58.5,93.5],[44.4,93.5],[44.4,80],[48,80],[48,66],[55,66]]}},
  KP:{vb:'120 150 700 1040',ls:40,
   u:{'05':['299,224 528,224 528,312 480,312 480,360 376,360 376,400 299,400',[414,290]],
    '01':['480,312 688,312 688,416 712,416 712,680 528,680 528,648 480,648',[600,500]],
    '04':['216,400 376,400 376,632 216,632',[296,516]],
    '03':['155,632 328,632 328,704 384,704 384,920 336,920 336,1000 155,1000',[245,820]],
    '02':['480,648 528,648 528,680 640,680 640,872 608,872 608,1104 336,1104 336,920 384,920 384,824 480,824',[500,980]]},
   core:'376,360 480,360 480,824 384,824 384,704 328,704 328,632 376,632 376,400',
   lifts:[[386,440],[434,440]],stairs:[[392,640,80,70]],txt:[[428,580,'לובי']],
   door:{'05':[428,360],'01':[480,470],'04':[376,500],'03':[360,704],'02':[430,824]},
   d:[[428,180],[428,1150],[790,660],[150,660]]}};
}
const PANO_BATH={'01_bathroom':'01_bathroom','02_bathroom':'02_bathroom','03_bathroom':'04_bathroom','04_bathroom':'05_bathroom','05_bathroom':'08_bathroom'};
let D;
if(B==='er2')D=Object.assign(narrow({
  '01':['שפת האגם','נוף למזרח (אגם Serenity ומגדל East Residence 1)'],
  '02':['הלגונות','נוף לדרום ולמזרח (הלגונות של ג׳ומיירה איילנדס ואגם Serenity)'],
  '03':['אפטאון','נוף לדרום-מערב (המועדון ומגדל אפטאון)'],
  '04':['השקיעה','נוף למערב (West Residence ומגדלי JLT)'],
  '05':['הצפון','נוף לצפון (East Residence 3 ומגדלי JLT)']}),{home:'img/b_er2.jpg',
  EDGES:[['צפון','הכביש הראשי ומגדלי JLT',[50,5]],['מזרח','אגם Serenity ובתי הטרסות',[83,62]],['מערב','West Residence',[15,30]],['דרום','ג׳ומיירה איילנדס',[30,95]]]});
if(B==='er1')D=Object.assign(narrow({
  '01':['המדוז','נוף למזרח (המדוז ואמירייטס הילס)'],
  '02':['הלגונות','נוף לדרום ולמזרח (ג׳ומיירה איילנדס והמדוז)'],
  '03':['שפת האגם','נוף לדרום-מערב (אגם Serenity ומגדל East Residence 2)'],
  '04':['השכונה','נוף למערב (אגם Serenity ומגדל East Residence 2)'],
  '05':['האופק','נוף לצפון (East Residence 6 בבנייה ומגדלי JLT)']}),{home:'img/b_er1.jpg',
  EDGES:[['צפון','East Residence 6 והכביש הראשי',[50,5]],['מזרח','המדוז',[83,40]],['מערב','אגם Serenity',[15,62]],['דרום','ג׳ומיירה איילנדס',[30,95]]]});
/* West Residence: 30 floors, 10 homes a floor (developer plan wph-24, north up). Homes 06, 08 and 10 are mirror twins of 05, 07 and 09
   and face the same way, so their 360 rooms are the same pictures (D.AL). */
if(B==='west'){
 const R3=['living','kitchen','bedroom','bedroom2','bathroom','balcony'],R1=['living','kitchen','bedroom','bathroom','balcony'];
 const one=(name,view,int,ter,pos,hs,head)=>({name,face:'צפון',view,beds:'חדר שינה אחד',sh:'חדר שינה',int,ter,head:head||0,pos,rooms:R1,hs});
 D={TOP:30,ORDER:['04','05','06','07','08','09','10','01','02','03'],RX:{},KY:{},home:'img/b_west.jpg',
  GEO:{x0:612,x1:993,yTop:152,yBot:715},
  sub:'דובאי · ג׳ומיירה איילנדס · 30 קומות · 10 דירות בקומה',
  fcL2:'1 עד 3 חדרי שינה',
  UNITS:{
   '01':{name:'מגדלי השכונה',face:'מזרח',view:'נוף למזרח (מגדלי השכונה ואגם Serenity)',beds:'3 חדרי שינה',sh:'3 חדרי שינה',int:222,ter:22,head:90,pos:[66.8,52.1],
     rooms:R5,hs:{living:[58,47],kitchen:[56,28],bedroom:[46,68],bedroom2:[41,67],bedroom3:[51,18],bathroom:[53,13],balcony:[52,80]}},
   '02':{name:'המועדון',face:'דרום',view:'נוף לדרום (המועדון וג׳ומיירה איילנדס)',beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:108,ter:17,head:180,pos:[53.2,60.6],
     rooms:R3,hs:{living:[25,60],kitchen:[25,33],bedroom:[40,62],bedroom2:[62,60],bathroom:[47,33],balcony:[50,82]}},
   '03':{name:'האיים',face:'דרום',view:'נוף לדרום (ג׳ומיירה איילנדס ומגדל אפטאון)',beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:112,ter:16,head:180,pos:[39.4,62.5],
     rooms:R3,hs:{living:[65,66],kitchen:[58,30],bedroom:[47,63],bedroom2:[30,63],bathroom:[50,33],balcony:[48,86]}},
   '04':{name:'אפטאון',face:'דרום-מערב',view:'נוף לדרום-מערב (מגדל אפטאון)',beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:122,ter:9,head:225,pos:[30.7,54.7],
     rooms:R3,hs:{living:[42,64],kitchen:[55,60],bedroom:[42,43],bedroom2:[45,27],bathroom:[56,22],balcony:[42,88]}},
   '05':one('אלמס','נוף לצפון (מגדלי JLT ומגדל אלמס)',75,8,[34.5,40],{living:[42,38],kitchen:[36,72],bedroom:[55,40],bathroom:[58,66],balcony:[50,14]}),
   '06':one('הכיכר','נוף לצפון (מגדלי JLT ומגדל אלמס)',70,8,[40.8,40],{living:[63,38],kitchen:[60,78],bedroom:[37,40],bathroom:[43,80],balcony:[45,17]}),
   '07':one('המרינה','נוף לצפון (מגדלי JLT והמרינה ברקע)',70,9,[47.1,36.5],{living:[42,40],kitchen:[40,78],bedroom:[66,42],bathroom:[60,78],balcony:[56,22]}),
   '08':one('המגדלים','נוף לצפון (מגדלי JLT והמרינה ברקע)',70,8,[52.9,36.5],{living:[64,40],kitchen:[64,70],bedroom:[38,40],bathroom:[47,70],balcony:[55,15]}),
   '09':one('העיר','נוף לצפון (מגדלי JLT ומגדל East Residence 3)',71,6,[59.2,35.4],{living:[60,32],kitchen:[55,57],bedroom:[38,30],bathroom:[47,60],balcony:[55,15]},20),
   '10':one('האורות','נוף לצפון (מגדלי JLT ומגדל East Residence 3)',73,8,[65.6,35.4],{living:[56,33],kitchen:[57,55],bedroom:[37,30],bathroom:[33,53],balcony:[50,14]},20)},
  INFRA:[['מעליות',[50.2,44]],['לובי קומתי · מעליות ומדרגות',[50.3,49.5],1],['מדרגות',[39.2,53.7]],['מדרגות',[58.6,49.5]]],
  DOORS:{'01':[60,47.6],'02':[53.2,52.8],'03':[44,54.7],'04':[35.9,50],'05':[34.5,45],'06':[40.8,45],'07':[47.1,41.7],'08':[52.9,41.7],'09':[59.2,41.7],'10':[65.6,41.7]},
  ZN:{lob:[[44.3,42.4],[56.4,42.4],[56.4,52.8],[44.3,52.8]],foot:[[25.5,29.1],[73.5,29.1],[73.5,70.3],[25.5,70.3]],
   u:{'01':[[60,37.2],[73.5,37.2],[73.5,67],[60,67]],'02':[[45.3,52.8],[61.1,52.8],[61.1,68.3],[45.3,68.3]],'03':[[33.4,54.7],[45.4,54.7],[45.4,70.3],[33.4,70.3]],'04':[[25.5,44.3],[35.9,44.3],[35.9,65.1],[25.5,65.1]],'05':[[31.2,34.9],[37.8,34.9],[37.8,45],[31.2,45]],'06':[[37.4,34.9],[44.2,34.9],[44.2,45],[37.4,45]],'07':[[44,31.4],[50.2,31.4],[50.2,41.7],[44,41.7]],'08':[[49.8,31.4],[56,31.4],[56,41.7],[49.8,41.7]],'09':[[55.8,29.1],[62.6,29.1],[62.6,41.7],[55.8,41.7]],'10':[[62.2,29.1],[69,29.1],[69,41.7],[62.2,41.7]]}},
  KP:{vb:'320 215 960 470',ls:28,
   u:{'01':['960,335 1176,335 1176,603 960,603',[1068,474]],'02':['725,475 978,475 978,615 725,615',[851,550]],'03':['534,492 726,492 726,633 534,633',[630,568]],'04':['408,399 574,399 574,586 408,586',[491,498]],'05':['499,314 605,314 605,405 499,405',[552,365]],'06':['598,314 707,314 707,405 598,405',[653,365]],'07':['704,283 803,283 803,375 704,375',[754,334]],'08':['797,283 896,283 896,375 797,375',[846,334]],'09':['893,262 1002,262 1002,375 893,375',[947,324]],'10':['995,262 1104,262 1104,375 995,375',[1050,324]]},
   core:'709,382 902,382 902,475 709,475',lifts:[[789,384],[789,440]],stairs:[[607,468,40,30],[918,430,40,30]],txt:[[745,436,'לובי']],
   door:{'01':[960,428],'02':[851,475],'03':[704,492],'04':[574,450],'05':[552,405],'06':[653,405],'07':[754,375],'08':[846,375],'09':[947,375],'10':[1050,375]},
   d:[[800,240],[800,672],[1222,450],[378,450]]},
  EDGES:[['צפון','הכביש הראשי ומגדלי JLT',[50,6]],['מזרח','East Residence 2 ואגם Serenity',[88,50]],['דרום','המועדון וג׳ומיירה איילנדס',[50,94]],['מערב','מגדל אלמס ואפטאון',[12,50]]]};
 D.AL={'06':'05','08':'07','10':'09'};
}
if(!D)return;
D.PA=B==='west'?{'01_bathroom':'01_bathroom','02_bathroom':'02_bathroom','03_bathroom':'04_bathroom','04_bathroom':'05_bathroom','05_bathroom':'08_bathroom','06_bathroom':'08_bathroom','07_bathroom':'06_bathroom','08_bathroom':'06_bathroom','09_bathroom':'07_bathroom','10_bathroom':'07_bathroom'}:PANO_BATH;
/* the same screens as tower 4: a floor picture per height (D.FIMG), four floor flights (D.FLY), own arrival picture (D.ARR) and
   two penthouses on the top floor (D.PH, D.PHZ), each switched on only when its pictures are in the repo */
D.ip=p=>{if(p==='img/home.jpg')return D.home;
  let m=/^img\/floor(_low|_mid|_ph)?(_n)?\.jpg$/.exec(p);if(m)return 'img/'+B+'/floor'+(D.FIMG?(m[1]||''):'')+(m[2]||'')+'.jpg';
  if(D.FLY&&/^fly\/\w+\.mp4$/.test(p))return p.replace('fly/','fly/'+B+'/');
  if(D.ARR&&/^img\/arrival(_n)?\.jpg$/.test(p))return p.replace('img/','img/'+B+'/');
  if(/^img\/(apt|th)_/.test(p))return p.replace('img/','img/'+B+'/');
  m=/^pano\/(\d\d_\w+?)_(day|night)\.jpg$/.exec(p);if(m&&D.AL&&D.AL[m[1].slice(0,2)]&&!D.PA[m[1]])m[1]=D.AL[m[1].slice(0,2)]+m[1].slice(2);if(m)return D.PA[m[1]]?'pano/'+D.PA[m[1]]+'_'+m[2]+'.jpg':'pano/'+B+'/'+m[1]+'_'+m[2]+'.jpg';
  return p};
window.BD=D;
})();
