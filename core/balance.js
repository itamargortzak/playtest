/* BALANCE PATCH: tune the numbers here. Loaded after engine/render, before init. */
var DAYS=[[1,0],[5,0.3],[10,1.5],[20,6],[30,16.5],[41,33],[60,100]]; // [level, day] for a very active player
function daysFor(L){for(var i=1;i<DAYS.length;i++){var a=DAYS[i-1],b=DAYS[i];if(L<b[0])return(b[1]-a[1])/(b[0]-a[0]);}return 3;}
function dayXP(L){return 6000*Math.pow(L,1.5);}
function needXP(L){return Math.round(dayXP(L)*daysFor(L));}
function odds(a,d){a=Math.pow(Math.max(0,a),3);d=Math.pow(Math.max(0,d),3);return a+d?a/(a+d):0.5;}

// Alpha gifts removed
for(var i=MISSIONS.length-1;i>=0;i--)if(MISSIONS[i].hidden)MISSIONS.splice(i,1);

// Bosses: [defense, crew needed], spread so each one is a new climb
var BOSS={usa:[12000,60],japan:[22000,85],netherlands:[60000,110],egypt:[100000,135],india:[160000,160],venezuela:[300000,190]};
// Jobs that paid ~10x their neighbours: [cash, influence]
var JOB_FIX={j20:[300000,170],j40:[450000,230],j4:[400000,200],j41:[700000,330],j42:[600000,300],j46:[5000000,1100],j47:[7000000,1500]};
JOBS.forEach(function(j){var f=JOB_FIX[j.id];if(f){j.reward.cash=f[0];j.reward.inf=f[1];}});
// Curves for rival crews, [level, value], measured on simulated players: a well-geared player beats an average crew of his level about two times in three. Attack is what your defense must stop, defense is what your power must beat.
function curve(t,L){L=Math.max(t[0][0],L);for(var i=1;i<t.length;i++){var a=t[i-1],b=t[i];if(L<=b[0]||i===t.length-1)return Math.round(a[1]*Math.pow(b[1]/a[1],(L-a[0])/(b[0]-a[0])));}}
var RIVAL_ATK=[[1,35],[5,65],[10,190],[13,550],[19,1600],[24,3000],[28,4800],[32,7800],[37,9500],[41,12000],[50,18000],[60,30000]];
var RIVAL_DEF=[[1,20],[5,60],[10,280],[13,1100],[16,3200],[19,8000],[24,21000],[28,65000],[32,150000],[37,380000],[41,850000],[45,1300000],[50,2600000],[60,8000000]];
Object.keys(RIVAL_FIGHTS).forEach(function(k){RIVAL_FIGHTS[k].stages.forEach(function(s){if(s.tier==='boss'){s.def=BOSS[k][0];s.reqCrew=BOSS[k][1];}s.baseXP=s.reward.xp;});});
ITEMS.forEach(function(it){it.base=it.cost;});
JOBS.forEach(function(j){j.baseXP=j.reward.xp||0;j.baseCash=j.reward.cash||0;j.baseInf=j.reward.inf||0;});
MISSIONS.forEach(function(m){m.baseXP=m.reward.xp||0;});

// Shipments: 10 per item per hour, then a wait. Repeat sell-outs in 24h raise the price.
var HOUR=3600000,BATCH=10;
function stockOf(id){G.stock=G.stock||{};var s=G.stock[id]||(G.stock[id]={t:[],outs:[],until:0}),n=Date.now();
  s.t=s.t.filter(function(x){return n-x<HOUR;});s.outs=s.outs.filter(function(x){return n-x<24*HOUR;});return s;}
function surge(id){return 1+Math.min(0.9,0.15*Math.max(0,stockOf(id).outs.length-1));}
function unitCost(it,owned){return Math.round(it.base*Math.pow(1.03,owned)*surge(it.id));}
function recentRuns(j){var n=Date.now();return((G.jobAttempts||{})[j.id]||[]).filter(function(t){return n-t<24*HOUR;}).length;}

