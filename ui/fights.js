/* FIGHTS SCREEN: rivals with faces, then one big picture card per country. */
var RIVAL_FACES=['thug','dealer','soldier','hitman','captain','underboss']; // swap for real portraits later
var fightPick={}; // country -> chosen stage
function chips(r){
  function c(i,t,k){return '<span class="chip '+(k||'')+'">'+(i?getSprite(i,15):'')+t+'</span>';}
  var h='<div class="chips">';
  if(r.cash)h+=c('money','$'+fmtShort(r.cash).replace('$',''),'cash');
  if(r.xp)h+=c('xp',fmtShort(r.xp)+' XP');
  if(r.inf)h+=c('inf','+'+fmtN(r.inf)+' inf');
  if(r.item){var s=SPECIAL_ITEMS[r.item]||ITEMS.find(function(i){return i.id===r.item;});h+=c(r.item,s?s.name:r.item,'rare');}
  return h+'</div>';
}
rewardIcons=chips;
function oddsBar(p){var k=p>=60?'good':p>=35?'mid':'bad';
  return '<div class="odds '+k+'"><i style="width:'+p+'%"></i></div><div class="oddsT '+k+'">'+p+'% to win</div>';}

renderFights=function(el){
  var h='<div class="stitle">Local crews</div>',r=rv(),n=Date.now(),me=totalPower();
  if(G.level<UNLOCK)h+='<div class="note">Nobody knows your name yet. Hit level '+UNLOCK+' and they\'ll come find you.</div>';
  else{
    h+='<div class="note">'+(n<r.shield?own('shield',26)+'They just hit you, so the streets are giving you '+Math.ceil((r.shield-n)/60000)+' min of peace. Swing first and that\'s over.':'Anybody can run up on you while you sleep. Sleep in armor.')+'</div><div class="rivals">';
    RIVALS.map(function(x,i){return i;}).sort(function(a,b){return (r.grudge[b]?1:0)-(r.grudge[a]?1:0)||a-b;}).forEach(function(i){
      var s=rivalStats(i),rev=!!r.grudge[i],p=Math.round(100*odds(me,s.def)),loot=Math.round(s.stash*TAKE*(rev?2:1));
      h+='<div class="rival'+(rev?' rev':'')+'" id="rival-'+i+'"><div class="face">'+getSprite(RIVAL_FACES[i],84)+'</div><div class="rvb"><b class="rn">'+s.name+'</b>'+
        (rev?'<div class="owes">Robbed you. Payback is double</div>':'')+versus('power',me,'defense',s.def,'Them','',1)+'<div class="oddsT">'+oddsWord(p/100)+'</div>'+'<div class="loot">Carrying '+fmt(loot)+'</div></div>'+
        '<button class="btn '+(rev?'d':'s')+'" onclick="attackRival('+i+')">'+(rev?'Revenge':'Attack')+'</button></div>';});
    h+='</div>';
  }
  h+='<div class="stitle">Territory</div><div class="note">Break the dealers, then the suppliers, then the boss. Bosses fall once and leave a trophy nobody can take from you.</div>';
  el.innerHTML=h;
  var beaten=function(c){return ((G.fightProgress||{})[c]||0)>=3;};
  Object.keys(RIVAL_FIGHTS).sort(function(a,b){return beaten(a)-beaten(b);}).forEach(function(c){
    var P=RIVAL_FIGHTS[c],prog=(G.fightProgress||{})[c]||0,done=prog>=3,i=fightPick[c];
    if(i===undefined||(i>prog&&!done))i=Math.min(prog,2);
    var s=P.stages[i],st=rivalStageState(c,i),co=COUNTRIES.find(function(x){return x.id===c;}),p=Math.round(100*odds(me,s.def)),crewOK=G.crew>=s.reqCrew;
    var steps=['Dealers','Suppliers','Boss'].map(function(t,k){var ok=k<prog||done;
      return '<button class="step'+(k===i?' on':'')+(ok?' ok':'')+'" '+(k>prog&&!done?'disabled':'')+' onclick="fightPick[\''+c+'\']='+k+';render()">'+(ok?'\u2713 ':'')+t+'</button>';}).join('');
    var img=(typeof RIVAL_TIER_BANNERS!=='undefined')&&RIVAL_TIER_BANNERS[c+'_'+s.tier];
    var reward={cash:s.reward.cash,xp:s.reward.xp,inf:s.reward.inf};if(s.tier==='boss')reward.item=P.trophy;
    var b=done?'Conquered':st==='cooldown'?'Back in '+Math.ceil(rivalCooldownLeftMins(c,i)/60)+'h':st==='locked'?'Clear the last stage first':crewOK?'Attack':'Need '+(s.reqCrew-G.crew)+' more crew';
    var d=document.createElement('div');d.className='ladder'+(done?' won':'');d.id='ladder-'+c;
    d.innerHTML='<div class="pic" '+(img?'style="background-image:url('+img+')"':'')+'><div class="pt"><span>'+co.flag+' '+P.faction+'</span><b>'+s.name+'</b></div></div>'+
      '<div class="steps">'+steps+'</div><div class="lb"><p class="st">'+s.story+'</p>'+(done?'':versus('power',me,'defense',s.def,s.name)+'<div class="oddsT">'+oddsWord(p/100)+'</div>'+
      needs([need('crew','Crew',G.crew,s.reqCrew,'getMan()')])+chips(reward))+
      '<button class="btn go '+(crewOK&&p>=50?'s':'d')+'" '+(done||st!=='available'?'disabled':'')+' onclick="triggerRivalFight(\''+c+'\','+i+')">'+b+'</button></div>';
    el.appendChild(d);
  });
};
