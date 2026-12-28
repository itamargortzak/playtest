/* TUTORIAL: one full loop of the game in about a minute. Always skippable, and it can be played again from Settings. The bar at the bottom leads the way; nothing bad can happen while it runs. */
function tutShow(){return !!G&&G.tut>0;}
// G.tutB: a replay. It remembers what you had, so a step counts when you do it again. No free flights or protection.
var TUT=[null,
 {text:'Hire your first man',why:'Nobody runs a corner alone. More influence means more crew.',done:function(b){return G.crew>(b?b.crew:0);},tab:'crew',find:'[data-hire=thug]'},
 {text:'Buy a baseball bat',why:'Gear opens jobs. It stacks too: ten bats hit ten times harder.',done:function(b){return (G.inv.bat||0)>(b?b.bat:0);},tab:'inv',find:'#main [onclick*="doBuyItem(\'bat\'"]',pre:function(){invTab='weapon';}},
 {text:'Use it: run Solo Mugging',why:'Jobs pay cash and XP. Keep hitting the same one and somebody will be waiting.',done:function(b){var a=(G.jobAttempts||{}).j100||[];return b?a.some(function(t){return t>b.t;}):a.length>0;},tab:'jobs',find:'[data-jid=j100]'},
 {text:'Buy as much weed as you can',why:'Weed is cheap in the USA. Tap MAX, then Buy.',away:'usa',done:function(b){return b?(G.dope.weed||0)>b.weed:(G.dope.weed||0)>=20||(G.dope.weed>0&&G.cash<60);},tab:'deal',find:'[onclick*="doBuy(\'weed\'"]',
  pre:function(){dealCountry='usa';doSelectCity('New York');var e;setTimeout(function(){e=document.getElementById('qty_weed');if(e)e.value=Math.max(1,Math.min(totalStorage()-dopeHeld(),Math.floor(0.8*G.cash/priceWithDemand('weed','usa','New York'))));},60);}},
 {text:'Fly it to India',why:'Every country pays differently. The green number is your profit per bag.',free:' This flight is on the house.',done:function(){return G.country==='india';},tab:'deal',find:'.cbtn[onclick*="india"]',pre:function(){dealStep='country';}},
 {text:'Sell all of it',why:'Buy where it grows, sell where it doesn\'t. That\'s the whole business.',done:function(){return !(G.dope.weed>0);},tab:'deal',find:'[onclick*="doSell(\'weed\'"]',
  pre:function(){dealCountry='india';doSelectCity(hub('india'));setTimeout(function(){var e=document.getElementById('qty_weed');if(e)e.value=G.dope.weed||1;},60);}},
 {text:'Build a grow house',why:'Weed that grows while you sleep. It costs $2,000 and one man.',done:function(b){return !!(G.facilities||{}).fac_weed||(!b&&(G.cash<2000||!G.crew));},tab:'facilities',find:'#fac-fac_weed .btn.p',post:function(){enter('facilities','fac_weed');}},
 {text:'See the long game: projects',why:'A stash no cop can touch, an army, a senator. The first opens at level 3. Save up.',next:'Got it',done:function(){return false;},tab:'projects',find:'#proj-p1 .plc'}
];
function tutStep(){var t=TUT[G.tut];return G.tutB&&t.away&&G.country!==t.away?{text:'Fly to the USA first',why:'Weed is cheapest where it grows. Same goes for everything else you sell.',tab:'deal',find:'.cbtn[onclick*="usa"]',pre:function(){dealStep='country';}}:t;}
function tutNext(){G.tut++;if(G.tutB)G.tutB=tutBase();SPOT=null;save();updateBar();}
var _gT=guides;guides=function(){
  if(!tutShow())return _gT();
  while(G.tut<TUT.length&&TUT[G.tut].done(G.tutB))G.tut++;
  if(G.tut>=TUT.length){G.tut=-1;delete G.tutB;save();setTimeout(endTut,350);return _gT();}
  var t=tutStep();return [{tab:t.tab,text:t.text,loud:true,pre:t.pre,post:t.post,find:function(){return document.querySelector(t.find);}}];};
var _dgT=drawGuide;drawGuide=function(){_dgT();var e=document.getElementById('coach');
  if(!tutShow()){if(e)e.remove();return;}
  if(!e){e=document.createElement('div');e.id='coach';document.getElementById('dock').insertAdjacentElement('beforebegin',e);}
  var t=tutStep();e.innerHTML='<small>'+G.tut+' of '+(TUT.length-1)+'</small><p>'+t.why+(tutOn()&&t.free||'')+'</p>'+(G.tutB||t.next?'<button onclick="tutNext()">'+(t.next||'Next')+'</button>':'')+'<button onclick="skipTut()">Skip</button>';};
function tutBase(){return {t:Date.now(),crew:G.crew,bat:G.inv.bat||0,weed:G.dope.weed||0};}
function tutFromMenu(){document.getElementById('settingsWrap').classList.remove('open');if(!G)return;if(tutShow())return skipTut();
  if(G.crew||G.inv.bat||G.level>1)G.tutB=tutBase();else delete G.tutB;G.tut=1;SPOT=null;save();updateBar();}
var _osT=openSettings;openSettings=function(){_osT();var b=document.getElementById('tutBtn');b.style.display=G?'':'none';b.textContent=tutShow()?'Skip the tutorial':'Play the tutorial again';};
function skipTut(){G.tut=-1;delete G.tutB;SPOT=null;document.querySelectorAll('.spot').forEach(function(x){x.classList.remove('spot');});save();updateBar();}
function endTut(){var l=VOICE.tutend[0];showModal(l[0],l[1],[{label:l[2],cls:'p'}].concat(NET.on?[{label:'Bring a friend, you both get a gift',cb:inviteFriends}]:[]));}
function askTut(){var l=VOICE.tutask[0];showModal(l[0],l[1],[{label:'Show me the ropes',cls:'p',cb:function(){G.tut=1;save();updateBar();}},{label:'I know the streets',cb:function(){G.tut=-1;save();updateBar();}}]);}
