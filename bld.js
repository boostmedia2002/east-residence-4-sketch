/* the other towers of the district that have their own homes: East Residence 2 (narrow, 5 homes a floor, from the developer's plans),
   East Residence 1 (a copy of ER2 on the other side of the lake: same homes and pictures, own window views and surroundings)
   and West Residence (30 floors). index.html reads window.BD instead of its built-in East Residence 4 tables. */
(function(){
const B=window.BLD;if(!['er2','er1','west'].includes(B))return;document.documentElement.classList.add('bd');
const R5=['living','kitchen','bedroom','bedroom2','bedroom3','bathroom','balcony'];
/* narrow tower: one plate for ER2 and ER1 (booklet even floor). Key plan KP: north up; floor and penthouse pictures: seen from the east, west up */
function narrow(V){
 const U={
  '01':{name:V['01'][0],face:'מזרח',view:V['01'][1],beds:'3 חדרי שינה + חדר עזרה',sh:'3 חדרי שינה',int:189,ter:20,head:90,rh:{kitchen:0},pos:[64,70],rn:{bedroom:['חדר שינה הורים','חדר ארונות וחדר רחצה צמוד']},
    rooms:R5,hs:{living:[55,65],kitchen:[53,84],bedroom:[59,13],bedroom2:[60,34],bedroom3:[60,45],bathroom:[45,12],balcony:[72,40]}},
  '02':{name:V['02'][0],face:'דרום-מזרח',view:V['02'][1],beds:'4 חדרי שינה + חדר עזרה',sh:'4 חדרי שינה',int:231,ter:32,head:180,rh:{living:90,kitchen:90,bedroom:90,bedroom2:90,bedroom3:90,bedroom4:90},rn:{bedroom3:['חדר שינה שלישי',V['01'][1]],bedroom4:['חדר שינה רביעי',V['01'][1]]},pos:[30,60],
    rooms:['living','kitchen','bedroom','bedroom2','bedroom3','bedroom4','bathroom','balcony'],hs:{living:[52,72],kitchen:[27,75],bedroom:[63,13],bedroom2:[65,28],bedroom3:[65,40],bedroom4:[66,52],bathroom:[53,15],balcony:[50,91]}},
  '03':{name:V['03'][0],face:'דרום-מערב',view:V['03'][1],beds:'3 חדרי שינה + חדר עזרה',sh:'3 חדרי שינה',int:197,ter:17,head:225,rh:{bedroom:315,bedroom2:315},pos:[39,33],rn:{bedroom:['חדר שינה הורים','חדר ארונות וחדר רחצה צמוד']},
    rooms:R5,hs:{living:[37,72],kitchen:[66,75],bedroom:[37,17],bedroom2:[35,32],bedroom3:[35,49],bathroom:[50,13],balcony:[22,82]}},
  '04':{name:V['04'][0],face:'מערב',view:V['04'][1],beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:114,ter:11,head:270,pos:[60,33],rn:{bedroom:['חדר שינה הורים','חדר ארונות וחדר רחצה צמוד']},
    rooms:['living','kitchen','bedroom','bedroom2','bathroom','balcony'],hs:{living:[38,85],kitchen:[79.7,69.6],bedroom:[44.3,11.4],bedroom2:[41.8,31.6],bathroom:[77.2,21.5],balcony:[17.7,59.5]}},
  '05':{name:V['05'][0],face:'צפון-מזרח',view:V['05'][1],beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:116,ter:16,head:0,rh:{living:90,kitchen:90},pos:[76,45],rn:{bedroom:['חדר שינה הורים','חדר ארונות וחדר רחצה צמוד']},
    rooms:['living','kitchen','bedroom','bedroom2','bathroom','balcony'],hs:{living:[75,28],kitchen:[76,66],bedroom:[24,40],bedroom2:[43,32],bathroom:[60,65],balcony:[88.5,36]}}};
 return {TOP:20,ORDER:['04','05','01','02','03'],UNITS:U,RX:{},KY:{},
  GEO:{x0:535,x1:785,yTop:197,yBot:748},UP:'מערב למעלה',
  /* where north points on each home picture (degrees clockwise from up): the home cutaways are drawn north up like the developer sheets,
     the penthouse picture is cut from the west-up penthouse floor (north on the right); KPN: north on the floor key plan (west up) */
  NA:{PA:90,PB:90},KPN:90,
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
  /* key plan traced from the developer's even-floor plan (e2plan): 5 lifts, 2 stairs, north up (turned west-up below) */
  KP:{vb:'60 110 780 1160',ls:40,
   u:{'05':['316,238 388,238 388,213 555,213 555,330 503,330 503,385 395,385 395,420 316,420',[455,300]],
    '01':['558,330 722,330 722,433 758,433 758,615 722,615 722,718 560,718',[650,530]],
    '04':['228,420 395,420 395,665 228,665 228,590 200,590 200,468 228,468',[310,545]],
    '03':['165,668 345,668 345,835 405,835 405,965 258,965 258,1055 138,1055 138,940 165,940',[255,860]],
    '02':['513,685 560,685 560,718 675,718 675,780 710,780 710,915 675,915 675,1010 578,1010 578,1168 462,1168 462,1120 355,1120 355,968 480,968 480,890 513,890',[565,950]]},
   core:'395,385 503,385 503,330 558,330 560,685 513,685 513,890 480,890 480,968 405,968 405,835 345,835 345,668 395,668',
   lifts:[[405,518],[405,565],[518,518],[518,565]],svc:[[455,690]],stairs:[[398,398,48,90],[452,790,50,100]],txt:[[481,625,'לובי']],
   door:{'05':[450,385],'01':[560,450],'04':[395,600],'03':[345,740],'02':[496,890]},
   d:[[450,200],[450,1190],[780,700],[130,700]]}};
}
const PANO_BATH={'01_bathroom':'01_bathroom','02_bathroom':'02_bathroom','03_bathroom':'04_bathroom','04_bathroom':'05_bathroom','05_bathroom':'08_bathroom'};
let D;
if(B==='er2')D=Object.assign(narrow({
  '01':['שפת האגם','נוף למזרח (אגם Serenity, מגדלי השכונה ו-East Residence 1)'],
  '02':['הלגונות','נוף לדרום ולמזרח (הלגונות של ג׳ומיירה איילנדס ואגם Serenity)'],
  '03':['אפטאון','נוף לדרום-מערב (המועדון ומגדל אפטאון)'],
  '04':['השקיעה','נוף למערב (West Residence, המועדון ומגדלי JLT)'],
  '05':['המגדלים','נוף לצפון ולמזרח (East Residence 3 ו-4 ומגדלי JLT)']}),{home:'img/b_er2.jpg',
  EDGES:[['מערב','West Residence והמועדון',[45,3]],['צפון','East Residence 3 ומגדלי JLT',[92,30]],['דרום','ג׳ומיירה איילנדס',[7,42]],['מזרח','אגם Serenity ובתי הטרסות',[88,90]]],
  PHN:[['האגם','נוף לדרום (ג׳ומיירה איילנדס ומגדל אפטאון)'],['קו הרקיע','נוף לצפון (מגדלי JLT והכביש הראשי)']]});
if(B==='er1')D=Object.assign(narrow({
  '01':['המדוז','נוף למזרח (המדוז ואמירייטס הילס)'],
  '02':['הלגונות','נוף לדרום ולמזרח (ג׳ומיירה איילנדס והמדוז)'],
  '03':['שפת האגם','נוף לדרום-מערב (האגמים של ג׳ומיירה איילנדס ומגדל אפטאון)'],
  '04':['השכונה','נוף למערב (אגם Serenity ומגדלי השכונה)'],
  '05':['האופק','נוף לצפון ולמזרח (מגדלי JLT, East Residence 6 בבנייה והמדוז)']}),{home:'img/b_er1.jpg',
  EDGES:[['מערב','אגם Serenity ומגדלי השכונה',[45,3]],['צפון','מגדלי JLT ו-East Residence 6 בבנייה',[92,30]],['דרום','ג׳ומיירה איילנדס',[7,42]],['מזרח','המדוז',[88,90]]],
  PHN:[['האיים','נוף לדרום (האגמים והווילות של ג׳ומיירה איילנדס)'],['הכתר','נוף לצפון (מגדלי JLT ו-East Residence 6 בבנייה)']]});
/* West Residence: 30 floors, 10 homes a floor (developer plan wph-24, north up). Homes 06 and 08 are mirror twins of 05 and 07;
   home 10 has the same layout as 09 in the same hand (bedroom west, living east, not mirrored), so it shows 09's cutaway and 360 rooms as they are (D.AL). */
if(B==='west'){
 const R3=['living','kitchen','bedroom','bedroom2','bathroom','balcony'],R1=['living','kitchen','bedroom','bathroom','balcony'];
 const one=(name,view,int,ter,pos,hs,head)=>({name,face:'צפון',view,beds:'חדר שינה אחד',sh:'חדר שינה אחד',int,ter,head:head||0,pos,rooms:R1,hs,rn:{bedroom:['חדר שינה','ארון קיר וחלון מהרצפה עד התקרה']}});
 D={TOP:30,ORDER:['04','05','06','07','08','09','10','01','02','03'],RX:{},KY:{},home:'img/b_west.jpg',
  GEO:{x0:612,x1:993,yTop:161.7,yBot:715,n:29,rf:36.5},/* 29 storeys measured on the picture's slabs (45.8px each at 3840px); floor 30 = the roof penthouse level */
  sub:'דובאי · ג׳ומיירה איילנדס · 30 קומות · 10 דירות בקומה · 2 פנטהאוזים בקומה 30',
  fcL2:'1 עד 3 חדרי שינה',
  UNITS:{
   '01':{name:'מגדלי השכונה',face:'מזרח',view:'נוף למזרח (מגדלי השכונה ואגם Serenity)',beds:'3 חדרי שינה',sh:'3 חדרי שינה',int:222,ter:22,head:90,rh:{kitchen:180},pos:[79,55],rn:{bedroom3:['חדר שינה שלישי','חלון לדרום']},
     rooms:R5,hs:{living:[70,55],kitchen:[56,37],bedroom:[70,18],bedroom2:[16,78],bedroom3:[39,72],bathroom:[20,52],balcony:[80,80]}},
   '02':{name:'המועדון',face:'דרום',view:'נוף לדרום (המועדון וג׳ומיירה איילנדס)',beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:108,ter:17,head:180,pos:[53,66],
     rooms:R3,hs:{living:[28,60],kitchen:[33,23],bedroom:[80,60],bedroom2:[53,60],bathroom:[78,23],balcony:[50,88]}},
   '03':{name:'האיים',face:'דרום',view:'נוף לדרום (ג׳ומיירה איילנדס ומגדל אפטאון)',beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:112,ter:16,head:180,pos:[31,68],
     rooms:R3,hs:{living:[85.9,60.9],kitchen:[69.6,28.3],bedroom:[13,66.3],bedroom2:[34.8,66.3],bathroom:[22.8,22.8],balcony:[50,95]}},
   '04':{name:'אפטאון',face:'דרום-מערב',view:'נוף לדרום-מערב (מגדל אפטאון)',beds:'2 חדרי שינה',sh:'2 חדרי שינה',int:122,ter:9,head:225,pos:[14,55],
     rooms:R3,hs:{living:[32.9,63.4],kitchen:[65.9,61],bedroom:[36.6,7.3],bedroom2:[35.4,39],bathroom:[57.3,39],balcony:[18.5,60]}},
   '05':one('אלמס','נוף לצפון (מגדלי JLT ומגדל אלמס)',75,8,[25,33],{living:[30.6,43.5],kitchen:[12.9,85.9],bedroom:[72.9,43.5],bathroom:[72.9,78.8],balcony:[45.9,8.2]}),
   '06':one('הכיכר','נוף לצפון (מגדלי JLT ומגדל אלמס)',70,8,[35,33],{living:[69.4,43.5],kitchen:[87.1,85.9],bedroom:[27.1,43.5],bathroom:[27.1,78.8],balcony:[54.1,8.2]}),
   '07':one('המרינה','נוף לצפון (מגדלי JLT והמרינה ברקע)',70,9,[44.5,30],{living:[36,40.7],kitchen:[24.4,87.2],bedroom:[70.9,40.7],bathroom:[73.3,79.1],balcony:[50,14]}),
   '08':one('המגדלים','נוף לצפון (מגדלי JLT והמרינה ברקע)',70,8,[54,30],{living:[64,40.7],kitchen:[75.6,87.2],bedroom:[29.1,40.7],bathroom:[26.7,79.1],balcony:[50,14]}),
   '09':one('העיר','נוף לצפון (מגדלי JLT והכביש הראשי)',71,6,[63.5,28],{living:[54.7,43],kitchen:[74.4,81.4],bedroom:[29.1,39.5],bathroom:[25.6,83.7],balcony:[60,16]}),
   '10':Object.assign(one('האורות','נוף לצפון (מגדלי JLT והכביש הראשי)',73,8,[73,28],{living:[54.7,43],kitchen:[74.4,81.4],bedroom:[29.1,39.5],bathroom:[25.6,83.7],balcony:[60,16]}),{tw:'09'})},
  INFRA:[['מעליות',[50,51]],['לובי קומתי · מעליות ומדרגות',[50,45.5],1],['מדרגות',[29,54.5]],['מדרגות',[66,48.5]]],
  DOORS:{'01':[79.5,40],'02':[53,55.5],'03':[31,58],'04':[23,45],'05':[25,40],'06':[35,40],'07':[40.3,37.5],'08':[59.5,37.5],'09':[63,32.5],'10':[72.4,39.3]},
  ZN:{lob:[[24,40],[40,40],[40,36.5],[59,36.5],[59,40],[78,40],[78,52],[60,52],[60,54],[41,54],[41,58],[22,58],[22,51],[24,51]],
   foot:[[20,28],[40,28],[40,24],[58,24],[58,22],[78,22],[78,30],[88,30],[88,72],[66,72],[66,80],[19,80],[19,70],[7,70],[7,40],[20,40]],
   u:{'01':[[66,52],[78,52],[78,30],[88,30],[88,72],[66,72]],'02':[[41,54],[60,54],[60,52],[66,52],[66,80],[41,80]],'03':[[22,58],[41,58],[41,80],[19,80],[19,72],[22,72]],'04':[[7,40],[24,40],[24,51],[22,51],[22,70],[7,70]],
    '05':[[20,28],[30,28],[30,40],[20,40]],'06':[[30,28],[40,28],[40,40],[30,40]],'07':[[40,24],[49.5,24],[49.5,36.5],[40,36.5]],'08':[[49.5,24],[59,24],[59,36.5],[49.5,36.5]],'09':[[59,22],[68.5,22],[68.5,33],[59,33]],'10':[[68.5,22],[78,22],[78,40],[68.5,40]]},
   lobP:[[40,37],[60,37],[60,54],[40,54]],
   PA:[[7,40],[20,40],[20,26],[50,26],[50,37],[40,37],[40,54],[50,54],[50,80],[19,80],[19,70],[7,70]],
   PB:[[50,22],[78,22],[78,34],[85,34],[89,72],[66,72],[66,80],[50,80],[50,54],[60,54],[60,37],[50,37]],
   PAp:[[0,0],[0,0],[0,0]],PBp:[[0,0],[0,0],[0,0]]},
  /* key plan traced from the developer's even-floor plan (wph-24, north up): L-shaped home 01, 8 lifts + 2 service lifts, 2 stairs */
  KP:{vb:'700 240 1000 600',ls:36,
   u:{'01':['1465,402 1607,402 1607,652 1515,652 1515,712 1302,712 1302,575 1507,575 1507,462 1465,462',[1561,610]],
    '02':['1117,600 1302,600 1302,722 1117,722',[1210,668]],'03':['937,632 1117,632 1117,757 937,757',[1027,700]],
    '04':['790,497 937,497 937,683 790,683',[863,595]],'05':['848,378 965,378 965,497 848,497',[906,440]],'06':['965,378 1088,378 1088,497 965,497',[1026,440]],
    '07':['1088,335 1206,335 1206,462 1088,462',[1147,400]],'08':['1206,335 1322,335 1322,462 1206,462',[1264,400]],
    '09':['1322,293 1438,293 1438,437 1322,437',[1380,368]],'10':['1438,293 1565,293 1565,402 1465,402 1465,437 1438,437',[1502,350]]},
   core:'937,497 1088,497 1088,462 1322,462 1322,437 1465,437 1465,462 1507,462 1507,575 1302,575 1302,600 1117,600 1117,632 937,632',
   lifts:[[1125,467],[1172,467],[1219,467],[1266,467],[1125,555],[1172,555],[1219,555],[1266,555]],svc:[[1460,490],[1460,532]],stairs:[[1330,490,80,75],[945,588,90,40]],txt:[[1040,540,'לובי']],
   door:{'01':[1507,520],'02':[1210,600],'03':[1027,632],'04':[937,560],'05':[906,497],'06':[1026,497],'07':[1147,462],'08':[1264,462],'09':[1380,437],'10':[1452,437]},
   d:[[1200,268],[1200,820],[1650,540],[750,540]]},
  EDGES:[['צפון','הכביש הראשי ומגדלי JLT',[50,3]],['מזרח','East Residence 3 ו-4 ואגם Serenity',[94,45]],['דרום','המועדון וג׳ומיירה איילנדס',[50,95]],['מערב','מגדל אלמס ואפטאון',[6,30]]],
  PHN:[['השקיעה','נוף למערב (מגדל אלמס ואפטאון)'],['הזריחה','נוף למזרח (East Residence 3 ו-4 ואגם Serenity)']]};
 D.AL={'06':'05','08':'07','10':'09'};D.MIR=['06','08']; /* 06 and 08 are mirror images of 05 and 07: the viewer shows their rooms flipped left to right */
}
if(!D)return;
/* narrow towers: the floor picture is seen from the east (west up), so turn the key plan the same way: west up, north right */
if(B!=='west'){const K=D.KP,[x0,y0,w,h]=K.vb.split(' ').map(Number),P=([x,y])=>[-y,x],S=s=>s.split(' ').map(p=>P(p.split(',').map(Number)).join(',')).join(' '),ls=K.ls||52;
 const u={};Object.entries(K.u).forEach(([k,[p,c]])=>u[k]=[S(p),P(c)]);const dr={};Object.entries(K.door).forEach(([k,c])=>dr[k]=P(c));
 D.KP={vb:[-(y0+h),x0,h,w].join(' '),ls,u,core:S(K.core),lifts:K.lifts.map(([x,y])=>[-(y+ls),x]),svc:(K.svc||[]).map(([x,y])=>[-(y+ls),x]),stairs:K.stairs.map(([x,y,a,b])=>[-(y+b),x,b,a]),
  txt:K.txt.map(([x,y,t])=>[...P([x,y]),t]),door:dr,d:[[-(y0+h/2),x0+30],[-(y0+h/2),x0+w-10],[-y0-30,x0+w/2],[-(y0+h)+30,x0+w/2]],dt:['מערב ▲','מזרח ▼','צפון','דרום']};}
/* tower 4's screens for this tower too: own floor pictures (regular floors share one picture, the top floor is the penthouse floor),
   four floor flights, own arrival picture and two penthouses on the top floor, whose 360 rooms are tower 4's penthouse rooms */
D.FIMG={ph:'floor_ph',top:'floor',mid:'floor',low:'floor_low'};D.lobSub='הדמיית לובי הכניסה של '+String(window.BLDN||'').replace(/ /g,'\u00a0')+' · להמחשה בלבד';D.FLY=0;/* owner 2026-12-21: in these towers a floor click goes straight to the floor plan, no flight film */D.ARR=1;
{const W=B==='west',N=D.PHN,R7=['living','kitchen','bedroom','bedroom2','bedroom3','bathroom','terrace'],
  rn={living:['הסלון הגדול',W?'סלון, פינת אוכל ומטבח פתוח עם אי':'סלון, פינת אוכל ומטבח פתוח עם אי · חדר משפחה נפרד בכנף החדרים'],kitchen:['המטבח','אי שיש מול פינת האוכל והבריכה'],bedroom:['סוויטת ההורים','אמבט וחדר ארונות'],bedroom2:['חדר שינה שני',null],bedroom3:['חדר שינה שלישי',null],bathroom:[W?'חדר הרחצה':'חדר הרחצה של ההורים','אמבט עומד ומקלחון'],terrace:['מרפסת עם בריכה פרטית',null]},
  ph=(k,n,face,head,int,ter,pos,door,hs)=>({ph:1,name:n[0],face,view:n[1],beds:W?'סוויטת הורים ועוד 2 חדרי שינה · בריכה פרטית':'סוויטת הורים, חדר שינה נוסף וחדר משפחה · בריכה פרטית',sh:W?'3 חדרי שינה':'2 חדרי שינה',int,ter,head,pos,door,rooms:W?R7:R7.filter(r=>r!=='bedroom3'),hs,rn});
 D.PH=W?{PA:ph('PA',N[0],'מערב',270,496,58,[27,62],[40,46],{living:[27,47],kitchen:[35.4,46],bedroom:[29,73],bedroom2:[21,73],bedroom3:[28,37.6],bathroom:[36,32],terrace:[22.6,46.5]}),
         PB:ph('PB',N[1],'מזרח',90,488,56,[72,62],[60,46],{living:[74,63.3],kitchen:[74,57],bedroom:[58,70],bedroom2:[74.6,30.2],bedroom3:[69.1,30.2],bathroom:[52.4,57.4],terrace:[78,47]})}
       :{PA:ph('PA',N[0],'דרום',180,418,46,[30,60],[45.8,47],{living:[37,58],kitchen:[44.5,63],bedroom:[30.95,31.65],bedroom2:[43.5,31.65],bathroom:[28.85,45.8],terrace:[22,47]}),
         PB:ph('PB',N[1],'צפון',0,402,44,[68,62],[58.8,47],{living:[58.7,65.1],kitchen:[72.4,60.8],bedroom:[54.9,35.25],bedroom2:[65.4,35.25],bathroom:[70,50],terrace:[79,47]})};
 if(W){D.PH.PA.rn=Object.assign({},D.PH.PA.rn,{bedroom2:['חדר שינה שני','חלון לדרום'],bedroom3:['חדר שינה שלישי','חלון לצפון']});}
if(W){D.PH.PA.rh=Object.assign({},D.PH.PA.rh,{kitchen:270});}
 if(W){D.PH.PB.rn=Object.assign({},D.PH.PB.rn,{bedroom3:['חדר שינה שלישי','ארון קיר, שולחן עבודה ודלת למרפסת']});}
if(!W){D.PH.PB.rh=Object.assign({},D.PH.PB.rh,{living:90,kitchen:90,terrace:90});}
 D.PHZ={INFRA:[['לובי מעליות',W?[50,45.5]:[51.5,45],1]],EDGES:D.EDGES,DIM:{PA:D.ZN.PB,PB:D.ZN.PA},size:W?'488 עד 496 מ״ר':'402 עד 418 מ״ר'}}
/* narrow towers: the floor pictures are framed like tower 4 (box 5.8,8.4,88 % of the original picture: the whole floor with a margin, under the header): move every floor-picture point into that frame */
if(B!=='west'){const G=([x,y])=>[+((x-5.8)/.88).toFixed(1),+((y-8.4)/.88).toFixed(1)],Gc=q=>G(q).map(v=>Math.min(96,Math.max(4,v))),GP=a=>a.map(G);
 Object.values(D.UNITS).forEach(u=>u.pos=G(u.pos));Object.values(D.PH).forEach(u=>{u.pos=G(u.pos);u.door=G(u.door)});
 D.INFRA.forEach(r=>r[1]=G(r[1]));D.PHZ.INFRA.forEach(r=>r[1]=G(r[1]));D.EDGES.forEach(r=>r[2]=Gc(r[2]));
 Object.keys(D.DOORS).forEach(k=>D.DOORS[k]=G(D.DOORS[k]));
 const Z=D.ZN;['lob','foot','lobP','PA','PB'].forEach(k=>{if(Z[k])Z[k]=GP(Z[k])});Object.keys(Z.u).forEach(k=>Z.u[k]=GP(Z.u[k]));}
/* the penthouse screen shows the top floor closer, like tower 4 (img/<t>/apt_ph = floor_ph cropped to the box below): move the room markers and the dim mask into the crop */
{const [x0,y0,w]=B==='west'?[6,8,92]:[14,15,75],F=([x,y])=>[+((x-x0)/w*100).toFixed(1),+((y-y0)/w*100).toFixed(1)];
 Object.values(D.PH).forEach(u=>Object.keys(u.hs).forEach(r=>u.hs[r]=F(u.hs[r])));/* dim mask = the other penthouse, drawn on the cropped picture so it follows the floor edge and stays off the street */
 const ZA=B==='west'?[[3,37],[14,37],[14,23],[37,23],[37,30],[52,30],[52,75],[14,75],[14,72],[3,72]]:[[17,13],[50,13],[50,52],[45,52],[45,78],[27,78],[27,74],[3,74],[3,40],[9,40],[9,28],[17,28]],
  ZB=B==='west'?[[52,30],[60,30],[60,26],[67,26],[67,16],[80,16],[80,30],[89,30],[89,73],[66,73],[66,75],[52,75]]:[[50,13],[72,13],[72,28],[89,28],[89,65],[86,70],[86,92],[45,92],[45,52],[50,52]];
 D.PHZ.DIM={PA:ZB,PB:ZA};}
/* floor zones traced on the final floor pictures (percent of the picture), so the lobby and every home follow the walls */
{const W=B==='west',Z=W?{"lob":[[25.5,41.2],[39.4,41.2],[39.4,36.5],[60.7,36.5],[60.7,32],[67.9,32],[67.9,36.6],[71.7,36.6],[71.7,40.5],[77.5,40.5],[77.5,51.5],[60.5,51.5],[60.5,54],[41,54],[41,58.5],[22.9,58.5],[22.9,51],[25.5,51]],"foot":[[20,28.5],[40,28.5],[40,25.5],[59,25.5],[59,22],[78,22],[78,30.5],[85,30.5],[84.5,40],[88,52],[88,74],[80,74],[80,72],[60.5,72],[60.5,77],[41,77],[40,80],[19,80],[19,72],[7,72],[8.5,56],[9.5,48],[10.5,40],[20,40]],"u":{"05":[[20,28.5],[30.2,28.5],[30.2,40.8],[25.5,40.8],[25.5,40.3],[20,40.3]],"06":[[30.2,28.5],[39.4,28.5],[39.4,40.8],[30.2,40.8]],"07":[[39.6,25.5],[49.5,25.5],[49.5,36.5],[39.6,36.5]],"08":[[49.5,25.5],[58.8,25.5],[58.8,36.5],[49.5,36.5]],"09":[[58.8,22],[68.5,22],[68.5,32],[60.7,32],[60.7,36.5],[58.8,36.5]],"10":[[68.5,22],[78.4,22],[78.4,40.5],[71.7,40.5],[71.7,36.6],[68.5,36.6]],"01":[[78.4,30.5],[85,30.5],[84.5,40],[88,52],[88,74],[80,74],[80,72],[60,72],[60,52.5],[77.5,52.5],[77.5,40.5],[78.4,40.5]],"02":[[40.7,54],[60,54],[60,77],[40.7,77]],"03":[[21.4,58.5],[40.7,58.5],[40.7,77],[40,80],[19,80],[19.6,72],[20.6,64.9],[21.25,64.6]],"04":[[10.5,40.3],[25.5,40.3],[25.5,51],[22.9,51],[22.9,58.5],[21.4,58.5],[21.25,64.6],[20.6,64.9],[19.6,72],[7,72],[8.5,56],[9.5,48]]},"lobP":[[39.3,39],[41.5,39],[41.5,36],[60,36],[68,36.8],[68,40],[77,40],[77,52.5],[60,52.5],[60,54.4],[41.5,54.4],[41.5,58],[39.3,58]],"PA":[[19.5,28],[40,28],[40,25],[60,25],[60,36],[41.5,36],[41.5,39],[39.3,39],[39.3,51.2],[22.4,51.2],[22.4,58.2],[39.3,58.2],[41.5,58],[41.5,56],[50,56],[50,77],[19,79],[19,72],[6.5,72],[9.5,42],[19.5,41]],"PB":[[60,25],[68,25],[68,22],[78,22],[78,34],[83,35],[89,73],[67,74],[67,75.5],[50,75.5],[50,56],[60,56],[60,54],[77,54],[77,40],[60,40]]}:{"lob":[[27,37.5],[45,37.5],[45,29],[53,29],[53,37.5],[79.5,37.5],[79.5,50.7],[66,50.7],[66,55.6],[52,55.6],[52,50.7],[44,50.7],[44,52.6],[29,52.6],[29,42],[27,42]],"foot":[[20,10],[74,10],[74,25],[91.5,25],[92,35],[94,50],[94,62],[88,62],[88,90],[49,90],[48,80],[29,80],[29,76],[5,76],[6,55],[8,53],[8.5,30],[20,30]],"u":{"03":[[20,10],[53,10],[53,29],[45,29],[45,37.5],[20,37.5]],"04":[[53,10],[74,10],[74,37.5],[53,37.5]],"05":[[74,25],[91.5,25],[92,35],[94,50],[94,62],[84,62],[84,53],[79.5,53],[79.5,37.5],[74,37.5]],"01":[[48,50.7],[52,50.7],[52,55.6],[66,55.6],[66,50.7],[79.5,50.7],[79.5,53],[84,53],[84,62],[88,62],[88,90],[49,90],[48,80]],"02":[[8.5,30],[20,30],[20,37.5],[27,37.5],[27,42],[29,42],[29,52.6],[44,52.6],[44,50.7],[48,50.7],[48,80],[29,80],[29,76],[5,76],[6,55],[8,53]]},"lobP":[[45,29.5],[53,29.5],[53,37],[59,37],[59,39],[62,39],[62,53],[45,53]],"PA":[[20,10],[53,10],[53,29.5],[45,29.5],[45,53],[50.5,53],[50.5,77],[28,77],[28,73],[4.5,73],[7,58],[8.5,44],[9.5,28],[19,27]],"PB":[[53,10],[74,10],[74,26],[85,26],[91,28],[93,55],[94,60],[88,60],[88,90],[48,90],[48,77],[50.5,77],[50.5,53],[62,53],[62,39],[59,39],[59,37],[53,37],[53,29.5]]};
 Object.assign(D.ZN,Z);/* each front door sits on the line between the lobby and its home */
 Object.assign(D.DOORS,W?{'01':[77.5,47],'02':[51,54],'03':[31,58.5],'04':[25.5,46],'05':[28,40],'06':[35.5,40],'07':[45.5,36.5],'08':[54.5,36.5],'09':[68.6,35.4],'10':[70.6,35.4]}
  :{'01':[59,55.6],'02':[29,47.5],'03':[38,37.5],'04':[64,37.5],'05':[79.6,45]});
 /* floor labels like tower 4: both lift groups, the main lobby tag, both stairs (and the corridor on the narrow towers), each on its own feature */
 D.INFRA=W?[['מעליות',[50,38.6]],['מעליות',[50,51.3]],['לובי קומתי · מעליות ומדרגות',[50,45],1],['מדרגות',[31,54.5]],['מדרגות',[67,48]]]
  :[['מעליות',[49,33]],['מעליות',[49,47.5]],['לובי קומתי · מעליות ומדרגות',[60,42],1],['מדרגות',[38,46.5]],['מדרגות',[73,46]],['מסדרון',[35,40]]];
 D.PH.PA.door=W?[39.3,46]:[45,45];D.PH.PB.door=W?[77,47]:[62,46];
 /* the traces above were made on the earlier, closer crop (box 13,16,74): move them into the new frame */
 if(!W){const H=([x,y])=>[+((7.2+.74*x)/.88).toFixed(1),+((7.6+.74*y)/.88).toFixed(1)],HP=a=>a.map(H),ZZ=D.ZN;['lob','foot','lobP','PA','PB'].forEach(k=>{if(ZZ[k])ZZ[k]=HP(ZZ[k])});Object.keys(ZZ.u).forEach(k=>ZZ.u[k]=HP(ZZ.u[k]));Object.keys(D.DOORS).forEach(k=>D.DOORS[k]=H(D.DOORS[k]));D.INFRA.forEach(r=>r[1]=H(r[1]));D.PH.PA.door=H(D.PH.PA.door);D.PH.PB.door=H(D.PH.PB.door);/* lobby lines re-traced on the new floor pictures (stop at the walls, never inside a home); PB top stops at its own railing */ZZ.lob=[[30.9,40.2],[46.0,40.2],[46.0,33.0],[52.8,33.0],[52.8,40.2],[75.0,40.2],[75.0,51.3],[63.7,51.3],[63.7,57.2],[51.7,57.2],[51.9,51.3],[32.6,51.3],[32.6,44.0],[30.9,44.0]];/* home borders follow the real walls: the bathroom under the 02|03 wall opens into home 02, and the 05|01 wall sits at x 79.7 */const U=ZZ.u;U['03']=[[25,17],[52.8,17],[52.8,33],[46,33],[46,40.2],[30.16,40.2],[30.42,33.9],[25,33.9]];U['04']=[[52.8,17],[58.4,17],[58.4,17.8],[68.7,17.8],[68.7,17],[71.1,17],[71.1,40.2],[52.8,40.2]];ZZ.foot.splice(1,0,[58.4,17],[58.4,17.8],[68.7,17.8],[68.7,17]);U['05']=[[71.1,29.7],[85.1,29.7],[85.5,38.1],[87.2,50.7],[87.2,60.8],[80.1,60.8],[79.5,51.3],[75,51.3],[75,40.2],[71.1,40.2]];U['01']=[[63.7,57.2],[63.7,51.3],[79.5,51.3],[80.1,60.8],[82.2,60.8],[82.2,84.3],[49.4,84.3],[49.25,75.9],[49.25,57.2],[51.7,57.2]];U['02']=[[15.3,33.9],[30.42,33.9],[30.16,40.2],[30.9,40.2],[30.9,44],[32.6,44],[32.6,52.9],[45.2,52.9],[45.2,51.3],[51.9,51.3],[51.7,57.2],[49.25,57.2],[49.25,75.9],[32.6,75.9],[32.6,72.5],[12.4,72.5],[13.2,54.9],[14.9,53.2]];[ZZ.PA,ZZ.PB].forEach(P=>P.forEach(p=>{if(p[0]==50.6)p[0]=50.15}));D.DOORS['01']=[57.8,57.2];D.DOORS['02']=[30.9,42];D.PH.PB.door=[57.7,45];ZZ.lobP=[[46.0,33.4],[52.8,33.4],[52.8,39.5],[57.7,39.5],[57.7,51.4],[46.0,51.4]];ZZ.PB=ZZ.PB.map(([x,y])=>[x,x>52.9&&y<21?21:y]);Object.keys(Z).forEach(k=>{Z[k]=ZZ[k]})}
 /* the dark mask on a penthouse screen = the other penthouse, same shape as on the floor screen, moved into the cropped picture */
 {const [x0,y0,w]=W?[6,8,92]:[14,15,75],Gi=([x,y])=>W?[x,y]:[x*.88+5.8,y*.88+8.4],F=q=>{const [x,y]=Gi(q);return[+((x-x0)/w*100).toFixed(1),+((y-y0)/w*100).toFixed(1)]};D.PHZ.DIM={PA:Z.PB.map(F),PB:Z.PA.map(F)}}}
/* a narrow dark slot on the wall between two neighbouring homes, like the double wall between homes in tower 4 (lines in percent of the floor picture) */
/* West's own pictures already draw the brown double wall between homes (as in tower 4), on every floor and on the penthouse floor, so it needs no overlay */
if(B==='west')document.addEventListener('DOMContentLoaded',()=>{const z=document.querySelector('#flrStage svg.zone.onlyph:not(.gap)');if(z)z.insertAdjacentHTML('beforeend','<polygon points="22.4,51.2 38.8,51.2 38.8,58.2 22.4,58.2"/>')});
/* West's low-floor picture shows the plate right on the podium: use it only for floors 1-3 */
if(B==='west')D.LOWMAX=3;
D.GAP=B==='west'?null
 :{f:[[[52.9,17.1],[52.9,33.3]],[[70.94,29.1],[71.1,35.2],[71.3,38.3]],[[51.7,57.2],[49.25,57.2],[49.25,82.6]],[[75.5,51.2],[79.5,51.2],[80.1,60.6]],[[24.2,33.85],[30.42,33.85],[30.16,40.2]]],p:[[[50.15,52.5],[50.15,73.5]],[[52.8,16.6],[52.8,33.4]]]};
D.PA=B==='west'?{'01_bathroom':'01_bathroom','02_bathroom':'02_bathroom','03_bathroom':'04_bathroom','04_bathroom':'05_bathroom','05_bathroom':'08_bathroom','06_bathroom':'08_bathroom','07_bathroom':'06_bathroom','08_bathroom':'06_bathroom','09_bathroom':'07_bathroom','10_bathroom':'07_bathroom'}:PANO_BATH;
/* the same screens as tower 4: a floor picture per height (D.FIMG), four floor flights (D.FLY), own arrival picture (D.ARR) and
   two penthouses on the top floor (D.PH, D.PHZ) */
/* every home picture is now the home cut straight out of this tower's own floor picture (img/<t>/apt_KK = floor crop, the rest of the floor dimmed),
   so the home that opens is exactly the home seen on the floor; same orientation as the floor, so north is the floor's north; room markers re-placed on it */
{const W=B==='west',H=W?{'01':{living:[67.5,45],kitchen:[61.5,39],bedroom:[45,70],bedroom2:[55,70],bedroom3:[31,66],bathroom:[48,60],balcony:[74.8,45.2]},
  '02':{living:[32,62],kitchen:[33,23],bedroom:[48,62],bedroom2:[73.4,66.2],bathroom:[53,23],balcony:[50,87.5]},
  '03':{living:[72,62],kitchen:[65,30],bedroom:[27,58],bedroom2:[45,58],bathroom:[33,25],balcony:[51.4,85]},
  '04':{living:[40,63],kitchen:[31,57],bedroom:[33,22],bedroom2:[30,39],bathroom:[39,36],balcony:[19.3,58.9]},
  '05':{living:[37,48],kitchen:[35,72],bedroom:[63,45],bathroom:[62,65],balcony:[47,30]},
  '06':{living:[55,45],kitchen:[62.5,73.7],bedroom:[35,45],bathroom:[33,68],balcony:[59.4,29.5]},
  '07':{living:[38,45],kitchen:[38,70],bedroom:[63,45],bathroom:[62,68],balcony:[64.5,28]},
  '08':{living:[60,45],kitchen:[62,70],bedroom:[35,45],bathroom:[40,68],balcony:[38,28]},
  '09':{living:[58,40],kitchen:[60,57],bedroom:[37,38],bathroom:[37,55],balcony:[56,27]},
  '10':{living:[58,38],kitchen:[60,51],bedroom:[38,35],bathroom:[39.8,51.4],balcony:[54,22]}}
 :{'01':{living:[73,63],kitchen:[72,22],bedroom:[18,72],bedroom2:[55,70],bedroom3:[38,60],bathroom:[38,35],balcony:[77,84]},
  '02':{living:[25,62],kitchen:[42,42],bedroom:[25,20],bedroom2:[25,40],bedroom3:[66,72],bedroom4:[78,72],bathroom:[40,15],balcony:[22,81.4]},
  '03':{living:[23,40],kitchen:[31,48],bedroom:[44,42],bedroom2:[57,42],bedroom3:[58,58],bathroom:[53,72],balcony:[26,26.5]},
  '04':{living:[65,45],kitchen:[68,57],bedroom:[30,45],bedroom2:[46,48],bathroom:[33,72],balcony:[55,24.5]},
  '05':{living:[62,73],kitchen:[55,57],bedroom:[60,22],bedroom2:[57,47],bathroom:[34,22],balcony:[60,86]}};
 D.NA=D.NA||{};Object.keys(H).forEach(k=>{if(D.UNITS[k]){D.UNITS[k].hs=H[k];D.NA[k]=W?0:90;delete D.UNITS[k].tw}});
 /* only the rooms that the floor picture really draws get a marker (narrow towers: 01 has a family room, 03 a dressing room, 04 no balcony) */
 if(!W){const U=D.UNITS;/* 01: the middle room is a family room with its own 360 (2026-12-23 360-vs-plan round 2) */U['01'].rn=Object.assign({},U['01'].rn,{bedroom3:['חדר משפחה','ספה, פינת ישיבה ויציאה למרפסת']});U['01'].hs.bedroom3=[38,64];U['01'].beds='2 חדרי שינה + חדר משפחה';U['01'].sh='2 חדרי שינה';
  U['03'].rooms=U['03'].rooms.filter(r=>r!=='bedroom3');U['03'].beds='2 חדרי שינה + חדר ארונות';U['03'].sh='2 חדרי שינה';}} /* 04 keeps its balcony 360: the real plan has an 11 m2 balcony */
D.ip=p=>{/* low floors show the low-floor picture, so their homes are cut from it too */
  {const q=/^img\/(apt|th)_(\d\d)(_n)?\.jpg$/.exec(p);if(q&&typeof band==='function'&&typeof floor!=='undefined'&&band(floor)==='low')return 'img/'+B+'/'+q[1]+'_'+q[2]+'_low'+(q[3]||'')+'.jpg';}
  if(p==='img/home.jpg')return D.home;
  /* each tower opens its own entrance lobby in 360 (and its own thumbnail) */
  if(/^pano\/lobby_(day|night)\.jpg$/.test(p)||p==='img/lobby_th.jpg')return p.replace(/^(pano|img)\//,'$1/'+B+'/');
  let q=/^img\/apt_P[AB](_n)?\.jpg$/.exec(p);if(q&&D.PH)return 'img/'+B+'/apt_ph'+(q[1]||'')+'.jpg';
  if(D.FLY&&/^fly\/\w+\.mp4$/.test(p))return p.replace('fly/','fly/'+B+'/').replace('_m.mp4','.mp4')+'?v=61';
  if(D.ARR&&/^img\/arrival(_n)?\.jpg$/.test(p))return p.replace('img/','img/'+(B==='er1'?'er2':B)+'/');
  q=/^pano\/(P[AB]_\w+?)_(day|night)\.jpg$/.exec(p);if(q&&D.PH&&(D.SHPH||[]).includes(q[1]))return 'pano/ph2/'+q[1]+'_'+q[2]+'.jpg'; /* shared ER2/ER1/West copy (interior room, no window as in their plans) */
  if(q&&D.PH)return (D.OWNPH||[]).includes(q[1])?'pano/'+B+'/'+q[1]+'_'+q[2]+'.jpg':p; /* penthouse rooms with this tower's own window view (ER4 twin interior, own outside) */
  let m=/^img\/floor(_low|_mid|_ph)?(_n)?\.jpg$/.exec(p);if(m)return 'img/'+B+'/floor'+(D.FIMG?(m[1]||''):'')+(m[2]||'')+'.jpg';
  if(/^img\/(apt|th)_/.test(p))return p.replace('img/','img/'+B+'/');
  m=/^pano\/(\d\d_\w+?)_(day|night)\.jpg$/.exec(p);if(m&&D.AL&&D.AL[m[1].slice(0,2)]&&!D.PA[m[1]])m[1]=D.AL[m[1].slice(0,2)]+m[1].slice(2);if(m)return D.PA[m[1]]?'pano/'+D.PA[m[1]]+'_'+m[2]+'.jpg':'pano/'+B+'/'+m[1]+'_'+m[2]+'.jpg';
  return p};
D.OWNPH={er2:['PA_terrace','PA_living','PA_bedroom'],er1:['PA_terrace','PA_living','PA_bedroom'],west:['PA_bedroom','PB_kitchen']}[B]||[];
D.SHPH=['er2','er1','west'].includes(B)?['PB_bathroom']:[];
/*VB*/D.VB=({"er2":{"01_balcony":{"d":[[6,"b1",1072,476],[13,"b3",1072,476],[40,"b5",1072,476]],"n":[[6,"n1",1072,476],[13,"n3",1072,476],[40,"n5",1072,476]]},"02_balcony":{"d":[[6,"b1",966,520],[13,"b3",966,520]],"n":[[6,"n1",966,520],[13,"n3",966,520]]},"03_balcony":{"d":[[6,"b1",938,530],[13,"b3",938,530]],"n":[[6,"n1",938,530],[13,"n3",938,530]]},"04_balcony":{"d":[[6,"b1",1420,596],[13,"b3",1420,596]],"n":[[6,"n1",1420,596],[13,"n3",1420,596]]},"05_balcony":{"d":[[6,"b1",1278,464],[13,"b3",1278,464]],"n":[[6,"n1",1278,464],[13,"n3",1278,464]]}},"er1":{"01_balcony":{"d":[[6,"b1",1072,476],[13,"b3",1072,476]],"n":[[6,"n1",1072,476],[13,"n3",1072,476]]},"02_balcony":{"d":[[6,"b1",966,520],[13,"b3",966,520]],"n":[[6,"n1",966,520],[13,"n3",966,520]]},"03_balcony":{"d":[[6,"b1",938,530],[13,"b3",938,530]],"n":[[6,"n1",938,530],[13,"n3",938,530]]},"04_balcony":{"d":[[6,"b1",1384,596],[13,"b3",1384,596]],"n":[[6,"n1",1384,596],[13,"n3",1384,596]]},"05_balcony":{"d":[[6,"b1",1278,464],[13,"b3",1278,464]],"n":[[6,"n1",1278,464],[13,"n3",1278,464]]}},"west":{"01_balcony":{"d":[[6,"b1",1072,476],[13,"b3",1072,476],[40,"b5",1072,476]],"n":[[6,"n1",1072,476],[13,"n3",1072,476],[40,"n5",1072,476]]},"02_balcony":{"d":[[6,"b1",1202,570],[13,"b3",1202,570],[40,"b5",1202,570]],"n":[[6,"n1",1202,570],[13,"n3",1202,570],[40,"n5",1202,570]]},"03_balcony":{"d":[[6,"b1",928,458],[13,"b2",928,458]],"n":[[6,"n1",928,458],[13,"n2",928,458]]},"04_balcony":{"d":[[6,"b1",938,530],[13,"b3",938,530]],"n":[[6,"n1",938,530],[13,"n3",938,530]]},"09_balcony":{"d":[[6,"b1",610,644],[13,"b3",610,644],[40,"b5",610,644]],"n":[[6,"n1",610,644],[13,"n3",610,644],[40,"n5",610,644]]},"10_balcony":{"d":[[6,"b1",610,644],[13,"b3",610,644],[40,"b5",610,644]],"n":[[6,"n1",610,644],[13,"n3",610,644],[40,"n5",610,644]]},"05_balcony":{"d":[[6,"b1",966,520],[13,"b3",966,520],[40,"b5",966,520]],"n":[[6,"n1",966,520],[13,"n3",966,520],[40,"n5",966,520]]},"06_balcony":{"d":[[6,"b1",966,520],[13,"b3",966,520],[40,"b5",966,520]],"n":[[6,"n1",966,520],[13,"n3",966,520],[40,"n5",966,520]]},"07_balcony":{"d":[[6,"b1",1420,570],[13,"b3",1420,570],[40,"b5",1420,570]],"n":[[6,"n1",1420,570],[13,"n3",1420,570],[40,"n5",1420,570]]},"08_balcony":{"d":[[6,"b1",1420,570],[13,"b3",1420,570],[40,"b5",1420,570]],"n":[[6,"n1",1420,570],[13,"n3",1420,570],[40,"n5",1420,570]]}}})[B]||{};if(B==='west')D.vbk=k=>D.AL[k.slice(0,2)]?D.AL[k.slice(0,2)]+k.slice(2):k; /* balcony view per floor height: patches pano/<B>/vb/<home>_balcony_<tag>.jpg pasted over the base picture (index.html loadTex) */
window.BD=D;
})();