// XP is spread over the runs a geared player gets in a day, and jobs near your level teach the most
function jobRuns(){return Math.min(9,3+0.4*G.level);}
function jobWeight(j){return Math.pow((j.lvl+4)/(G.level+4),2);}
function reprice(){
  if(typeof G==='undefined'||!G)return;
  G.xpNext=needXP(G.level);
  ITEMS.forEach(function(it){it.cost=unitCost(it,G.inv[it.id]||0);});
  var open=JOBS.filter(function(j){return !j.honest&&!j.reward.item&&j.lvl<=G.level&&j.baseXP;});
  var total=open.reduce(function(s,j){return s+jobRuns()*(1-(j.risk||0))*jobWeight(j);},0)||1;
  JOBS.forEach(function(j){
    if(j.honest){j.reward.cash=100*G.level;return;}
    if(j.perLvl)j.baseCash=j.perLvl*G.level;
    if(j.baseXP)j.reward.xp=Math.round((j.reward.item?0.2*dayXP(j.lvl):0.4*dayXP(G.level)*jobWeight(j)/total));
    if(j.baseCash)j.reward.cash=j.baseCash;
    if(j.baseInf&&!j.reward.item)j.reward.inf=Math.max(1,Math.round(j.baseInf*3/jobRuns())); // same daily influence, spread over more runs
  });
  MISSIONS.forEach(function(m){if(m.baseXP)m.reward.xp=Math.min(m.baseXP,Math.round(0.25*needXP(G.level)));});
  Object.keys(RIVAL_FIGHTS).forEach(function(k){RIVAL_FIGHTS[k].stages.forEach(function(s){s.reward.xp=Math.min(s.baseXP,Math.round(0.5*needXP(G.level)));});});
}
var _render=render;render=function(){reprice();return _render.apply(this,arguments);};
['claimMission','doRunJob','resolveRivalFight'].forEach(function(n){var f=window[n];window[n]=function(){reprice();return f.apply(this,arguments);};});

gainXP=function(amt){G.xp+=amt;G.xpNext=needXP(G.level);
  while(G.xp>=G.xpNext){G.xp-=G.xpNext;G.level++;G.xpNext=needXP(G.level);G.skillPoints=(G.skillPoints||0)+5;G.skillsGranted=(G.skillsGranted||0)+5;
    levelUp(G.level);}};
// Deal XP is capped at 15% of a day's XP
function dealXP(earned){var d=new Date().toDateString();if(G.dealDay!==d){G.dealDay=d;G.dealXPToday=0;}
  var x=Math.max(0,Math.min(Math.round(earned/50),Math.round(0.15*dayXP(G.level))-G.dealXPToday));G.dealXPToday+=x;return x;}

// Crew slots: the first costs ~52 influence, each later one a bit more
crewCap=function(){return 1+Math.floor((-50+Math.sqrt(2500+10*totalInfluence()))/5);};
// Casualties are random, weighted by how many of each type you have
loseCrewN=function(n){n=Math.min(n||0,G.crew);while(n-->0){var r=G.crewRoster||{},all=[];
  CREW_TYPES.forEach(function(c){for(var k=0;k<(r[c.id]||0);k++)all.push(c.id);});
  if(all.length)r[all[Math.floor(Math.random()*all.length)]]--;G.crew--;}};

doBuyItem=function(id,qtyRaw){
  var it=ITEMS.find(function(x){return x.id===id;});if(!it)return;
  var raw=Number(qtyRaw),qty=Math.floor(raw||0),s=stockOf(id),n=Date.now();
  if(qty<1||qty!==raw){say(raw<0?'negative':raw>0?'half':'zero');return;}
  if(n<s.until){say('waiting',{x:it.name,m:Math.ceil((s.until-n)/60000)});return;}
  if(s.t.length+qty>BATCH){say('low',{n:BATCH-s.t.length});return;}
  var owned=G.inv[id]||0,total=0;for(var k=0;k<qty;k++)total+=unitCost(it,owned+k);
  if(G.cash<total){say('broke',{x:fmt(total)});return;}
  G.cash-=total;G.inv[id]=owned+qty;for(k=0;k<qty;k++)s.t.push(n);
  addLog('Bought '+qty+'x '+it.name+' for '+fmt(total)+'.');
  if(s.t.length>=BATCH){s.outs.push(n);s.until=n+Math.min(60,15*s.outs.length)*60000;s.t=[];
    say('soldout',{x:it.name,m:Math.ceil((s.until-n)/60000),s:s.outs.length>1?pick(VOICE.surge):''});}
  checkMissions();reprice();
  if(total>dayCash()/4&&Math.random()<0.05*(typeof counselIrsMult==='function'?counselIrsMult():1)){save();updateBar();irsInteraction(total);return;}
  save();updateBar();render();};

