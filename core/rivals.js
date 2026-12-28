/* COMPUTER RIVALS: a stand-in for real players. Loaded after balance.js. */
var RIVALS=[['Vinnie Two-Phones',0.4],['Papa Ortega',0.6],['The Dutchman',0.8],['Kenji K.',1],['Sweet Lou',1.3],['Nico Glass',1.7]];
var UNLOCK=5, SHIELD=4*HOUR, AWAY=0.5*HOUR, TAKE=0.10;
function rv(){return G.rivals||(G.rivals={seen:Date.now(),shield:0,grudge:{},hits:{},safe:{}});}
function rivalStats(i){var L=Math.max(UNLOCK,G.level),m=RIVALS[i][1];
  return {name:RIVALS[i][0],lvl:L,atk:Math.round(curve(RIVAL_ATK,L)*m),def:Math.round(curve(RIVAL_DEF,L)*m),stash:Math.round(2000*L*L*RIVALS[i][1])};}

// Offline attacks: one chance per 4h away, at most 3; a successful hit starts a shield
function rivalsTick(){
  var r=rv(),n=Date.now(),from=r.seen;r.seen=n;
  if(G.level<UNLOCK||n-from<AWAY){save();return;}
  var tries=Math.min(3,Math.max(1,Math.floor((n-from)/SHIELD))),lines=[],cash=0;
  for(var k=0;k<tries;k++){
    var at=from+(n-from)*(k+1)/(tries+1); if(at<r.shield)continue;
    var i=Math.floor(Math.random()*RIVALS.length),s=rivalStats(i);
    if(Math.random()<odds(s.atk,totalDefense())){
      var c=Math.round(purse()*TAKE),units=0;G.cash-=c;cash+=c;
      Object.keys(G.dope).forEach(function(d){var u=Math.floor(G.dope[d]*TAKE);G.dope[d]-=u;units+=u;});
      r.grudge[i]=true;r.shield=at+SHIELD;
      lines.push(fill(pick(VOICE.awayhit),{n:s.name,x:fmt(c)+(units?' and '+units+' units':'')}));
    } else lines.push(fill(pick(VOICE.awayheld),{n:s.name}));
  }
  save();
  if(!lines.length)return;
  lines.forEach(addLog);save();updateBar();
  showModal('WHILE YOU WERE AWAY',lines.join(' ')+(cash?VOICE.awaytail[0]:''),[{label:cash?'Somebody Pays For This':'Thought So',cls:'p'}]);
}

function attackRival(i){
  if(G.level<UNLOCK)return;
  var r=rv(),n=Date.now(),s=rivalStats(i),revenge=!!r.grudge[i];
  r.hits[i]=(r.hits[i]||[]).filter(function(t){return n-t<24*HOUR;});
  if(r.hits[i].length>=2){say('layoff',{n:s.name});return;}
  if(!revenge&&n<(r.safe[i]||0)){say('hiding',{n:s.name});return;}
  r.hits[i].push(n);r.shield=0; // attacking drops your own shield
  var msg,won=false,loot=0,lost='';
  if(Math.random()<odds(totalPower(),s.def)){
    won=true;loot=Math.round(s.stash*TAKE*(revenge?2:1)*(perk('strength',10)?1.1:1));G.cash+=loot;delete r.grudge[i];r.safe[i]=n+HOUR;
    grantBaseInfluence(3);gainXP(Math.round(0.02*dayXP(G.level)));trackFightWin();checkMissions();
    msg='You hit '+s.name+' and took '+fmt(loot)+'.';
  } else { var had=G.crew;if(had){loseCrewN(1);lost=' You lost 1 crew member.';}msg=s.name+' held you off.'+(had?' You lost 1 crew member.':''); }
  addLog(msg);save();updateBar();render();say(won?'rivalwin':'rivalloss',{n:s.name,x:fmt(loot),c:lost},won?'p':'d');
}

var _r2=render,_ticked=false;
render=function(){var x=_r2.apply(this,arguments);if(G&&!_ticked){_ticked=true;rivalsTick();}return x;};
setInterval(function(){if(typeof G!=='undefined'&&G&&_ticked&&!document.hidden){rivalsTick();}},60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&G&&_ticked)rivalsTick();});
