/* SIDEBAR + GUIDE
   guides() lists what deserves attention, most important first.
     loud: something is ready right now -> it flashes, and stays until it is dealt with
     calm: advice only -> shown in the bottom bar without flashing
   Following a guide opens the right screen, rolls to the exact thing and lights it up. */
function guides(){
  var out=[],cap=crewCap(),foe=curve(RIVAL_ATK,G.level),def=totalDefense();
  function add(tab,text,find,loud,pre){out.push({tab:tab,text:text,find:find,loud:!!loud,pre:pre});}
  function q(s){return function(){return document.querySelector(s);};}
  var n=(G.pending||[]).length;
  if(n){var m=MISSIONS.find(function(x){return G.pending.indexOf(x.id)>=0;});
    if(m)add('missions',n>1?n+' rewards ready to claim':m.name+': claim your reward',q('#mission-'+m.id+' button'),1);}
  if((G.skillPoints||0)>0)add('skills',G.skillPoints+(G.skillPoints===1?' skill point':' skill points')+' to spend',q('.skill-banner button'),1);
  if(G.level>=3&&G.cash+(G.bank||0)<50*G.level*G.level&&G.crew<=0.25*cap)
    add('jobs','Down bad? This work is always open',q('[data-jid=j51]'),1);
  var pv=NET.owed.find(function(p){return !p.block;});
  if(pv&&G.level>=UNLOCK)add('fights',pv.name+' robbed you. Get your money back',q('#p-'+pv.id+' .btn'),1,function(){fightTab=0;});
  var g=G.rivals&&G.level>=UNLOCK?Object.keys(G.rivals.grudge||{})[0]:null;
  if(g!=null)add('fights',RIVALS[g][0]+' robbed you. Time for payback',q('#rival-'+g+' button'),1,function(){fightTab=0;});
  FACILITIES.forEach(function(f){var s=G.facilities&&G.facilities[f.id];if(!s)return;var c=facilityCap(f,s);
    if(c&&(s.pending||0)>=0.5*c)add('facilities',f.name+' has '+fmtN(Math.floor(s.pending))+' units waiting',q('.emp .btn.s'),1);});
  var best=null;
  Object.keys(RIVAL_FIGHTS).forEach(function(c){RIVAL_FIGHTS[c].stages.forEach(function(s,i){
    if(rivalStageState(c,i)==='available'&&i===((G.fightProgress||{})[c]||0)&&(!best||s.def<best.s.def))best={s:s,c:c,i:i};});});
  var o=best?odds(totalPower(),best.s.def):0;
  if(best&&G.crew>=best.s.reqCrew&&o>=0.5)add('fights','You can take '+best.s.name,q('#ladder-'+best.c+' .go'),1,function(){fightTab=1;fightPick[best.c]=best.i;});
  if(!G.cartel&&!cartelMissing().length)add('cartel','You have what it takes to start a cartel',q('#cartelNameIn'),1);
  var hire=CREW_TYPES.filter(function(c){return G.level>=c.lvl&&c.cost*3<=G.cash;}).pop(),room=cap-G.crew;
  if(hire&&room>=Math.max(1,0.1*cap))add('crew','Room for '+room+' more crew',q('[data-hire='+hire.id+']'),1);
  // the cheapest piece of gear that opens the most jobs; loud when you have no real job to run
  var ready=0,opens={};
  JOBS.forEach(function(j){if(j.honest||j.fallback||G.level<j.lvl||G.crew<j.reqCrew||(j.reward.item&&G.jobsDone.indexOf(j.id)>=0))return;
    var miss=Object.keys(j.reqItems).filter(function(i){return (G.inv[i]||0)<j.reqItems[i];});
    if(!miss.length)ready++;else if(miss.length===1)opens[miss[0]]=(opens[miss[0]]||0)+1;});
  var gear=ITEMS.filter(function(i){return opens[i.id]&&G.level>=i.lvl&&i.cost<=G.cash;}).sort(function(a,b){return opens[b.id]-opens[a.id]||a.cost-b.cost;})[0];
  if(gear&&!ready)add('inv','Buy a '+gear.name+'. It opens '+opens[gear.id]+' job'+(opens[gear.id]>1?'s':''),q('#main [onclick*="buyItemUI(\''+gear.id+'\'"],#main [onclick*="doBuyItem(\''+gear.id+'\'"]'),1,function(){invTab=gear.cat;});
  // calm advice
  if(G.level<3)add('jobs','Nobody fears you yet. Go run some jobs',q('#main .fold .btn'));
  if(def<0.8*foe&&G.level>=3)add('inv','You\'re food out here: '+fmtN(def)+' defense, they hit with '+fmtN(foe),function(){
    var a=[].slice.call(document.querySelectorAll('#main .gearc .btn:not([disabled])'));return a[0];},0,function(){invTab='armor';});
  if(best&&G.crew<best.s.reqCrew)add('inv','Next target '+best.s.name+' needs '+best.s.reqCrew+' crew. Influence buys slots',q('#main .gearc .btn:not([disabled])'),0,function(){invTab='asset';});
  else if(best)add('fights','Next target: '+best.s.name+'. '+oddsWord(o),q('#ladder-'+best.c),0,function(){fightTab=1;fightPick[best.c]=best.i;});
  if(!out.length)add('jobs','Run jobs and grow the empire',q('#main .fold .btn'));
  return out;
}

