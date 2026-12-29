/* ECONOMY: dope, skills, crew losses, police, facilities and jobs. Loaded after balance.js. All the numbers are at the top of each part. */

function tutOn(){return !!G&&G.tut>0&&!G.tutB&&G.level<4;} // the tutorial is running: nothing bad happens

/* ── BAD LUCK ── costs a share of what you carry, but never reaches past about one day of income. Getting rich is not a crime. */
function dayCash(){return 2000+1500*Math.pow(G.level,3.3);}
function purse(){return Math.min(G.cash,dayCash());}

/* ── DOPE ── [price at home, best clean return in %, police attention, level where somebody will sell it to you]. Dearer dope earns more and burns hotter. */
var DOPE={weed:[40,110,0.6,1],acid:[75,130,0.75,2],speed:[130,150,0.9,4],x:[220,170,1.05,7],opium:[380,190,1.2,10],cocaine:[600,215,1.4,14],shrooms:[800,215,1.55,22],tusi:[1050,215,1.7,32]};
var STREET_CUT=0.10;
DRUGS.forEach(function(d){d.base=DOPE[d.id][0];});
DRUGS.sort(function(a,b){return a.base-b.base;});
function farthest(d){return Math.max.apply(null,Object.keys(DIST[d.home]).map(function(c){return DIST[d.home][c];}));}
function listPrice(id,country){var d=DRUGS.find(function(x){return x.id===id;}),far=farthest(d);
  return d.base*(1+DIST[d.home][country]/far*((1+DOPE[id][1]/100)/(1-STREET_CUT)-1));}
calcPrice=function(id,country,i){var k=country+id;if(!i||!_jit[k])_jit[k]=0.92+Math.random()*0.16;return Math.max(1,Math.round(listPrice(id,country)*[0.98,1,1.02][i||0]*_jit[k]));};
function connected(id){return G.level>=DOPE[id][3];}
function dopeHeat(id){return DOPE[id]?DOPE[id][2]:1;}
function streetCut(){return perk('swag',10)?0.07:STREET_CUT;}
function bestMarket(id){return COUNTRIES.slice().sort(function(a,b){return listPrice(id,b.id)-listPrice(id,a.id);})[0];}
function cheapMarket(id){return COUNTRIES.slice().sort(function(a,b){return listPrice(id,a.id)-listPrice(id,b.id);})[0];}
function flightCost(from,to){if(from===to)return 0;if(tutOn())return 0;
  var c=1000+[...(to+from)].reduce(function(a,ch){return (a*31+ch.charCodeAt(0))%1500;},7);return Math.round(c*(0.15+0.85*Math.min(1,(G.level-1)/9))/10)*10;}
// What you paid on average, so the screen can tell profit from loss
var _buyE=doBuy;doBuy=function(id,p){if(!connected(id)){say('noplug',{d:DRUGS.find(function(d){return d.id===id;}).name,l:DOPE[id][3]});return;}var h=G.dope[id]||0,c=G.cash+(G.bank||0);_buyE(id,p);var n=(G.dope[id]||0)-h;
  if(n>0){G.paid=G.paid||{};G.paid[id]=((G.paid[id]||0)*h+(c-G.cash-(G.bank||0)))/(h+n);save();render();}};
