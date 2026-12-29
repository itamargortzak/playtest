/* ALTER EGO screen, and player profiles built around it: the character, the trophy wall, the gear, then the numbers */
function ego(id){return EGOS.find(function(e){return e.id===id;});}
function myEgo(){return G&&ego(G.ego)?G.ego:'rookie';}
function owned(e){return !!(e.how.free||(G.egos||{})[e.id]);}
var BOSS_CROP={japan:['rf_japan_3',50,0],netherlands:['rf_neth_3',50,0],egypt:['rf_egypt_3',51,0],india:['rf_india_3',50,67],venezuela:['rf_venz_3',50,0]}; // close-ups from the boss scenes, until the sharp portraits arrive
function egoArt(id){ // fills whatever box it sits in
  var e=ego(id)||EGOS[0],p=pic('ego_'+e.id),b=e.how.boss&&BOSS_CROP[e.how.boss];
  if(p)return '<img class="ego" src="'+p+'" alt="">';
  if(b&&SCENE_IMAGES[b[0]])return '<span class="ego" style="background-image:url('+SCENE_IMAGES[b[0]]+');background-size:auto 143%;background-position:'+b[1]+'% '+b[2]+'%"></span>';
  if(e.stand){var s=ICON_DATA[e.stand]||ICON_PNGS[e.stand];if(s)return '<img class="ego" src="'+s+'" alt="">';}
  return '<svg class="ego" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 12c-8 0-12 6-12 13 0 5 2 9 5 12-1 4-15 6-17 27h48c-2-21-16-23-17-27 3-3 5-7 5-12 0-7-4-13-12-13z" fill="#0c0d12" stroke="#4ade80" stroke-width="1" stroke-opacity=".65"/></svg>';}
function howTo(e){var h=e.how;return h.cost?fmt(h.cost)+(G.level<h.lvl?', from level '+h.lvl:''):h.boss?'Beat '+RIVAL_FIGHTS[h.boss].stages[2].name:h.need||'';}
function checkEgos(){if(!G||RUN||modalOpen())return;checkMissions();G.egos=G.egos||{};
  var got=EGOS.filter(function(e){var h=e.how;return !G.egos[e.id]&&(h.boss?(G.fightProgress||{})[h.boss]>=3:h.test&&h.test());});if(!got.length)return;
  G.egoNew=G.egoNew||{};got.forEach(function(e){G.egos[e.id]=1;G.egoNew[e.id]=1;addLog('New Alter Ego: '+e.name+'.');});save();updateBar();} // the profile picture flashes until you look
function newEgos(){return Object.keys((G&&G.egoNew)||{});}
function beEgo(id){G.ego=id;save();render();updateBar();if(NET.on)netSync();}
// The picker opens from any picture of you. One tap to look, one tap to become.
var PICK=null;
function pickEgo(id){PICK=id||newEgos()[0]||myEgo();showModal('Alter Ego','',[{label:'Done',cls:'p'}],{stats:'<div id="egoPick">'+egoPickBody()+'</div>',out:'win'});}
function lookEgo(id){PICK=id;var e=document.getElementById('egoPick'),y=e.querySelector('.epg').scrollTop;e.innerHTML=egoPickBody();e.querySelector('.epg').scrollTop=y;}
function egoPickBody(){
  var e=ego(PICK),h=e.how,m=owned(e),on=myEgo()===e.id,b='';if(G.egoNew&&G.egoNew[e.id]){delete G.egoNew[e.id];save();updateBar();}
  if(on)b='<em>This is you</em>';else if(m)b='<button class="btn sm p" onclick="beEgo(\''+e.id+'\');lookEgo(\''+e.id+'\')">Become</button>';
  else if(!h.cost)b='<em class="no">'+howTo(e)+'</em>';else if(G.level<h.lvl)b='<em class="no">Level '+h.lvl+', '+fmt(h.cost)+'</em>';
  else b='<button class="btn sm p" '+(G.cash<h.cost?'disabled':'')+' onclick="buyEgo(\''+e.id+'\')">'+fmt(h.cost)+'</button>';
  var cell=function(x){var o=owned(x);return '<button class="epc'+(x.id===PICK?' on':'')+(o?'':' no')+(G.egoNew&&G.egoNew[x.id]?' new':'')+'" onclick="lookEgo(\''+x.id+'\')" aria-label="'+x.name+'">'+egoArt(x.id)+(myEgo()===x.id?'<i>\u2713</i>':'')+'</button>';};
  return '<div class="epTop"><div class="egof">'+egoArt(e.id)+'</div><div><b>'+e.name+'</b><p>'+e.line+'</p>'+b+'</div></div><div class="epg">'+EGOS.filter(owned).concat(EGOS.filter(function(x){return !owned(x);})).map(cell).join('')+'</div>'+
    '<button class="btn sm" style="width:100%;margin-top:8px" onclick="document.getElementById(\'mwrap\').classList.remove(\'open\');showMe()">See your profile</button>';}
function buyEgo(id){var h=ego(id).how;if(owned(ego(id))||!h.cost||G.level<h.lvl||G.cash<h.cost)return;G.cash-=h.cost;G.egos=G.egos||{};G.egos[id]=1;addLog('Became '+ego(id).name+' for '+fmt(h.cost)+'.');beEgo(id);lookEgo(id);}

