/* SCOREBOARD, player profiles and the "Real players" part of the Fights screen */
var _stN=showTab;showTab=function(t){_stN(t);if(onNetTab())netSync();};
var _rN=render;render=function(){
  if(G&&currentTab==='board'){renderBoard(document.getElementById('main'));return;}
  return _rN.apply(this,arguments);};
function ago(s){return s<180?'Playing now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+'h ago':Math.round(s/86400)+'d ago';}
function netNote(){
  if(!NET.on)return '<div class="note">The online streets aren\'t connected yet. Fill in online-config.js to play against friends.</div>';
  if(NET.state==='moved')return '<div class="note">This game moved to another phone and carries on there. Want it back here?</div><button class="btn p" style="width:100%" onclick="restoreGame(netId().code)">Bring it back to this phone</button>';
  if(NET.state==='down')return '<div class="note">No signal. You can keep playing, and your fights will catch up when you\'re back.</div>';
  return NET.board?'':'<div class="note">Asking around...</div>';}
var boardBy=0; // 0 score, 1 money
function boardTabs(){return '<div class="steps bsort">'+['Top bosses','Richest','Cartels'].map(function(t,i){return i===2&&!NET.cartels?'':'<button class="step'+(boardBy===i?' on':'')+'" onclick="boardBy='+i+';render()">'+t+'</button>';}).join('')+'</div>';}
function boardList(){var l=NET.board.slice();if(boardBy)l.sort(function(a,b){return b.money-a.money;});return l.map(function(p,i){return Object.assign({n:i+1},p);});}
function bigCash(n){var u=[[1e12,'t'],[1e9,'b'],[1e6,'m'],[1e4,'k']];for(var i=0;i<4;i++){var d=i===3?1e3:u[i][0];if(n>=u[i][0]){var x=n/d;return '$'+(x>=100?Math.floor(x):Math.floor(x*10)/10)+u[i][1];}}return fmt(n);}
function renderBoard(el){
  var h='<div class="stitle">Scoreboard</div>'+crowdLine()+netNote(),me=NET.on&&netId().id;
  if(NET.board&&boardBy===2&&NET.cartels){h+='<div class="note">Leagues go by the money in the cartel\'s vault. Inside a league, glory from cartel wars decides.</div>'+boardTabs()+gangBoard();}
  else if(NET.board){
    h+='<div class="note">You\'re number '+NET.me.rank+' of '+NET.me.players+'. Level counts most, but power, defense, influence, bosses and robberies all push you up. Money is just for showing off.</div>'+boardTabs()+'<div class="board">'+
      boardList().map(function(p){return '<button class="prow'+(p.id===me?' me':'')+(p.owes?' owes':'')+'" onclick="openProfile(\''+p.id+'\')"><i>'+p.n+'</i><u class="egof">'+egoArt(faceOf(p))+(p.ago<180?'<s title="Playing now"></s>':'')+'</u><span><b>'+p.name+'</b><small>Level '+p.level+', '+p.title+'</small></span>'+
        (p.money===undefined?'<strong>Level '+p.level+'</strong>':'<strong class="stack">'+bigCash(p.money)+'</strong>')+'</button>';}).join('')+'</div>'+
      '<button class="btn" style="width:100%;margin-top:12px" onclick="inviteFriends()">Invite friends</button>';
  }
  el.innerHTML=h;
}
// Armor and name together: what a robber has to beat. Same sum as dw_guard on the server
function guardOf(p){return p.guard||p.defense;}
function vsMan(p,who,sub,small){var h=versus('power',totalPower(),'defense',guardOf(p),who,sub,small);return p.guard?h.replace('Defense','Protection'):h;}
function myGuard(){return Math.round(totalDefense()+Math.pow(Math.max(0,totalInfluence()),1.5)/95);}
var WHY={young:'You need level 5 first',kid:'Under level 5, off limits',gone:'Out of town',broken:'Robbed enough today',twice:'You hit him five times today',tired:'Your crew needs rest today',small:'Too small for you',shield:'Lying low after a robbery'};
function openProfile(id){
  var p=findPlayer(id);if(!p)return;var me=id===netId().id;
  var row=function(l,v){return '<div class="row"><span class="rk">'+l+'</span><span class="rv">'+v+'</span></div>';};
  var h='<div class="prof">'+row('Power',fmtN(p.power))+row('Defense',fmtN(p.defense))+row('Influence',fmtN(p.influence))+row('Crew',fmtN(p.crew))+row('Bosses beaten',p.bosses+' of 6')+
    (p.cartel?row('Cartel',p.cartel):'')+row('Robberies',p.wins+' won, '+p.losses+' lost')+row('Times robbed',p.robbed)+row('Score',fmtN(p.score))+row('Last seen',ago(p.ago))+'</div>'+
    (me?'':p.block?'<div class="note" style="text-align:center">'+WHY[p.block]+'</div>':(p.owes?'<div class="owes" style="text-align:center">Robbed you. Payback is double</div>':'')+vsMan(p,p.name));
  var b=[];if(!me&&!p.block)b.push({label:p.owes?'Revenge':'Attack',cls:p.owes?'d':'s',cb:function(){attackPlayer(id);}});
  b.push({label:me?'Looking Good':'Leave It',cls:''});
  showModal(p.name,p.title+', level '+p.level,b,{stats:h});
}
function inviteFriends(){
  var u=location.href.split(/[?#]/)[0]+(NET.social&&NET.social.invite?'?f='+netId().id+'.'+NET.social.invite:''),d={title:'Dope Wars Empires',text:'Come run the streets with me. Or against me.',url:u};
  if(navigator.share){navigator.share(d).catch(function(){});return;}
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){showModal('Link Copied','Whoever opens it joins your people right away, and you both get a gift.',[{label:'Say Less',cls:'p'}]);},function(){});
}
function playersBlock(){
  var h='<div class="stitle">Real players</div>';if(NET.on&&NET.board&&G.level>=UNLOCK)h=wantedBlock()+h;
  if(!NET.on||!NET.board)return h+netNote();
  if(G.level<UNLOCK)return h+'<div class="note">Real players leave you alone until level '+UNLOCK+', and you leave them alone too.</div>';
  var list=realTargets(),sh=NET.me.shield;
  h+=netNote()+'<div class="note">'+(sh>0?own('shield',26)+'You got robbed, so nobody can touch you for '+(sh>3600?Math.ceil(sh/3600)+'h':Math.ceil(sh/60)+' min')+'. Swing first and that\'s over.':'These are real people. They can hit you while you sleep, and take a tenth of the cash in your pocket.'+(NET.board.some(function(p){return p.guard;})?' They have to get past <b class="grd">'+fmtN(myGuard())+'</b>: your armor, plus everybody who respects your name. More influence, harder to rob.':''))+'</div>';
  if(!list.length)h+='<div class="note">Nobody worth robbing right now. Everybody is either too small, too fresh or already cleaned out.</div>';
  h+='<div class="rivals">'+list.map(function(p){
    return '<div class="rival'+(p.owes?' rev':'')+'" id="p-'+p.id+'"><div class="face" onclick="openProfile(\''+p.id+'\')"><div class="egof">'+egoArt(faceOf(p))+'</div></div><div class="rvb"><b class="rn">'+p.name+'</b><div class="pl">Level '+p.level+', '+p.title+'</div>'+
      (p.owes?'<div class="owes">Robbed you. Payback is double</div>':'')+vsMan(p,'Them','',1)+'<div class="oddsT">'+oddsWord(odds(totalPower(),guardOf(p)))+'</div>'+'<div class="loot">Take about '+fmt(p.loot)+'</div></div>'+
      '<button class="btn '+(p.owes?'d':'s')+'" onclick="attackPlayer(\''+p.id+'\')">'+(p.owes?'Revenge':'Attack')+'</button></div>';}).join('')+'</div>';
  if(NET.targets.length>3)h+='<button class="btn" style="width:100%;margin-top:8px" onclick="moreTargets()">Look for others</button>';
  return h;
}
function realTargets(){return !NET.on||!NET.board||G.level<UNLOCK?[]:NET.owed.filter(function(p){return !p.block;}).concat(NET.shown.map(findPlayer).filter(function(p){return p&&!p.block&&!p.owes;}));}
var _rhN=renderHits;renderHits=function(el){_rhN(el);if(G.level>=UNLOCK)el.querySelector('.ftabs').insertAdjacentHTML('afterend',playersBlock());};

// Install on the phone
var _inst=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();_inst=e;installHint();});
function installed(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}
// Saved games: the code box on the start screen and in Settings
function codeBox(){return '<input type="text" id="codeIn" placeholder="XXXX-XXXX-XXXX" maxlength="16" autocapitalize="characters" autocomplete="off" aria-label="Game code" style="width:100%;margin:6px 0"/><button class="btn" style="width:100%" onclick="restoreGame(document.getElementById(\'codeIn\').value)">Bring back my game</button>';}
function startBox(){var s=document.getElementById('startScreen');if(!s||!NET.on||document.getElementById('codeBox'))return;
  s.insertAdjacentHTML('beforeend','<details id="codeBox"><summary>I already have a game</summary><p>Type the code from Menu, Settings on your old phone.</p>'+codeBox()+'</details>');}
