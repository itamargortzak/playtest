/* TUTORIAL: one full loop of the game in about a minute. Always skippable. The bar at the bottom leads the way; nothing bad can happen while it runs. */
var TUT=[null,
 {text:'Hire your first man',why:'Nobody runs a corner alone. More influence means more crew.',done:function(){return G.crew>0;},tab:'crew',find:'[data-hire=thug]'},
 {text:'Buy a baseball bat',why:'Gear opens jobs. It stacks too: ten bats hit ten times harder.',done:function(){return G.inv.bat>0;},tab:'inv',find:'#main [onclick*="doBuyItem(\'bat\'"]',pre:function(){invTab='weapon';}},
 {text:'Use it: run Solo Mugging',why:'Jobs pay cash and XP. Keep hitting the same one and somebody will be waiting.',done:function(){return ((G.jobAttempts||{}).j100||[]).length>0;},tab:'jobs',find:'[data-jid=j100]'},
 {text:'Buy as much weed as you can',why:'Weed is cheap in the USA. Tap MAX, then Buy.',done:function(){return (G.dope.weed||0)>=20||(G.dope.weed>0&&G.cash<60);},tab:'deal',find:'[onclick*="doBuy(\'weed\'"]',
  pre:function(){dealCountry='usa';doSelectCity('New York');var e;setTimeout(function(){e=document.getElementById('qty_weed');if(e)e.value=Math.max(1,Math.min(totalStorage()-dopeHeld(),Math.floor(0.8*G.cash/priceWithDemand('weed','usa','New York'))));},60);}},
 {text:'Fly it to India',why:'Every country pays differently. The green number is your profit per bag. This flight is on the house.',done:function(){return G.country==='india';},tab:'deal',find:'.cbtn[onclick*="india"]',pre:function(){dealStep='country';}},
 {text:'Sell all of it',why:'Buy where it grows, sell where it doesn\'t. That\'s the whole business.',done:function(){return !(G.dope.weed>0);},tab:'deal',find:'[onclick*="doSell(\'weed\'"]',
  pre:function(){dealCountry='india';doSelectCity(hub('india'));setTimeout(function(){var e=document.getElementById('qty_weed');if(e)e.value=G.dope.weed||1;},60);}}
];
var _gT=guides;guides=function(){
  if(!tutOn())return _gT();
  while(G.tut<TUT.length&&TUT[G.tut].done())G.tut++;
  if(G.tut>=TUT.length){G.tut=-1;save();setTimeout(endTut,350);return _gT();}
  var t=TUT[G.tut];return [{tab:t.tab,text:t.text,loud:true,pre:t.pre,find:function(){return document.querySelector(t.find);}}];};
var _dgT=drawGuide;drawGuide=function(){_dgT();var e=document.getElementById('coach');
  if(!tutOn()){if(e)e.remove();return;}
  if(!e){e=document.createElement('div');e.id='coach';document.getElementById('dock').insertAdjacentElement('beforebegin',e);}
  e.innerHTML='<small>'+G.tut+' of '+(TUT.length-1)+'</small><p>'+TUT[G.tut].why+'</p><button onclick="skipTut()">Skip</button>';};
function skipTut(){G.tut=-1;SPOT=null;document.querySelectorAll('.spot').forEach(function(x){x.classList.remove('spot');});save();updateBar();}
function endTut(){var l=VOICE.tutend[0];showModal(l[0],l[1],[{label:l[2],cls:'p'}]);}
function askTut(){var l=VOICE.tutask[0];showModal(l[0],l[1],[{label:'Show me the ropes',cls:'p',cb:function(){G.tut=1;save();updateBar();}},{label:'I know the streets',cb:function(){G.tut=-1;save();updateBar();}}]);}