function dealHint(id,price){
  var held=G.dope[id]||0,here=price*(1-streetCut()),b=bestMarket(id),there=listPrice(id,b.id)*(1-streetCut()),paid=(G.paid||{})[id];
  if(!tutShow()||id!=='weed')return !connected(id)?'<div class="hint"><b class="mid">Nobody sells you this before level '+DOPE[id][3]+'.</b></div>':held&&paid?'<div class="hint">You paid '+fmt(Math.round(paid))+' each.</div>':''; // where it sells is for you to find out
  if(held&&paid){var g=Math.round(here-paid);
    return '<div class="hint">You paid '+fmt(Math.round(paid))+'. Selling here '+(g>=0?'<b class="good">makes '+fmt(g)+'</b>':'<b class="bad">loses '+fmt(-g)+'</b>')+' each.'+(b.id!==G.country&&there>here*1.05?' '+b.flag+' '+b.name+' pays about '+fmt(Math.round(there))+'.':'')+'</div>';}
  if(!connected(id))return '<div class="hint"><b class="mid">Nobody sells you this before level '+DOPE[id][3]+'.</b>'+(b.id!==G.country?' Pays best in '+b.flag+' '+b.name+'.':'')+'</div>';
  if(b.id===G.country)return '<div class="hint">Pays best right here. Buy it cheap in '+cheapMarket(id).flag+' '+cheapMarket(id).name+'.</div>';
  var m=Math.round(there-price);return '<div class="hint">'+(m>0?'Sells best in '+b.flag+' '+b.name+': <b class="good">+'+fmt(m)+' each</b>':'Too dear here to resell')+'</div>';}
function countryHint(c){
  if(!tutShow())return '';
  var have=Object.keys(G.dope).filter(function(k){return G.dope[k]>0;}),o=[];
  have.forEach(function(k){var paid=(G.paid||{})[k];if(paid===undefined)return;var g=Math.round(listPrice(k,c)*(1-streetCut())-paid),d=DRUGS.find(function(x){return x.id===k;});
    o.push('Your '+d.name+': <b class="'+(g>=0?'good">+':'bad">\u2212')+fmt(Math.abs(g))+' each</b>');});
  if(!o.length)return '';
  return o.length?'<div class="hint">'+o.join('<br>')+'</div>':'';}
var CONVOY_ROOM=[0,150,2000,40000]; // what the drivers carry for you. Nobody can seize it
var _stE=totalStorage;totalStorage=function(){return _stE()+10*(G.level-1)+CONVOY_ROOM[projectTier('p3')];}; // pockets get deeper as you grow
dealXP=function(earned){var d=new Date().toDateString();if(G.dealDay!==d){G.dealDay=d;G.dealXPToday=0;}
  var cap=0.3*dayXP(G.level),x=Math.max(0,Math.min(Math.round(earned/12),Math.round(cap)-G.dealXPToday));G.dealXPToday+=x;return x;};

/* ── SKILLS ── every point is a percentage, so it never goes stale. A perk at 10, 25 and 50 points. */
var PCT=0.005;
var SKILLS={
  strength:{name:'Strength',does:'attack',perks:[[10,'Heavy Hands','rivals drop 10% more cash'],[25,'Bad Reputation','jobs go wrong 15% less'],[50,'Feared','a quarter fewer street ambushes']]},
  toughness:{name:'Toughness',does:'defense',perks:[[10,'Thick Skin','lose 20% less cash when beaten'],[25,'Street Medic','injured crew heal twice as fast'],[50,'Unbreakable','lose half as many crew']]},
  charisma:{name:'Charisma',does:'talking',perks:[[10,'Smooth','bribes cost 20% less'],[25,'Friends In Blue','20% fewer busts'],[50,'Silver Tongue','talking your way out works 15% more']]},
  swag:{name:'Swag',does:'influence',perks:[[10,'Regulars','street cut is 7% instead of 10%'],[25,'Big Name','crew hires cost 10% less'],[50,'Living Legend','10% more crew slots']]}};
