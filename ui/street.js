/* THE STREET: favors between friends, money on somebody's head, and the mail that brings what other people sent, paid or took for you. */
NET.hits=null;
function code16(){return hex(12);}
// Paying other people. The money leaves first and the payment carries a one-time code, so a lost connection can neither lose it nor pay twice.
function payOp(o){o.code=code16();o.cost=o.cost||{};G.cash-=o.cost.cash||0;Object.keys(o.cost.gear||{}).forEach(function(k){G.inv[k]-=o.cost.gear[k];if(!(G.inv[k]>0))delete G.inv[k];});(G.ops=G.ops||[]).push(o);save();updateBar();return sendOp(o);}
function sendOp(o){
  var was=G,i=netId(),done=function(d){if(G!==was)return d;G.ops=(G.ops||[]).filter(function(z){return z.code!==o.code;});
    if(d.why){G.cash+=o.cost.cash||0;Object.keys(o.cost.gear||{}).forEach(function(k){G.inv[k]=(G.inv[k]||0)+o.cost.gear[k];});}save();updateBar();return d;};
  return (o.rpc==='gang'?netPost('dw_gang',{p_id:i.id,p_secret:i.secret,p_what:o.what,p_target:String(o.target||''),p_x:o.x||{},p_code:o.code}).then(function(d){setGang(d);if(d.social)setSocial(d.social);return d;})
    :crewCall(o.what,o.target,o.x+':'+o.code)).then(done);}
function flushOps(){(G.ops||[]).slice().forEach(function(o){sendOp(o).catch(function(){});});}
function lateOp(e){console.warn('street:',e.message);toast('No signal. It goes out when you\'re back.');}

/* the mail: things that already happened, applied once and told in one window */
var MAIL={
  bounty:function(g){G.cash+=+g.x;return ['money','Bounty on '+g.who,'+'+fmt(+g.x)];},
  done:function(g){return ['brass_knuckles',g.x+' got what you paid for','by '+g.who];},
  refund:function(g){G.cash+=+g.x;return ['money','Nobody took your contract','+'+fmt(+g.x)];},
  payday:function(g){G.cash+=+g.x;return ['money','Payday from '+g.who,'+'+fmt(+g.x)];},
  led:function(g){G.cash+=+g.x;grantBaseInfluence(5);gainXP(Math.round(0.03*dayXP(G.level)));return ['money','Your cut for leading the hit','+'+fmt(+g.x)];},
  spoils:function(g){G.cash+=+g.x;grantBaseInfluence(2);gainXP(Math.round(0.01*dayXP(G.level)));return ['money',g.who+' led a cartel hit','+'+fmt(+g.x)];},
  help:function(g){if(g.x==='thug'){if(G.crew<crewCap()){G.crew++;G.crewRoster.thug=(G.crewRoster.thug||0)+1;}else G.cash+=500;return ['thug',g.who+' sent you a man','+1 crew'];}
    var it=ITEMS.find(function(i){return i.id===g.x;});if(!it)return ['money',g.who+' tried to help',''];G.inv[g.x]=(G.inv[g.x]||0)+1;return [g.x,g.who+' came through','+1 '+it.name];}};
function openMail(d){
  var m=d.gifts.filter(function(g){return MAIL[g.kind];});if(!m.length)return;d.gifts=d.gifts.filter(function(g){return !MAIL[g.kind];});
  G.giftsGot=(G.giftsGot||[]).concat(m.map(function(g){return g.id;})).slice(-300);var rows=m.map(function(g){return MAIL[g.kind](g);});checkMissions();save();updateBar();
  crewCall('took',null,m.map(function(g){return g.id;}).join(',')).catch(function(){});
  rows.forEach(function(r){addLog(r[1]+(r[2]?', '+r[2]:'')+'.');});
  showModal('Mail Call','',[{label:'Good People',cls:'p'}],{out:'win',story:m.length>1?'A few things came in while you were busy.':'Something came in while you were busy.',stats:'<div class="opened">'+rows.slice(0,8).map(function(r){return '<div class="mrow">'+clean(r[0],40)+'<span><b>'+r[1]+'</b><small>'+r[2]+'</small></span></div>';}).join('')+(rows.length>8?'<p>And '+(rows.length-8)+' more.</p>':'')+'</div>'});}

/* favors: you're one or two small things short, and your friends have a garage */
function favorName(id,n){if(id==='thug')return n===1?'a man':n+' men';var i=ITEMS.find(function(x){return x.id===id;}),t=i?i.name:id;return n===1?(/^[aeiou]/i.test(t)?'an ':'a ')+t:n+' '+t+(/s$/.test(t)?'':'s');}
function favorFor(items,crew){
  var miss=Object.keys(items||{}).filter(function(k){return (G.inv[k]||0)<items[k];}).map(function(k){return [k,items[k]-(G.inv[k]||0)];});if(crew&&G.crew<crew)miss.push(['thug',crew-G.crew]);
  if(!miss.length||miss.length>2)return null;var cap=Math.max(6000,0.02*dayCash());
  return miss.every(function(m){if(m[0]==='thug')return m[1]<=2&&G.crew+m[1]<=crewCap();var i=ITEMS.find(function(x){return x.id===m[0];});return i&&m[1]<=5&&(i.base||i.cost)<=cap;})?miss:null;}
function helpBtn(items,crew){
  var S=NET.social;if(!S||!S.asked4||!S.friends.length||tutShow())return '';var m=favorFor(items,crew);if(!m)return '';
  return m.map(function(x){var o=S.asked4.find(function(a){return a.item===x[0];});
    return o?'<p class="asked1">Asked your people for '+favorName(x[0],o.need)+'. '+(o.got?o.got+' so far.':'Nobody yet.')+'</p>':S.askleft?'<button class="btn sm askb" onclick="event.stopPropagation();askFavor(\''+x[0]+'\','+x[1]+')">Ask your people for '+favorName(x[0],x[1])+'</button>':'';}).join('');}
