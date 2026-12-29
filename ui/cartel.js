/* CARTELS: real people under one name. The vault, the arsenal and the wars live on the server (dw_gang in server/setup.sql).
   Members donate and lead hits. Only the boss spends. The money in the vault decides the league, and you can only hit your own league or higher, unless they hit you first. */
NET.cartel=null;NET.cartels=null;
var LEAGUES=['Corner','Block','City','Nation','Continental','Worldwide'],LG_MIN=[0,1e6,1e7,1e8,1e9,1e10],gangTab=0,_regTried=0;
var GRANKS=[[5e7,'Right Hand'],[5e6,'Underboss'],[5e5,'Captain'],[5e4,'Soldier'],[0,'Errand Boy']];
function gangRank(m){return m.boss?'The Boss':GRANKS.find(function(r){return m.given>=r[0];})[1];}
function league(n){return '<span class="leag l'+n+'">'+LEAGUES[n]+' League</span>';}
function setGang(d){
  if(!d||!('cartel' in d))return;NET.cartel=d.cartel;if(d.cartels)NET.cartels=d.cartels;if(d.hits)NET.hits=d.hits;if(!G)return;var c=NET.cartel;
  if(c){if(!G.cartel)G.cartel={name:c.name,rank:'',wars:0,turf:[]};G.cartel.name=c.name;G.cartel.on=1;if(c.isBoss)delete G.cartel.guest;else G.cartel.guest=1;}
  else if(G.cartel&&G.cartel.on)G.cartel=null; // left, or shown the door
  else if(G.cartel&&!_regTried){_regTried=1;gang('found','',{name:G.cartel.name}).catch(function(){});} // a cartel from before they went online
}
function gang(what,target,x,code){var i=netId();return netPost('dw_gang',{p_id:i.id,p_secret:i.secret,p_what:what,p_target:String(target||''),p_x:x||{},p_code:code||code16()}).then(function(d){setGang(d);if(d.look)NET.look=d.look;if(d.war)warWindow(d.war);if(d.social)setSocial(d.social);updateBar();if(!modalOpen())render();return d;});}
function gangDo(what,target,x,msg){return gang(what,target,x).then(function(d){if(d.why)say('why_'+d.why,{});else if(msg)toast(msg);return d;}).catch(function(e){console.warn('cartel:',e.message);say('no_signal');});}

/* founding: the server keeps the name first, then the old men take their money */
var _dcC=doCreateCartel;doCreateCartel=function(){
  var e=document.getElementById('cartelNameIn'),n=(e&&e.value.trim())||G.name+' Cartel',miss=cartelMissing();if(!NET.on||!NET.cartels)return _dcC();
  if(miss.length)return _dcC();
  gang('found','',{name:n}).then(function(d){if(d.why){say('why_'+d.why,{});return;}
    if(!document.getElementById('cartelNameIn'))document.getElementById('main').insertAdjacentHTML('beforeend','<input id="cartelNameIn" type="hidden">');document.getElementById('cartelNameIn').value=d.cartel.name;_dcC();setGang({cartel:NET.cartel});render();}).catch(function(){say('no_signal');});};

/* pieces */
function gangBars(a,b){return '<div class="gpow"><div>'+icon('power',40)+'<span>Attack<b>'+fmtN(a)+'</b></span></div><div>'+icon('defense',40)+'<span>Defense<b>'+fmtN(b)+'</b></span></div></div>';}
function arms(st){var k=Object.keys(st||{}).filter(function(i){return st[i]>0;});if(!k.length)return '<p>Empty shelves.</p>';var p=function(i){var x=ITEMS.find(function(z){return z.id===i;});return x?x.base||x.cost:0;};
  return '<div class="arms">'+k.sort(function(a,b){return p(b)-p(a);}).map(function(i){return '<span>'+clean(i,46)+'<em>'+fmtN(+st[i])+'</em></span>';}).join('')+'</div>';}
