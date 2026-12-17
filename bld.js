/* the other towers of the district that have their own homes: East Residence 2 (narrow, 5 homes a floor, from the developer's plans),
   East Residence 1 (a copy of ER2 on the other side of the lake: same homes and pictures, own window views and surroundings)
   and West Residence (30 floors). index.html reads window.BD instead of its built-in East Residence 4 tables. */
(function(){
const B=window.BLD;if(!['er2','er1','west'].includes(B))return;
const R5=['living','kitchen','bedroom','bedroom2','bedroom3','bathroom','balcony'];
/* narrow tower: one plate for ER2 and ER1 (booklet even floor). Key plan KP: north up; floor and penthouse pictures: seen from the east, west up */
function narrow(V){
 const U={
  '01':{name:V['01'][0],face:'מזרח',view:V['01'][1],beds:'3 חדרי שינה + חדר עזרה',sh:'3 חדרי שינה',int:189,ter:20,head:90,pos:[64,70],
    rooms:R5,hs:{living:[82,60],kitchen:[77,20],bedroom:[12,65],bedroom2:[56,65],bedroom3:[35,62],bathroom:[17,30],balcony:[35,92]}},
  '02':{name:V['02'][0],face:'דרום ומזרח',view:V['02'][1],beds:'4 חדרי שינה + חדר עזרה',sh:'4 חדרי שינה',int:231,ter:32,head:180,rh:{bedroom:90,bedroom2:90,bedroom3:90,bedroom4:90},pos:[30,60],
    rooms:['living','kitchen','bedroom','bedroom2','bedroom3','bedroom4','bathroom','balcony'],hs:{living:[20,64],kitchen:[44,40],bedroom:[74,78],bedroom2:[92,78],bedroom3:[22,40],bedroom4:[22,14],bathroom:[84,56],balcony:[55,90]}},
  '03':{name:V['03'][0],face:'דרום-מערב',view:V['03'][1],beds:'3 חדרי שינה + חדר עזרה',sh:'3 חדרי שינה',int:197,ter:17,head:225,pos:[39,33],
    rooms:R5,hs:{living:[20,38],kitchen:[86,52],bedroom:[60,40],bedroom2:[45,40],bedroom3:[83,35],bathroom:[55,78],balcony:[50,18]}},
  '04':{name:V['04'][0],face:'מערב',view:V['04'][1],beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:114,ter:11,head:270,pos:[60,33],
    rooms:['living','kitchen','bedroom','bedroom2','bathroom','balcony'],hs:{living:[52,62],kitchen:[56,30],bedroom:[20,62],bedroom2:[86,62],bathroom:[24,23],balcony:[50,92]}},
  '05':{name:V['05'][0],face:'צפון',view:V['05'][1],beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:116,ter:16,head:0,pos:[76,45],
    rooms:['living','kitchen','bedroom','bedroom2','bathroom','balcony'],hs:{living:[25,62],kitchen:[32,35],bedroom:[73,30],bedroom2:[74,72],bathroom:[55,68],balcony:[30,92]}}};
 return {TOP:20,ORDER:['04','05','01','02','03'],UNITS:U,RX:{},KY:{},
  GEO:{x0:535,x1:785,yTop:197,yBot:748},UP:'מערב למעלה',
  sub:'דובאי · ג׳ומיירה איילנדס · 20 קומות · 5 דירות בקומה · 2 פנטהאוזים בקומה 20',
  fcL2:'2 עד 4 חדרי שינה',
  INFRA:[['מעליות',[50,51.5]],['לובי קומתי · מעליות ומדרגות',[56,47.5],1],['מדרגות',[43,50]],['מדרגות',[67,50]]],
  DOORS:{'03':[45,45],'04':[63.8,44],'05':[72,49],'01':[55,58.5],'02':[33.5,48]},
  ZN:{lob:[[33,45],[46.5,45],[46.5,37],[52.5,37],[52.5,45],[72,45],[72,52],[62,53.5],[62,58.5],[51.5,58.5],[48,56],[38,56],[38,53],[33,53]],
   foot:[[27,23],[52,23],[52,24],[68,24],[68,33],[82,33],[82,61],[79,61],[79,84],[48,84],[48,74],[17,74],[17,37],[27,37]],
   u:{'03':[[27,23],[52,23],[52,37],[46.5,37],[46.5,45],[27,45]],
    '04':[[52,24],[68,24],[68,45],[52,45]],
    '05':[[68,33],[82,33],[82,61],[76.5,61],[76.5,52],[72,52],[72,45],[68,45]],
    '01':[[48,58.5],[62,58.5],[62,53.5],[72,53.5],[72,52],[76.5,52],[76.5,61],[79,61],[79,84],[48,84]],
    '02':[[17,37],[27,37],[27,45],[33,45],[33,53],[38,53],[38,56],[48,56],[48,74],[17,74]]},
   lobP:[[46,36],[58.5,36],[58.5,54],[46,54]],
   PA:[[27,23],[51.5,23],[51.5,36],[46,36],[46,54],[49.5,54],[49.5,73.5],[17,73.5],[17,37],[27,37]],
   PB:[[51.5,23],[68,23],[68,33],[82,33],[82,62],[78.5,62],[78.5,82],[49.5,82],[49.5,54],[58.5,54],[58.5,36],[51.5,36]],
   PAp:[[0,0],[0,0],[0,0]],PBp:[[0,0],[0,0],[0,0]]},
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
  EDGES:[['מערב','West Residence ומגדלי JLT',[45,3]],['צפון','הכביש הראשי',[92,30]],['דרום','ג׳ומיירה איילנדס ואגם Serenity',[7,42]],['מזרח','אגם Serenity ובתי הטרסות',[88,90]]],
  PHN:[['האגם','נוף לדרום (ג׳ומיירה איילנדס ואגם Serenity)'],['קו הרקיע','נוף לצפון (מגדלי JLT והכביש הראשי)']]});
if(B==='er1')D=Object.assign(narrow({
  '01':['המדוז','נוף למזרח (המדוז ואמירייטס הילס)'],
  '02':['הלגונות','נוף לדרום ולמזרח (ג׳ומיירה איילנדס והמדוז)'],
  '03':['שפת האגם','נוף לדרום-מערב (אגם Serenity ומגדל East Residence 2)'],
  '04':['השכונה','נוף למערב (אגם Serenity ומגדל East Residence 2)'],
  '05':['האופק','נוף לצפון (East Residence 6 בבנייה ומגדלי JLT)']}),{home:'img/b_er1.jpg',
  EDGES:[['מערב','אגם Serenity ו-East Residence 2',[45,3]],['צפון','East Residence 6 בבנייה',[92,30]],['דרום','ג׳ומיירה איילנדס',[7,42]],['מזרח','המדוז',[88,90]]],
  PHN:[['האיים','נוף לדרום (ג׳ומיירה איילנדס ואגם Serenity)'],['הכתר','נוף לצפון (East Residence 6 ומגדלי JLT)']]});
/* West Residence: 30 floors, 10 homes a floor (developer plan wph-24, north up). Homes 06, 08 and 10 are mirror twins of 05, 07 and 09
   and face the same way, so their 360 rooms are the same pictures (D.AL). */
if(B==='west'){
 const R3=['living','kitchen','bedroom','bedroom2','bathroom','balcony'],R1=['living','kitchen','bedroom','bathroom','balcony'];
 const one=(name,view,int,ter,pos,hs,head)=>({name,face:'צפון',view,beds:'חדר שינה אחד',sh:'חדר שינה',int,ter,head:head||0,pos,rooms:R1,hs});
 D={TOP:30,ORDER:['04','05','06','07','08','09','10','01','02','03'],RX:{},KY:{},home:'img/b_west.jpg',
  GEO:{x0:612,x1:993,yTop:152,yBot:715},
  sub:'דובאי · ג׳ומיירה איילנדס · 30 קומות · 10 דירות בקומה · 2 פנטהאוזים בקומה 30',
  fcL2:'1 עד 3 חדרי שינה',
  UNITS:{
   '01':{name:'מגדלי השכונה',face:'מזרח',view:'נוף למזרח (מגדלי השכונה ואגם Serenity)',beds:'3 חדרי שינה',sh:'3 חדרי שינה',int:222,ter:22,head:90,pos:[79,55],
     rooms:R5,hs:{living:[66,58],kitchen:[50,18],bedroom:[65,15],bedroom2:[17,63],bedroom3:[47,63],bathroom:[12,35],balcony:[80,85]}},
   '02':{name:'המועדון',face:'דרום',view:'נוף לדרום (המועדון וג׳ומיירה איילנדס)',beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:108,ter:17,head:180,pos:[53,66],
     rooms:R3,hs:{living:[55,60],kitchen:[70,28],bedroom:[22,62],bedroom2:[45,62],bathroom:[25,23],balcony:[40,85]}},
   '03':{name:'האיים',face:'דרום',view:'נוף לדרום (ג׳ומיירה איילנדס ומגדל אפטאון)',beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:112,ter:16,head:180,pos:[31,68],
     rooms:R3,hs:{living:[83,60],kitchen:[68,30],bedroom:[16,65],bedroom2:[36,65],bathroom:[25,25],balcony:[50,92]}},
   '04':{name:'אפטאון',face:'דרום-מערב',view:'נוף לדרום-מערב (מגדל אפטאון)',beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:122,ter:9,head:225,pos:[14,55],
     rooms:R3,hs:{living:[35,60],kitchen:[62,58],bedroom:[38,14],bedroom2:[37,40],bathroom:[55,40],balcony:[28,85]}},
   '05':one('אלמס','נוף לצפון (מגדלי JLT ומגדל אלמס)',75,8,[25,33],{living:[37,42],kitchen:[22,78],bedroom:[73,42],bathroom:[73,72],balcony:[50,12]}),
   '06':one('הכיכר','נוף לצפון (מגדלי JLT ומגדל אלמס)',70,8,[35,33],{living:[63,42],kitchen:[78,78],bedroom:[27,42],bathroom:[27,72],balcony:[50,12]}),
   '07':one('המרינה','נוף לצפון (מגדלי JLT והמרינה ברקע)',70,9,[44.5,30],{living:[38,45],kitchen:[28,85],bedroom:[68,45],bathroom:[70,78],balcony:[50,15]}),
   '08':one('המגדלים','נוף לצפון (מגדלי JLT והמרינה ברקע)',70,8,[54,30],{living:[62,45],kitchen:[72,85],bedroom:[32,45],bathroom:[30,78],balcony:[50,15]}),
   '09':one('העיר','נוף לצפון (מגדלי JLT ומגדל East Residence 3)',71,6,[63.5,28],{living:[55,45],kitchen:[72,78],bedroom:[33,42],bathroom:[30,80],balcony:[50,12]},20),
   '10':one('האורות','נוף לצפון (מגדלי JLT ומגדל East Residence 3)',73,8,[73,28],{living:[55,45],kitchen:[72,78],bedroom:[33,42],bathroom:[30,80],balcony:[50,12]},20)},
  INFRA:[['מעליות',[50,51]],['לובי קומתי · מעליות ומדרגות',[50,45.5],1],['מדרגות',[29,54.5]],['מדרגות',[66,48.5]]],
  DOORS:{'01':[76.4,38],'02':[53,55.5],'03':[31,58],'04':[23,45],'05':[25,40],'06':[35,40],'07':[40.3,37.5],'08':[59.5,37.5],'09':[68.6,35.5],'10':[70.5,35.5]},
  ZN:{lob:[[24,40],[40,40],[40,36.5],[59,36.5],[59,40],[78,40],[78,52],[60,52],[60,54],[41,54],[41,58],[22,58],[22,51],[24,51]],
   foot:[[20,28],[40,28],[40,24],[58,24],[58,22],[78,22],[78,30],[88,30],[88,72],[66,72],[66,80],[19,80],[19,70],[7,70],[7,40],[20,40]],
   u:{'01':[[66,52],[78,52],[78,30],[88,30],[88,72],[66,72]],'02':[[41,54],[60,54],[60,52],[66,52],[66,80],[41,80]],'03':[[22,58],[41,58],[41,80],[19,80],[19,72],[22,72]],'04':[[7,40],[24,40],[24,51],[22,51],[22,70],[7,70]],
    '05':[[20,28],[30,28],[30,40],[20,40]],'06':[[30,28],[40,28],[40,40],[30,40]],'07':[[40,24],[49.5,24],[49.5,36.5],[40,36.5]],'08':[[49.5,24],[59,24],[59,36.5],[49.5,36.5]],'09':[[59,22],[68.5,22],[68.5,40],[59,40]],'10':[[68.5,22],[78,22],[78,40],[68.5,40]]},
   lobP:[[40,37],[60,37],[60,54],[40,54]],
   PA:[[7,40],[20,40],[20,26],[50,26],[50,37],[40,37],[40,54],[50,54],[50,80],[19,80],[19,70],[7,70]],
   PB:[[50,22],[78,22],[78,34],[85,34],[89,72],[66,72],[66,80],[50,80],[50,54],[60,54],[60,37],[50,37]],
   PAp:[[0,0],[0,0],[0,0]],PBp:[[0,0],[0,0],[0,0]]},
  KP:{vb:'320 215 960 470',ls:28,
   u:{'01':['960,335 1176,335 1176,603 960,603',[1068,474]],'02':['725,475 978,475 978,615 725,615',[851,550]],'03':['534,492 726,492 726,633 534,633',[630,568]],'04':['408,399 574,399 574,586 408,586',[491,498]],'05':['499,314 605,314 605,405 499,405',[552,365]],'06':['598,314 707,314 707,405 598,405',[653,365]],'07':['704,283 803,283 803,375 704,375',[754,334]],'08':['797,283 896,283 896,375 797,375',[846,334]],'09':['893,262 1002,262 1002,375 893,375',[947,324]],'10':['995,262 1104,262 1104,375 995,375',[1050,324]]},
   core:'709,382 902,382 902,475 709,475',lifts:[[789,384],[789,440]],stairs:[[607,468,40,30],[918,430,40,30]],txt:[[745,436,'לובי']],
   door:{'01':[960,428],'02':[851,475],'03':[704,492],'04':[574,450],'05':[552,405],'06':[653,405],'07':[754,375],'08':[846,375],'09':[947,375],'10':[1050,375]},
   d:[[800,240],[800,672],[1222,450],[378,450]]},
  EDGES:[['צפון','הכביש הראשי ומגדלי JLT',[50,3]],['מזרח','East Residence 2 ואגם Serenity',[94,45]],['דרום','המועדון וג׳ומיירה איילנדס',[50,95]],['מערב','מגדל אלמס ואפטאון',[6,30]]],
  PHN:[['השקיעה','נוף למערב (מגדל אלמס ואפטאון)'],['הזריחה','נוף למזרח (East Residence 2 ואגם Serenity)']]};
 D.AL={'06':'05','08':'07','10':'09'};
}
if(!D)return;
/* narrow towers: the floor picture is seen from the east (west up), so turn the key plan the same way: west up, north right */
if(B!=='west'){const K=D.KP,[x0,y0,w,h]=K.vb.split(' ').map(Number),P=([x,y])=>[-y,x],S=s=>s.split(' ').map(p=>P(p.split(',').map(Number)).join(',')).join(' '),ls=K.ls||52;
 const u={};Object.entries(K.u).forEach(([k,[p,c]])=>u[k]=[S(p),P(c)]);const dr={};Object.entries(K.door).forEach(([k,c])=>dr[k]=P(c));
 D.KP={vb:[-(y0+h),x0,h,w].join(' '),ls,u,core:S(K.core),lifts:K.lifts.map(([x,y])=>[-(y+ls),x]),stairs:K.stairs.map(([x,y,a,b])=>[-(y+b),x,b,a]),
  txt:K.txt.map(([x,y,t])=>[...P([x,y]),t]),door:dr,d:[[-(y0+h/2),x0+30],[-(y0+h/2),x0+w-10],[-y0-30,x0+w/2],[-(y0+h)+30,x0+w/2]],dt:['מערב ▲','מזרח ▼','צפון','דרום']};}
/* tower 4's screens for this tower too: own floor pictures (regular floors share one picture, the top floor is the penthouse floor),
   four floor flights, own arrival picture and two penthouses on the top floor, whose 360 rooms are tower 4's penthouse rooms */
D.FIMG={ph:'floor_ph',top:'floor',mid:'floor',low:'floor'};D.FLY=1;D.ARR=1;
{const W=B==='west',N=D.PHN,R7=['living','kitchen','bedroom','bedroom2','bedroom3','bathroom','terrace'],
  rn={living:['הסלון הגדול','סלון, פינת אוכל ומטבח פתוח עם אי'],kitchen:['המטבח','אי שיש מול פינת האוכל והבריכה'],bedroom:['סוויטת ההורים','אמבט וחדר ארונות'],bedroom2:['חדר שינה שני',null],bedroom3:['חדר שינה שלישי',null],bathroom:['חדר הרחצה של ההורים','אמבט עומד ומקלחון'],terrace:['מרפסת עם בריכה פרטית',null]},
  ph=(k,n,face,head,int,ter,pos,door,hs)=>({ph:1,name:n[0],face,view:n[1],beds:W?'סוויטת הורים ועוד 2 חדרי שינה · בריכה פרטית':'סוויטת הורים, חדר שינה נוסף וחדר משפחה · בריכה פרטית',sh:W?'3 חדרי שינה':'2 חדרי שינה',int,ter,head,pos,door,rooms:W?R7:R7.filter(r=>r!=='bedroom3'),hs,rn});
 D.PH=W?{PA:ph('PA',N[0],'מערב',270,496,58,[27,62],[40,46],{living:[27,47],kitchen:[45,58],bedroom:[29,73],bedroom2:[21,73],bedroom3:[28.3,34.5],bathroom:[36,32],terrace:[16,52]}),
         PB:ph('PB',N[1],'מזרח',90,488,56,[72,62],[60,46],{living:[66,62],kitchen:[74,57],bedroom:[58,70],bedroom2:[75.8,28],bedroom3:[70.3,28],bathroom:[73.3,35],terrace:[82,50]})}
       :{PA:ph('PA',N[0],'דרום',180,418,46,[30,60],[47.5,47],{living:[31,60],kitchen:[44.5,63],bedroom:[37,30],bedroom2:[43,28],bathroom:[40,43],terrace:[22,47]}),
         PB:ph('PB',N[1],'צפון',0,402,44,[68,62],[56,47],{living:[70,62],kitchen:[54,62],bedroom:[53,31],bedroom2:[66,32],bathroom:[70,46],terrace:[79,47]})};
 D.PHZ={INFRA:[['לובי מעליות',W?[50,45.5]:[51.5,45],1]],EDGES:D.EDGES,DIM:{PA:D.ZN.PB,PB:D.ZN.PA},size:W?'488 עד 496 מ״ר':'402 עד 418 מ״ר'}}
D.PA=B==='west'?{'01_bathroom':'01_bathroom','02_bathroom':'02_bathroom','03_bathroom':'04_bathroom','04_bathroom':'05_bathroom','05_bathroom':'08_bathroom','06_bathroom':'08_bathroom','07_bathroom':'06_bathroom','08_bathroom':'06_bathroom','09_bathroom':'07_bathroom','10_bathroom':'07_bathroom'}:PANO_BATH;
/* the same screens as tower 4: a floor picture per height (D.FIMG), four floor flights (D.FLY), own arrival picture (D.ARR) and
   two penthouses on the top floor (D.PH, D.PHZ) */
D.ip=p=>{if(p==='img/home.jpg')return D.home;
  let q=/^img\/apt_P[AB](_n)?\.jpg$/.exec(p);if(q&&D.PH)return 'img/'+B+'/floor_ph'+(q[1]||'')+'.jpg';
  if(D.FLY&&/^fly\/\w+\.mp4$/.test(p))return p.replace('fly/','fly/'+B+'/').replace('_m.mp4','.mp4');
  if(D.ARR&&/^img\/arrival(_n)?\.jpg$/.test(p))return p.replace('img/','img/'+(B==='er1'?'er2':B)+'/');
  if(B==='er1'&&/^img\/(apt|th)_\d/.test(p))return p.replace('img/','img/er2/');
  q=/^pano\/(P[AB]_\w+?)_(day|night)\.jpg$/.exec(p);if(q&&D.PH)return p;
  let m=/^img\/floor(_low|_mid|_ph)?(_n)?\.jpg$/.exec(p);if(m)return 'img/'+B+'/floor'+(D.FIMG?(m[1]||''):'')+(m[2]||'')+'.jpg';
  if(/^img\/(apt|th)_/.test(p))return p.replace('img/','img/'+B+'/');
  m=/^pano\/(\d\d_\w+?)_(day|night)\.jpg$/.exec(p);if(m&&D.AL&&D.AL[m[1].slice(0,2)]&&!D.PA[m[1]])m[1]=D.AL[m[1].slice(0,2)]+m[1].slice(2);if(m)return D.PA[m[1]]?'pano/'+D.PA[m[1]]+'_'+m[2]+'.jpg':'pano/'+B+'/'+m[1]+'_'+m[2]+'.jpg';
  return p};
window.BD=D;
})();
