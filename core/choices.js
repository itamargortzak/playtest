/* CHOICES: every encounter gives you at least two real ways to handle it. A sure loss you can control, or a gamble that depends on what you built. */
function rideOf(){return ITEMS.filter(function(i){return i.cat==='vehicle'&&i.lvl<27&&G.inv[i.id];}).pop();}
function runChance(){return Math.min(0.85,0.40+(rideOf()?0.15:0)+0.002*pts('toughness'));}

/* police */
policeInteraction=function(deal){
  var co=COUNTRIES.find(function(c){return c.id===G.country;}),pay=Math.max(50,Math.round(deal*Math.min(0.3,0.1*G.level)*(perk('charisma',10)?0.8:1))),ride=rideOf(),run=runChance(),talk=talkChance(),bag=Math.round(deal*0.25),held=dopeHeld(),b=[];
  var free=function(log){clearConflict();G.streak++;addLog(log);checkMissions();save();updateBar();render();};
  var bribe=function(n){return {label:'Bribe him: '+fmt(n)+gut('bribe',1-co.failRate*4),cb:function(){bribeCop(n,co);save();updateBar();render();}};};
  var runB={label:'Run for it'+(ride?' to the '+ride.name:'')+gut('run',run),cb:function(){
    if(Math.random()<run){G.outran=(G.outran||0)+1;var lost;if(held){Object.keys(G.dope).forEach(function(k){G.dope[k]=Math.floor(G.dope[k]/2);if(!G.dope[k])delete G.dope[k];});lost='half your dope';}else{G.cash=Math.max(0,G.cash-bag);lost=fmt(bag);}
      free('Outran the police in '+G.city+', dropped '+lost+'.');say(ride?'runride':'runwin',{x:lost,r:ride?ride.name:''},'p');}
    else{addLog('Tripped running from the police.');goToJail();}}},jail={label:'Go to Jail',cls:'d',cb:goToJail};
  if(G.inv.judge)b.push({label:'Call the judge\nHe owes you. You walk.',cls:'p',cb:function(){if(!--G.inv.judge)delete G.inv.judge;free('Used Judge Buyoff. Charges dropped.');}});
  if(G.inv.fixer)b.push({label:'Call the Fixer'+gut('fixer',0.7),cls:'p',cb:function(){if(!--G.inv.fixer)delete G.inv.fixer;if(Math.random()<0.7)free('Fixer came through. Walking free.');else{addLog('Fixer failed.');goToJail();}}});
  if(G.cash>=pay)b.push(bribe(pay));
  b.push({label:'Talk your way out'+gut('talk',talk),cb:function(){
    if(Math.random()<talk){G.talked=(G.talked||0)+1;free('Talked your way out of a bust in '+G.city+'.');say('talkwin',{},'p');return;}
    var more=Math.round(pay*1.6),l=pick(VOICE.talkfail);setConflict('police_bust');showModal(l[0],l[1],(G.cash>=more?[bribe(more)]:[]).concat(runB,jail));}});
  b.push(runB,jail);setConflict('police_bust');
  showModal('\uD83D\uDE94 BUSTED','',b,{art:getFightArt('police_bust'),story:'A routine sweep caught you mid-deal in '+G.city+'. The officer knows what he saw. '+(held?'Run and you drop half your bag.':'Run and you drop '+fmt(bag)+' of the money.'),
    stats:'<span style="color:var(--ink3)">Deal value:</span> <strong style="color:var(--green2)">'+fmt(deal)+'</strong>'});};

/* tax man */
irsInteraction=function(amount){
  var pay=Math.round(amount*0.2*bribeScale()),risk=Math.min(0.03+Math.min(G.cash/5e6,1)*0.15*bribeScale(),0.65),books=Math.min(0.85,talkChance()+0.05),b=[];
  if(G.inv.politician)b.push({label:'Call the politician\nThe file disappears.',cls:'p',cb:function(){if(!--G.inv.politician)delete G.inv.politician;clearConflict();addLog('Politician bought off. IRS investigation killed.');}});
  if(G.cash>=pay)b.push({label:'Settle for '+fmt(pay)+gut('tax',1-risk*2.5),cb:function(){irsPayBribe(pay,risk);}});
  b.push({label:'Show him the other books'+gut('talk',books),cb:function(){if(Math.random()<books){clearConflict();G.talked=(G.talked||0)+1;addLog('The IRS believed the other books.');say('booksok',{},'p');}else irsPayBribe(0,1);}});
  b.push({label:'Go to Jail',cls:'d',cb:goToJail});setConflict('irs');
  showModal('IRS INVESTIGATION','',b,{art:getFightArt('irs_audit'),story:'A transaction of '+fmt(amount)+' woke up a computer somewhere. Two agents in grey suits are at the door with a subpoena and very sharp pencils.',stats:'<span style="color:var(--ink3)">Flagged amount:</span> <strong style="color:var(--red2)">'+fmt(amount)+'</strong>'});};