function pts(k){return (G&&G.skills&&G.skills[k])||0;}
function perk(k,n){return pts(k)>=n;}
skillsAttackBonus=function(){return Math.round(0.4*pts('strength'));};
skillsDefenseBonus=function(){return Math.round(0.4*pts('toughness'));};
skillsInfluenceBonus=function(){return 15*pts('swag')+5*pts('charisma');};
var _tpE=totalPower,_tdE=totalDefense,_tiE=totalInfluence;
totalPower=function(){return Math.round(_tpE()*(1+PCT*pts('strength')));};
totalDefense=function(){return Math.round(_tdE()*(1+PCT*pts('toughness')));};
totalInfluence=function(){return Math.round(_tiE()*(1+PCT*pts('swag')));};
var _ccE=crewCap;crewCap=function(){return Math.floor(_ccE()*(perk('swag',50)?1.1:1));};
function talkChance(){return Math.min(0.85,0.30+0.006*pts('charisma')+(perk('charisma',50)?0.15:0));}
function skillEffect(k){return k==='charisma'?'+'+Math.round(0.6*pts(k))+'% smoother talking':'+'+(100*PCT*pts(k)).toFixed(1).replace('.0','')+'% '+SKILLS[k].does;}
skillsPanelBody=function(){
  var av=G.skillPoints||0,h='<div class="skhead"><div class="skill-banner-val">'+av+'</div><span>point'+(av===1?'':'s')+' to spend</span></div>';
  Object.keys(SKILLS).forEach(function(k){var s=SKILLS[k],p=pts(k),nx=s.perks.find(function(x){return p<x[0];}),pv=0;s.perks.forEach(function(x){if(p>=x[0])pv=x[0];});
    var got=s.perks.filter(function(x){return p>=x[0];});
    h+='<div class="skill-banner sk">'+icon(k,34)+'<div class="skl"><b>'+s.name+' <i>'+p+'</i></b><span>'+skillEffect(k)+'</span>'+
      (nx?'<small><u style="width:'+Math.round(100*(p-pv)/(nx[0]-pv))+'%"></u>At '+nx[0]+': '+nx[2]+'</small>':'')+(got.length?'<small class="got">\u2713 '+got.map(function(x){return x[2];}).join(', ')+'</small>':'')+'</div>'+
      '<button class="btn sm'+(av?' p':'')+'" '+(av?'':'disabled')+' onclick="allocateSkill(\''+k+'\')" aria-label="Add 1 to '+s.name+'">+</button></div>';});
  return h;};
var _jr=jobRisk;jobRisk=function(j){return tutOn()?0:_jr(j)*(perk('strength',25)?0.85:1);};
var _hc=heatChance;heatChance=function(j){return tutOn()?0:_hc(j);};
var _ra=rollAmbush;rollAmbush=function(){if(tutOn()||(perk('strength',50)&&Math.random()<0.25))return;return _ra.apply(this,arguments);};

/* ── CREW ── half of everybody you lose is only hurt and comes back */
var HEAL=6*HOUR,_hurtNow=0;
var _lc=loseCrewN;loseCrewN=function(n){
  n=Math.min(n||0,G.crew);if(n<1||tutOn())return;if(perk('toughness',50))n=Math.max(1,Math.round(n/2));
  var b=Object.assign({},G.crewRoster);_lc(n);G.hurt=G.hurt||[];
  var gone=[];CREW_TYPES.forEach(function(c){for(var i=(G.crewRoster[c.id]||0);i<(b[c.id]||0);i++)gone.push(c.id);});
  gone.sort(function(){return Math.random()-0.5;});var k=Math.floor(gone.length/2+Math.random()*0.99*(gone.length%2)),t=Date.now()+HEAL*(perk('toughness',25)?0.5:1);
  gone.slice(0,k).forEach(function(id){G.hurt.push([id,t]);});_hurtNow+=k;};
function healCrew(){if(!G||!G.hurt||!G.hurt.length)return;var n=Date.now(),back=0;
  G.hurt=G.hurt.filter(function(x){if(x[1]>n)return true;G.crew++;G.crewRoster[x[0]]=(G.crewRoster[x[0]]||0)+1;back++;return false;});
  if(back){addLog(back+' of your crew walked out of the clinic and back to work.');save();}}