// Trading: no negative amounts, one shared market per country, 10% street cut on sales
var _buy=doBuy,_sell=doSell;
function badQty(id){var e=document.getElementById('qty_'+id),v=Number(e?e.value:1);if(v>=1&&Math.floor(v)===v)return false;say(v<0?'negative':v>0?'half':'zero');return true;}
doBuy=function(id,p){if(!badQty(id))_buy(id,G.cartel&&G.cartel.turf.indexOf(G.city)>=0?Math.round(p*0.95):p);};
// Flooding: every unit sold in a country lowers what the next one pays there. Half recovers every 2 hours.
function depth(id){return (300+150*Math.pow(1.15,G.level))*(THIRST[id]||1);}
var THIRST={weed:1.6,acid:1.5,speed:1.4,x:1.3,opium:1.1,cocaine:0.7,crystal:0.65,tusi:0.55}; // fewer people can afford the good stuff // units a country takes before the price halves: grows with your name
function flood(id){G.sold=G.sold||{};var k=G.country+id,x=G.sold[k]||{u:0,t:Date.now()},n=Date.now();return G.sold[k]={u:x.u*Math.pow(0.5,(n-x.t)/(2*HOUR)),t:n};}
// A full load costs you about 5% of the price, never a disaster. Only load after load after load in the same country drags it down, and never under 60%.
function room4(id){return Math.max(6*depth(id),3*totalStorage());}
function payShare(id,q){var K=room4(id),u=flood(id).u;return 0.6+0.4*K/q*Math.log((K+u+q)/(K+u));} // average share of list price for q more units
function sellEach(id,p,q){return Math.max(1,Math.round(p*(1-streetCut()-toll(G.city))*payShare(id,q)));} // what one unit really brings, the page shows this same number
function floodTag(id){var s=Math.round(100*payShare(id,1));return s<90?' <span style="font-size:9px;color:var(--red2)">Pays '+s+'%</span>':'';}
doSell=function(id,p){if(badQty(id))return;var e=document.getElementById('qty_'+id),q=Number(e?e.value:1),d=G.deals,s=payShare(id,q);
  _sell(id,sellEach(id,p,q));if(G.deals>d){payToll(G.city,p*s*q);flood(id).u+=q;save();}};
var _ddq=demandDeltaForQty;demandDeltaForQty=function(a,b,c){return 0.25*_ddq(a,b,c);}; // the market leans, it doesn't fall over
function hub(c){return COUNTRIES.find(function(x){return x.id===c;}).cities[0];}
var _gp=getDemandPressure,_ap=applyDemandShift;
getDemandPressure=function(c,city,d){return _gp(c,hub(c),d);};
applyDemandShift=function(c,city,d,x){_ap(c,hub(c),d,x);};
var _jit={};
calcPrice=function(d,c,i){var k=c+d;if(!i||!_jit[k])_jit[k]=0.92+Math.random()*0.16;
  var drug=DRUGS.find(function(x){return x.id===d;});return Math.round(drug.base*(1+DIST[drug.home][c]*0.55)*[0.98,1,1.02][i||0]*_jit[k]);};

// Popups queue instead of overwriting each other (level-ups and encounters used to vanish)
var _show=showModal,modalQ=[],pendingConflict=null,_setC=setConflict;
setConflict=function(t,m){_setC(t,m);pendingConflict=[t,m];};
function modalOpen(){return document.getElementById('mwrap').classList.contains('open');}
function nextModal(){if(modalOpen()||!modalQ.length)return;var q=modalQ.shift();if(q.c)_setC(q.c[0],q.c[1]);_show(q.t,q.b,q.n,q.o);}
showModal=function(t,b,btns,o){
  var c=pendingConflict;pendingConflict=null;
  var n=btns.map(function(x){return {label:x.label,cls:x.cls,cb:function(){if(x.cb)x.cb();nextModal();}};});
  if(modalOpen())modalQ.push({t:t,b:b,n:n,o:o,c:c});else _show(t,b,n,o);
};
// One street encounter per sale, whichever comes first
['rollAmbush','rollHeatEncounter','rollInterpolEncounter','triggerRaid','irsInteraction','policeInteraction'].forEach(function(n){
  var f=window[n];window[n]=function(){if(modalQ.some(function(q){return q.c;})||conflictLive())return;return f.apply(this,arguments);};});