function gangRow(c,n){return '<button class="prow'+(c.mine?' me':'')+(c.owes?' owes':'')+'" onclick="openGang('+c.id+')"><i>'+n+'</i><u class="egof">'+egoArt(ego(c.ego)?c.ego:'rookie')+'</u><span><b>'+c.name+'</b><small>'+league(c.league)+' '+c.n+' of '+c.cap+'</small></span><strong class="stack">'+bigCash(c.money)+'<small>'+fmtN(c.glory)+' glory</small></strong></button>';}
function gangBoard(){return NET.cartels.length?'<div class="board">'+NET.cartels.map(function(c,i){return gangRow(c,i+1);}).join('')+'</div>':'<div class="note">No cartels yet. The first one gets to be number one for free.</div>';}
function memberRow(m){return '<button class="prow'+(m.id===netId().id?' me':'')+'" onclick="openProfile(\''+m.id+'\')"><u class="egof">'+egoArt(faceOf(m))+(m.ago<180?'<s></s>':'')+'</u><span><b>'+m.name+'</b><small>'+gangRank(m)+', level '+m.level+'</small></span><strong class="stack">'+bigCash(m.given)+'<small>given</small></strong></button>';}
var CWHY={self:'That\'s you',you:'You led three hits today',tired:'The cartel is done for today',five:'Five hits on them today',broken:'Robbed enough today',small:'Lower league, off limits',shield:'Hiding after a hit',none:''};

/* a cartel's profile */
function openGang(id){var c=(NET.cartels||[]).find(function(x){return x.id===id;});
  gang('look',id).then(function(d){if(d.why){say('why_'+d.why,{});return;}c=d.look;var b=[],mine=NET.cartel;
    if(mine&&!c.mine&&!c.block)b.push({label:c.owes?'Pay them back':'Hit them',cls:'d',cb:function(){gangWar(id);}});
    if(!mine)b.push(c.asked?{label:'Asked. Waiting for the boss'}:{label:c.n>=c.cap?'Full house':c.open?'Join them':'Ask to join',cls:'s',cb:function(){joinGang(id);}});
    b.push({label:'Close'});
    showModal(c.name,'',b,{out:'win',stats:'<div class="gprof"><div class="phead"><div class="egof">'+egoArt(ego(c.ego)?c.ego:'rookie')+'</div><div><small>Boss: '+c.boss+'</small>'+league(c.league)+'<strong class="stack">'+bigCash(c.money)+'</strong><span>'+fmtN(c.glory)+' glory, '+c.wins+' won, '+c.losses+' lost</span></div></div>'+
      (mine&&!c.mine?(c.owes?'<div class="owes" style="text-align:center">Robbed your cartel. Payback takes half as much again</div>':'')+versus('power',mine.atk+0.75*totalPower(),'defense',c.def,c.name)+(c.block?'<div class="note" style="text-align:center">'+CWHY[c.block]+'</div>':''):gangBars(c.atk,c.def))+
      '<div class="ptl">Arsenal</div>'+arms(c.arms)+'<div class="ptl">'+c.n+' of '+c.cap+' members</div>'+c.people.map(memberRow).join('')+'</div>'});
  }).catch(function(){say('no_signal');});}
function joinGang(id){gangDo('join',id).then(function(d){if(d&&!d.why)toast(NET.cartel?'You\'re in':'Asked the boss');});}
function gangWar(id){
  gang('war',id).then(function(d){if(d.why)say('why_'+d.why,{});}).catch(function(){say('no_signal');});}