var _smE=showModal;showModal=function(t,b,n,o){if(_hurtNow&&/crew/i.test(b||'')){b+=' '+_hurtNow+' of them '+(_hurtNow>1?'are':'is')+' only hurt and will be back.';_hurtNow=0;}return _smE(t,b,n,o);};
var _hire=doHireCrew;doHireCrew=function(id,c,p){return _hire(id,Math.round(c*(perk('swag',25)?0.9:1)),p);};
var _rcE=renderCrew;renderCrew=function(el){_rcE(el);var h=G.hurt||[];if(!h.length)return;
  var m=Math.min.apply(null,h.map(function(x){return x[1];}))-Date.now();
  el.querySelector('.note').insertAdjacentHTML('afterend','<div class="note">'+own('clinic',26)+'<b class="mid">'+h.length+' in the clinic.</b> The first is back in '+(m>HOUR?Math.ceil(m/HOUR)+'h':Math.max(1,Math.ceil(m/60000))+' min')+'.</div>');};
// A better man can do a smaller man's work at the grow house
hasCrewFor=function(req){return !!pickCrew(req);};
function pickCrew(req){var r=Object.assign({},G.crewRoster),use={},ids=CREW_TYPES.map(function(c){return c.id;});
  for(var k in (req||{}))for(var n=0;n<req[k];n++){var i=ids.slice(ids.indexOf(k)).find(function(x){return r[x]>0;});if(!i)return null;r[i]--;use[i]=(use[i]||0)+1;}return use;}
var _cr=consumeCrewReq;consumeCrewReq=function(req){_cr(pickCrew(req)||req);};

/* ── FACILITIES ── units per hour at levels 1 to 13. Every step earns itself back faster than the one before, crew included. FAC_WORTH is what a unit really brings after the street cut. */
[20,30,42,56,74,96,122,152,188,230,278,332,400].forEach(function(n,i){FAC_BASE_OUTPUT[i]=n;});
var FAC_WORTH={},FAC_PACE={fac_weed:0.8,fac_acid:1.5,fac_speed:2.1,fac_x:2.9,fac_opium:3.3,fac_cocaine:3.8};
function crewCost(q){return Object.keys(q||{}).reduce(function(a,k){return a+q[k]*CREW_TYPES.find(function(c){return c.id===k;}).cost;},0);}
function facWorth(f){return FAC_WORTH[f.id]||(FAC_WORTH[f.id]=0.9*COUNTRIES.reduce(function(a,c){return a+listPrice(f.drug,c.id);},0)/COUNTRIES.length);}
function neat(n){var m=Math.pow(10,Math.max(1,Math.floor(Math.log(n)/Math.LN10)-1));return Math.round(n/m)*m;}
function facValue(f,L){return (facilityRate(f,{level:L})-(L>1?facilityRate(f,{level:L-1}):0))*facWorth(f)*FAC_PACE[f.id]*(12-5.5*(L-1)/12);} // money and crew together. The later the business, the longer it takes to earn itself back, but every step in it is faster than the last
function facCrew(f,L,q){ // the kind of people the plan asks for, but never more than about a third of the price
  if(!q)return q;var v=facValue(f,L),k=Object.keys(q)[0],i=CREW_TYPES.findIndex(function(c){return c.id===k;});while(i>0&&CREW_TYPES[i].cost>0.4*v)i--;
  var o={};o[CREW_TYPES[i].id]=Math.max(1,Math.min(k===CREW_TYPES[i].id?q[k]:q[k]+3,Math.floor(0.33*v/CREW_TYPES[i].cost)));return o;}
function facStep(f,L){return neat(facValue(f,L)-crewCost(L===1?f.buildCrew:f.upgradeCrew[L-2]));} // money for level L, 1 is the build
FACILITIES.forEach(function(f){f.buildCrew=facCrew(f,1,f.buildCrew);f.upgradeCrew=f.upgradeCrew.map(function(q,i){return facCrew(f,i+2,q);});});
facilityNextCost=function(f,s){return !f||!s||s.level>=13?null:facStep(f,s.level+1);};
FACILITIES.forEach(function(f){f.build=Math.min({fac_weed:1200,fac_acid:12000,fac_speed:50000}[f.id]||1e9,facStep(f,1));});