/* ── profiles ── */
function gearNow(){var o={};Object.keys(G.inv).forEach(function(k){if(G.inv[k]>0)o[k]=G.inv[k];});return o;}
function wall(gear){
  var grid=function(t,ids,sp){return ids.length?'<div class="ptl">'+t+'</div><div class="pgrid">'+ids.map(function(i){return '<div class="pit'+(sp?' sp':'')+'" data-tip="'+itemTooltip(i,gear[i])+'">'+getSprite(i,44).replace(/ data-tip="[^"]*"/g,'')+(gear[i]>1?'<em>'+fmtShort(gear[i]).replace('$','')+'</em>':'')+'</div>';}).join('')+'</div>':'';};
  var of=function(c){return ITEMS.filter(function(i){return c.indexOf(i.cat)>=0&&gear[i.id]>0;}).reverse().map(function(i){return i.id;});},all=Object.keys(SPECIAL_ITEMS),tr=Object.keys(SPECIAL_ITEMS).filter(function(k){return gear[k]>0;});
  return (tr.length?grid('Trophies, '+tr.length+' of '+all.length,tr,true):'<div class="ptl">No trophies yet</div>')+grid('Rides',of(['vehicle']))+grid('Guns and armor',of(['weapon','armor']))+grid('Property',of(['asset','storage','special']));}
function profileBody(p,gear,extra){
  var s=function(l,v){return '<div><span>'+l+'</span><b>'+v+'</b></div>';};
  return '<div class="phead"><div class="egof">'+egoArt(p.ego)+'</div><div><small>'+(ego(p.ego)||EGOS[0]).name+'</small><b>'+p.title+'</b><span>Level '+p.level+(p.cartel?'<br>'+p.cartel:'')+(p.ago===undefined?'':'<br>'+ago(p.ago))+'</span>'+(p.money===undefined?'':'<strong class="stack">'+bigCash(p.money)+'</strong>')+'</div></div>'+(extra||'')+
    '<div id="pwall">'+(gear?wall(gear):'<div class="ptl">Looking through his windows...</div>')+'</div>'+
    '<div class="ptl">The numbers</div><div class="pst">'+s('Power',fmtN(p.power))+s('Defense',fmtN(p.defense))+(p.guard||p.id===netId().id&&NET.on?s('Protection',fmtN(p.guard||myGuard())):'')+s('Influence',fmtN(p.influence))+s('Crew',fmtN(p.crew))+s('Bosses',p.bosses+' of 6')+(p.wins===undefined?'':s('Robbed',p.wins+' of '+(p.wins+p.losses))+s('Times robbed',p.robbed)+s('Score',fmtN(p.score)))+'</div>';}
function showMe(){var p=NET.on&&NET.board&&findPlayer(netId().id),x=Object.assign({},p||{},netStats());delete x.ago;showModal(G.name,'',[{label:'Looking Good',cls:'p'}],{stats:profileBody(x,gearNow()),out:'win'});}
openProfile=function(id){
  var p=findPlayer(id);if(!p)return;if(id===netId().id)return showMe();
  var x=(p.bounty?'<div class="owes" style="text-align:center;color:#ffd166">'+fmt(p.bounty)+' on his head</div>':'')+(p.block?'<div class="note" style="text-align:center">'+WHY[p.block]+'</div>':(p.owes?'<div class="owes" style="text-align:center">Robbed you. Payback is double</div>':'')+vsMan(p,p.name)),b=[];
  if(!p.block)b.push({label:p.owes?'Revenge':'Attack',cls:p.owes?'d':'s',cb:function(){attackPlayer(id);}});palButtons(p).forEach(function(z){b.push(z);});if(NET.hits&&p.level>=5&&G.level>=5)b.push({label:'Put money on his head',cb:function(){postHit(id);}});if(p.cid&&NET.cartels)b.push({label:'See his cartel',cb:function(){openGang(p.cid);}});b.push({label:'Leave It'});
  showModal(p.name,'',b,{stats:profileBody(p,null,x),out:'win'});
  var put=function(h){var e=document.getElementById('pwall');if(e&&modalOpen()&&document.getElementById('mT').textContent===p.name)e.innerHTML=h;};
  netPost('dw_look',{p_target:id}).then(function(g){put(wall(g&&typeof g==='object'?g:{}));}).catch(function(e){put('<div class="ptl">'+(/PGRST202/.test(e.message)?'His gear shows up here once the server is updated.':'Curtains closed. Try again in a bit.')+'</div>');});};
var _nsE=netStats;netStats=function(){var s=_nsE();s.ego=myEgo();s.money=Math.max(0,Math.floor(G.cash+(G.bank||0)));s.gear=gearNow();return s;};
// faces everywhere
function faceOf(p){return ego(p.ego)?p.ego:EGOS[parseInt(p.id.slice(0,4),16)%4].id;}

var _rE=render;render=function(){var x=_rE.apply(this,arguments);checkEgos();return x;};
var _rhE=renderHome;renderHome=function(el){_rhE(el);var l=el.querySelector('.hero .line');if(!l)return;var p=l.querySelector('p');if(p)p.remove();
  l.insertAdjacentHTML('afterbegin','<button class="mem me" onclick="pickEgo()" aria-label="Change your Alter Ego">'+egoArt(myEgo())+'</button>');};
var _ubE=updateBar;updateBar=function(){var r=_ubE.apply(this,arguments);if(!G)return r;
  ['whoEgo','meBtn'].forEach(function(id){var e=document.getElementById(id);if(e&&e.getAttribute('data-e')!==myEgo()){e.setAttribute('data-e',myEgo());e.innerHTML=egoArt(myEgo());}if(e)e.classList.toggle('new',newEgos().length>0);});
  var c=document.getElementById('qC');var n=fmt(G.cash).length;c.classList.toggle('long',n>10&&n<13);c.classList.toggle('xlong',n>12);return r;};
