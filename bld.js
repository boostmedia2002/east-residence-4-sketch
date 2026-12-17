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
if(!D)return; /* West Residence: data added with its pictures */
D.PA=PANO_BATH;
D.ip=p=>{if(p==='img/home.jpg')return D.home;
  let m=/^img\/floor(?:_low|_mid|_ph)?(_n)?\.jpg$/.exec(p);if(m)return 'img/'+B+'/floor'+(m[1]||'')+'.jpg';
  if(/^img\/(apt|th)_/.test(p))return p.replace('img/','img/'+B+'/');
  m=/^pano\/(\d\d_\w+?)_(day|night)\.jpg$/.exec(p);if(m)return D.PA[m[1]]?'pano/'+D.PA[m[1]]+'_'+m[2]+'.jpg':'pano/'+B+'/'+m[1]+'_'+m[2]+'.jpg';
  return p};
window.BD=D;
})();
