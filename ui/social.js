/* YOUR PEOPLE: friends on the crew page. No level needed, no power added. Up to 3 gifts a day to each friend.
   The server (dw_crew in server/setup.sql) keeps the friendships and the limits. Gifts cost the giver nothing and grow with the level of whoever opens them. */
NET.social=null;
var GIFTS={cash:['money','Envelope','Cash'],dope:['weed','Brown bag','Dope'],gear:['pistol','Toolbox','A gun or armor'],soup:['clinic','Soup','Heals his crew'],word:['inf','Good word','Influence and XP'],pack:['money','Care package','Cash, XP and a surprise']};
function setSocial(d){NET.social=d;palRoom(d.friends);G.giftsGot=G.giftsGot||[];
  var old=d.gifts.filter(function(g){return G.giftsGot.indexOf(g.id)>=0;});d.gifts=d.gifts.filter(function(g){return old.indexOf(g)<0;});
  if(old.length)crewCall('took',null,old.map(function(g){return g.id;}).join(',')).catch(function(){}); // already opened, the server just didn't hear about it
  openMail(d);useInvite();}
function crewCall(what,target,x){var i=netId();return netPost('dw_crew',{p_id:i.id,p_secret:i.secret,p_what:what,p_target:target,p_x:x||''}).then(function(d){
  var got=G.giftsGot||[];d.gifts=d.gifts.filter(function(g){return got.indexOf(g.id)<0;});setSocial(d);updateBar();if(!modalOpen())render();return d;});}
function crewDo(what,id,x){var p=findPlayer(id),n=p?p.name:'He';return crewCall(what,id,x).then(function(d){if(d.why)say('why_'+d.why,{n:n});return d;}).catch(function(e){console.warn('friends:',e.message);say('no_signal');});}
function isPal(id){return !!NET.social&&NET.social.friends.some(function(p){return p.id===id;});}

/* gifts */
function giftTo(id){var p=findPlayer(id);if(!p)return;if(!p.left){say('why_three',{n:p.name});return;}
  showModal('For '+p.name,'',[{label:'Not Now'}],{stats:'<div class="gpick">'+Object.keys(GIFTS).filter(function(k){return NET.social.help||k!=='word'&&k!=='pack';}).map(function(k){var g=GIFTS[k];return '<button onclick="sendGift(\''+id+'\',\''+k+'\')">'+giftPic(k,54)+'<b>'+g[1]+'</b><small>'+g[2]+'</small></button>';}).join('')+'</div><p class="gnote">It costs you nothing. '+p.left+' left for '+p.name+' today. When you both send, each gift is worth half as much again.</p>',out:'win'});}