/* ── JOBS ── gear stacks with the level, and everything on the list can be bought by then */
var JOB_GEAR={j12:{bat:2},j13:{brass_knuckles:2},j25:{bat:2},j2:{pistol:2},j32:{knife:2},j35:{bat:3},j14:{pistol:3,car:1},j15:{pistol:4,vest:4,car:1},j16:{vest:3},j26:{knife:3,car:1},j33:{pistol:2},j36:{knife:2,tactical_gloves:2},
  j17:{shotgun:3,vest:4},j34:{shotgun:3,car:2},j37:{shotgun:2,bodyarmour:2,car:1},j3:{pistol:8,bodyarmour:6,suv:1},j27:{uzi:2,bodyarmour:4},j38:{shotgun:4,bodyarmour:6},j18:{uzi:5,kevlar:5},j19:{uzi:4,car:3,van:1},
  j28:{uzi:5,kevlar:4,suv:2},j39:{crossbow:4,ballistic_mask:4,suv:2},j20:{uzi:8,kevlar:8,muscle_car:1},j40:{crossbow:6,kevlar:6,motorbike:2},j43:{mp5:4,shield:4},j4:{mp5:8,shield:5,van:2},j41:{rpg:6,tactical_helmet:12,sub:1},
  j44:{mp5:8,shield:6,boat:2},j42:{mp5:8,rpg:4,van:3},j29:{rpg:4,tactical_helmet:8,suv:3},j45:{ak47:8,tactical_helmet:8,sports_car:1},j21:{ak47:10,tactical_helmet:10,boat:2},j22:{ak47:12,tactical_helmet:12,van:4},
  j5:{ak47:12,flame:6,spider_silk_vest:10,chopper:1},j46:{ak47:15,sniper:8,spider_silk_vest:12,chopper:2},j23:{sniper:10,ceramic_plate:10,drone:1},j48:{sniper:12,ceramic_plate:12,chopper:2},j47:{m2b:8,ceramic_plate:15,drone:2},
  j24:{m2b:10,minigun:4,ceramic_plate:20,destroyer:1},j49:{minigun:8,exosuit:10,destroyer:1}};
