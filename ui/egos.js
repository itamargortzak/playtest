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
  got.forEach(function(e){G.egos[e.id]=1;addLog('New Alter Ego: '+e.name+'.');});save();
  var e=got[got.length-1],l=pick(VOICE.egonew),more=got.length>1?' You also earned '+got.slice(0,-1).map(function(x){return x.name;}).join(', ')+'.':'';
  showModal(fill(l[0],{n:e.name}),fill(l[1],{n:e.name})+more,[{label:l[2],cls:''},{label:'Become '+e.name,cls:'p',cb:function(){beEgo(e.id);}}].reverse(),{art:'<div class="egobig">'+egoArt(e.id)+'</div>',out:'win'});}
function beEgo(id){G.ego=id;save();render();updateBar();if(NET.on)netSync();}
function tapEgo(id){
  var e=ego(id),h=e.how,b=[],mine=owned(e),pic_={art:'<div class="egobig">'+egoArt(id)+'</div>',out:'win'};
  if(mine){if(myEgo()===id)return;beEgo(id);return;}
  if(!h.cost){showModal(e.name,'You can\'t buy this one. '+howTo(e)+', and it\'s yours for good.',[{label:'On It',cls:'p'}],pic_);return;}
  if(G.level<h.lvl){showModal(e.name,'Come back at level '+h.lvl+'. Right now it would look like a costume.',[{label:'Ouch'}],pic_);return;}
  if(G.cash<h.cost){say('broke',{x:fmt(h.cost)});return;}
  showModal('Become '+e.name+'?',e.line+' It costs '+fmt(h.cost)+' and jail can\'t take it.',[{label:'Pay '+fmt(h.cost),cls:'p',cb:function(){if(G.cash<h.cost)return;G.cash-=h.cost;G.egos=G.egos||{};G.egos[id]=1;addLog('Became '+e.name+' for '+fmt(h.cost)+'.');beEgo(id);}},{label:'Not Now'}],pic_);}
function renderEgos(el){
  var card=function(e){var m=owned(e),on=myEgo()===e.id;
    return '<button class="egoc'+(on?' on':m?'':' no')+'" id="ego-'+e.id+'" onclick="tapEgo(\''+e.id+'\')"><div class="egof">'+egoArt(e.id)+'</div><b>'+e.name+'</b><small>'+(on?'This is you':m?'Tap to become':howTo(e))+'</small></button>';};
  var g=function(t,l){return l.length?'<div class="stitle">'+t+'</div><div class="egos">'+l.map(card).join('')+'</div>':'';};
  var me=ego(myEgo());
  el.innerHTML='<div class="stitle">Alter ego</div><div class="egome"><div class="egof">'+egoArt(me.id)+'</div><div><b>'+me.name+'</b><p>'+me.line+'</p><button class="btn sm" onclick="showMe()">See your profile</button></div></div>'+
    '<div class="note">This is who people see on the scoreboard and when you kick their door in. Looks only. The best ones can\'t be bought.</div>'+
    g('Yours',EGOS.filter(owned))+g('Earn it',EGOS.filter(function(e){return !owned(e)&&!e.how.cost;}))+g('Buy it',EGOS.filter(function(e){return !owned(e)&&e.how.cost;}));}

