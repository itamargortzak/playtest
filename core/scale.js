/* SCALE: one yardstick for the whole game. Loaded after the other core files. Every number that used to fall out of line sits here. */

/* TROUBLE COSTS WHAT IS AT STAKE. A bad encounter takes a share of the deal or the load you were moving, never a share of everything you own. */
function atStake(){var s=(G&&G.stake)||0;return Math.min(G.cash,dayCash(),s>0?s:dayCash()*0.05);}
function loadWorth(c){return Object.keys(G.dope||{}).reduce(function(a,k){return a+(G.dope[k]||0)*listPrice(k,c||G.country);},0);}
bribeScale=function(){return 1;}; // being rich is not a crime
var _irS=irsInteraction;irsInteraction=function(n){G.stake=n;return _irS.apply(this,arguments);};
var _poS=policeInteraction;policeInteraction=function(n){G.stake=n;return _poS.apply(this,arguments);};
rollBorderEncounter=function(c){ // empty hands are boring, a full suitcase isn't
  if(allDestCitiesBoughtOff(c))return false;var h=dopeHeld();G.stake=h?loadWorth(c):0;return Math.random()<(h?0.24+Math.min(0.08,0.08*h/Math.max(1,totalStorage())):0.08);};
rollRaidCheck=function(q){ // only a really big load brings the trucks
  if(q<=5000||q<0.4*totalStorage()||!hasAnyStorage())return false;if(G.raidCooldown>0){G.raidCooldown--;return false;}return Math.random()<0.08+0.07*Math.min(1,q/50000);};

/* THE STORE. Guns: every step up the ladder buys a bit more attack for the money. Rides and heavy toys are for showing off, so that's what they do best. */
[['m2b',{atk:560}],['minigun',{atk:1150}],['tank',{atk:3200,inf:2400}],['warjet',{atk:9000,inf:12000}],['ballistic_mask',{cost:30000}],['spider_silk_vest',{cost:82000}],['exosuit',{cost:205000}],
 ['suv',{inf:14}],['van',{inf:26}],['boat',{inf:32}],['muscle_car',{inf:65}],['sports_car',{inf:130}],['chopper',{inf:400}],['drone',{inf:450}],['sub',{inf:700}],['destroyer',{inf:1500}],['stealth',{inf:14000}],['aircraft_carrier',{inf:70000}],
 ['sculpture',{inf:12}],['skyscraper',{inf:11500}],['island',{inf:26000}],['private_archipelago',{inf:82000}],
 ['fixer',{lvl:12}],['judge',{lvl:16}],['politician',{lvl:22}]].forEach(function(a){var i=ITEMS.find(function(x){return x.id===a[0];});Object.keys(a[1]).forEach(function(k){i[k]=a[1][k];});i.base=i.cost;});
// One favor each, priced by how big you are: about what the trouble would have cost you
var FAVOR={fixer:0.012,judge:0.03,politician:0.05};
function nice(n){var m=Math.pow(10,Math.max(0,Math.floor(Math.log(Math.max(1,n))/Math.LN10)-1));return Math.round(n/m)*m;}
var _rpS=reprice;reprice=function(){if(G)Object.keys(FAVOR).forEach(function(k){ITEMS.find(function(x){return x.id===k;}).base=nice(FAVOR[k]*dayCash());});return _rpS.apply(this,arguments);};
// Buying off a city: 20 to 80 million instead of half a billion
var _bbS=buildBuyoffs;buildBuyoffs=function(){var o=_bbS();Object.keys(o.cost).forEach(function(c){o.cost[c]=Math.round((20+60*Math.min(1,(o.cost[c]-45e7)/3e8))*1e6);});return o;};

/* THE SAFE grows with you. Opens at 5, 16 and 41. */
var SAFE=[0.6,3,20];
bankCap=function(){var t=projectTier('p2');return t?Math.max([0,50000,5e6,5e8][t],nice(SAFE[t-1]*dayCash())):0;};
(function(){var b=projectDef('p2').tiers;b[0].unlockLvl=5;b[0].cost.cash=8000;b[1].unlockLvl=16;b[2].unlockLvl=41;b[2].cost.items={mansion:1,yacht:1,sub:1,ak47:10,kevlar:10};
  var p=projectDef('p1').tiers;p[1].unlockLvl=15;})();

/* JOBS. A run pays by level and by how dangerous it is. The one-time jobs behind a trophy pay about five runs. */
var JOBPAY=[[5,16500],[8,35500],[11,54000],[13,92000],[16,150000],[21,320000],[27,680000],[33,1500000],[36,2100000],[41,2900000],[48,4900000],[55,7800000]];
function jobPay(L,r){return curve(JOBPAY,L)*Math.max(0.75,1+2.1*((r||0)-0.3));}
JOBS.forEach(function(j){if(j.lvl<5||j.honest||j.fallback||j.perLvl)return;var one=!!j.reward.item;
  if(one&&j.lvl<12)return;j.baseCash=j.reward.cash=nice(jobPay(j.lvl,j.risk)*(one?5*Math.min(1,0.5+(j.lvl-12)/16):1));});
// influence of the one-time jobs, in line with their level
[['j45',450],['j21',480],['j22',560],['j23',1700],['j48',2100],['j24',2900],['j49',3400]].forEach(function(a){var j=JOBS.find(function(x){return x.id===a[0];});j.baseInf=j.reward.inf=a[1];});