function follow(g){
  if(!sideDocked())closeSide();
  if(g.go){g.go();return;}
  if(g.pre)g.pre();
  if(g.tab==='skills')openSkills();else showTab(g.tab);
  if(g.post)g.post();
  SPOT={g:g,until:Date.now()+12000};
  setTimeout(function(){light(true);},120);
}
// Keeps the target lit across redraws until it is tapped or 12 seconds pass
var SPOT=null;
function light(roll){
    if(!SPOT)return;if(Date.now()>SPOT.until||(SPOT.g.tab!=='skills'&&currentTab!==SPOT.g.tab)){SPOT=null;return;}
    var e=SPOT.g.find();if(!e)return;
    for(var p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
    if(roll||modalOpen()&&SPOT.g.tab!=='skills')e.scrollIntoView({behavior:'smooth',block:'center'});
    document.querySelectorAll('.spot').forEach(function(x){x.classList.remove('spot');});
    e.classList.add('spot');
    e.addEventListener('click',function(){SPOT=null;e.classList.remove('spot');},{once:true});
}
var _rS=render;render=function(){var x=_rS.apply(this,arguments);if(SPOT)light(false);return x;};

/* ── Sidebar ── */
function sideDocked(){return window.innerWidth>=1000;}
function sideIsOpen(){return document.body.classList.contains('side-open');}
function setSide(o){document.body.classList.toggle('side-open',o);
  document.getElementById('menuBtn').setAttribute('aria-expanded',o);
  if(o){var l=document.querySelector('#tabs .tab.loud'),d=document.getElementById('side');if(l)d.scrollTop+=l.getBoundingClientRect().top-d.getBoundingClientRect().top>d.getBoundingClientRect().height*0.7?l.offsetTop-d.clientHeight*0.4:0;else d.scrollTop=0;}
  if(sideDocked())try{localStorage.setItem('dw3_side',o?'1':'0');}catch(e){}}
function openSide(){setSide(true);}
function closeSide(){setSide(false);}
function toggleSide(){setSide(!sideIsOpen());}
function navTo(tab){
  var g=guides().find(function(x){return x.loud&&x.tab===tab;});
  if(g){follow(g);return;}
  if(!sideDocked())closeSide();
  if(tab==='skills')openSkills();else showTab(tab);
}
var RANKS=[[1,'Corner Kid'],[5,'Hustler'],[10,'Shot Caller'],[16,'Block Boss'],[23,'Lieutenant'],[30,'Underboss'],[38,'Don'],[46,'Kingpin'],[55,'Legend']];
function rankName(){return RANKS.filter(function(r){return G.level>=r[0];}).pop()[1];}

function drawGuide(){
  var gs=guides(),top=gs[0],bar=document.getElementById('goal'),loud=gs.filter(function(g){return g.loud;});
  document.body.classList.add('playing');
  bar.innerHTML='<span>'+top.text+'</span>';
  bar.classList.toggle('loud',top.loud);
  bar.onclick=function(){follow(guides()[0]);};
  var btn=document.getElementById('menuBtn');
  btn.classList.toggle('loud',loud.length>0);
  document.getElementById('menuCount').textContent=loud.length||'';
  document.querySelectorAll('#tabs .tab').forEach(function(t){
    var g=loud.find(function(x){return x.tab===t.getAttribute('data-tab');});
    t.classList.toggle('loud',!!g);t.querySelector('.al').textContent=g?g.text:'';});
  document.getElementById('qRank').textContent=rankName();
  document.getElementById('qInf').textContent=fmtN(totalInfluence());
}
var _barG=updateBar;
var _gq=0; // at most one redraw per frame, however often money changes
updateBar=function(){_barG();if(G&&!_gq)_gq=requestAnimationFrame(function(){_gq=0;if(G)drawGuide();});};

(function(){
  var x0=null,s=document.getElementById('side');
  s.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  s.addEventListener('touchend',function(e){if(x0!==null&&x0-e.changedTouches[0].clientX>60)closeSide();x0=null;});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sideDocked())closeSide();});
  var saved=null;try{saved=localStorage.getItem('dw3_side');}catch(e){}
  if(sideDocked()&&saved!=='0')document.body.classList.add('side-open');
})();