/* border */
triggerBorderEncounter=function(dest){
  var co=COUNTRIES.find(function(c){return c.id===dest;}),pool=BORDER_EVENTS.filter(function(e){return dopeHeld()||e.type!=='drugs';}),evt=pool[Math.floor(Math.random()*pool.length)],pay=evt.bribeAmt(),talk=talkChance(),b=[];
  var hit=function(jail,why){if(Math.random()<jail){addHeat(dest,12);borderJail(co,why);}else{var m=evt.penalty();addHeat(dest,10);clearConflict();addLog('Border check in '+co.name+'. '+m);showModal('SEARCHED & SEIZED',m,[{label:'Walk It Off',cls:'d'}]);}};
  if(G.inv.fixer)b.push({label:'Call the Fixer'+gut('fixer',0.7),cls:'p',cb:function(){if(!--G.inv.fixer)delete G.inv.fixer;if(Math.random()<0.7){clearConflict();addLog('Fixer smoothed it over at the '+co.name+' border.');}else hit(0.2,'The fixer\'s contact blew the cover.');}});
  if(G.cash>=pay&&pay>0)b.push({label:'Slip them '+fmt(pay)+gut('border',1-co.failRate*4),cb:function(){borderBribe(pay,co,evt,dest);}});
  b.push({label:'Act like a tourist'+gut('talk',talk),cb:function(){if(Math.random()<talk){clearConflict();addLog('Talked your way into '+co.name+'.');say('tourist',{c:co.name},'p');}else hit(0.15,'They didn\'t like the hat.');}});
  if(dopeHeld())b.push({label:'Ditch half the bag\nSafe, and it hurts.',cb:function(){Object.keys(G.dope).forEach(function(k){G.dope[k]=Math.floor(G.dope[k]/2);if(!G.dope[k])delete G.dope[k];});clearConflict();addLog('Flushed half the bag at the '+co.name+' border.');say('flushed',{});}});
  b.push({label:'Let them search',cls:'d',cb:function(){hit(0.10,'Even cooperating wasn\'t enough.');}});
  setConflict('border');showModal(co.flag+' '+evt.title,'',b,{art:getFightArt('border_'+dest),story:evt.flavor[dest]||evt.flavor.usa,stats:'<span style="color:var(--ink3)">Carrying:</span> <strong style="color:var(--ink)">'+fmtN(dopeHeld())+' units</strong>'});};

/* storage raid: you can save the dope or the building, not both */
var _rrC=resolveRaid;
triggerRaid=function(qty){
  G.raidCount=(G.raidCount||0)+1;G.raidCooldown=5;var evt=RAID_SCENES[Math.floor(Math.random()*RAID_SCENES.length)],held=dopeHeld();
  setConflict('raid');showModal(evt.title,'',[
    {label:'Load the trucks'+(held?'\nThe dope gets out. The storage doesn\'t.':'\nSave what fits. The storage is gone.'),cb:function(){clearConflict();var d=Object.assign({},G.dope);_rrC(evt,qty);G.dope=d;}},
    {label:'Burn the evidence\nThe dope goes up in smoke. Most of the storage stays.',cls:'d',cb:function(){clearConflict();var inv=G.inv,keep=Object.assign({},inv),total=0,lose;ITEMS.forEach(function(i){if(i.cat==='storage')total+=inv[i.id]||0;});lose=Math.max(1,Math.round(total*0.25));
      ITEMS.filter(function(i){return i.cat==='storage';}).sort(function(a,b){return a.stor-b.stor;}).forEach(function(i){var t=Math.min(lose,inv[i.id]||0);if(t){inv[i.id]-=t;lose-=t;if(!inv[i.id])delete inv[i.id];}});G.dope={};addLog('RAID: burned the evidence and kept most of the storage.');showModal('FACILITY SEIZED','',[{label:'Count the Losses',cls:'d'}]);}}
  ],{art:getFightArt(evt.id),story:evt.flavor});};

/* caught on a job you keep repeating */
triggerOverreach=function(j){
  var law=j.bustType==='law',c=caughtCost(j),p=caughtChance(j),run=Math.min(0.75,runChance()-0.1),risk=[],b=[],sure=Math.min(G.cash,c.cash);
  if(c.cash)risk.push(fmt(c.cash));if(c.crew)risk.push(c.crew+' crew');if(law)risk.push('your dope');if(c.jail)risk.push('all shop gear');risk.push(c.inf+' inf');
  var go=function(q){return function(){if(Math.random()<q)caughtEscape(j);else caughtResolve(j);save();updateBar();render();};};
  if(law)b.push({label:'Run for it'+gut('run',run),cls:'d',cb:go(run)},{label:'"We\'re the cleaning crew"'+gut('talk',talkChance()-0.1),cb:go(talkChance()-0.1)});
  else b.push({label:'Fight your way out'+gut('hold',p),cls:'d',cb:go(p)},{label:'Out the back window'+gut('run',run),cb:go(run)});
  if(sure>0&&!j.fallback)b.push({label:(law?'Pay the fine: ':'Pay for the damage: ')+fmt(sure)+'\nNobody gets hurt.',cb:function(){G.jobCaught[j.id].push(Date.now());clearConflict();G.cash-=sure;G.caughtEnd=['caughtpaid',j.name];addLog('Paid '+fmt(sure)+' to walk away from '+j.name+'.');save();updateBar();render();}});
  setConflict(law?'overreach_law':'overreach_biz');timesCaught(j);
  showModal(law?'\uD83D\uDEA8 THEY WERE WAITING':'\uD83D\uDD2A THE STREET BITES BACK','',b,{art:getFightArt(law?'overreach_law':'overreach_biz'),
    story:law?'You went back to '+j.name+' one too many times. Unmarked cars boxed you in before you reached the door. The cuffs are already out.':'You hit '+j.name+' so many times the whole block knows your face. This time they were ready: owners, cousins, every local you ever robbed.',
    stats:'<span style="color:var(--ink3)">If it goes wrong you lose:</span> <strong style="color:var(--red2)">'+risk.join(', ')+'</strong>'});};
['irsInteraction','policeInteraction','triggerRaid'].forEach(function(n){var f=window[n];window[n]=function(){if(modalQ.some(function(q){return q.c;})||conflictLive())return;return f.apply(this,arguments);};}); // one encounter at a time