function warWindow(w){var L=pick(w.won?[['Their Vault, Your Van','You went in through the front door of {n} and came out through the wall. With their money.','Count It'],['Hostile Takeover','{n} had a meeting about security. You attended.','Any Other Business?']]:[['Wrong House','{n} was waiting with the lights off. Everybody ran, nobody will talk about it.','Never Happened'],['Bad Intel','Somebody said {n} would be asleep. Somebody was wrong.','Who Said That?']]);
    showModal(L[0],'',[{label:L[2],cls:w.won?'p':'d'}],{out:w.won?'win':'loss',art:'<div class="oart '+(w.won?'win':'loss')+'">'+getFightArt('gang_war')+'<div class="tagw">'+(w.won?'ROBBED':'BEATEN')+'</div></div>',story:fill(L[1],{n:w.name}),
      stats:'<div class="ledger"><div class="lgc"><span>For the cartel</span><div class="lg '+(w.won?'up':'dn')+'"><b>'+(w.won?fmt(w.loot)+' taken':'Nothing taken')+'</b></div><div class="lg '+(w.won?'up':'dn')+'"><b>'+(w.won?'+':'\u2212')+w.glory+' glory</b></div></div></div>'+versus('power',w.atk,'defense',w.def,w.name)});}

/* donate */
var GIVE={};
function donate(){var c=NET.cartel,max=Math.max(0,Math.min(Math.floor(G.cash),c.daily));GIVE={cash:0,gear:{}};
  var its=ITEMS.filter(function(i){return ['weapon','armor','vehicle'].indexOf(i.cat)>=0&&(i.atk||i.def)&&!i.consumable&&G.inv[i.id]>0;}).sort(function(a,b){return (b.base||b.cost)-(a.base||a.cost);}).slice(0,12);
  showModal('For the cartel','',[{label:'Give It',cls:'s',cb:function(){var gear={};Object.keys(GIVE.gear).forEach(function(k){if(GIVE.gear[k]>0)gear[k]=GIVE.gear[k];});
      payOp({rpc:'gang',what:'give',x:{cash:GIVE.cash,gear:gear},cost:{cash:GIVE.cash,gear:gear}}).then(function(d){if(d.why)say('why_'+d.why,{});else toast('The cartel says thanks');render();}).catch(lateOp);}},{label:'Keep It'}],
    {out:'win',story:'Money raises the league. Guns, armor and wheels raise attack and defense. It stays with the cartel, even if you leave.',stats:'<div class="gprof"><div class="mvh">'+clean('money',34)+'<b>Cash</b></div>'+slide('giveCash',0,max,0)+
      its.map(function(i){return '<div class="mv"><div class="mvh">'+clean(i.id,34)+'<b>'+i.name+'</b></div><div class="mvr"><span>Yours<b>'+fmtN(G.inv[i.id])+'</b></span><input type="range" min="0" max="'+Math.min(1000,G.inv[i.id])+'" value="0" aria-label="'+i.name+'" oninput="giveGear(this,\''+i.id+'\')"><span>Give<b>0</b></span></div></div>';}).join('')+'<p class="gsum" id="gsum"></p></div>'});
  window.onSlide=function(e){if(e.id==='giveCash'){GIVE.cash=slideVal(e);giveSum();}};slideSee(document.getElementById('giveCash'));}
function giveGear(e,id){GIVE.gear[id]=+e.value;e.nextElementSibling.querySelector('b').textContent=e.value;e.previousElementSibling.querySelector('b').textContent=fmtN(G.inv[id]-e.value);giveSum();}
function giveSum(){var v=GIVE.cash;Object.keys(GIVE.gear).forEach(function(k){var i=ITEMS.find(function(x){return x.id===k;});v+=GIVE.gear[k]*(i.base||i.cost);});var c=NET.cartel,e=document.getElementById('gsum'),over=v>c.daily;
  e.className='gsum'+(over?' bad1':'');e.textContent=over?'Too much for one day. You can give '+fmt(c.daily)+' more today.':'Worth '+fmt(v)+'. You can give '+fmt(c.daily)+' more today.';}