JOBS.forEach(function(j){if(JOB_GEAR[j.id])j.reqItems=JOB_GEAR[j.id];if(j.id==='j41')j.lvl=30;});
[ // id, level, name, text, crew, gear, cash, influence, risk, law or biz
 ['j60',4,'Rob a Poker Night','Six dentists, one basement, no security. The scariest thing in there is the dip.',4,{pistol:2,helmet:3},17000,8,.2,'biz'],
 ['j61',9,'Funeral Home Shuffle','The casket is heavier than it should be. Nobody asks a widow to open it.',9,{shotgun:4,car:2},62000,24,.24,'law'],
 ['j62',11,'Shake Down the Fish Market','Everybody pays. Some pay in tuna. Bring a cooler.',13,{uzi:4,kevlar:4},105000,45,.26,'biz'],
 ['j63',16,'Swap the Evidence Room','Two hundred kilos of flour have never been guarded so well.',24,{mp5:6,shield:6,van:1},420000,170,.3,'law'],
 ['j64',21,'Hijack a Night Train','It runs on time. That is the only reason this works.',36,{ak47:10,tactical_helmet:12,motorbike:4},950000,300,.32,'law'],
 ['j65',23,'Buy a Prison Wing','You own the guards, the kitchen and the good showers. Now collect the rent.',42,{flame:4,ak47:10,tactical_helmet:14},1150000,360,.3,'biz'],
 ['j66',27,'Sink a Rival Freighter','Nobody insures cargo they cannot describe.',55,{sniper:6,spider_silk_vest:12,boat:4},2200000,560,.34,'biz'],
 ['j67',33,'Take the Diamond Mine','A hole in the ground with better security than most banks.',80,{m2b:8,ceramic_plate:16,chopper:3},5600000,1200,.36,'biz'],
 ['j68',36,'Rig a National Election','Democracy is expensive. Luckily, so are you.',95,{minigun:5,ceramic_plate:20,drone:3},8000000,2200,.36,'law'],
 ['j69',40,'Steal a Satellite','It is not rocket science. That was Tuesday. This is just the lifting.',110,{minigun:10,exosuit:10,drone:4},10000000,2600,.38,'law'],
 ['j70',42,'Buy Out a Navy','They were behind on payments. You were not.',120,{minigun:12,exosuit:12,destroyer:2},11500000,2900,.36,'biz'],
 ['j71',45,'Empty a Swiss Vault','No alarms. No police. Just a very disappointed man in a very good suit.',130,{minigun:14,reactive_armor:8,stealth:1},14000000,3300,.38,'law'],
 ['j72',48,'Topple a Small Government','They had one tank. You had a better offer for the driver.',145,{minigun:16,reactive_armor:12,destroyer:3},17000000,3900,.4,'biz'],
 ['j73',50,'Redraw the Border','The map was wrong. Now it is wrong in your favor.',160,{tank:3,reactive_armor:15,stealth:1},20000000,4600,.4,'biz'],
 ['j74',55,'Hold a Continent for Ransom','They laughed until the lights went out in eleven countries.',180,{tank:6,reactive_armor:20,stealth:2},28000000,6000,.42,'law']
].forEach(function(a){var j={id:a[0],lvl:a[1],name:a[2],desc:a[3],reqCrew:a[4],reqItems:a[5],reward:{cash:a[6],xp:100,inf:a[7]},risk:a[8],bustType:a[9]};j.baseXP=100;j.baseCash=a[6];j.baseInf=a[7];JOBS.push(j);});
JOBS.forEach(function(j){if(!j.fallback&&!j.reward.item&&j.baseCash)j.baseCash=Math.round(j.baseCash*(j.lvl<5?0.8:Math.max(0.28,0.5-0.008*j.lvl))/100)*100;}); // dealing leads, jobs support
JOBS.forEach(function(j){j.desc=j.desc.replace(/ (Need )?\d+ crew[^.]*\./,'');}); // the icons say what you need
function reqChips(j){
  var c=function(ic,have,need,name){return '<span class="req '+(have>=need?'ok':'no')+'">'+getSprite(ic,26)+'<span>'+name+' <b>'+Math.min(have,need)+'/'+need+'</b></span></span>';},h='';
  if(j.reqCrew)h+=c('thug',G.crew,j.reqCrew,'Crew');
  Object.keys(j.reqItems).forEach(function(i){var it=ITEMS.find(function(x){return x.id===i;})||SPECIAL_ITEMS[i]||{name:i};h+=c(i,G.inv[i]||0,j.reqItems[i],it.name);});
  return h?'<div class="reqs">'+h+'</div>':'';}

// Old saves: new prices, once
var _ue=updateBar;updateBar=function(){if(G&&G.econ!==16){if(!(G.econ>=14))G.paid={};G.econ=16;[G.dope,G.vault,G.paid].forEach(function(o){if(o&&o.crystal){o.shrooms=(o.shrooms||0)+o.crystal;delete o.crystal;}});G.prices=buildPrices();var _bo=G.buyoffs&&G.buyoffs.status;G.buyoffs=buildBuyoffs();if(_bo)Object.keys(_bo).forEach(function(c){G.buyoffs.status[c]=_bo[c];});save();}healCrew();return _ue.apply(this,arguments);};