function giftPic(k,px){return own('gift_'+k,px)||(k==='soup'?icon('clinic',px):getSprite(GIFTS[k][0],px).replace(/ data-tip="[^"]*"/g,''));}
function sendGift(id,k){document.getElementById('mwrap').classList.remove('open');var p=findPlayer(id);crewDo('gift',id,k).then(function(d){if(!d||d.why)return;addLog('Sent '+p.name+' a gift.');toast(GIFTS[k][1]+' sent to '+p.name);});}
function toast(t){fx('sent',t,1700);}
function openGift(gid){
  var g=NET.social&&NET.social.gifts.find(function(x){return x.id===gid;});if(!g||(G.giftsGot||[]).indexOf(gid)>=0)return;
  resolve({art:egoStand(ego(g.ego)?g.ego:'rookie',String(g.who).replace(/[<&>"]/g,'')),name:g.who},function(){
    var L=G.level,x='',cash=Math.round(Math.max(250*L,0.012*dayCash())/50)*50;
    var pal=findPlayer(g.from),up=pal&&pal.left<3?1.5:1;cash=Math.round(cash*up/50)*50; // you sent him something today too: half as much again
    if(g.kind==='cash')G.cash+=cash;
    else if(g.kind==='welcome'){G.cash+=2000+cash;}
    else if(g.kind==='dope'){var room=Math.max(0,totalStorage()-dopeHeld()),n=Math.min(room,8+2*L);if(n)G.dope.weed=(G.dope.weed||0)+n;if(n<8+2*L)G.cash+=(8+2*L-n)*40;}
    else if(g.kind==='gear'){var pool=ITEMS.filter(function(i){return (i.cat==='weapon'||i.cat==='armor')&&i.lvl<=L;}).slice(),cap=Math.max(5000,0.03*dayCash()),ok=pool.filter(function(i){return (i.base||i.cost)<=cap;}).sort(function(a,b){return (b.base||b.cost)-(a.base||a.cost);}).slice(0,5),it=pick(ok);G.inv[it.id]=(G.inv[it.id]||0)+1;x=it.name;}
    else if(g.kind==='word'){grantBaseInfluence(Math.max(3,Math.round(up*Math.max(4,0.004*totalInfluence()))));gainXP(Math.round(up*0.006*dayXP(L)));}
    else if(g.kind==='pack'){G.cash+=Math.round(cash*0.5/50)*50;gainXP(Math.round(up*0.006*dayXP(L)));var small=ITEMS.filter(function(i){return i.lvl<=Math.min(L,8)&&(i.base||i.cost)<=Math.max(3000,0.01*dayCash())&&!i.consumable;}),z=pick(small);G.inv[z.id]=(G.inv[z.id]||0)+1;x=z.name;}
    else{(G.hurt||[]).forEach(function(h){h[1]=0;});healCrew();gainXP(Math.round(0.01*dayXP(L)));}
    G.giftsGot=(G.giftsGot||[]).concat(gid).slice(-300);NET.social.gifts=NET.social.gifts.filter(function(z){return z.id!==gid;});
    addLog('Opened a gift from '+g.who+'.');save();say('gift_'+g.kind,{n:g.who,x:x},'p');
    crewCall('took',null,String(gid)).catch(function(){}); // kept here first, so a lost connection can never open it twice
  },{quiet:true,btns:function(){var p=findPlayer(g.from);return isPal(g.from)&&p&&p.left?[{label:'Send something back',cb:function(){giftTo(g.from);}}]:[];}});}
['cash','dope','gear','soup','welcome','word','pack'].forEach(function(k){OUT_SAY['gift_'+k]=['GIFT','win'];});

/* the crew page */
function peopleBlock(){
  if(!NET.on)return '';var S=NET.social,h='<div class="stitle">Your people</div>';
  if(!S)return h+(NET.state==='down'?'<div class="note">No signal. Your people are still out there.</div>':'<div class="note">'+(NET.state==='ok'?'Friends switch on once the server is updated.':'Looking for your people...')+'</div>');
  S.gifts.slice(0,6).forEach(function(g){h+='<button class="giftrow" onclick="openGift('+g.id+')"><u class="egof">'+egoArt(ego(g.ego)?g.ego:'rookie')+'</u><span><b>'+g.who+' sent you something</b><small>Tap to open</small></span>'+(g.kind==='welcome'?getSprite('money',38):giftPic(g.kind,38))+'</button>';});
  S.asks.forEach(function(p){h+='<div class="askrow"><u class="egof" onclick="openProfile(\''+p.id+'\')">'+egoArt(faceOf(p))+'</u><span><b>'+p.name+'</b><small>wants to run with you</small></span><button class="btn sm s" onclick="welcomePal(\''+p.id+'\')">Welcome</button><button class="btn sm" onclick="crewDo(\'no\',\''+p.id+'\')">No</button></div>';});
  h+=helpRows();
  h+=S.friends.length?'<div class="pals">'+S.friends.map(function(p){return '<div class="pal" id="pal-'+p.id+'"><button class="egof" onclick="openProfile(\''+p.id+'\')" aria-label="'+p.name+'">'+egoArt(faceOf(p))+(p.ago<180?'<i></i>':'')+'</button><b>'+p.name+'</b><small>Level '+p.level+(carries(p)?'<br>Carries '+fmtN(carries(p)):'')+'</small><button class="btn sm '+(p.left?'s':'')+'" onclick="giftTo(\''+p.id+'\')">'+(p.left?'Gift ('+p.left+')':'Sent 3')+'</button></div>';}).join('')+'</div>':
    '<div class="note">Every friend carries dope for you, more as you both level up. Each one can also send you three gifts a day, up to 30 in all. And when you\'re one pistol short of a job, they can hand you one.</div>';
  if(S.friends.length&&S.got!==undefined)h+='<div class="note">'+(S.got>=30?'You got 30 gifts today. That\'s all your porch can take.':S.got+' of 30 gifts today.')+'</div>';
  return h+'<div class="palb"><button class="btn s" onclick="inviteFriends()">Invite a friend</button><button class="btn" onclick="showTab(\'board\')">Find people</button></div>'+(S.friends.length?'':'<div class="note">When a friend opens your link you\'re together right away, and you both get a welcome gift.</div>');}
var _rcS=renderCrew;renderCrew=function(el){_rcS(el);el.insertAdjacentHTML('afterbegin',peopleBlock());};
var _stS=showTab;showTab=function(t){_stS(t);if(t==='crew')netSync();};
function welcomePal(id){var p=findPlayer(id);crewDo('add',id).then(function(d){if(d&&!d.why&&isPal(id))say('newpal',{n:p?p.name:'He'},'p');});}
// buttons inside a player's profile
function palButtons(p){
  if(!NET.social)return [];if(isPal(p.id)){var q=NET.social.friends.find(function(x){return x.id===p.id;});
    return [{label:q.left?'Send a gift ('+q.left+' left)':'3 gifts sent today',cls:'s',cb:function(){giftTo(p.id);}},{label:'Remove from your people',cb:function(){showModal('Cut '+p.name+' loose?','No more gifts. You can always make up later.',[{label:'Cut Him Loose',cls:'d',cb:function(){crewDo('no',p.id);}},{label:'Keep Him'}]);}}];}
  if(NET.social.asks.some(function(x){return x.id===p.id;}))return [{label:'Welcome to your people',cls:'s',cb:function(){welcomePal(p.id);}}];
  if(NET.social.asked.indexOf(p.id)>=0)return [{label:'Asked. Waiting for an answer'}];
  return [{label:'Add to your people',cls:'s',cb:function(){crewDo('add',p.id).then(function(d){if(d&&!d.why)toast('Asked '+p.name);});}}];}

/* invite links: ?f=<player>.<code> */
(function(){var m=/[?&]f=([0-9a-f-]{36})\.([0-9a-f]{12})/.exec(location.search);if(!m)return;try{localStorage.setItem('dwe_invite',m[1]+'.'+m[2]);history.replaceState(null,'',location.pathname);}catch(e){}})();
var _joining=false;
function useInvite(){var v;try{v=localStorage.getItem('dwe_invite');}catch(e){}if(!v||_joining||!G)return;var a=v.split('.');_joining=true;
  crewCall('join',a[0],a[1]).then(function(d){try{localStorage.removeItem('dwe_invite');}catch(e){}var p=findPlayer(a[0]);if(p&&isPal(a[0]))say('newpal',{n:p.name},'p');}).catch(function(){}).then(function(){_joining=false;});}

/* what needs attention: gifts and requests first, a new Alter Ego right after */
var _gS=guides;guides=function(){var g=_gS();if(tutShow())return g;var S=NET.social,up=[];
  if(S&&S.gifts.length)up.push({tab:'crew',text:S.gifts.length>1?S.gifts.length+' gifts waiting for you':S.gifts[0].who+' sent you a gift',loud:true,find:function(){return document.querySelector('.giftrow');}});
  if(S&&S.asks.length)up.push({tab:'crew',text:S.asks[0].name+' wants to run with you',loud:true,find:function(){return document.querySelector('.askrow .btn');}});
  if(newEgos().length)up.push({tab:'ego',text:'New Alter Ego: '+ego(newEgos()[0]).name,loud:true,go:function(){pickEgo();},find:function(){return null;}});
  var out=up.concat(g);if(S&&!S.friends.length&&G.level>=2)out.push({tab:'crew',text:'Bring a friend. You both get a gift',find:function(){return document.querySelector('.palb .btn');}});
  return out;};