/* the boss's desk */
var UPS=[['walls','Walls','defense','10% more defense',10,function(n){return 250000*Math.pow(2.5,n);}],['war','War room','power','10% more attack',10,function(n){return 250000*Math.pow(2.5,n);}],['rooms','More beds','crew','Room for 5 more members',4,function(n){return 500000*Math.pow(4,n);}]];
function desk(c){
  var h='<div class="emp"><h4>The boss\'s desk</h4>'+UPS.map(function(u){var n=c[u[0]],cost=Math.ceil(u[5](n)),max=n>=u[4];return '<div class="askrow">'+icon(u[2],42)+'<span><b>'+u[1]+(n?', level '+n:'')+'</b><small>'+(max?'As good as it gets':u[3]+' for '+bigCash(cost))+'</small></span>'+(max?'':'<button class="btn sm '+(c.money>=cost?'p':'')+'" '+(c.money>=cost?'':'disabled')+' onclick="gangDo(\'spend\',\'\',{k:\''+u[0]+'\'},\''+u[1]+' upgraded\')">Build</button>')+'</div>';}).join('')+
    '<div class="two"><button class="btn" onclick="buyArms()">Buy guns</button><button class="btn '+(c.payday&&c.money>=c.n*200?'s':'')+'" '+(c.payday&&c.money>=c.n*200?'':'disabled')+' onclick="payday()">'+(c.payday?'Payday':'Paid today')+'</button></div><button class="btn" style="width:100%;margin-top:9px" onclick="gangDo(\'door\')">'+(c.open?'Doors are open. Make people ask first':'People ask first. Open the doors')+'</button></div>';
  return (c.asks.length?'<div class="emp"><h4>Wants in</h4>'+c.asks.map(function(p){return '<div class="askrow"><u class="egof" onclick="openProfile(\''+p.id+'\')">'+egoArt(faceOf(p))+'</u><span><b>'+p.name+'</b><small>Level '+p.level+', '+fmtN(p.power)+' power</small></span><button class="btn sm s" onclick="gangDo(\'yes\',\''+p.id+'\')">Let him in</button><button class="btn sm" onclick="gangDo(\'no\',\''+p.id+'\')">No</button></div>';}).join('')+'</div>':'')+h;}
function buyArms(){var c=NET.cartel,l=ITEMS.filter(function(i){return ['weapon','armor','vehicle'].indexOf(i.cat)>=0&&(i.atk||i.def)&&!i.consumable&&(i.base||i.cost)<=c.money;}).sort(function(a,b){return (b.atk+b.def)/(b.base||b.cost)-(a.atk+a.def)/(a.base||a.cost);}).slice(0,12);
  showModal('Arms Dealer','',[{label:'Done'}],{out:'win',story:l.length?'A man with a very long coat. He takes cartel money: '+bigCash(c.money)+' in the vault.':'The man with the long coat looked at your vault and closed his coat.',stats:'<div class="gprof">'+l.map(function(i){var p=i.base||i.cost,n=Math.min(10,Math.floor(c.money/p));return '<div class="askrow">'+clean(i.id,42)+'<span><b>'+i.name+'</b><small>'+(i.atk?'+'+i.atk+' attack ':'')+(i.def?'+'+i.def+' defense ':'')+'for '+bigCash(p)+'</small></span><button class="btn sm s" onclick="armsBuy(\''+i.id+'\',1)">1</button>'+(n>1?'<button class="btn sm s" onclick="armsBuy(\''+i.id+'\','+n+')">'+n+'</button>':'')+'</div>';}).join('')+'</div>'});}
function armsBuy(id,n){document.getElementById('mwrap').classList.remove('open');gangDo('spend','',{k:'arms',id:id,n:n},'Into the arsenal').then(function(d){if(d&&!d.why)buyArms();});}
function payday(){var c=NET.cartel,hi=Math.floor(c.money/2),lo=c.n*100,v=lo;showModal('Payday','',[{label:'Pay Everybody',cls:'s',cb:function(){gangDo('payday','',{cash:v},'Everybody got paid');}},{label:'Not Today'}],{out:'win',story:'Split evenly between all '+c.n+', you included. Up to half the vault, once a day. It can drop you a league.',stats:'<div class="gprof">'+slide('paySum',lo,hi,300)+'<p class="gsum" id="gsum"></p></div>'});
  window.onSlide=function(e){if(e.id!=='paySum')return;v=slideVal(e);document.getElementById('gsum').textContent=fmt(Math.floor(v/c.n))+' each';};slideSee(document.getElementById('paySum'));}
