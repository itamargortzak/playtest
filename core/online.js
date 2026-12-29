/* ONLINE: scoreboard and fights between real players. The server (server/setup.sql) rolls every fight and enforces the limits.
   With online-config.js empty, or no internet, the game simply plays on its own. */
var VERSION=39;
var NET={on:!!(typeof ONLINE!=='undefined'&&ONLINE.url&&ONLINE.key),state:'',me:null,board:null,targets:[],owed:[],shown:[],ack:[],busy:false,again:false,fighting:false};
function rnd(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return [].slice.call(a);}
function hex(n){return rnd(n).map(function(b){return ('0'+b.toString(16)).slice(-2);}).join('');}
function newCode(){return rnd(12).map(function(b){return 'ABCDEFGHJKMNPQRSTVWXYZ23456789XY'[b&31];}).join('');} // no look-alike letters
function keepId(x){NET.id=x;try{localStorage.setItem('dwe_player',JSON.stringify(x));}catch(e){}return x;}
function netId(){ // kept apart from the save, so restarting the game keeps your place on the board
  if(NET.id)return NET.id;var x=null;
  try{x=JSON.parse(localStorage.getItem('dwe_player'));}catch(e){}
  if(!x||!x.id){var r=hex(16);
    x={id:r.slice(0,8)+'-'+r.slice(8,12)+'-4'+r.slice(13,16)+'-a'+r.slice(17,20)+'-'+r.slice(20,32),secret:hex(24)};}
  if(!x.code)x.code=newCode();
  return keepId(x);
}
function netStats(){return {name:G.name,title:rankName(),cartel:G.cartel?G.cartel.name:'',level:G.level,power:totalPower(),defense:totalDefense(),influence:totalInfluence(),
  crew:G.crew,bosses:Object.keys(G.fightProgress||{}).filter(function(c){return G.fightProgress[c]>=3;}).length,cash:Math.max(0,Math.floor(G.cash))};}