function askFavor(id,n){crewDo('ask',null,id+':'+n).then(function(d){if(d&&!d.why)toast('Word is out: you need '+favorName(id,n));});}
function doFavor(hid,from){var h=NET.social.help.find(function(x){return x.id===hid;});crewDo('help',from,String(hid)).then(function(d){if(!d||d.why)return;var i=Math.max(2,Math.round(0.002*totalInfluence()));grantBaseInfluence(i);gainXP(Math.round(0.004*dayXP(G.level)));addLog('Helped '+h.who+' out. (+'+i+' inf)');save();updateBar();toast(h.who+' owes you one. +'+i+' inf');});}
function helpRows(){var S=NET.social;if(!S.help)return '';
  return S.help.slice(0,6).map(function(h){return '<div class="askrow" id="help-'+h.id+'"><u class="egof">'+egoArt(ego(h.ego)?h.ego:'rookie')+'</u><span><b>'+h.who+' is short</b><small>Needs '+favorName(h.item,h.need-h.got)+'. It costs you nothing.</small></span>'+(S.helpleft?'<button class="btn sm s" onclick="doFavor('+h.id+',\''+h.from+'\')">Hand one over</button>':'')+'</div>';}).join('')+
    S.asked4.map(function(a){return '<div class="note">You asked for '+favorName(a.item,a.need)+'. '+(a.got?a.got+' came in so far.':'Nobody answered yet.')+'</div>';}).join('');}

/* money on somebody's head */
function hitRange(p){var lo=100*p.level*p.level,hi=Math.min(Math.floor(G.cash),5000*Math.min(60,G.level)*Math.min(60,G.level));return [lo,hi];}
function slide(id,lo,hi,val){return '<div class="mv one"><input type="range" id="'+id+'" min="0" max="1000" value="'+val+'" data-lo="'+lo+'" data-hi="'+hi+'" oninput="slideSee(this)" aria-label="Amount"><b class="sum"></b></div>';}
function slideVal(e){var lo=+e.getAttribute('data-lo'),hi=+e.getAttribute('data-hi'),k=e.value/1000,v=lo+(hi-lo)*k*k,step=Math.pow(10,Math.max(0,Math.floor(Math.log10(Math.max(1,v)))-1));return k>=1?hi:k<=0?lo:Math.max(lo,Math.round(v/step)*step);}
function slideSee(e){e.nextElementSibling.textContent=fmt(slideVal(e));if(window.onSlide)onSlide(e);}
function postHit(id){var p=findPlayer(id),r=hitRange(p);if(r[1]<r[0]){say('broke',{x:fmt(r[0])});return;}
  showModal('Wanted','',[{label:'Put it on his head',cls:'d',cb:function(){var v=HITSUM;payOp({rpc:'crew',what:'hit',target:id,x:String(v),cost:{cash:v}}).then(function(d){if(d.why)say('why_'+d.why,{n:p.name});else{addLog('Put '+fmt(v)+' on '+p.name+'\'s head.');toast(fmt(v)+' on '+p.name+'\'s head');netSync();}}).catch(lateOp);}},{label:'Let It Go'}],
    {out:'win',story:'Whoever robs '+p.name+' first gets the money. He\'ll know there\'s a price on him, but never who paid. If nobody takes the job in three days, you get it back.',stats:'<div class="wantp"><div class="egof">'+egoArt(faceOf(p))+'</div></div>'+slide('hitSum',r[0],r[1],300)});
  var e=document.getElementById('hitSum');window.onSlide=function(x){if(x.id==='hitSum')HITSUM=slideVal(x);};slideSee(e);}
var HITSUM=0;
function wantedBlock(){
  if(!NET.hits)return '';var me=NET.me&&NET.me.bounty,l=NET.hits.filter(function(p){return p.id!==netId().id;}),h='<div class="stitle">Wanted</div>';
  if(me)h+='<div class="note bad1">Somebody put '+fmt(me)+' on your head. Sleep in armor.</div>';
  if(!l.length)return h+'<div class="note">No contracts right now. Open anybody\'s profile to put money on his head.</div>';
  return h+'<div class="wanted">'+l.map(function(p){var mine=(NET.social&&NET.social.myhits||[]).filter(function(x){return x.target===p.id;}).reduce(function(a,x){return a+x.amount;},0),pay=p.bounty-mine;
    return '<div class="want" id="w-'+p.id+'"><div class="egof" onclick="openProfile(\''+p.id+'\')">'+egoArt(faceOf(p))+'</div><b>'+p.name+'</b><strong>'+bigCash(p.bounty)+'</strong>'+versus('power',totalPower(),'defense',p.defense,'Him','',1)+
      (p.block?'<small>'+WHY[p.block]+'</small>':pay>0?'<button class="btn sm d" onclick="attackPlayer(\''+p.id+'\')">Take the job</button>':'<small>Your own contract</small>')+'</div>';}).join('')+'</div>';}
var _gX=guides;guides=function(){var g=_gX();if(tutShow())return g;var S=NET.social,up=[];
  if(S&&S.help&&S.help.length&&S.helpleft)up.push({tab:'crew',text:S.help[0].who+' needs '+favorName(S.help[0].item,1)+'. Help out',loud:true,find:function(){return document.querySelector('#help-'+S.help[0].id+' .btn');}});
  return up.concat(g);};