/* ── PROJECTS ── the first tier is for beginners, the last one is for legends. [level, cash, items, crew, dope] and what claiming it pays */
var PROJ={p1:[[3,3500,{helmet:1},{thug:1},{}],15,40],p2:[[6,12000,{pistol:1,vest:1},{thug:1},{}],18,45],p3:[[4,5000,{car:1},{thug:1},{}],21,48],
  p4:[[9,45000,{brass_knuckles:3,helmet:3},{thug:3},{weed:40}],24,55],p5:[[12,110000,{sculpture:1,painting:1,pistol:2,vest:2},{dealer:2},{}],27,58]};
Object.keys(PROJ).forEach(function(k){var t=projectDef(k).tiers,a=PROJ[k][0];t[0].unlockLvl=a[0];t[0].cost={cash:a[1],items:a[2],crew:a[3],dope:a[4]};t[1].unlockLvl=PROJ[k][1];t[2].unlockLvl=PROJ[k][2];});
[['m100',2000,1200],['m102',6000,2500],['m101',12000,6000],['m103',25000,12000],['m104',45000,25000]].forEach(function(a){var m=MISSIONS.find(function(x){return x.id===a[0];});m.reward.cash=a[1];m.reward.xp=m.baseXP=a[2];});

/* Drivers come second: the Vault is only half the idea until somebody drives to it. Later stages keep the old order. */
var PFIRST=['p1','p3','p2','p4','p5'];
function tierOrder(t){return t?PROJECTS:PFIRST.map(projectDef);}
projectNextSlot=function(){if(!G||!G.projects)return null;for(var t=0;t<3;t++){var o=tierOrder(t);for(var i=0;i<5;i++)if((G.projects[o[i].id]||0)<=t)return {pid:o[i].id,tierIdx:t};}return null;};

/* Mountain Bunker: every person up there sells more, everybody takes a cut, and they wear out slowly */
var BUNK_TIRED=600,BUNK_CUT=0.5;
function bunkerRate(){return bunkerCrewTotal()?80+15*bunkerCrewTotal():0;}
function growRate(){return FACILITIES.reduce(function(a,f){var s=(G.facilities||{})[f.id];return a+(s?facilityRate(f,s):0);},0);}

/* STORAGE, one scale for the whole game. A big store pays for itself in one or two full trips at its level, never in a fraction of one. The store sells room by the unit and the cops can take it. The Vault and the drivers cost less per unit and are yours for good. */
[['shoe','Shoe Compartment',1,5,250],['jeans','Hidden Jeans Pocket',1,10,600],['backpack','Backpack',2,30,2100],['gymbag','Gym Bag',4,60,5000],['trunk','Trunk Compartment',7,120,12500]].forEach(function(a,i){
  ITEMS.splice(ITEMS.findIndex(function(x){return x.id==='stash';}),0,{id:a[0],name:a[1],cat:'storage',atk:0,def:0,inf:0,stor:a[3],cost:a[4],base:a[4],lvl:a[2]});});
[['stash',300,48000],['containers',800,240000],['warehouse',2000,1100000],['distcenter',5000,5000000],['hub',10000,16000000],['terminal',22000,55000000],['port',60000,220000000]].forEach(function(a){var i=ITEMS.find(function(x){return x.id===a[0];});i.stor=a[1];i.cost=i.base=a[2];});
(function(){var v=projectDef('p1').tiers,b=projectDef('p2').tiers,c=projectDef('p3').tiers;v[0].vaultCap=300;v[1].vaultCap=3000;v[2].vaultCap=50000;v[1].cost.cash=200000;b[1].cost.cash=500000;c[1].cost.cash=900000;})();
// what this much room would cost in the store at your level
function storeWorth(u){var i=ITEMS.filter(function(x){return x.cat==='storage'&&x.lvl<=Math.max(3,G.level);}).sort(function(a,b){return a.base/a.stor-b.base/b.stor;})[0];return Math.round(u*i.base/i.stor/100)*100;}
