/* OUTCOMES: every encounter, job and robbery ends in a second window: same picture frame, what happened, and exactly what you gained and lost.
   Lines are in OUT below: [title, text, button]. {n} is who you met, {c} is where you are.
   Real pictures: put out_<key>.jpg (for example out_beaten.jpg) in the art folder and it replaces the placeholder by itself. */
var OUT={
 // word on the wall, mood, lines
 held:['WON','win',[["Wrong One To Try","{n} brought friends. You brought better ones. They left a shoe behind and nobody's coming back for it.","Keep The Shoe"],
  ["They Had A Plan","It was a bad plan. {n} is rethinking a lot of things right now, mostly from the ground.","Dust Off"],
  ["Still Your Corner","{n} swung first. You swung better. Somebody's auntie clapped from the window.","Wave At Auntie"]]],
 beaten:['LOST','loss',[["That Looked Like It Hurt","{n} put you down in front of everybody. The hot dog guy looked away out of respect.","Get Up"],
  ["Humbled","{n} went through your pockets like it was laundry day. Buy armor. Then buy more armor.","Limp Home"],
  ["Lights Out","You remember {n}, a fist, and a very nice view of the sky.","Ice And Silence"]]],
 ran:['GONE','away',[["Tactical Cardio","You left so fast your shadow showed up later. {n} got what fell out of your pockets.","Catch Your Breath"],
  ["Not Today","Two fences, one swimming pool, somebody's wedding. {n} gave up at the wedding.","Congratulate The Bride"]]],
 stage:['WON','win',[["Block By Block","{n} folded. The locals already call it your street, and somebody asked you to fix the lights.","Onward"],
  ["Under New Management","{n} left in a hurry and forgot the good stuff. You didn't.","Next Stage"]]],
 boss:['KING','win',[["The Throne Is Warm","{n} ran this place for twenty years. It took you one evening. What you took off the wall is yours forever.","Take Your Seat"]]],
 ladder:['LOST','loss',[["They Were Home","{n} had the door open before you knocked. {w}","Back Up"],
  ["Bad Math","You counted your guys. You should have counted theirs too. {w}","Regroup"]]],
 paid:['PAID','away',[["Donation Received","He counted it twice, wished you a safe evening and forgot your face. Beautiful system.","Support Your Police"],
  ["Coffee Money","That's a lot of coffee. He didn't see a thing, and he'll keep not seeing it till payday.","Enjoy The Coffee"]]],
 waved:['PAID','away',[["Welcome To {c}","He put the money under his hat and stamped everything, including your sandwich.","Eat The Sandwich"],
  ["Nothing To Declare","You declared it to him personally. He was very moved.","Keep Walking"]]],
 walked:['FREE','win',[["You Know A Guy","One phone call. The room got very polite and somebody brought you water.","Nice Water"],
  ["All A Misunderstanding","Turns out the paperwork never existed. Neither did you. Have a lovely day.","You Too"]]],
 jail:['JAIL','loss',[["Three Hots And A Cot","They took everything that wasn't tattooed on you. Your trophies, cash, people and level are still yours.","Back Outside"],
  ["Orange Is Not Your Color","The food was bad and the company was worse. They kept your gear and dope. Trophies are still on the wall.","Back On The Streets"]]],
 border:['BUSTED','loss',[["Return To Sender","{c} looked through your bags, then your shoes, then your soul. They kept the bags.","Fly Coach Home"]]],
 search:['SEARCHED','loss',[["Gloves On","A long talk in a small room in {c}. {w}","Walk It Off"],
  ["Random Check","The most thorough random check in history. {w}","Zip Up"]]],
 audit:['AUDIT','loss',[["They Brought A Calculator","The payment made them curious. Now they know about the boat, the other boat, and the money.","Cry In Private"]]],
 settled:['PAID','away',[["Case Closed","You paid. They smiled, which was somehow worse. File shut, for now.","Shred Everything"]]],
 raid:['RAIDED','loss',[["Open House","They came at four in the morning and took the shelves too. Who takes the shelves?","Count What's Left"]]],
 slipped:['GONE','win',[["Interpol Lost Your Number","Four countries, eleven agents, one very confused taxi driver. You're a rumor again.","Disappear"]]],
 interpol:['JAIL','loss',[["International Celebrity","They made a documentary about your arrest. You come off badly. Everything is gone except your trophies.","Back To Zero"]]],
 caughtwin:['GONE','win',[["They Waited, You Left","Everybody was in position. So was the back window. The spot is still hot, so give {j} a rest.","Lay Low"],
  ["Surprise Party","They jumped out. You jumped further. Nobody got you, but they know your face at {j}.","Change The Hat"]]],
 caughtpaid:['PAID','away',[["Expensive Apology","You paid, you apologized, you complimented the curtains at {j}. Everybody walked home on their own legs.","Nice Curtains"],["Water Under The Bridge","Money changed hands at {j}. Nobody saw anybody. Take a day off from that place.","Take The Day"]]],
 caughtlaw:['BUSTED','loss',[["Same Shirt And Everything","Third time this week in the same shirt. They had a photo of you on the wall for {j}. A nice one.","New Shirt"],
  ["Regular Customer","They knew your order, your car and your middle name. Try another job for a day.","Take The Hint"]]],
 caughtbiz:['LOST','loss',[["The Whole Block Showed Up","Owners, cousins, a guy with a soup ladle. {j} is done with you for today.","Mind The Ladle"],
  ["Loyalty Card Full","Tenth visit gets you a beating. The ladies from the bakery threw things too.","Skip The Bakery"]]],
 jobwin:['DONE','win',[["Easy Money","{j}: in, out, and home before the food got cold.","Eat"],["Nobody Saw A Thing","{j} went smooth. One witness, and he asked for a job.","Hire Him Later"],
  ["Textbook","{j}. If there was a textbook. There isn't. Don't write one.","Next"],["Clean Getaway","{j} went down so clean the owner said thank you.","You're Welcome"],
  ["Still Got It","{j}, done. The driver even used his blinker.","Good Driver"]]],
 trophy:['RARE','win',[["One Of A Kind","{j}, and you walked out with something nobody else will ever own. Put it on the wall. Jail can't touch it.","Admire It"]]],
 jobfail:['FAILED','loss',[["Went Sideways","{j}. The plan was good. The plan was also in the other jacket.","Damn"],["Who Brought The Dog?","{j} fell apart in forty seconds. Nobody will admit whose dog it was.","Not My Dog"],
  ["Alarm Works Great","{j}. Good news for the owner: the new alarm is excellent.","Run"],["We Don't Talk About It","{j} happened. Then it un-happened. Fast.","Never Mention It"]]],
 shift:['PAID','win',[["Honest Work","Eight hours behind a garbage truck. Your mother would be proud. Your crew can never know.","Shower"]]]
};
// engine window title -> outcome
var OUT_BY_TITLE=[[/HELD THE LINE|HELD THEM OFF/,'held'],[/BEATEN|PUSHED BACK/,'beaten'],[/GOT AWAY|SLIPPED AWAY/,'ran'],[/EMPIRE EXPANDED/,'boss'],[/VICTORY/,'stage'],[/DEFEAT/,'ladder'],[/BEHIND BARS/,'jail'],
  [/FULL AUDIT/,'audit'],[/^CLEARED/,'settled'],[/FACILITY SEIZED/,'raid'],[/SEARCHED|FIXER FAILED/,'search'],[/WAVED THROUGH/,'waved'],[/DETAINED/,'border'],[/INTERPOL ARREST/,'interpol'],[/^ESCAPED/,'slipped'],
  [/^JOB DONE/,'jobwin'],[/^JOB FAILED/,'jobfail'],[/^SHIFT DONE/,'shift']];