function conflictLive(){try{return !!localStorage.getItem(CONFLICT_KEY);}catch(e){return false;}}

// Turf wars: one per city per day against a crew near your level, with small XP
doTurfWar=function(city){
  var c=G.cartel,n=Date.now();c.last=c.last||{};
  if(n-(c.last[city]||0)<24*HOUR){say('turfhot',{x:city,h:Math.ceil((c.last[city]+24*HOUR-n)/HOUR)});return;}
  c.last[city]=n;c.wars++;
  var foe=Math.round(curve(RIVAL_DEF,G.level)*(0.6+Math.random()*0.8)),me=totalPower(),held=c.turf.indexOf(city)>=0,win=Math.random()<odds(me,foe),msg;
  if(win){if(!held)c.turf.push(city);gainXP(Math.round(0.01*dayXP(G.level)));msg=held?'You held '+city+'.':'You took '+city+'. 5% off when buying there.';}
  else{if(held)c.turf=c.turf.filter(function(t){return t!==city;});msg=held?'You lost '+city+'.':'You failed to take '+city+'.';}
  c.rank=c.wars>=20?'Kingpin':c.wars>=10?'Cartel Boss':c.wars>=5?'Underboss':c.rank;
  addLog(msg+' (Power '+fmtN(me)+' vs '+fmtN(foe)+')');say(win?(held?'turfheld':'turfwin'):(held?'turflost':'turfloss'),{x:city},win?'p':'d');
  save();updateBar();render();};

// Dead broke: jailed, robbed and crewless at a high level left no job you could run. Once a day someone fronts you a restart.
function comeback(){
  if(!G||G.level<5||G.cash+(G.bank||0)>=50*G.level*G.level||G.crew>0.25*crewCap()||modalOpen())return;
  if(Date.now()-(G.lastFront||0)<24*HOUR)return;
  G.lastFront=Date.now();var c=500*G.level*G.level;G.cash+=c;addLog('Dead broke. An old friend fronted you '+fmt(c)+'.');save();
  say('deadbroke',{x:fmt(c)},'p');
}
var _r3=render;render=function(){var x=_r3.apply(this,arguments);comeback();return x;};

// Casino: the house limit grows with your level, and winnings survive a refresh (a reload used to reset the ban counter)
function casinoLimit(){return Math.max(500000,2500*G.level*G.level);}
var _save=save,_cLoaded=false;
save=function(){if(G){if(!_cLoaded){_cLoaded=true;var c=G.casino;if(c&&Date.now()-c.t<12*HOUR)roulSession=c.n;}
  if(!G.casino||G.casino.n!==roulSession)G.casino={n:roulSession,t:Date.now()};}return _save.apply(this,arguments);};

// REPEAT JOBS: pay never drops and there are no timers. Only the risk climbs.
// Armor is how you manage it: full protection at 1.5x what crews of that job's level hit with
function jobArmor(j){return Math.min(1,totalDefense()/(1.5*curve(RIVAL_ATK,j.lvl)));}
function jobRisk(j){return (j.risk||0)*(1-0.4*jobArmor(j));}           // up to 40% safer
function freeRuns(j){return 3+Math.floor(2*jobArmor(j)+0.001);}        // 3 quiet runs, up to 5
function heatChance(j){if(j.honest||j.reward.item)return 0;             // then +12% a run (6% in full armor) until it's certain
  return Math.min(1,(0.12-0.06*jobArmor(j))*Math.max(0,recentRuns(j)-freeRuns(j)+1));}
