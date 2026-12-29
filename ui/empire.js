/* FACILITIES and PROJECTS: one design for both.
   Yours: full color, lights on, green edge, dust in the air. Not yours: grey and dark behind a chain-link fence. The next one you can get shows its price, the ones after that only show what stands in the way. */
function artOf(k){return (typeof ICON_PNGS!=='undefined'&&ICON_PNGS[k])||'';}
function pipsRow(n,of){var h='';for(var i=0;i<of;i++)h+='<i class="'+(i<n?'f':'')+'"></i>';return '<span class="spip">'+h+'</span>';}
var DUST='<span class="dust">'+[8,23,37,52,66,79,91].map(function(x,i){return '<i style="left:'+(38+x*0.6)+'%;animation-delay:-'+(i*1.7)+'s;animation-duration:'+(7+i%3*2)+'s"></i>';}).join('')+'</span>';
// state: own, max, ready (you can pay for it now), next (you can see the price), far (something else comes first)
function place(state,art,title,sub,n,of){var mine=state==='own'||state==='max';
  return '<div class="plc '+state+'"><div class="plimg" style="background-image:url('+artOf(art)+')"></div>'+(mine?DUST:'<span class="fence"></span>')+
    '<div class="pltx"><b>'+title+'</b><span>'+sub+'</span>'+pipsRow(n,of)+'</div><em>'+({own:'yours',max:'maxed',ready:'for sale',next:'not yours',far:'locked'})[state]+'</em></div>';}