// voice lines that already describe an ending: [word, mood]
var OUT_SAY={facpaid:['PAID','away'],facmoved:['GONE','win'],facdrop:['RAIDED','loss'],faclaw:['STALLED','away'],faclost:['RAIDED','loss'],booksok:['WALKED','win'],tourist:['WALKED','win'],flushed:['PAID','away'],talkwin:['TALKED','win'],runwin:['GONE','away'],runride:['GONE','away'],rivalwin:['WON','win'],rivalloss:['LOST','loss'],turfwin:['YOURS','win'],turfheld:['HELD','win'],turfloss:['LOST','loss'],turflost:['LOST','loss']};

/* ── what changed ── */
function snap(){return {cash:G.cash+(G.bank||0),lvl:G.level,xp:G.xp,inf:totalInfluence(),crew:G.crew,hurt:(G.hurt||[]).length,dope:Object.assign({},G.dope),inv:Object.assign({},G.inv)};}
function ledger(b){
  var n=snap(),up=[],dn=[],xp=n.xp-b.xp;for(var L=b.lvl;L<n.lvl;L++)xp+=needXP(L);
  function row(d,ic,t){if(d)(d>0?up:dn).push('<div class="lg '+(d>0?'up':'dn')+'">'+getSprite(ic,28)+'<b>'+(d>0?'+':'\u2212')+t+'</b></div>');}
  row(n.cash-b.cash,'money',fmt(Math.abs(n.cash-b.cash)));
  row(xp>0?xp:0,'xp',fmtN(xp)+' XP');
  row(n.inf-b.inf,'inf',fmtN(Math.abs(n.inf-b.inf))+' inf');
  var c=n.crew-b.crew,h=n.hurt-b.hurt;row(c,'thug',Math.abs(c)+' crew'+(c<0&&h>0?'<i>'+h+' only hurt, back soon</i>':''));
  if(_facLost){dn.push('<div class="lg dn">'+getSprite(_facLost[0].id,28)+'<b>\u2212'+fmtN(_facLost[1])+' '+_facLost[0].name+'</b></div>');_facLost=null;}
  DRUGS.forEach(function(d){var x=(n.dope[d.id]||0)-(b.dope[d.id]||0);row(x,d.id,fmtN(Math.abs(x))+' '+d.name);});
  var it=[];Object.keys(Object.assign({},b.inv,n.inv)).forEach(function(k){var x=(n.inv[k]||0)-(b.inv[k]||0);if(!x)return;var i=ITEMS.find(function(z){return z.id===k;}),s=i||getSpecialItem(k);if(s)it.push([x,k,s.name,i?i.base||i.cost:1e15]);});
  it.sort(function(a,z){return z[3]-a[3];});var more=0;
  it.forEach(function(x,i){if(i<6)row(x[0],x[1],Math.abs(x[0])+' '+x[2]);else more+=Math.abs(x[0]);});
  if(more)dn.push('<div class="lg dn"><b>\u2212'+fmtN(more)+' more items</b></div>');
  function col(t,a){return a.length?'<div class="lgc"><span>'+t+'</span>'+a.join('')+'</div>':'';}
  return up.length||dn.length?'<div class="ledger">'+col('Gained',up)+col('Lost',dn)+'</div>':'<div class="ledger"><div class="lgc"><span>Nothing gained, nothing lost</span></div></div>';}