function copyCode(b){var t=showCode();if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent='Copied';},function(){});}
function settingsSave(){
  var e=document.getElementById('saveBox');if(!e)return;if(!NET.on||!G){e.innerHTML='';return;}
  e.innerHTML='<p class="savedL">'+(NET.saved?'Your game saves itself online.':NET.noSaves?'Online saves aren\'t switched on yet.':'Not saved online yet.')+'</p><details><summary>Moving to a new phone?</summary><p>Type this code on the new phone. It proves the game is yours, so keep it to yourself.</p><div class="code">'+showCode()+'</div>'+
    '<button class="btn s" style="width:100%" onclick="copyCode(this)">Copy code</button><p>Coming from another phone? Type its code here. It replaces the game on this one.</p>'+codeBox()+'</details>';}
function installHint(){
  startBox();
  var s=document.getElementById('startScreen'),o=document.getElementById('instHint');if(o)o.remove();
  if(!s||installed()||location.protocol==='file:'||window!==window.top)return;
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),h='';
  if(ios)h='<b>Put it on your home screen first</b><p>In Safari, tap Share, then Add to Home Screen, and start your game from the icon. Already started here? Use your game code to bring it over.</p>';
  else if(_inst)h='<b>Play it like an app</b><button class="btn s" style="width:100%" onclick="_inst.prompt();_inst=null;installHint()">Add to home screen</button>';
  else if(/Android/.test(navigator.userAgent))h='<b>Play it like an app</b><p>In Chrome, open the three-dot menu and tap Add to Home screen.</p>';
  if(h)s.insertAdjacentHTML('beforeend','<div id="instHint">'+h+'</div>');
}
var _crN=confirmRestart;confirmRestart=function(){if(NET.state==='moved'){try{localStorage.removeItem('dwe_player');}catch(e){}NET.id=null;NET.state='';}_crN();document.body.classList.remove('playing');NET.board=null;NET.shown=[];installHint();};
var _osN=openSettings;openSettings=function(){_osN();settingsSave();document.getElementById('verLine').textContent='Version '+VERSION+'. '+(!NET.on?'Playing offline.':NET.state==='ok'?'Online.':NET.state==='moved'?'This game moved to another phone.':'Can\'t reach the server right now.');};
window.addEventListener('load',function(){installHint();if(G)netSync();
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(function(){});});