function memberMenu(id){var m=NET.cartel.people.find(function(x){return x.id===id;});showModal(m.name,gangRank(m)+'. Gave '+fmt(m.given)+' so far.',[{label:'See his profile',cls:'p',cb:function(){openProfile(id);}},{label:'Give him the chair',cb:function(){showModal('Step down?',m.name+' becomes the boss and you don\'t. No take-backs.',[{label:'Give Him The Chair',cls:'d',cb:function(){gangDo('pass',id);}},{label:'It\'s My Chair'}]);}},{label:'Throw him out',cls:'d',cb:function(){gangDo('kick',id);}},{label:'Close'}]);}
function leaveGang(){var c=NET.cartel;showModal('Walk away?',c.isBoss?(c.n>1?'The chair goes to whoever gave the most. Your donations stay.':'You\'re the last one here. The cartel closes and the vault goes with it.'):'Your donations stay with them.',[{label:'Walk Away',cls:'d',cb:function(){gangDo('leave').then(function(d){if(d&&!d.why){G.cartel=null;save();render();}});}},{label:'Stay'}]);}

/* the page */
var _rcC=renderCartel;
renderCartel=function(el){
  var c=NET.cartel;
  if(!NET.on||!NET.cartels){_rcC(el);if(NET.on)el.querySelector('.stitle').insertAdjacentHTML('afterend','<div class="note">'+(NET.state==='down'?'No signal. The cartels will be here when you\'re back.':NET.state==='ok'?'Cartels with other players switch on once the server is updated.':'Looking for the other cartels...')+'</div>');el.querySelectorAll('.note').forEach(function(n){if(/server backend/.test(n.textContent))n.remove();});return;}
  if(!c){
    var need=G.cartel?'':'<p>Put this on the table and the old men will listen. The gear goes to your soldiers.</p>'+cartelNeeds();
    el.innerHTML='<div class="stitle">Cartel</div><div class="emp"><h4>'+(G.cartel?'Your cartel needs a name nobody else has':'Start your own')+'</h4>'+need+'<input type="text" id="cartelNameIn" maxlength="24" placeholder="Cartel name" aria-label="Cartel name" style="width:100%;margin:8px 0"/><button class="btn p" style="width:100%" onclick="'+(G.cartel?'gangDo(\'found\',\'\',{name:document.getElementById(\'cartelNameIn\').value})':'doCreateCartel()')+'">'+(G.cartel?'Take the name':'Start the cartel')+'</button></div>'+
      '<div class="stitle">Join one</div><div class="note">Members share the spoils of every hit, and the boss can call a payday.</div>'+gangBoard();return;}
  var tabs='<div class="gtabs">'+['Base','War','People','Turf'].map(function(t,i){return '<button class="'+(gangTab===i?'on':'')+(i===1&&NET.cartels.some(function(x){return x.owes&&!x.block;})?' loud':'')+'" onclick="gangTab='+i+';render()">'+t+'</button>';}).join('')+'</div>',h='',nx=LG_MIN[c.league+1];
  if(gangTab===0)h='<div class="emp ghead"><div class="gtop"><div><b>'+c.name+'</b>'+league(c.league)+'<span>Number '+c.rank+' of '+NET.cartels.length+'. '+fmtN(c.glory)+' glory, '+c.wins+' won, '+c.losses+' lost</span></div></div>'+meter('In the vault',c.money,nx||c.money,'',1)+'<p>'+(nx?bigCash(nx-c.money)+' more and you play in the '+LEAGUES[c.league+1]+' League. Bigger league, bigger vaults to hit.':'Nobody plays higher than this.')+'</p>'+gangBars(c.atk,c.def)+'<button class="btn s" style="width:100%" onclick="donate()">Donate</button><p class="gsum">You gave '+bigCash(c.given)+' so far. You\'re '+(c.isBoss?'the boss':gangRank({given:c.given}))+'.</p></div>'+
      (c.isBoss?desk(c):'')+'<div class="emp"><h4>Arsenal</h4>'+arms(c.stock)+'</div><div class="stitle">What happened</div>'+c.log.map(function(l){return '<div class="note">'+l.t+' <small class="when">'+(l.ago<120?'just now':ago(l.ago))+'</small></div>';}).join('');
  else if(gangTab===1){var l=NET.cartels.filter(function(x){return !x.mine;}).sort(function(a,b){return (b.owes?1:0)-(a.owes?1:0)||(a.block?1:0)-(b.block?1:0)||b.loot-a.loot;});
    h='<div class="emp"><p>The arsenal goes with you, plus everything you have yourself. Win and 70% goes to the vault, 15% to you and 15% to everybody else. You can only hit your own league or higher, unless they hit you first.</p><p><b>'+(c.mywars?c.mywars+(c.mywars===1?' hit':' hits')+' left for you today.':'You led three hits today. Rest.')+'</b>'+(c.shield?' Nobody can touch you for '+Math.ceil(c.shield/3600)+'h, unless you swing first.':'')+'</p></div>'+
      (l.length?l.map(function(x){return '<div class="emp gwar'+(x.owes?' rev':'')+'" id="g-'+x.id+'"><div class="gtop" onclick="openGang('+x.id+')"><u class="egof">'+egoArt(ego(x.ego)?x.ego:'rookie')+'</u><div><b>'+x.name+'</b>'+league(x.league)+'<span>'+x.n+(x.n===1?' member':' members')+', '+fmtN(x.glory)+' glory</span></div><strong class="stack">'+bigCash(x.money)+'</strong></div>'+(x.owes?'<div class="owes">Robbed you. Payback takes half as much again</div>':'')+versus('power',c.atk+0.75*totalPower(),'defense',x.def,'Them','')+
        (x.block?'<p class="gsum">'+CWHY[x.block]+'</p>':'<button class="btn d" style="width:100%" onclick="gangWar('+x.id+')">'+(x.owes?'Payback':'Hit them')+', about '+bigCash(x.loot)+'</button>')+'</div>';}).join(''):'<div class="note">You\'re the only cartel in town. Enjoy it while it lasts.</div>');}
  else if(gangTab===2)h='<div class="note">'+c.n+' of '+c.cap+' beds taken. Donating moves you up: Soldier, Captain, Underboss, Right Hand.</div><div class="board">'+c.people.map(function(m){return c.isBoss&&!m.boss?memberRow(m).replace('openProfile(','memberMenu('):memberRow(m);}).join('')+'</div><div class="palb"><button class="btn s" onclick="inviteFriends()">Invite a friend</button><button class="btn" onclick="leaveGang()">Walk away</button></div>';
  else{var d=document.createElement('div');_rcC(d);d.querySelectorAll('.stitle')[0].remove();var g2=d.querySelector('.g2');if(g2)g2.remove();var cd=d.querySelector('.card');if(cd)cd.remove();h='<div class="note">Cities are your own business. Hold one and you pay 5% less when buying there. Holding '+(G.cartel.turf.length?G.cartel.turf.join(', '):'none')+'.</div>'+d.innerHTML;}
  el.innerHTML='<div class="stitle">Cartel</div>'+tabs+h;};
var _gC=guides;guides=function(){var g=_gC();if(tutShow()||!NET.cartel)return g;var c=NET.cartel,up=[],r=(NET.cartels||[]).find(function(x){return x.owes&&!x.block;});
  if(c.isBoss&&c.asks.length)up.push({tab:'cartel',text:c.asks[0].name+' wants to join '+c.name,loud:true,pre:function(){gangTab=0;},find:function(){return document.querySelector('.askrow .btn');}});
  if(r)up.push({tab:'cartel',text:r.name+' robbed the cartel. Pay them back',loud:true,pre:function(){gangTab=1;},find:function(){return document.querySelector('#g-'+r.id+' .btn');}});
  return up.concat(g);};