/* ── the picture: the same scene, changed by how it ended ── */
function outArt(key,art,word,mood){
  var own=sceneFile(key);
  return '<div class="oart '+mood+'">'+(own?'<img class="own" src="'+own+'" alt="">':art)+'<div class="tagw">'+word+'</div></div>';}
// jobs and robberies have no scene of their own yet: your skyline with the gear or the face in front
function stand(ids,label){return '<div class="stand">'+(skylineScene(G.country,label,'','#a855f7')||'')+'<div class="sprs">'+ids.map(function(i){return getSprite(i,52);}).join('')+'</div></div>';}
function egoStand(id,label){return '<div class="stand">'+(skylineScene(G.country,label,'','#a855f7')||'')+'<div class="sprs"><div class="egof">'+egoArt(id)+'</div></div></div>';}
function jobArt(j){var p=pic('job_'+j.id);if(p)return '<div class="stand"><img class="own" src="'+p+'" alt=""></div>';var ids=Object.keys(j.reqItems||{}).slice(0,3);if(j.reward.item)ids=[j.reward.item];if(ids.length<3&&j.reqCrew)ids.unshift('thug');return stand(ids.length?ids:['money'],j.name);}

/* ── the machinery ── */
var _smO=showModal,_sayO=say,RUN=null,_key=null; // RUN: something is being resolved and its windows are caught
say=function(k,v,c){_key=k;_sayO(k,v,c);_key=null;};
showModal=function(t,b,n,o){
  var choice=n.some(function(x){return x.cb;});
  if(!RUN){if(o&&o.art&&choice&&!o.out)n=endings(n,{art:o.art,name:cleanName(t),before:null});return _smO(t,b,n,o);}
  if(choice){ // a second question in the same encounter keeps its picture, a new encounter gets its own
    if(o&&o.art){RUN.hold.push([t,b,endings(n,{art:o.art,name:cleanName(t),before:null}),o]);return;}
    RUN.asked=true;RUN.hold.unshift([t,b,endings(n,RUN),{art:RUN.art,story:b}]);return;}
  var m=_key?(OUT_SAY[_key]?['say:'+_key]:null):OUT_BY_TITLE.find(function(x){return x[0].test(t.replace(/^[^A-Za-z]+/,''));});
  if(m&&!RUN.res)RUN.res={key:_key?m[0]:m[1],t:t,b:b,n:n};else RUN.hold.push([t,b,n,o]);
};
function cleanName(t){var m=/JUMPED \u2014 (.+)/.exec(t);if(m)return 'the '+m[1];m=/^(.+?) \u2014 (.+)$/.exec(t);return m?(/^[A-Z ]+$/.test(m[2])?m[1]:m[2]):'they';}
function endings(btns,ctx){return btns.map(function(x){return {label:x.label,cls:x.cls,cb:function(){/^Back/.test(x.label)?x.cb&&x.cb():resolve(ctx,x.cb||function(){});}};});}
// Runs fn, catches the windows it opens, then shows one clear ending first and the rest (level up and so on) after it
function resolve(ctx,fn,opt){
  if(RUN)return fn();
  opt=opt||{};RUN={art:ctx.art,name:ctx.name,before:ctx.before||snap(),hold:[],res:null};var r=RUN;_hurtNow=0;
  try{fn();}finally{RUN=null;}
  _hurtNow=0;
  if(G.caughtEnd){if(!r.res)opt.key=G.caughtEnd[0];opt.job=G.caughtEnd[1];delete G.caughtEnd;}
  if(!r.asked&&!(opt.quiet&&!r.res)&&!r.hold.some(function(h){return h[3]&&h[3].art;})){
    clearConflict();finish(r,opt);}
  r.hold.forEach(function(h){_smO(h[0],h[1],h[2],h[3]);});
}
function finish(r,opt){
  var key=opt.key||(r.res&&r.res.key)||(G.cash<r.before.cash?'paid':'walked'),word,mood,l,sayKey=/^say:/.test(key)&&key.slice(4);
  var b=r.res?r.res.b:'',warn=/(Two in a row|Three botched|That's \d+ botched).*/.exec(b),w='';
  if(key==='search')w=b;if(key==='ladder')w=b.replace(/ (Lost \d|Build up).*/,'');
  if(sayKey){word=OUT_SAY[sayKey][0];mood=OUT_SAY[sayKey][1];l=[r.res.t,r.res.b,r.res.n[0].label];}
  else{word=OUT[key][0];mood=OUT[key][1];l=pick(OUT[key][2]);}
  if(key==='shift'){warn=[b.replace(/^.*?Earned \$[\d,]+\.\s*/,'')];if(!warn[0])warn=null;}
  var v={n:r.name,c:COUNTRIES.find(function(c){return c.id===G.country;}).name,j:opt.job||'the job',w:w};
  var tx=fill(l[1],v).replace(/(^|[.!?] )([a-z])/g,function(m,a,z){return a+z.toUpperCase();});
  save();updateBar();
  _smO(fill(l[0],v),'',[{label:l[2],cls:mood==='loss'?'d':'p'}].concat(opt.btns?opt.btns():[]),{out:mood,art:outArt(sayKey||key,r.art,word,mood),story:tx+(warn?' '+warn[0]:''),stats:ledger(r.before)});
}

/* ── things that end without an encounter window first ── */
var _jobO=doRunJob;doRunJob=function(id){
  var j=JOBS.find(function(x){return x.id===id;});if(!j)return;
  var item=!!j.reward.item,opt={quiet:true,job:j.name,btns:function(){
    if(item||tutShow())return [];if(G.crew<j.reqCrew||Object.keys(j.reqItems).some(function(i){return (G.inv[i]||0)<j.reqItems[i];}))return [];
    var h=Math.round(100*heatChance(j));return [{label:'Run it again'+(j.honest?'':'\n'+spotWord(j)+'.'),cls:h>=30?'d':'',cb:function(){doRunJob(id);}}];}};
  var had=(G.jobsDone||[]).length;
  resolve({art:jobArt(j),name:j.name},function(){_jobO(id);if(item&&(G.jobsDone||[]).length>had)opt.key='trophy';},opt);};
var _arO=attackRival;attackRival=function(i){resolve({art:'<div class="stand">'+(skylineScene(G.country,RIVALS[i][0],'','#a855f7')||'')+'<div class="sprs"><div class="egof"><img src="'+pic('rival_'+i)+'" alt=""></div></div></div>',name:RIVALS[i][0]},function(){_arO(i);},{quiet:true});};
var _nwO=netWon;netWon=function(f){resolve({art:egoStand(NET.hitEgo||'rookie',String(f.who||'').replace(/[<&>"]/g,'')),name:f.who},function(){_nwO(f);},{quiet:true});};
var _twO=doTurfWar;doTurfWar=function(c){resolve({art:getFightArt('gang_war'),name:c},function(){_twO(c);},{quiet:true});};
// Robbed while away: same frame, with what it cost
function awayWindow(fn,test){var b=snap(),s=showModal;showModal=function(t,x,n,o){if(!test.test(t))return s(t,x,n,o);var bad=G.cash<b.cash;
    s(t,'',n,{out:bad?'loss':'win',art:outArt(bad?'robbed':'defended',getFightArt('turf_enforcer'),bad?'ROBBED':'HELD',bad?'loss':'win'),story:x,stats:ledger(b)});};
  try{fn();}finally{showModal=s;}}
var _rtO=rivalsTick;rivalsTick=function(){awayWindow(_rtO,/WHILE YOU WERE AWAY/);};
var _naO=netApply;netApply=function(fs){awayWindow(function(){_naO(fs);},/You Got Hit|They Tried You/);};
var _ceO=checkEscapedConflict;checkEscapedConflict=function(){var b=snap(),s=showModal;showModal=function(t,x,n,o){if(!/WEASELED/.test(t))return s(t,x,n,o);
    s(t,'',n,{out:'loss',art:outArt('weasel',getFightArt('street_crew'),'RAT','loss'),story:x.split('\n\n')[0],stats:ledger(b)});};try{_ceO();}finally{showModal=s;}};

/* LEVEL UP: what just opened, with pictures. Tap one to go there. */
function levelUp(L){
  var o=[],add=function(pic,t,s,go){o.push('<button onclick="document.getElementById(\'mwrap\').classList.remove(\'open\');'+go+'">'+pic+'<span><b>'+t+'</b><small>'+s+'</small></span></button>');},cl=function(k){return getSprite(k,44).replace(/ data-tip="[^"]*"/g,'');};
  DRUGS.forEach(function(d){if(DOPE[d.id][3]===L)add(cl(d.id),d.name,'The suppliers will talk to you now','showTab(\'deal\')');});
  FACILITIES.forEach(function(f){if(f.unlockLvl===L)add(cl(f.drug),f.name,'New facility','enter(\'facilities\',\''+f.id+'\')');});
  PROJECTS.forEach(function(p){p.tiers.forEach(function(t){if(t.unlockLvl===L)add('<i style="background-image:url('+artOf(t.art)+')"></i>',t.name,'New stage of '+p.name,'enter(\'projects\',\''+p.id+'\')');});});
  CREW_TYPES.forEach(function(c){if(c.lvl===L)add(cl(c.id),c.name,'New people to hire','showTab(\'crew\')');});
  ITEMS.forEach(function(i){if(i.lvl===L)add(cl(i.id),i.name,'In the store','getIt(\''+i.id+'\')');});
  var n=JOBS.filter(function(j){return j.lvl===L&&!j.honest;}).length;if(n)add(icon('jobs',44),n+' new job'+(n>1?'s':''),'See the Jobs page','showTab(\'jobs\')');
  var more=o.length-5;showModal('LEVEL UP!','',[{label:'Keep Going',cls:'p'}],{story:'Level '+L+'. You\'re '+(/^[aeiou]/i.test(rankName())?'an ':'a ')+rankName()+' now, with 5 new skill points to spend.',
    stats:o.length?'<div class="opened"><h4>Just opened</h4>'+o.slice(0,5).join('')+(more>0?'<p>And '+more+' more.</p>':'')+'</div>':''});}