// Getting caught hurts more each time in the same 24h: 1x, 2x, 3x. The first time is a warning, never jail.
function timesCaught(j){var n=Date.now();G.jobCaught=G.jobCaught||{};return (G.jobCaught[j.id]=(G.jobCaught[j.id]||[]).filter(function(t){return n-t<24*HOUR;})).length;}
function caughtCost(j){var k=Math.min(3,1+timesCaught(j));
  return {cash:j.fallback?0:Math.min(Math.round(purse()*0.5),k*(j.baseCash||j.reward.cash||0)), // always-open work is the safety net: it never takes your money
  
  crew:j.bustType==='law'?0:Math.min(G.crew,Math.ceil((j.reqCrew||0)*0.2*k)),inf:j.fallback?k:Math.round((2+(j.reward.inf||0))*k),jail:j.bustType==='law'&&j.lvl>=10&&k>1};}
overreachInfHit=function(j){return caughtCost(j).inf;};
// Armor and a fast ride get you out sometimes. The spot stays hot either way.
function caughtChance(j){var law=j.bustType==='law';return (law?0.10:0.15)+(law?0.25:0.40)*jobArmor(j)+(law&&ITEMS.some(function(i){return i.cat==='vehicle'&&i.lvl<27&&G.inv[i.id];})?0.10:0);}
function caughtEscape(j){clearConflict();G.caughtEnd=['caughtwin',j.name];addLog('They were waiting at '+j.name+'. You got out clean.');}
function caughtResolve(j){G.caughtEnd=[j.bustType==='law'?'caughtlaw':'caughtbiz',j.name];var c=caughtCost(j);G.jobCaught[j.id].push(Date.now());
  if(c.jail)goToJail();else{clearConflict();if(j.bustType==='law')G.dope={};}
  G.cash-=c.cash;if(c.crew)loseCrewN(c.crew);G.streak=0;G.infPenalty=(G.infPenalty||0)+c.inf;
  addLog((j.bustType==='law'?'BUSTED on ':'CLAPPED BACK on ')+j.name+'. Lost '+fmt(c.cash)+(c.crew?', '+c.crew+' crew':'')+(c.jail?', all shop gear':'')+' (-'+c.inf+' inf).');}
overreachLawResolve=caughtResolve;overreachBizResolve=caughtResolve;

// CARTEL: a million in cash plus gear for the soldiers. The gear is handed over, cheapest first.
var CARTEL_CASH=1000000,CARTEL_GEAR=[
  ['guns',20,['pistol','revolver','shotgun','uzi','mp5','ak47','sniper','m2b','minigun']],
  ['vests',50,['vest','stab_vest','bodyarmour','kevlar','spider_silk_vest','ceramic_plate']],
  ['rides',5,['car','motorbike','suv','van','muscle_car']]];
function gearCount(ids){return ids.reduce(function(s,id){return s+(G.inv[id]||0);},0);}
function cartelMissing(){var m=[];if(G.cash<CARTEL_CASH)m.push(fmt(CARTEL_CASH-G.cash)+' more cash');
  CARTEL_GEAR.forEach(function(g){var n=g[1]-gearCount(g[2]);if(n>0)m.push(n+' '+(n===1?g[0].slice(0,-1):g[0]));});return m;}
function cartelNeeds(){var row=function(l,h,n,t){return '<div class="row"><span class="rk">'+l+'</span><span class="rv'+(h>=n?' gr':'')+'">'+t+(h>=n?' \u2713':'')+'</span></div>';};
  return row('Cash',G.cash,CARTEL_CASH,fmt(G.cash)+' / '+fmt(CARTEL_CASH))+CARTEL_GEAR.map(function(g){var h=gearCount(g[2]);
    return row({guns:'Guns (any kind)',vests:'Vests and body armor',rides:'Cars, bikes and vans'}[g[0]],h,g[1],Math.min(h,g[1])+' / '+g[1]);}).join('');}
doCreateCartel=function(){
  var miss=cartelMissing();if(miss.length){say('cartelbroke',{x:miss.join(', ')});return;}
  var e=document.getElementById('cartelNameIn'),name=(e&&e.value.trim())||G.name+' Cartel';
  G.cash-=CARTEL_CASH;CARTEL_GEAR.forEach(function(g){var n=g[1];g[2].forEach(function(id){var t=Math.min(n,G.inv[id]||0);if(t){G.inv[id]-=t;n-=t;}});});
  G.cartel={name:name,rank:'Founder',wars:0,turf:[]};gainXP(Math.round(0.1*dayXP(G.level)));addLog('Founded cartel: '+name+'.');
  save();updateBar();render();say('cartelup',{x:name},'p');};