/* ── profiles ── */
function gearNow(){var o={};Object.keys(G.inv).forEach(function(k){if(G.inv[k]>0)o[k]=G.inv[k];});return o;}
function wall(gear){
  var grid=function(t,ids,sp){return ids.length?'<div class="ptl">'+t+'</div><div class="pgrid">'+ids.map(function(i){return '<div class="pit'+(sp?' sp':'')+'" data-tip="'+itemTooltip(i,gear[i])+'">'+getSprite(i,44).replace(/ data-tip="[^"]*"/g,'')+(gear[i]>1?'<em>'+fmtShort(gear[i]).replace('$','')+'</em>':'')+'</div>';}).join('')+'</div>':'';};
  var of=function(c){return ITEMS.filter(function(i){return c.indexOf(i.cat)>=0&&gear[i.id]>0;}).reverse().map(function(i){return i.id;});},all=Object.keys(SPECIAL_ITEMS),tr=Object.keys(SPECIAL_ITEMS).filter(function(k){return gear[k]>0;});
  return (tr.length?grid('Trophies, '+tr.length+' of '+all.length,tr,true):'<div class="ptl">No trophies yet</div>')+grid('Rides',of(['vehicle']))+grid('Guns and armor',of(['weapon','armor']))+grid('Property',of(['asset','storage','special']));}
function profileBody(p,gear,extra){
  var s=function(l,v){return '<div><span>'+l+'</span><b>'+v+'</b></div>';};
  return '<div class="phead"><div class="egof">'+egoArt(p.ego)+'</div><div><small>'+(ego(p.ego)||EGOS[0]).name+'</small><b>'+p.title+'</b><span>Level '+p.level+(p.cartel?'<br>'+p.cartel:'')+(p.ago===undefined?'':'<br>'+ago(p.ago))+'</span></div></div>'+(extra||'')+
    '<div id="pwall">'+(gear?wall(gear):'<div class="ptl">Looking through his windows...</div>')+'</div>'+
    '<div class="ptl">The numbers</div><div class="pst">'+s('Power',fmtN(p.power))+s('Defense',fmtN(p.defense))+s('Influence',fmtN(p.influence))+s('Crew',fmtN(p.crew))+s('Bosses',p.bosses+' of 6')+(p.wins===undefined?'':s('Robbed',p.wins+' of '+(p.wins+p.losses))+s('Times robbed',p.robbed)+s('Score',fmtN(p.score)))+'</div>';}
function showMe(){var p=NET.on&&NET.board&&findPlayer(netId().id),x=Object.assign({},p||{},netStats());delete x.ago;showModal(G.name,'',[{label:'Looking Good',cls:'p'}],{stats:profileBody(x,gearNow()),out:'win'});}
openProfile=function(id){
  var p=findPlayer(id);if(!p)return;if(id===netId().id)return showMe();
  var x=(p.block?'<div class="note" style="text-align:center">'+WHY[p.block]+'</div>':(p.owes?'<div class="owes" style="text-align:center">Robbed you. Payback is double</div>':'')+oddsBar(Math.round(100*odds(totalPower(),p.defense)))),b=[];
  if(!p.block)b.push({label:p.owes?'Revenge':'Attack',cls:p.owes?'d':'s',cb:function(){attackPlayer(id);}});b.push({label:'Leave It'});
  showModal(p.name,'',b,{stats:profileBody(p,null,x),out:'win'});
  var put=function(h){var e=document.getElementById('pwall');if(e&&modalOpen()&&document.getElementById('mT').textContent===p.name)e.innerHTML=h;};
  netPost('dw_look',{p_target:id}).then(function(g){put(wall(g&&typeof g==='object'?g:{}));}).catch(function(e){put('<div class="ptl">'+(/PGRST202/.test(e.message)?'His gear shows up here once the server is updated.':'Curtains closed. Try again in a bit.')+'</div>');});};
var _nsE=netStats;netStats=function(){var s=_nsE();s.ego=myEgo();s.gear=gearNow();return s;};
// faces everywhere
function faceOf(p){return ego(p.ego)?p.ego:EGOS[parseInt(p.id.slice(0,4),16)%4].id;}

var _rE=render;render=function(){if(G&&currentTab==='ego'){renderEgos(document.getElementById('main'));checkEgos();return;}var x=_rE.apply(this,arguments);checkEgos();return x;};
var _rhE=renderHome;renderHome=function(el){_rhE(el);var l=el.querySelector('.hero .line');if(!l)return;var p=l.querySelector('p');if(p)p.remove();
  l.insertAdjacentHTML('afterbegin','<button class="mem me" onclick="navTo(\'ego\')" aria-label="Your Alter Ego">'+egoArt(myEgo())+'</button>');};
var _ubE=updateBar;updateBar=function(){var r=_ubE.apply(this,arguments);var e=document.getElementById('whoEgo');if(G&&e&&e.getAttribute('data-e')!==myEgo()){e.setAttribute('data-e',myEgo());e.innerHTML=egoArt(myEgo());}return r;};