function meter(l,v,m,cls,money){var p=m?Math.min(100,100*v/m):0;return '<div class="mtr '+(cls||'')+'"><div><span>'+l+'</span><b>'+(money?bigCash(v):fmtN(v))+' <i>of '+(money?bigCash(m):fmtN(m))+'</i></b></div><div class="pbar"><i style="width:'+p+'%"></i></div></div>';}
function jumpTo(id){var e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth',block:'center'});}
function thumb(tab,id,state,pic,n,of){return '<button class="thm '+state+'" onclick="enter(\''+tab+'\',\''+id+'\')"><span>'+pic+'</span>'+pipsRow(n,of)+'</button>';}
function lineNow(ok,ic,t,d){return '<li class="'+(ok?'on':'off')+'">'+ic+'<div><b>'+t+'</b><span>'+d+'</span></div></li>';}

/* ── facilities ── */
function facState(f){var s=(G.facilities||{})[f.id];if(s)return s.level>=13?'max':'own';if(!facilityUnlocked(f))return 'far';return G.cash>=(f.build||0)&&hasCrewFor(facilityNextCrewReq(f,null))?'ready':'next';}
var drugOf=function(f){return DRUGS.find(function(d){return d.id===f.drug;});};
var INSIDE=null; // the place you walked into: {tab,id}. Leaving the tab walks you out.
var _stI=showTab;showTab=function(t){INSIDE=null;return _stI(t);};
function enter(tab,id){if(currentTab!==tab||!INSIDE)showTab(tab);INSIDE={tab:tab,id:id};render();scrollToTop();}
function leave(){var i=INSIDE;INSIDE=null;render();var e=i&&document.getElementById((i.tab==='projects'?'proj-':'fac-')+i.id);if(e)e.scrollIntoView({block:'center'});}
// one card per place, all the same size: picture, one line, a door
function doorCard(tab,id,dom,st,pic,line,go){return '<div class="est '+st+'" id="'+dom+'" onclick="enter(\''+tab+'\',\''+id+'\')">'+pic+'<div class="door"><span>'+line+'</span><button class="btn '+(go?'s':'')+'">'+(st==='own'||st==='max'?'Enter':'Look')+'</button></div></div>';}
function insidePage(dom,st,back,pic,body,others){return '<div class="inside '+st+'" id="'+dom+'"><div class="hero">'+pic+'</div>'+body+'</div><div class="thms '+(others.length===5?'five':'')+' hop">'+others.join('')+'</div>';}
function stagesRow(list,now){return '<div class="stg" style="grid-template-columns:repeat('+list.length+',1fr)">'+list.map(function(x,i){return '<div class="'+(i<now?'had':'')+(i===now-1?' cur':'')+'"><div class="mini"><i style="background-image:url('+artOf(x.art)+')"></i>'+(i<now?'':'<span class="fence"></span>')+'</div><span>'+x.name+'</span></div>';}).join('')+'</div>';}
function hrs(h){return h<1?Math.max(1,Math.round(h*60))+' min':Math.round(h)+'h';}
function facFull(f){var s=G.facilities[f.id];return Math.max(0,facilityCap(f,s)-(s.pending||0))/facilityRate(f,s);} // hours until it has no room left
// How long everything keeps growing if you walk away now: own room first, then the Vault takes the extra
function runsFor(){var own=FACILITIES.filter(function(f){return (G.facilities||{})[f.id];});if(!own.length)return 0;var room=projectHas('p3',1)?Math.max(0,vaultCap()-vaultHeld()):0,lo=Math.max.apply(null,own.map(facFull)),hi=lo+5000;
  function over(t){return own.reduce(function(a,f){return a+facilityRate(f,G.facilities[f.id])*Math.max(0,t-facFull(f));},0);}
  if(!room)return lo;lo=0;for(var i=0;i<40;i++){var m=(lo+hi)/2;if(over(m)>room)hi=m;else lo=m;}return lo;}
function facUp(f,s){var nc=facilityNextCost(f,s);return nc!==null&&G.cash>=nc&&hasCrewFor(facilityNextCrewReq(f,s));}
function facPic(f,st){var s=(G.facilities||{})[f.id],si=s?facilityStageIdx(s.level):0;return place(st,f.stages[si].art,f.name,s?f.stages[si].name+', level '+s.level:f.stages[si].name,s?si+1:0,4);}
function vaultName(){var n=projectTier('p1');return n?projectDef('p1').tiers[n-1].name:'';}
renderFacilities=function(el){
  tickFacilities();if(typeof tickProjects==='function')tickProjects();if(INSIDE&&INSIDE.tab==='facilities'){el.innerHTML=facInside(FACILITIES.find(function(x){return x.id===INSIDE.id;}));return;}
  var have=0,rate=0,wait=0,cap=0,full=null;
  FACILITIES.forEach(function(f){var s=(G.facilities||{})[f.id];if(!s)return;have++;rate+=facilityRate(f,s);cap+=Math.floor(facilityCap(f,s));wait+=Math.floor(s.pending||0);var h=facFull(f);if(full===null||h<full)full=h;});
  var room=Math.max(0,totalStorage()-dopeHeld()),vr=Math.max(0,vaultCap()-vaultHeld()),h='<div class="stitle">Facilities</div><div class="emp">';
  h+=have?'<div class="big"><b>'+fmtN(rate)+'</b><span>units an hour, day and night</span></div><div class="mix">'+FACILITIES.filter(function(f){return (G.facilities||{})[f.id];}).map(function(f){return '<span>'+clean(f.drug,30)+'<b>'+fmtN(facilityRate(f,G.facilities[f.id]))+'</b></span>';}).join('')+'</div>'+meter('Waiting for you',wait,cap,wait>=cap?'bad':wait>=cap*0.8?'mid':'')+
      '<p>'+(projectHas('p3',1)?(vr?'Your drivers take it all to '+vaultName()+'. Everything keeps growing for <b>'+hrs(runsFor())+'</b> without you.':vaultName()+' is packed, so it waits here. '+(wait>=cap?'Nothing grows until you make room.':'The first one stops in '+hrs(full)+'.')):
        (wait>=cap?'Everything is full. Nothing grows until you collect.':'First one is full in '+hrs(full)+', then it stops.')+(vaultCap()?' <a onclick="enter(\'projects\',\'p3\')">Get drivers</a> and it all goes to the Vault by itself.':' A <a onclick="enter(\'projects\',\'p1\')">Vault</a> and drivers would keep it going without you.'))+(wait>room?' Your pockets only have room for '+fmtN(room)+'.':'')+'</p>'+(FACILITIES.some(function(f){return pileOf(f)>PILE;})?'<p class="open1">'+(projectHas('p3',1)?'It\'s piling up in the open. Make room in the Vault.':vaultCap()?'It\'s piling up in the open, and people talk. <a onclick="enter(\'projects\',\'p3\')">Drivers</a> would hide it for you.':'It\'s piling up in the open, and people talk. Collect it before somebody else does.')+'</p>':'')+
      (wait?'<button class="btn s" onclick="collectAllFacilities()">Collect '+fmtN(Math.min(wait,room)||wait)+'</button>':'')
    :'<div class="big none"><b>0</b><span>units an hour. You only earn when you\'re awake.</span></div>';
  h+='</div><div class="places">'+FACILITIES.map(function(f,i){var s=(G.facilities||{})[f.id],st=facState(f),pr=FACILITIES[i-1],ps=pr&&(G.facilities||{})[pr.id];
    return doorCard('facilities',f.id,'fac-'+f.id,st,facPic(f,st),s?'<em class="dic">'+clean(f.drug,34)+'</em><b class="good">'+fmtN(facilityRate(f,s))+'</b> '+drugOf(f).name+' an hour<br>'+(facUp(f,s)?'You can afford an upgrade':fmtN(Math.floor(s.pending||0))+' waiting'):
      st==='ready'?'You can build this now':st==='next'?fmt(f.build)+' to get in':ps&&ps.level>=13?'Needs a bigger name':'Max out the '+pr.name+' first',st==='ready'||(s&&facUp(f,s)));}).join('')+'</div>';
  el.innerHTML=h;};
// how fast it earns itself back, in plain words
function pays(rate,f,cost,crew){var h=(cost+crewCost(crew))/Math.max(1,rate*facWorth(f));return '<p class="back">Pays for itself in about '+(h<47?Math.max(1,Math.round(h))+(h<1.5?' hour':' hours'):Math.round(h/24)+' days')+(crew?', crew included':'')+'.</p>';}
function facInside(f){
  var s=(G.facilities||{})[f.id],i=FACILITIES.indexOf(f),st=facState(f),L=s?s.level:0,si=s?facilityStageIdx(L):0,g=f.stages[si],room=Math.max(0,totalStorage()-dopeHeld()),o='';
  if(s){var r=facilityRate(f,s),c=Math.floor(facilityCap(f,s)),w=Math.min(c,Math.floor(s.pending||0)),nc=facilityNextCost(f,s),vr=Math.max(0,vaultCap()-vaultHeld());
    o+='<div class="emp"><div class="fx2 dopx">'+clean(f.drug,62)+'<div><b>'+fmtN(r)+'</b><span>'+drugOf(f).name+' an hour</span></div>'+meter('Waiting',w,c,w>=c?'bad':'')+'</div><button class="btn '+(w?'s':'')+'" '+(w?'':'disabled')+' onclick="collectFacility(\''+f.id+'\')">'+(w?'Collect '+fmtN(Math.min(w,room)||w):projectHas('p3',1)&&vr?'The drivers took it all':'Nothing yet')+'</button></div>'+
      '<div class="emp pair" onclick="enter(\'projects\',\''+(vaultCap()&&!projectHas('p3',1)?'p3':'p1')+'\')"><i style="background-image:url('+artOf(vaultCap()&&!projectHas('p3',1)?'p3_t1':projectDef('p1').tiers[Math.max(0,projectTier('p1')-1)].art)+')"></i><p>'+(projectHas('p3',1)?'Your drivers take everything to <b>'+vaultName()+'</b>. '+(vr?'Room for '+fmtN(vr)+' more there.':'It\'s packed. Take something out.'):vaultCap()?'You carry it to the Vault yourself. <b>Drivers</b> would do it for you, day and night.':'When this is full, it stops. Build <b>The Vault</b>, get drivers, and it never has to.')+'</p></div>';
    if(L<13){var n={level:L+1},ns=facilityStageIdx(L+1),can=facUp(f,s);
      o+='<div class="emp nxt"><h4>Level '+(L+1)+'</h4><span>Makes <b class="good">'+fmtN(facilityRate(f,n))+'</b> an hour'+(ns>si?' and moves you to <b>'+f.stages[ns].name+'</b>':'')+'</span>'+facilityNeeds(nc,facilityNextCrewReq(f,s))+pays(facilityRate(f,n)-facilityRate(f,s),f,nc,facilityNextCrewReq(f,s))+'<button class="btn '+(can?'p':'')+'" '+(can?'':'disabled')+' onclick="upgradeFacility(\''+f.id+'\')">Upgrade</button></div>';}
  }else if(st==='far'){var pr=FACILITIES[i-1],ps=pr&&(G.facilities||{})[pr.id],pl=ps?ps.level:0;
    o+='<div class="emp gate"><p>'+(pl<13?'Nobody trusts you with this until your '+pr.name+' is maxed.':'The people behind this want a bigger name.')+'</p>'+(pl<13?meter(pr.name+' level',pl,13):'')+needs([needLevel(f.unlockLvl)])+'</div>';
  }else o+='<div class="emp nxt"><p class="fl">'+g.desc+'</p><span>Starts at <b class="good">'+fmtN(facilityRate(f,{level:1}))+'</b> '+drugOf(f).name+' an hour</span>'+facilityNeeds(f.build,facilityNextCrewReq(f,null))+pays(facilityRate(f,{level:1}),f,f.build,f.buildCrew)+'<button class="btn '+(st==='ready'?'p':'')+'" '+(st==='ready'?'':'disabled')+' onclick="buildFacility(\''+f.id+'\')">Build it</button></div>';
  return insidePage('fac-'+f.id,st,'Facilities',facPic(f,st),o+stagesRow(f.stages,s?si+1:0),FACILITIES.map(function(x){var q=(G.facilities||{})[x.id];return thumb('facilities',x.id,facState(x)+(x===f?' here':''),getSprite(x.drug,40),q?facilityStageIdx(q.level)+1:0,4);}));}

/* ── the Vault and the facilities work together ── a full facility sends its extra to the Vault, so you earn for longer while you're gone */
facilityCap=function(f,s){return facilityRate(f,s)*24;};
var VAN=10*60000; // after you take something out, the van needs a while for the next round. Otherwise the shelves refill the second you turn around
function vanWait(){return Math.max(0,(G.vanAt||0)-Date.now());}
var _vwVan=vaultWithdraw;vaultWithdraw=function(id,q){if(projectHas('p3',1))G.vanAt=Date.now()+VAN;_vwVan(id,q);};
function waiting(){return FACILITIES.reduce(function(a,f){var s=(G.facilities||{})[f.id];return a+(s?Math.floor(s.pending||0):0);},0);}
function allCap(){return FACILITIES.reduce(function(a,f){var s=(G.facilities||{})[f.id];return a+(s?Math.floor(facilityCap(f,s)):0);},0);}
var SHIFT=null;
tickFacilities=function(){
  if(!G||!G.facilities)return;var now=Date.now(),made=0,put=0,lost=0,gap=0,
    sells=projectHas('p1',3)&&projectHas('p3',1)?Math.min(Math.floor(bunkerRate()*Math.max(0,now-(G.lastAutoSellAt||now))/3600000),bunkerCrewTotal()*BUNK_TIRED):0, // what the Bunker sold meanwhile made room too
    drv=projectHas('p3',1),room=drv&&vaultCap()&&!vanWait()?Math.max(0,vaultCap()+sells-vaultHeld()):0,room0=room,ex=0; // no drivers, nobody carries anything
  FACILITIES.slice().reverse().forEach(function(f){var s=G.facilities[f.id];if(!s)return; // the best dope gets the shelf first
    var dh=Math.max(0,now-(s.lastTickAt||now))/3600000,m=dh*facilityRate(f,s),c=facilityCap(f,s);ex=Math.max(ex,dh-Math.max(0,PILE-(s.pending||0)/facilityRate(f,s)));gap=Math.max(gap,dh);made+=m;s.pending=(s.pending||0)+m;s.lastTickAt=now;
    var mv=Math.min(room,Math.floor(s.pending));if(mv){s.pending-=mv;G.vault[f.drug]=(G.vault[f.drug]||0)+mv;room-=mv;put+=mv;}
    var top=room>0?c+0.999:c;if(s.pending>top){lost+=s.pending-top;s.pending=top;}});
  if(drv&&growRate())ex=Math.min(ex,gap-room0/growRate()-PILE); // nothing lies around while the drivers have somewhere to go
  rollFacRaid(ex);
  if(gap>=4&&made>=1&&!tutOn()&&!SHIFT){SHIFT={h:gap,made:Math.floor(made-lost),put:put,lost:Math.floor(lost)};setTimeout(nightShift,1100);}};
/* RAIDS: dope sitting in a facility gets noticed once it piles up. In the Vault nobody finds it. They take dope, never the building. */
var PILE=8; // hours of product before anybody talks
function pileOf(f){var s=(G.facilities||{})[f.id];return s?(s.pending||0)/facilityRate(f,s):0;}
function rollFacRaid(out){ // out: hours it lay in the open
  if(G.facRaid){setTimeout(showFacRaid,1300);return;}
  if(out<=0||G.level<5||tutOn()||Date.now()-(G.facRaidAt||0)<24*3600000)return;
  var hot=null;FACILITIES.forEach(function(f){if(pileOf(f)>PILE&&(!hot||valueOf(f)>valueOf(hot)))hot=f;});if(!hot)return;
  var c=Math.min(0.45,1-Math.pow(1-0.012*(1+getHeat(G.country)/100)*[1,0.9,0.82,0.75][projectTier('p5')],out));
  if(Math.random()<c){G.facRaid=hot.id;save();setTimeout(showFacRaid,1300);}}
function valueOf(f){var s=(G.facilities||{})[f.id];return s?Math.floor(s.pending||0)*(drugOf(f).base||1):0;}
var _facLost=null;
function showFacRaid(){
  if(!G||!G.facRaid||modalOpen()||conflictLive()||RUN)return;
  var f=FACILITIES.find(function(x){return x.id===G.facRaid;}),s=f&&(G.facilities||{})[f.id],n=s?Math.floor(s.pending||0):0;if(n<1){delete G.facRaid;return;}
  var d=drugOf(f),pay=Math.max(200,Math.round(0.3*valueOf(f)/50)*50),go=Math.min(0.8,0.3+0.5*Math.min(1,G.crew/(2*G.level))+(rideOf()?0.08:0)),b=[];
  function end(share,key,hurt){return function(){var x=Math.ceil(n*share);delete G.facRaid;G.facRaidAt=Date.now();s.pending=Math.max(0,s.pending-x);if(x)_facLost=[d,x];if(hurt&&G.crew)loseCrewN(1);addLog('Raid on your '+f.name+(x?': lost '+fmtN(x)+' '+d.name+'.':': they found nothing.'));say(key,{x:fmtN(x)+' '+d.name,f:f.name},share?'d':'p');save();updateBar();render();};}
  if(G.cash>=pay)b.push({label:'Pay the captain: '+fmt(pay)+'\nHe\'ll find an empty room.',cls:'p',cb:function(){G.cash-=pay;end(0,'facpaid')();}});
  if(G.crew)b.push({label:'Get it out the back'+gut('move',go),cb:function(){Math.random()<go?end(0,'facmoved')():end(0.75,'facdrop',true)();}});
  if(projectTier('p5'))b.push({label:'Send the lawyers\nThey\'ll drown them in paper. Some of it still walks.',cb:end(0.2,'faclaw')});
  b.push({label:'Let them have it\nHalf of it is gone. Nobody gets hurt.',cls:'d',cb:end(0.5,'faclost')});
  showModal('SOMEBODY TALKED \u2014 '+f.name,'',b,{art:getFightArt(RAID_SCENES[0].id),story:'Three vans outside your '+f.name+'. '+fmtN(n)+' units of '+d.name+' are sitting on the floor in there. '+(vaultCap()?projectHas('p3',1)?'The Vault was full, so it had nowhere to go.':'The Vault is safe. This isn\'t, not without somebody to drive it over.':'You really need somewhere to hide this.'),
    stats:'<div class="stake">'+clean(d.id,40)+'<div><span>In the open</span><b>'+fmtN(n)+' '+d.name+'</b></div></div>'});}
function nightShift(){var x=SHIFT;SHIFT=null;if(!x||!G||!x.made)return;var f=FACILITIES.filter(function(y){return G.facilities[y.id];}).pop();
  showModal('Night Shift Report','',[{label:'Go Collect',cls:'s',cb:function(){showTab('facilities');}},{label:'Good People'}],{out:'win',art:'<div class="oart win"><img class="own" src="'+artOf(f.stages[facilityStageIdx(G.facilities[f.id].level)].art)+'" alt="">'+DUST+'</div>',
    story:x.lost?'You were gone '+hrs(x.h)+'. They ran out of shelves, then out of floor, then sat down and played cards.':'You were gone '+hrs(x.h)+'. Nobody slept, nobody complained, nobody asked for a raise. Suspicious, but nice.',
    stats:'<div class="ledger"><div class="lgc"><span>While you were gone</span><div class="lg up"><b>+'+fmtN(x.made)+' units made</b></div>'+(x.put?'<div class="lg up"><b>'+fmtN(x.put)+' went to '+vaultName()+'</b></div>':'')+(x.lost?'<div class="lg dn"><b>'+fmtN(x.lost)+' more had nowhere to go</b></div>':'')+'</div></div>'});}

// You can only carry what fits. The rest stays where it is.
collectFacility=function(id,quiet){tickFacilities();var f=FACILITIES.find(function(x){return x.id===id;}),s=(G.facilities||{})[id];if(!f||!s)return 0;
  var w=Math.floor(s.pending||0),n=Math.min(w,Math.max(0,totalStorage()-dopeHeld()));if(!w)return 0;
  if(!n){if(!quiet)showModal('Pockets Full','There\'s '+fmtN(w)+' waiting and nowhere to put it. Sell something or get more room.',[{label:'More Room',cls:'p',cb:moreRoom},{label:'Later'}]);return 0;}
  s.pending-=n;G.dope[f.drug]=(G.dope[f.drug]||0)+n;G.paid=G.paid||{};var h=G.dope[f.drug];G.paid[f.drug]=(G.paid[f.drug]||0)*(h-n)/h; // your own product cost you nothing
  addLog('Collected '+fmtN(n)+' '+f.drug+' from your '+f.name+'.');if(!quiet){toast('+'+fmtN(n)+' '+DRUGS.find(function(d){return d.id===f.drug;}).name+(n<w?'. '+fmtN(w-n)+' didn\'t fit':''));save();updateBar();render();}return n;};
collectAllFacilities=function(){var n=0,left=0;FACILITIES.slice().reverse().forEach(function(f){n+=collectFacility(f.id,true);var s=(G.facilities||{})[f.id];if(s)left+=Math.floor(s.pending||0);});
  if(!n&&left){var f=FACILITIES.find(function(x){return (G.facilities||{})[x.id]&&G.facilities[x.id].pending>=1;});collectFacility(f.id);return;}
  if(n)toast('+'+fmtN(n)+' units'+(left?'. '+fmtN(left)+' didn\'t fit':''));save();updateBar();render();};

/* ── the moment you get it ── */
function gotIt(art,word,title,text,plus,btn){showModal(title,'',[{label:btn,cls:'p'}],{out:'win',art:'<div class="oart win"><img class="own" src="'+artOf(art)+'" alt="">'+DUST+'<div class="tagw">'+word+'</div></div>',story:text,stats:'<div class="ledger"><div class="lgc"><span>From now on</span><div class="lg up"><b>'+plus+'</b></div></div></div>'});}
var _bfE=buildFacility;buildFacility=function(id){var had=!!(G.facilities||{})[id];_bfE(id);var s=(G.facilities||{})[id];if(had||!s)return;var f=FACILITIES.find(function(x){return x.id===id;});
  gotIt(f.stages[0].art,'YOURS',f.name,f.stages[0].desc,'+'+facilityRate(f,s)+' '+DRUGS.find(function(d){return d.id===f.drug;}).name+' every hour','Lock The Door');};
var _ufE=upgradeFacility;upgradeFacility=function(id){var s=(G.facilities||{})[id],f=FACILITIES.find(function(x){return x.id===id;});if(!s||!f)return;var L=s.level,r=facilityRate(f,s);_ufE(id);if(s.level===L)return;var d=facilityRate(f,s)-r,i=facilityStageIdx(s.level);
  if(i>facilityStageIdx(L))gotIt(f.stages[i].art,'BIGGER',f.stages[i].name,f.stages[i].desc,'+'+d+' more every hour, '+facilityRate(f,s)+' in total','Business Is Good');else toast('+'+d+' an hour');};
var _pbE=projectBuild;projectBuild=function(pid,ti){var b=projectTier(pid),s=showModal,t=projectDef(pid).tiers[ti];
  showModal=function(a,x,n,o){if(/^\u2605/.test(a)&&projectTier(pid)>b){gotItS(a);return;}return s(a,x,n,o);};
  function gotItS(){showModal=s;gotIt(t.art,'BUILT',t.name,t.flavor,PERK[pid][ti],'Empire Grows');}
  try{_pbE(pid,ti);}finally{showModal=s;}};

/* ── projects ── what each stage gives you, in plain words */
var PERK={p1:['Hides 300 units no cop can touch. With drivers, it fills itself','Hides 3,000 units, so your facilities run much longer without you','Hides 50,000 units, and your crew sells from it by itself'],
 p2:['Money in here can\'t be taken by anybody. It holds more as you level up','Five times the room, and it keeps growing with you','More room than you\'ll ever need, and you can spend it any time'],
 p3:['Everything you grow goes straight to the Vault, out of sight. They also carry 150 units for you, and nobody can seize that','They carry 2,000 units for you, and deals can go straight to the Bank and back','They carry 40,000 units for you, and everything moves through the safe side first'],
 p4:['+500 influence that never goes away','30% fewer crew lost on jobs and fights','About +5 influence every hour, forever'],
 p5:['10% fewer police busts','18% fewer busts, 20% fewer tax visits, half the bail','25% fewer busts, half the tax visits, almost no bail']};
function projState(p,ti){if(projectTier(p.id)>ti)return ti===2?'max':'own';if(!projectSlotIsNext(p.id,ti))return 'far';return projectMissingReqs(p.id,ti).length?'next':'ready';}
function blocker(pid,ti){for(var t=0;t<=ti;t++){var o=tierOrder(t);for(var i=0;i<5;i++)if(projectTier(o[i].id)<=t)return {p:o[i],t:o[i].tiers[projectTier(o[i].id)]};}return null;}
// moving things in and out: drag, let go, done
var MV={};
function mover(k,ic,name,la,lb,a,b,ra,rb,put,take,money){MV[k]={t:a+b,b:b,lo:Math.max(0,b-ra),hi:Math.min(a+b,b+rb),put:put,take:take,m:money};var F=money?bigCash:fmtN;
  return '<div class="mv"><div class="mvh">'+ic+'<b>'+name+'</b></div><div class="mvr"><span>'+la+'<b>'+F(a)+'</b></span><input type="range" min="0" max="1000" value="'+Math.round(1000*b/Math.max(1,a+b))+'" aria-label="'+name+'" oninput="mvSee(this,\''+k+'\')" onchange="mvGo(this,\''+k+'\')"><span>'+lb+'<b>'+F(b)+'</b></span></div></div>';}
function mvVal(e,k){var x=MV[k],v=+e.value>=1000?x.t:Math.round(x.t*e.value/1000);v=Math.max(x.lo,Math.min(x.hi,v));e.value=Math.round(1000*v/Math.max(1,x.t));return v;}
function mvSee(e,k){var v=mvVal(e,k),x=MV[k],F=x.m?bigCash:fmtN;e.previousElementSibling.querySelector('b').textContent=F(x.t-v);e.nextElementSibling.querySelector('b').textContent=F(v);}
function mvGo(e,k){var v=mvVal(e,k),x=MV[k];if(v>x.b)x.put(v-x.b);else if(v<x.b)x.take(x.b-v);else render();}
function vaultAll(inn){DRUGS.slice().sort(function(a,b){return b.base-a.base;}).forEach(function(d){if(inn)vaultDeposit(d.id,G.dope[d.id]||0);else vaultWithdraw(d.id,G.vault[d.id]||0);});}
function clean(k,px){return getSprite(k,px).replace(/ data-tip="[^"]*"/g,'');}
function useVault(){
  var held=vaultHeld(),cap=vaultCap(),pr=Math.max(0,totalStorage()-dopeHeld()),vr=Math.max(0,cap-held),mine=DRUGS.filter(function(d){return (G.dope[d.id]||0)+(G.vault[d.id]||0)>=1;}),own=FACILITIES.filter(function(f){return (G.facilities||{})[f.id];}),
    h='<div class="emp">'+meter('In the Vault',held,cap,held>=cap?'mid':'')+(projectHas('p3',1)&&own.length?meter('Still at the facilities',waiting(),allCap(),'')+'<p class="van">'+(vanWait()?waiting()?'The van is out. The next load comes in '+Math.ceil(vanWait()/60000)+' min.':'The van is out.':vr?'The drivers bring everything the moment it\'s ready.':'The Vault is full. The rest waits at the facilities until there\'s room.')+'</p>':'')+(mine.length?mine.map(function(d){return mover('v_'+d.id,clean(d.id,34),d.name,'On you','Inside',G.dope[d.id]||0,G.vault[d.id]||0,pr,vr,function(n){vaultDeposit(d.id,n);},function(n){vaultWithdraw(d.id,n);});}).join('')+
      '<div class="two"><button class="btn s" '+(dopeHeld()&&vr?'':'disabled')+' onclick="vaultAll(true)">Hide it all</button><button class="btn" '+(held&&pr?'':'disabled')+' onclick="vaultAll(false)">Take what fits</button></div>':'<p>Empty. Smells of fabric softener.</p>')+'</div>';
  h+='<div class="emp"><h4>Who fills it</h4>'+(own.length?own.map(function(f){return '<div class="feed" onclick="enter(\'facilities\',\''+f.id+'\')">'+clean(f.drug,30)+'<span><b>'+f.name+'</b>'+(projectHas('p3',1)?fmtN(Math.floor(G.facilities[f.id].pending||0))+' waiting there':'Nobody carries it here')+'</span><em>'+fmtN(facilityRate(f,G.facilities[f.id]))+'/h</em></div>';}).join('')+(projectHas('p3',1)?'<p>'+(vr?'Leave now and everything keeps growing for <b>'+hrs(runsFor())+'</b>.':'No room left. When the facilities are full too, nothing grows until you take something out.')+'</p>'
      :'<p>This only works with drivers. They pick up everything you grow, bring it here, and make your pockets bigger too.</p><button class="btn p" onclick="enter(\'projects\',\'p3\')">Get drivers</button>')
    :'<p>Nobody yet. Build a <a onclick="enter(\'facilities\',\'fac_weed\')">Weed Grow-Op</a>: with drivers, everything it makes comes here by itself while you sleep.</p>')+'</div>';
  if(projectTier('p1')>2){var free=Math.max(0,crewCap()-G.crew),men=CREW_TYPES.filter(function(c){return (G.crewRoster[c.id]||0)+(G.bunkerCrew[c.id]||0)>=1;});
    h+='<div class="emp"><h4>Who sells from it</h4><p>'+(projectHas('p3',1)?(bunkerCrewTotal()?'They sell <b>'+fmtN(bunkerRate())+'</b> an hour, day and night. You grow <b>'+fmtN(growRate())+'</b>. Everybody takes a cut, so you see half the street price, and now and then somebody doesn\'t come back.':'Nobody\'s selling. Send somebody up the mountain.'):'You need drivers from The Convoy first.')+'</p>'+men.map(function(c){return mover('b_'+c.id,clean(c.id,34),c.name,'With you','Selling',G.crewRoster[c.id]||0,G.bunkerCrew[c.id]||0,free,1e9,function(n){bunkerLoad(c.id,n);},function(n){bunkerUnload(c.id,n);});}).join('')+'</div>';}
  return h;}
function useBooks(){var b=G.bank||0,c=bankCap();
  return '<div class="emp">'+meter('Inside',b,c,b>=c?'mid':'',1)+mover('bank',clean('money',34),'Your money','On you','Inside',Math.floor(G.cash),Math.floor(b),1e18,Math.max(0,Math.floor(c-b)),bankDeposit,bankWithdraw,1)+'<div class="two"><button class="btn s" '+(G.cash>=1&&b<c?'':'disabled')+' onclick="bankDeposit(G.cash)">Hide all that fits</button><button class="btn" '+(b>=1?'':'disabled')+' onclick="bankWithdraw(G.bank||0)">Take it all</button></div></div>';}
function useDrivers(){var on=!!G.bankRouteEnabled,h='<div class="emp pair" onclick="enter(\'projects\',\'p1\')"><i style="background-image:url('+artOf(projectDef('p1').tiers[Math.max(0,projectTier('p1')-1)].art)+')"></i><p>They pick up from every facility and drop it at <b>'+(vaultName()||'The Vault')+'</b>. '+fmtN(Math.max(0,vaultCap()-vaultHeld()))+' units of room left there.</p></div>';
  if(projectTier('p3')>1)h+='<div class="emp"><h4>Deals through the Bank</h4><p>'+(on?'Deals are paid from the Bank, and sales go straight back in.':'You pay and get paid from your pocket.')+'</p><button class="btn '+(on?'':'s')+'" onclick="G.bankRouteEnabled=!G.bankRouteEnabled;save();render()">'+(on?'Back to my pocket':'Use the Bank')+'</button></div>';return h;}
function projLine(p,st){var n=projectTier(p.id);if(!n)return st==='ready'?'You can build this now':st==='next'?'Next in line':G.level<p.tiers[0].unlockLvl?'Opens at level '+p.tiers[0].unlockLvl:'After '+blocker(p.id,0).p.name;
  return p.id==='p1'?'<b>'+fmtN(vaultHeld())+'</b> of '+fmtN(vaultCap())+' units inside':p.id==='p2'?'<b>'+bigCash(G.bank||0)+'</b> of '+bigCash(bankCap())+' inside':PERK[p.id][n-1];}
renderProjects=function(el){
  if(typeof tickProjects==='function'){tickFacilities();tickProjects();}if(INSIDE&&INSIDE.tab==='projects'){el.innerHTML=projInside(projectDef(INSIDE.id));return;}
  var T=projectTier,ic=function(k){return clean(k,26);},built=PROJECTS.reduce(function(a,p){return a+T(p.id);},0);
  function row(k,i,yes,no,sub){return T(k)?lineNow(1,i,yes,PERK[k][T(k)-1]):lineNow(0,i,no,sub);}
  el.innerHTML='<div class="stitle">Projects</div><div class="emp"><ul class="nowl">'+row('p1',ic('stash'),'Safe dope','No safe place for dope','One bad bust and it\'s all gone')+row('p3',ic('van'),'Drivers','No drivers','Nothing reaches the Vault by itself, and your pockets stay small')+row('p2',ic('money'),'Safe cash','No safe place for cash','Every dollar you have is in your pocket')+
    row('p4',own('crew',26)||ic('thug'),'Family','No family','Nobody on the block would hide you')+row('p5',ic('judge'),'Lawyers','No lawyer','The cops do whatever they want')+'</ul><p>'+(built?built+' of 15 built.':'Nothing built yet.')+' All five get their first stage before any of them gets a second.</p></div><div class="places">'+
    tierOrder(0).map(function(p){var n=T(p.id),st=n?(n>2?'max':'own'):projState(p,0),show=p.tiers[Math.max(0,n-1)],up=n<3&&projState(p,n)==='ready';
      return doorCard('projects',p.id,'proj-'+p.id,st,place(st,show.art,p.name,show.name,n,3),projLine(p,st)+(n&&up?'<br><b class="good">Next stage is ready</b>':''),up);}).join('')+'</div>';};
function projInside(p){
  var n=projectTier(p.id),st=n?(n>2?'max':'own'):projState(p,0),show=p.tiers[Math.max(0,n-1)],o='';
  if(n)o+=(p.id==='p1'?useVault():p.id==='p2'?useBooks():p.id==='p3'?useDrivers():'')+'<div class="emp"><h4>What it does for you</h4><ul class="got">'+PERK[p.id].slice(p.id==='p4'?0:n-1,n).map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul></div>';
  if(n<3){var t=p.tiers[n],s=projState(p,n);
    o+='<div class="emp nxt '+s+'"><h4>'+(n?'Next: ':'')+t.name+'</h4><p class="fl">'+t.flavor+'</p><span><b class="good">'+PERK[p.id][n]+'</b></span>';
    if(s==='far'){var b=blocker(p.id,n);o+='<p class="gatep">'+(b&&b.p.id!==p.id?'First you need <a onclick="enter(\'projects\',\''+b.p.id+'\')">'+b.t.name+'</a>.':'')+'</p>'+needs([needLevel(t.unlockLvl)]);}
    else o+=projectNeeds(t)+helpBtn(t.cost.items,0)+(p.id==='p1'||p.id==='p3'?'<p class="back">The same room costs about '+fmt(storeWorth(p.id==='p1'?t.vaultCap:CONVOY_ROOM[n+1]))+' in the store, and there the cops can take it.</p>':'')+'<button class="btn '+(s==='ready'?'p':'')+'" data-pid="'+p.id+'" '+(s==='ready'?'':'disabled')+' onclick="projectBuild(\''+p.id+'\','+n+')">Build it</button>';
    o+='</div>';}
  return insidePage('proj-'+p.id,st,'Projects',place(st,show.art,p.name,show.name,n,3),o+stagesRow(p.tiers,n),tierOrder(0).map(function(x){var q=projectTier(x.id);return thumb('projects',x.id,(q?(q>2?'max':'own'):projState(x,0))+(x===p?' here':''),'<i style="background-image:url('+artOf(x.tiers[Math.max(0,q-1)].art)+')"></i>',q,3);}));}
setProjectStep=function(step,pid){if(pid)enter('projects',pid);else showTab('projects');};

/* nobody collects or upgrades while the vans are outside */
var _cfR=collectFacility;collectFacility=function(id,q){if(G.facRaid){showFacRaid();return 0;}return _cfR(id,q);};
var _caR=collectAllFacilities;collectAllFacilities=function(){if(G.facRaid){showFacRaid();return;}_caR();};
var _ufR=upgradeFacility;upgradeFacility=function(id){if(G.facRaid){showFacRaid();return;}_ufR(id);};


/* HOME: what works while you sleep, always in view */
function nightCard(){
  if(tutShow()&&G.tut<7)return '';var rate=growRate(),w=waiting(),nx=projectNextSlot(),np=nx&&projectDef(nx.pid),nt=np&&np.tiers[nx.tierIdx],built=PROJECTS.reduce(function(a,p){return a+projectTier(p.id);},0),nf=FACILITIES.find(function(f){return !(G.facilities||{})[f.id];});
  var last=FACILITIES.filter(function(f){return (G.facilities||{})[f.id];}).pop(),fa=last?last.stages[facilityStageIdx(G.facilities[last.id].level)].art:FACILITIES[0].stages[0].art,pa=nt?nt.art:'p1_t3',ok=nt&&!projectMissingReqs(nx.pid,nx.tierIdx).length;
  function door(tab,art,head,big,line,hot){return '<button class="nd'+(hot?' hot':'')+'" onclick="showTab(\''+tab+'\')"><i style="background-image:url('+artOf(art)+')"></i><span>'+head+'</span><b>'+big+'</b><small>'+line+'</small></button>';}
  return '<div class="stitle">While you sleep</div><div class="night">'+
    door('facilities',fa,'Facilities',rate?fmtN(rate)+' an hour':'Nothing yet',rate?(w?fmtN(w)+' units waiting':projectHas('p3',1)?'Drivers bring it to the Vault':'Growing'):nf.name+' for '+fmt(nf.build),!rate?G.cash>=nf.build:w>=0.5*allCap())+
    door('projects',pa,'Projects',built+' of 15',nt?(ok?'Ready: ':'Next: ')+nt.name:'All built',ok)+'</div>';}
var _homeNight=renderHome;renderHome=function(el){_homeNight(el);var x=el.querySelector('.xpl');if(x)x.insertAdjacentHTML('afterend',nightCard());};
var _invSafe=renderInv;renderInv=function(el){_invSafe(el);if(invTab!=='storage')return;var s=el.querySelector('.shop'),d=projectTier('p1')&&projectTier('p3'),id=projectTier('p1')?'p3':'p1',t=projectDef(id).tiers[0];
  if(s)s.insertAdjacentHTML('beforebegin','<div class="emp pair" onclick="enter(\'projects\',\''+id+'\')"><i style="background-image:url('+artOf(t.art)+')"></i><p>'+(d?'Everything here can be taken in a raid. What the drivers carry and what\'s in the Vault can\'t.':'Cops can take all of this in a raid. <b>'+projectDef(id).name+'</b> gives you '+(id==='p1'?t.vaultCap:CONVOY_ROOM[1])+' units for '+fmt(t.cost.cash)+', and nobody can touch it.')+'</p></div>');};