function netCall(fn,extra){
  var i=netId(),b={p_id:i.id,p_secret:i.secret,p_stats:netStats(),p_ack:NET.ack.slice()};for(var k in extra)b[k]=extra[k];
  return netPost(fn,b).then(function(d){NET.ack=NET.ack.filter(function(a){return b.p_ack.indexOf(a)<0;});NET.state='ok';return d;});
}
function netPost(fn,b){
  var c=new AbortController(),t=setTimeout(function(){c.abort();},12000);
  return fetch(ONLINE.url.trim().replace(/\/+(rest\/v1\/*)?$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',signal:c.signal,keepalive:document.hidden&&JSON.stringify(b).length<60000,headers:{'Content-Type':'application/json',apikey:ONLINE.key.trim()},body:JSON.stringify(b)})
    .then(function(r){return r.text().then(function(x){if(!r.ok)throw new Error(r.status+' '+x);return JSON.parse(x);});})
    .finally(function(){clearTimeout(t);});
}
// The whole game as text: the save itself plus the casino ban
function packSave(){save();var o={};['dw3','dw3_casino_ban'].forEach(function(k){var v=localStorage.getItem(k);if(v!==null)o[k]=v;});return JSON.stringify(o);}
function syncCall(list){
  var x={p_list:list};if(!NET.noSaves)try{x.p_save=packSave();x.p_code=netId().code;}catch(e){}
  return netCall('dw_sync',x).catch(function(e){ // server not updated yet: keep playing without saves
    if(x.p_save&&/PGRST202/.test(e.message)){NET.noSaves=true;return netCall('dw_sync',{p_list:list});}throw e;});
}
function showCode(){return netId().code.replace(/(.{4})(?=.)/g,'$1-');}
function restoreGame(raw){
  var code=String(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,''),sec=hex(24);
  if(!NET.on||code.length!==12){say('badcode');return Promise.resolve(false);}
  return netPost('dw_restore',{p_code:code,p_secret:sec}).then(function(d){
    if(!d||!d.save){say('badcode');return false;}
    var o=JSON.parse(d.save);G=null; // stop this phone's current game from saving over the restored one
    Object.keys(localStorage).forEach(function(k){if(k.indexOf('dw3')===0&&k!=='dw3_side')localStorage.removeItem(k);});
    ['dw3','dw3_casino_ban'].forEach(function(k){if(typeof o[k]==='string')localStorage.setItem(k,o[k]);});
    keepId({id:d.id,secret:sec,code:code,told:true});location.reload();return true;
  }).catch(function(e){console.warn('restore:',e.message);say('no_signal2');return false;});
}
function onNetTab(){return currentTab==='board'||currentTab==='fights'||currentTab==='cartel';}
function netSync(){
  if(!NET.on||!G||NET.fighting||NET.state==='moved')return Promise.resolve();
  if(NET.busy){NET.again=true;return NET.busy;}
  var was=G,list=onNetTab();
  return NET.busy=syncCall(list).then(function(d){
    if(G!==was)return;
    NET.me=d.me;NET.owed=d.owed;if(d.board){NET.board=d.board;NET.targets=d.targets;pickTargets(false);}
    if(d.me.shield>0)rv().shield=Math.max(rv().shield,Date.now()+d.me.shield*1000); // computer crews respect it too
    if(d.saved)NET.saved=Date.now();if(d.crowd)NET.crowd=d.crowd;setGang(d);if(d.social)setSocial(d.social);flushOps();
    netApply(d.fights);
  }).catch(function(e){NET.state=/bad secret/.test(e.message)?'moved':'down';console.warn('online:',e.message);}).then(function(){
    NET.busy=false;if(G){updateBar();if((onNetTab()||currentTab==='crew'||currentTab==='cartel')&&!modalOpen())render();}
    if(NET.again||NET.ack.length&&NET.state==='ok'){NET.again=false;setTimeout(netSync,300);}
  });
}
// Every fight is applied exactly once, even if the app was closed or the connection dropped halfway
function netApply(fs){
  var lines=[],hit=false,mine=[];G.pvpSeen=G.pvpSeen||[];
  fs.forEach(function(f){
    NET.ack.push(f.id);if(G.pvpSeen.indexOf(f.id)>=0)return;G.pvpSeen.push(f.id);
    if(f.mine){mine.push(f);return;}
    if(f.won){hit=true;var c=Math.min(f.loot,Math.floor(purse()*0.25));G.cash-=c;
      lines.push(fill(pick(VOICE.awayhit),{n:f.who,x:fmt(c)}));addLog(f.who+' robbed you of '+fmt(c)+'.');}
    else{grantBaseInfluence(2);lines.push(fill(pick(VOICE.awayheld),{n:f.who})+' (+2 inf)');addLog(f.who+' attacked you and lost. (+2 inf)');}
  });
  G.pvpSeen=G.pvpSeen.slice(-200);
  mine.forEach(netWon);
  if(lines.length||mine.length){save();updateBar();}
  if(lines.length)showModal(hit?'You Got Hit':'They Tried You',lines.slice(0,5).join(' ')+(hit?' Payback pays double, and it goes right through his shield.':''),[{label:hit?'Somebody Pays For This':'Thought So',cls:'p'}]);
}
function netWon(f){ // my own attack came back from the server
  var n=Date.now(),lost='';
  if(f.won){G.cash+=f.loot;G.pvpWins=(G.pvpWins||[]).filter(function(t){return n-t<24*HOUR;});
    if(G.pvpWins.length<10){grantBaseInfluence(3);gainXP(Math.round(0.02*dayXP(G.level)));}
    G.pvpWins.push(n);trackFightWin();checkMissions();}
  else if(G.crew){loseCrewN(1);lost=' You lost 1 crew member.';}
  addLog(f.won?'You robbed '+f.who+' of '+fmt(f.loot)+'.':f.who+' held you off.'+lost);
  save();updateBar();say(f.won?'rivalwin':'rivalloss',{n:f.who,x:fmt(f.loot),c:lost},f.won?'p':'d');
}
function attackPlayer(id){
  if(NET.fighting||!NET.on)return;
  var p=findPlayer(id),was=G;NET.fighting=true;NET.hitEgo=p?faceOf(p):null;
  Promise.resolve(NET.busy).then(function(){return netCall('dw_attack',{p_target:id});}).then(function(d){
    if(G!==was)return;
    if(d.block)say('no_'+d.block,{n:p?p.name:'He'});
    else{rv().shield=0;netApply([d.fight]);if(d.social)setSocial(d.social);}
  }).catch(function(e){NET.state='down';console.warn('online:',e.message);say('no_signal');})
  .then(function(){NET.fighting=false;netSync();});
}
function findPlayer(id){var S=NET.social||{};return NET.owed.concat(NET.targets,NET.board||[],S.friends||[],S.asks||[],NET.hits||[],(NET.cartel||{}).people||[],(NET.cartel||{}).asks||[],(NET.look||{}).people||[]).find(function(p){return p.id===id;});}
// Three faces at a time. They stay put until you ask for others or they become off limits
function pickTargets(fresh){
  var owed=NET.owed.map(function(p){return p.id;}),ok=NET.targets.map(function(p){return p.id;}).filter(function(i){return owed.indexOf(i)<0;});
  var keep=fresh?[]:NET.shown.filter(function(i){return ok.indexOf(i)>=0;}),rest=ok.filter(function(i){return keep.indexOf(i)<0;});
  if(fresh)rest.sort(function(a,b){return NET.shown.indexOf(a)-NET.shown.indexOf(b);}); // new faces first
  NET.shown=keep.concat(rest).slice(0,3);
}
function moreTargets(){pickTargets(true);render();netSync();}
setInterval(function(){if(G&&!document.hidden)netSync();},60000);
document.addEventListener('visibilitychange',function(){if(G)netSync();}); // also on the way out, so the last minute is saved too
window.addEventListener('online',function(){netSync();});
