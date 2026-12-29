/* CARTELS: real people under one name. The vault, the arsenal and the wars live on the server (dw_gang in server/setup.sql).
   Members donate and fight in wars. Only the boss spends, he or his Right Hand declares. The money in the vault decides the league, and you can only hit your own league or higher, unless they hit you first. */
NET.cartel=null;NET.cartels=null;
var LEAGUES=['Corner','Block','City','Nation','Continental','Worldwide'],LG_MIN=[0,1e6,1e7,1e8,1e9,1e10],gangTab=0,_regTried=0;
var GRANKS=[[5e7,'Consigliere'],[5e6,'Underboss'],[5e5,'Captain'],[5e4,'Soldier'],[0,'Errand Boy']];
function gangRank(m){return m.boss?'The Boss':m.hand?'Right Hand':GRANKS.find(function(r){return m.given>=r[0];})[1];}
function league(n){return '<span class="leag l'+n+'">'+own('league'+n,20)+LEAGUES[n]+' League</span>';}
function setGang(d,later){
  if(!d||!('cartel' in d))return;NET.cartel=d.cartel;if(d.turf)NET.turf=d.turf;if(d.cartels)NET.cartels=d.cartels;if(d.hits)NET.hits=d.hits;if(!G)return;var c=NET.cartel;
  if(c){if(!G.cartel)G.cartel={name:c.name,rank:'',wars:0,turf:[]};G.cartel.name=c.name;G.cartel.on=1;if(c.isBoss)delete G.cartel.guest;else G.cartel.guest=1;if(NET.turf)G.cartel.turf=(c.cities||[]).slice();}
  if(c){if(!later)warNews();}
  else if(G.cartel&&G.cartel.on)G.cartel=null; // left, or shown the door
  else if(G.cartel&&!_regTried){_regTried=1;gang('found','',{name:G.cartel.name}).catch(function(){});} // a cartel from before they went online
}
function gang(what,target,x,code){var i=netId();return netPost('dw_gang',{p_id:i.id,p_secret:i.secret,p_what:what,p_target:String(target||''),p_x:x||{},p_code:code||code16()}).then(function(d){setGang(d,!!d.blow);if(d.look)NET.look=d.look;if(d.blow){blowWindow(d.blow);warNews();}if(d.social)setSocial(d.social);updateBar();if(!modalOpen())render();return d;});}
function gangDo(what,target,x,msg){return gang(what,target,x).then(function(d){if(d.why)say('why_'+d.why,{});else if(msg)toast(msg);return d;}).catch(function(e){console.warn('cartel:',e.message);say('no_signal');});}

/* founding: the server keeps the name first, then the old men take their money */
var _dcC=doCreateCartel;doCreateCartel=function(){
  var e=document.getElementById('cartelNameIn'),n=(e&&e.value.trim())||G.name+' Cartel',miss=cartelMissing();if(!NET.on||!NET.cartels)return _dcC();
  if(miss.length)return _dcC();
  gang('found','',{name:n}).then(function(d){if(d.why){say('why_'+d.why,{});return;}
    if(!document.getElementById('cartelNameIn'))document.getElementById('main').insertAdjacentHTML('beforeend','<input id="cartelNameIn" type="hidden">');document.getElementById('cartelNameIn').value=d.cartel.name;_dcC();setGang({cartel:NET.cartel});render();}).catch(function(){say('no_signal');});};

/* pieces */
function gangBars(a,b){return '<div class="gpow"><div>'+icon('power',40)+'<span>Attack<b>'+fmtN(a)+'</b></span></div><div>'+icon('defense',40)+'<span>Defense<b>'+fmtN(b)+'</b></span></div></div>';}
function arms(st){var k=Object.keys(st||{}).filter(function(i){return st[i]>0;});if(!k.length)return '<p>Empty shelves.</p>';var p=function(i){var x=ITEMS.find(function(z){return z.id===i;});return x?x.base||x.cost:0;};
  return '<div class="arms">'+k.sort(function(a,b){return p(b)-p(a);}).map(function(i){return '<span>'+clean(i,46)+'<em>'+fmtN(+st[i])+'</em></span>';}).join('')+'</div>';}
function gangRow(c,n){return '<button class="prow'+(c.mine?' me':'')+(c.owes?' owes':'')+'" onclick="openGang('+c.id+')"><i>'+n+'</i><u class="egof">'+gangFace(c)+'</u><span><b>'+c.name+'</b><small>'+league(c.league)+'<em>'+c.n+' of '+c.cap+' members'+(c.cities&&c.cities.length?', '+c.cities.length+(c.cities.length===1?' city':' cities'):'')+'</em></small></span><strong class="stack">'+bigCash(c.money)+'<small>'+fmtN(c.glory)+' glory</small></strong></button>';}
function gangBoard(){return NET.cartels.length?'<div class="board">'+NET.cartels.map(function(c,i){return gangRow(c,i+1);}).join('')+'</div>':'<div class="note">No cartels yet. The first one gets to be number one for free.</div>';}
function memberRow(m){return '<button class="prow'+(m.id===netId().id?' me':'')+'" onclick="openProfile(\''+m.id+'\')"><u class="egof">'+egoArt(faceOf(m))+(m.ago<180?'<s></s>':'')+'</u><span><b>'+m.name+'</b><small>'+gangRank(m)+', level '+m.level+'</small></span><strong class="stack">'+bigCash(m.given)+'<small>given</small></strong></button>';}
var CWHY={self:'That\'s you',busy:'You\'re already at war',rest:'Your people need a day of rest',tbusy:'Busy with another war',small:'Lower league, off limits',shield:'Hiding after their last war',none:''};

/* a cartel's profile */
function openGang(id){var c=(NET.cartels||[]).find(function(x){return x.id===id;});
  gang('look',id).then(function(d){if(d.why){say('why_'+d.why,{});return;}c=d.look;var b=[],mine=NET.cartel;
    if(mine&&canDeclare()&&!c.mine&&!c.block)b.push({label:c.owes?'Pay them back':'Declare war',cls:'d',cb:function(){declare(id);}});
    if(!mine)b.push(c.asked?{label:'Asked. Waiting for the boss'}:{label:c.n>=c.cap?'Full house':c.open?'Join them':'Ask to join',cls:'s',cb:function(){joinGang(id);}});
    b.push({label:'Close'});
    showModal(c.name,'',b,{out:'win',stats:'<div class="gprof"><div class="phead"><div class="egof">'+gangFace(c)+'</div><div><small>Boss: '+c.boss+'</small>'+league(c.league)+'<strong class="stack">'+bigCash(c.money)+'</strong><span>'+fmtN(c.glory)+' glory, '+c.wins+' won, '+c.losses+' lost</span></div></div>'+(c.cities&&c.cities.length?brick(c,'Runs '+c.cities.join(', ')):'')+
      (mine&&!c.mine?(c.owes?'<div class="owes" style="text-align:center">Beat your cartel. Payback takes a quarter more</div>':'')+versus('power',mine.atk,'power',c.atk,c.name)+(c.block?'<div class="note" style="text-align:center">'+CWHY[c.block]+'</div>':''):gangBars(c.atk,c.def))+
      '<div class="ptl">Arsenal</div>'+arms(c.arms)+'<div class="ptl">'+c.n+' of '+c.cap+' members</div>'+c.people.map(memberRow).join('')+'</div>'});
  }).catch(function(){say('no_signal');});}
function joinGang(id){gangDo('join',id).then(function(d){if(d&&!d.why)toast(NET.cartel?'You\'re in':'Asked the boss');});}
/* WAR: declared, 12 hours to sign up, 24 hours to fight, 3 attacks each. The server keeps the clock and rolls every attack. */
function canDeclare(){var c=NET.cartel;return !!c&&(c.isBoss||c.isHand);}
function untilTxt(sec){return sec<=0?'any moment':sec<3600?Math.ceil(sec/60)+' min':Math.floor(sec/3600)+'h '+Math.floor(sec%3600/60)+'m';}
function clock(sec){return '<b class="clk" data-t="'+(Date.now()+sec*1000)+'">'+untilTxt(sec)+'</b>';}
setInterval(function(){document.querySelectorAll('.clk').forEach(function(e){e.textContent=untilTxt((e.getAttribute('data-t')-Date.now())/1000);});},20000);
function warPic(k){var p=pic('out_'+k);return p?'<div class="oart win"><img class="own" src="'+p+'" alt=""></div>':getFightArt('gang_war');}
var PRIZE='';
function declare(id,want){var c=NET.cartels.find(function(x){return x.id===id;})||NET.look,ct=c.cities||[];PRIZE=ct.indexOf(want)>=0?want:ct[0]||'';
  showModal('War on '+c.name+'?','',[{label:c.owes?'Pay Them Back':'Declare War',cls:'d',cb:function(){gangDo('war',id,{prize:PRIZE}).then(function(d){if(d&&!d.why){gangTab=1;showTab('cartel');}});}},{label:'Not Today'}],{out:'win',art:warPic('war_ready'),story:'Both sides get 12 hours to sign up, then 24 hours to fight. They can pay you to call it off. A narrow win takes about '+bigCash(c.loot/2)+' from their vault, a clear one up to '+bigCash(c.loot)+'. Lose, and they do the same to yours.',
    stats:prizePick(ct)+versus('power',NET.cartel.atk,'power',c.atk,c.name)});}
function signUp(yes){gangDo(yes?'in':'out','',{},yes?'You\'re in':'You\'re out');}
function tribute(){var f=NET.cartel.front;showModal('Buy some peace?','',[{label:'Pay '+bigCash(f.tribute),cls:'d',cb:function(){gangDo('tribute','',{},'Paid. They went home');}},{label:'Never'}],{out:'win',art:warPic('war_tribute'),story:'It comes out of the cartel\'s vault. '+f.them.name+' gets the money, everybody will hear about it, and nobody bothers you for a day.'});}
function blow(id){if(blow.on)return;blow.on=true;gang('blow',id).then(function(d){if(d.why)say('why_'+d.why,{});}).catch(function(){say('no_signal');}).then(function(){blow.on=false;});}
function blowWindow(w){
  var L=pick(w.won?[['Lights Out','{n} is out of the war. He\'s sitting on the curb with a bag of frozen peas.','Next'],['Good Night, {n}','He swung first. That was his whole plan.','Sweet Dreams'],['Down He Goes','{n} will be telling this story with a different ending.','Sure He Will']]:[['Still Standing','{n} held on, but he\'s limping. The next one has it easier.','Send Somebody'],['Not This Time','You left a dent in {n}. He left one in your car.','We Had Insurance'],['Softened Up','{n} won, technically. His ribs disagree.','Worth It']]);
  if(w.won){grantBaseInfluence(3);gainXP(Math.round(0.02*dayXP(G.level)));trackFightWin();checkMissions();}else gainXP(Math.round(0.006*dayXP(G.level)));save();updateBar();
  showModal(fill(L[0],{n:w.name}),'',[{label:L[2],cls:w.won?'p':'d'}],{out:w.won?'win':'loss',art:egoStand(ego(w.ego)?w.ego:'rookie',w.name).replace('class="stand"','class="stand oart '+(w.won?'win':'loss')+'"').replace(/<\/div>$/,'<div class="tagw">'+(w.won?'DOWN':'MISSED')+'</div></div>'),story:fill(L[1],{n:w.name}),
    stats:'<div class="ledger"><div class="lgc"><span>For the cartel</span><div class="lg '+(w.won?'up':'dn')+'"><b>'+(w.won?'+'+w.pts+' points':'He\'s down to '+fmtN(w.after)+' strength')+'</b></div></div></div>'+versus('power',w.atk,'defense',w.hold,w.name)});}

function face(p,px){return '<u class="egof">'+egoArt(faceOf(p))+'</u>';}
function warHead(f,c,mid,lab){return '<div class="whead"><div class="wside me"><span>'+c.name+'</span><b>'+mid[0]+'</b><small>'+lab+'</small></div><i>VS</i><div class="wside foe"><span>'+f.them.name+'</span><b>'+mid[1]+'</b><small>'+lab+'</small></div></div>';}
function warPage(c){
  var f=c.front,h='',me=netId().id;
  if(f&&f.state==='prep'){var inn=f.line.some(function(x){return x.id===me;});
    h='<div class="emp wbox">'+warHead(f,c,[f.line.length,f.theirs],'signed up')+prizeLine(f)+'<p class="wclk">The fight starts in '+clock(f.fight_in)+'</p>'+
      (inn?'<button class="btn" style="width:100%" onclick="signUp(false)">You\'re in. Back out</button>':'<button class="btn s big1" style="width:100%" onclick="signUp(true)">I\'m in</button>')+
      '<p>'+(f.att?'We came for them. ':'They came for us. ')+'Both sides get the same number of fighters. If too few sign up, the strongest who didn\'t fill the empty places. '+(f.accepted?'<b>They said yes, so half as much glory on top.</b>':'')+'</p><button class="btn" style="width:100%" onclick="donate()">Bring guns for everybody</button></div>'+
      (!f.att&&canDeclare()&&!f.accepted?'<div class="emp"><h4>Your answer</h4><p>Say yes and the winner gets half as much glory on top. Say nothing and the war happens anyway.</p><div class="two"><button class="btn s" onclick="gangDo(\'accept\',\'\',{},\'It\\\'s on\')">Bring it on</button><button class="btn" onclick="tribute()">Pay '+bigCash(f.tribute)+'</button></div></div>':'')+
      '<div class="emp"><h4>Who\'s in</h4>'+(f.line.length?'<div class="lineup">'+f.line.map(function(p){return '<div onclick="openProfile(\''+p.id+'\')">'+face(p)+'<b>'+p.name+'</b><small>Level '+p.level+'</small></div>';}).join('')+'</div>':'<p>Nobody yet. Somebody has to go first.</p>')+'</div>';
    return h;}
  if(f&&f.state==='fight'){var my=f.line.find(function(x){return x.id===me&&x.us;}),foes=f.line.filter(function(x){return !x.us;}),us=f.line.filter(function(x){return x.us;}),left=my?my.left:0;
    h='<div class="emp wbox">'+warHead(f,c,[f.us,f.they],'points')+prizeLine(f)+'<div class="tug"><u style="width:'+(f.us+f.they?Math.max(6,Math.min(94,100*f.us/(f.us+f.they))):50)+'%"></u></div><p class="wclk">Ends in '+clock(f.end_in)+'</p>'+
      (my?'<div class="shots">'+[0,1,2].map(function(i){return '<span class="'+(i<left?'f':'')+'">'+icon('power',30)+'</span>';}).join('')+'<b>'+(left?left+(left===1?' attack left':' attacks left'):'No attacks left')+'</b></div>':'<p>You\'re not in this one. Cheer loudly.</p>')+'<p>Beat somebody and he\'s out. Miss, and he\'s weaker for the next one. At equal points, fewer attacks wins: '+f.used+' for you, '+f.theyused+' for them.</p></div>'+
      '<div class="foes">'+foes.map(function(x){var p=my?my.atk*my.atk/(my.atk*my.atk+x.hold*x.hold):0;return '<div class="foe1'+(x.down?' out':'')+'" id="f-'+x.id+'"><div class="fpic" onclick="openProfile(\''+x.id+'\')">'+face(x)+'<em>'+x.val+'</em>'+(x.down?'<div class="tagw">DOWN</div>':'')+'</div><b>'+x.name+'</b><small>Level '+x.level+(x.weak&&!x.down?', <span>hurt</span>':'')+'</small>'+
        (x.down?'':(my?versus('power',my.atk,'defense',x.hold,'Them','',1)+'<div class="oddsT">'+oddsWord(p)+'</div>':'<small>'+fmtN(x.hold)+' strength</small>')+(left?'<button class="btn d" onclick="blow(\''+x.id+'\')">Attack</button>':''))+'</div>';}).join('')+'</div>'+
      '<div class="emp"><h4>Our side</h4><div class="lineup">'+us.map(function(p){return '<div class="'+(p.down?'out':'')+'" onclick="openProfile(\''+p.id+'\')">'+face(p)+'<b>'+p.name+'</b><small>'+(p.down?'Down. ':'')+(p.left?p.left+' left':'Done')+(p.pts?', '+p.pts+' pts':'')+'</small></div>';}).join('')+'</div></div>'+blows(f);
    return h;}
  if(f&&f.state==='done'&&f.line.length){var mine=f.line.find(function(x){return x.id===me&&x.us;});
    h='<div class="emp wbox done">'+warHead(f,c,[f.us,f.they],'points')+'<h4 class="'+(f.won?'good':'bad1')+'">'+(f.won===null?'Dead even':f.won?'We won':'They won')+(f.won!==null&&f.us===f.they?', with fewer attacks':'')+'</h4>'+(f.won===null?'':'<p>'+(f.won?fmt(f.loot)+' taken, +'+f.glory+' glory.'+(mine&&mine.cut?' Your cut: '+fmt(mine.cut)+'.':''):fmt(f.loot)+' lost, \u2212'+f.glory+' glory. For four days you can go back for it, whatever their league.')+'</p>')+
      '<div class="lineup">'+f.line.filter(function(x){return x.us&&x.pts;}).sort(function(a,b){return b.pts-a.pts;}).map(function(p){return '<div>'+face(p)+'<b>'+p.name+'</b><small>'+p.pts+' pts</small></div>';}).join('')+'</div></div>';}
  else if(f&&f.state==='off')h='<div class="note">'+(f.att?f.them.name+' paid '+fmt(f.loot)+' to call off the war.':'You paid '+f.them.name+' '+fmt(f.loot)+' to go home.')+'</div>';
  var l=NET.cartels.filter(function(x){return !x.mine;}).sort(function(a,b){return (b.owes?1:0)-(a.owes?1:0)||(a.block?1:0)-(b.block?1:0)||b.loot-a.loot;});
  h+='<div class="emp"><p>'+(c.rest>0?'Everybody\'s sleeping it off. The next war can start in '+clock(c.rest)+'.':canDeclare()?'Pick a cartel from your own league or higher. Whoever beat you last is fair game in any league.':'The boss or his Right Hand declares. You sign up, fight, and share the loot by points.')+'</p></div>';
  return h+(l.length?l.map(function(x){return '<div class="emp gwar'+(x.owes?' rev':'')+'" id="g-'+x.id+'"><div class="gtop" onclick="openGang('+x.id+')"><u class="egof">'+gangFace(x)+'</u><div><b>'+x.name+'</b>'+league(x.league)+'<span>'+x.n+(x.n===1?' member':' members')+', '+fmtN(x.glory)+' glory</span></div><strong class="stack">'+bigCash(x.money)+'</strong></div>'+(x.owes?'<div class="owes">Beat you last time. Payback takes a quarter more</div>':'')+versus('power',c.atk,'power',x.atk,'Them','',1)+
    (x.block?'<p class="gsum">'+CWHY[x.block]+'</p>':canDeclare()?'<button class="btn d" style="width:100%" onclick="declare('+x.id+')">'+(x.owes?'Pay them back':'Declare war')+', up to '+bigCash(x.loot)+'</button>':'<p class="gsum">Worth up to '+bigCash(x.loot)+'</p>')+'</div>';}).join(''):'<div class="note">You\'re the only cartel in town. Enjoy it while it lasts.</div>');}
function blows(f){return f.blows.length?'<div class="stitle">Blow by blow</div>'+f.blows.map(function(b){return '<div class="blowr '+(b.us?'u':'t')+'">'+(b.won?'<b>'+b.who+'</b> knocked out <b>'+b.target+'</b>':'<b>'+b.who+'</b> hurt <b>'+b.target+'</b>')+'<em>'+(b.won?'+'+b.pts:'')+'</em><small>'+(b.ago<120?'just now':ago(b.ago))+'</small></div>';}).join(''):'';}

/* news about the war, told once, with a choice in it */
function warNews(){
  var c=NET.cartel,f=c&&c.front;if(!G||!f||tutShow())return;var k=f.id+f.state;if(G.warNews===k||modalOpen()&&document.getElementById('settingsWrap').classList.contains('open'))return;var me=f.line.find(function(x){return x.id===netId().id&&x.us;});
  G.warNews=k;save();var go=function(){gangTab=1;showTab('cartel');};
  if(f.state==='prep'&&!me){var lead=canDeclare()&&!f.att;
    showModal(f.att?'We\'re Going To War':'They Want A War','',(lead?[{label:'Bring It On\nHalf as much glory on top for the winner.',cls:'s',cb:function(){gangDo('accept','',{},'It\'s on');go();}},{label:'Pay '+bigCash(f.tribute)+'\nThey go home. Everybody hears about it.',cb:tribute}]:[{label:'I\'m In',cls:'s',cb:function(){signUp(true);go();}}]).concat({label:'Let Me Think'}),
      {out:'win',art:warPic('war_ready'),story:(f.att?c.name+' is going after '+f.them.name+'.':f.them.name+' declared war on '+c.name+'.')+' The fight starts in '+untilTxt(f.fight_in)+'. Whoever shows up shares the loot.'});}
  else if(f.state==='fight')showModal('It\'s On','',me?[{label:'Let\'s Go',cls:'d',cb:go},{label:'In A Minute'}]:[{label:'Watch',cb:go},{label:'Later'}],{out:'win',art:warPic('war_ready'),story:c.name+' against '+f.them.name+'. '+(me?(me.auto?'You didn\'t sign up, but they needed you. ':'')+'You have 3 attacks and '+untilTxt(f.end_in)+'. Three misses are still three favors for the next guy.':'You\'re not in the line-up, but the seats are good.')});
  else if(f.state==='done'&&f.line.length){if(f.won)G.gangWins=(G.gangWins||0)+1;save();showModal(f.won===null?'Dead Even':f.won?'We Won The War':'We Lost The War','',[{label:f.won===false?'Remember This':'Good',cls:f.won===false?'d':'p'}],{out:f.won===false?'loss':'win',art:'<div class="oart '+(f.won===false?'loss':'win')+'">'+(pic(f.won===false?'out_war_lost':'out_war_won')?'<img class="own" src="'+pic(f.won===false?'out_war_lost':'out_war_won')+'" alt="">':getFightArt('gang_war'))+'<div class="tagw">'+(f.won===null?'EVEN':f.won?'YOURS':'BEATEN')+'</div></div>',
      story:f.won===null?'Same points, same mess. Everybody went home.':f.won?f.them.name+' will need a new vault. And a new door.':f.them.name+' walked out with part of the vault. You have four days to go back for it.',stats:'<div class="ledger"><div class="lgc"><span>'+f.us+' to '+f.they+'</span>'+(f.won===null?'':'<div class="lg '+(f.won?'up':'dn')+'"><b>'+(f.won?'+':'\u2212')+fmt(f.loot)+'</b></div><div class="lg '+(f.won?'up':'dn')+'"><b>'+(f.won?'+':'\u2212')+f.glory+' glory</b></div>')+(f.prize&&f.won===f.att&&f.won!==null?'<div class="lg '+(f.won?'up':'dn')+'"><b>'+f.prize+'</b></div>':'')+'</div></div>'});}
  else if(f.state==='off'&&f.att)showModal('They Paid Up','',[{label:'Easy Money',cls:'p'}],{out:'win',art:warPic('war_tribute'),story:f.them.name+' put '+fmt(f.loot)+' on the table and asked you nicely to go home.'});}

/* donate */
var GIVE={};
function donate(){var c=NET.cartel,max=Math.max(0,Math.min(Math.floor(G.cash),c.daily));GIVE={cash:0,gear:{}};
  var its=ITEMS.filter(function(i){return ['weapon','armor','vehicle'].indexOf(i.cat)>=0&&(i.atk||i.def)&&!i.consumable&&G.inv[i.id]>0;}).sort(function(a,b){return (b.base||b.cost)-(a.base||a.cost);}).slice(0,12);
  showModal('For the cartel','',[{label:'Give It',cls:'s',cb:function(){var gear={};Object.keys(GIVE.gear).forEach(function(k){if(GIVE.gear[k]>0)gear[k]=GIVE.gear[k];});
      payOp({rpc:'gang',what:'give',x:{cash:GIVE.cash,gear:gear},cost:{cash:GIVE.cash,gear:gear}}).then(function(d){if(d.why)say('why_'+d.why,{});else toast('The cartel says thanks');render();}).catch(lateOp);}},{label:'Keep It'}],
    {out:'win',story:'Money raises the league. Guns, armor and wheels raise attack and defense. It stays with the cartel, even if you leave.',stats:'<div class="gprof"><div class="mvh">'+clean('money',34)+'<b>Cash</b></div>'+slide('giveCash',0,max,0)+
      its.map(function(i){return '<div class="mv"><div class="mvh">'+clean(i.id,34)+'<b>'+i.name+'</b></div><div class="mvr"><span>Yours<b>'+fmtN(G.inv[i.id])+'</b></span><input type="range" min="0" max="'+Math.min(1000,G.inv[i.id])+'" value="0" aria-label="'+i.name+'" oninput="giveGear(this,\''+i.id+'\')"><span>Give<b>0</b></span></div></div>';}).join('')+'<p class="gsum" id="gsum"></p></div>'});
  window.onSlide=function(e){if(e.id==='giveCash'){GIVE.cash=slideVal(e);giveSum();}};slideSee(document.getElementById('giveCash'));}
function giveGear(e,id){GIVE.gear[id]=+e.value;e.nextElementSibling.querySelector('b').textContent=e.value;e.previousElementSibling.querySelector('b').textContent=fmtN(G.inv[id]-e.value);giveSum();}
function giveSum(){var v=GIVE.cash;Object.keys(GIVE.gear).forEach(function(k){var i=ITEMS.find(function(x){return x.id===k;});v+=GIVE.gear[k]*(i.base||i.cost);});var c=NET.cartel,e=document.getElementById('gsum'),over=v>c.daily;
  e.className='gsum'+(over?' bad1':'');e.textContent=over?'Too much for one day. You can give '+fmt(c.daily)+' more today.':'Worth '+fmt(v)+'. You can give '+fmt(c.daily)+' more today.';}

/* the boss's desk */
var UPS=[['walls','Walls','walls','10% more defense',10,function(n){return 250000*Math.pow(2.5,n);}],['war','War room','war','10% more attack',10,function(n){return 250000*Math.pow(2.5,n);}],['rooms','More beds','rooms','Room for 5 more members',4,function(n){return 500000*Math.pow(4,n);}]];
function desk(c){
  var h='<div class="emp"><h4>The boss\'s desk</h4>'+UPS.map(function(u){var n=c[u[0]],cost=Math.ceil(u[5](n)),max=n>=u[4];return '<div class="askrow">'+icon(u[2],42)+'<span><b>'+u[1]+(n?', level '+n:'')+'</b><small>'+(max?'As good as it gets':u[3]+' for '+bigCash(cost))+'</small></span>'+(max?'':'<button class="btn sm '+(c.money>=cost?'p':'')+'" '+(c.money>=cost?'':'disabled')+' onclick="gangDo(\'spend\',\'\',{k:\''+u[0]+'\'},\''+u[1]+' upgraded\')">Build</button>')+'</div>';}).join('')+
    '<div class="two"><button class="btn" onclick="buyArms()">Buy guns</button><button class="btn '+(c.payday&&c.money>=c.n*200?'s':'')+'" '+(c.payday&&c.money>=c.n*200?'':'disabled')+' onclick="payday()">'+(c.payday?'Payday':'Paid today')+'</button></div><button class="btn" style="width:100%;margin-top:9px" onclick="gangDo(\'door\')">'+(c.open?'Doors are open. Make people ask first':'People ask first. Open the doors')+'</button></div>';
  return (c.asks.length?'<div class="emp"><h4>Wants in</h4>'+c.asks.map(function(p){return '<div class="askrow"><u class="egof" onclick="openProfile(\''+p.id+'\')">'+egoArt(faceOf(p))+'</u><span><b>'+p.name+'</b><small>Level '+p.level+', '+fmtN(p.power)+' power</small></span><button class="btn sm s" onclick="gangDo(\'yes\',\''+p.id+'\')">Let him in</button><button class="btn sm" onclick="gangDo(\'no\',\''+p.id+'\')">No</button></div>';}).join('')+'</div>':'')+h;}
function buyArms(){var c=NET.cartel,l=ITEMS.filter(function(i){return ['weapon','armor','vehicle'].indexOf(i.cat)>=0&&(i.atk||i.def)&&!i.consumable&&(i.base||i.cost)<=c.money;}).sort(function(a,b){return (b.atk+b.def)/(b.base||b.cost)-(a.atk+a.def)/(a.base||a.cost);}).slice(0,12);
  showModal('Arms Dealer','',[{label:'Done'}],{out:'win',story:l.length?'A man with a very long coat. He takes cartel money: '+bigCash(c.money)+' in the vault.':'The man with the long coat looked at your vault and closed his coat.',stats:'<div class="gprof">'+l.map(function(i){var p=i.base||i.cost,n=Math.min(10,Math.floor(c.money/p));return '<div class="askrow">'+clean(i.id,42)+'<span><b>'+i.name+'</b><small>'+(i.atk?'+'+i.atk+' attack ':'')+(i.def?'+'+i.def+' defense ':'')+'for '+bigCash(p)+'</small></span><button class="btn sm s" onclick="armsBuy(\''+i.id+'\',1)">1</button>'+(n>1?'<button class="btn sm s" onclick="armsBuy(\''+i.id+'\','+n+')">'+n+'</button>':'')+'</div>';}).join('')+'</div>'});}
function armsBuy(id,n){document.getElementById('mwrap').classList.remove('open');gangDo('spend','',{k:'arms',id:id,n:n},'Into the arsenal').then(function(d){if(d&&!d.why)buyArms();});}
function payday(){var c=NET.cartel,hi=Math.floor(c.money/2),lo=c.n*100,v=lo;showModal('Payday','',[{label:'Pay Everybody',cls:'s',cb:function(){gangDo('payday','',{cash:v},'Everybody got paid');}},{label:'Not Today'}],{out:'win',story:'Split evenly between all '+c.n+', you included. Up to half the vault, once a day. It can drop you a league.',stats:'<div class="gprof">'+slide('paySum',lo,hi,300)+'<p class="gsum" id="gsum"></p></div>'});
  window.onSlide=function(e){if(e.id!=='paySum')return;v=slideVal(e);document.getElementById('gsum').textContent=fmt(Math.floor(v/c.n))+' each';};slideSee(document.getElementById('paySum'));}
function memberMenu(id){var m=NET.cartel.people.find(function(x){return x.id===id;});showModal(m.name,gangRank(m)+'. Gave '+fmt(m.given)+' so far.',[{label:'See his profile',cls:'p',cb:function(){openProfile(id);}},{label:m.hand?'Take back the Right Hand':'Make him your Right Hand\nHe can declare wars too.',cls:'s',cb:function(){gangDo('hand',id);}},{label:'Give him the chair',cb:function(){showModal('Step down?',m.name+' becomes the boss and you don\'t. No take-backs.',[{label:'Give Him The Chair',cls:'d',cb:function(){gangDo('pass',id);}},{label:'It\'s My Chair'}]);}},{label:'Throw him out',cls:'d',cb:function(){gangDo('kick',id);}},{label:'Close'}]);}
// is there something for me to do in the war?
function warCall(){var c=NET.cartel,f=c.front,me=f&&f.line.find(function(x){return x.id===netId().id&&x.us;});return f&&f.state==='prep'?!me:f&&f.state==='fight'?!!(me&&me.left):canDeclare()&&NET.cartels.some(function(x){return x.owes&&!x.block;});}
function leaveGang(){var c=NET.cartel;showModal('Walk away?',c.isBoss?(c.n>1?'The chair goes to whoever gave the most. Your donations stay.':'You\'re the last one here. The cartel closes and the vault goes with it.'):'Your donations stay with them.',[{label:'Walk Away',cls:'d',cb:function(){gangDo('leave').then(function(d){if(d&&!d.why){G.cartel=null;save();render();}});}},{label:'Stay'}]);}

/* the page */
var _rcC=renderCartel;
renderCartel=function(el){
  var c=NET.cartel;
  if(!NET.on||!NET.cartels){_rcC(el);if(NET.on)el.querySelector('.stitle').insertAdjacentHTML('afterend','<div class="note">'+(NET.state==='down'?'No signal. The cartels will be here when you\'re back.':NET.state==='ok'?'Cartels with other players switch on once the server is updated.':'Looking for the other cartels...')+'</div>');el.querySelectorAll('.note').forEach(function(n){if(/server backend/.test(n.textContent))n.remove();});return;}
  if(!c){
    var need=G.cartel?'':'<p>Put this on the table and the old men will listen. The gear goes to your soldiers.</p>'+cartelNeeds();
    el.innerHTML='<div class="stitle">Cartel</div><div class="emp"><h4>'+(G.cartel?'Your cartel needs a name nobody else has':'Start your own')+'</h4>'+need+'<input type="text" id="cartelNameIn" maxlength="24" placeholder="Cartel name" aria-label="Cartel name" style="width:100%;margin:8px 0"/><button class="btn p" style="width:100%" onclick="'+(G.cartel?'gangDo(\'found\',\'\',{name:document.getElementById(\'cartelNameIn\').value})':'doCreateCartel()')+'">'+(G.cartel?'Take the name':'Start the cartel')+'</button></div>'+
      '<div class="stitle">Join one</div><div class="note">Members fight wars together and share the loot, and the boss can call a payday.</div>'+gangBoard();return;}
  var tabs='<div class="gtabs">'+['Base','War','People','Turf'].map(function(t,i){return '<button class="'+(gangTab===i?'on':'')+(i===1&&warCall()?' loud':'')+'" onclick="gangTab='+i+';render()">'+t+'</button>';}).join('')+'</div>',h='',nx=LG_MIN[c.league+1];
  if(gangTab===0)h='<div class="emp ghead"><div class="gtop">'+(hasCrest(c)?'<u class="egof">'+gangFace(c)+'</u>':own('league'+c.league,86))+'<div><b>'+c.name+'</b>'+league(c.league)+'<span>Number '+c.rank+' of '+NET.cartels.length+'. '+fmtN(c.glory)+' glory, '+c.wins+' won, '+c.losses+' lost</span></div></div>'+meter('In the vault',c.money,nx||c.money,'',1)+'<p>'+(nx?bigCash(nx-c.money)+' more and you play in the '+LEAGUES[c.league+1]+' League. Bigger league, bigger vaults to win.':'Nobody plays higher than this.')+'</p>'+gangBars(c.atk,c.def)+'<button class="btn s" style="width:100%" onclick="donate()">Donate</button><p class="gsum">You gave '+bigCash(c.given)+' so far. You\'re '+(c.isBoss?'the boss':gangRank({given:c.given}))+'.</p></div>'+
      lookCard(c)+(c.isBoss?desk(c):'')+'<div class="emp"><h4>Arsenal</h4>'+arms(c.stock)+'</div><div class="stitle">What happened</div>'+c.log.map(function(l){return '<div class="note">'+l.t+' <small class="when">'+(l.ago<120?'just now':ago(l.ago))+'</small></div>';}).join('');
  else if(gangTab===1)h=warPage(c);
  else if(gangTab===2)h='<div class="note">'+c.n+' of '+c.cap+' beds taken. Donating moves you up: Soldier, Captain, Underboss, Consigliere.</div><div class="board">'+c.people.map(function(m){return c.isBoss&&!m.boss?memberRow(m).replace('openProfile(','memberMenu('):memberRow(m);}).join('')+'</div><div class="palb"><button class="btn s" onclick="inviteFriends()">Invite a friend</button><button class="btn" onclick="leaveGang()">Walk away</button></div>';
  else if(NET.turf)h=turfPage(c);
  else{var d=document.createElement('div');_rcC(d);d.querySelectorAll('.stitle')[0].remove();var g2=d.querySelector('.g2');if(g2)g2.remove();var cd=d.querySelector('.card');if(cd)cd.remove();h='<div class="note">Cities are your own business. Hold one and you pay 5% less when buying there. Holding '+(G.cartel.turf.length?G.cartel.turf.join(', '):'none')+'.</div>'+d.innerHTML;}
  el.innerHTML='<div class="stitle">Cartel</div>'+tabs+h;};
var _gC=guides;guides=function(){var g=_gC();if(tutShow()||!NET.cartel)return g;var c=NET.cartel,up=[],r=(NET.cartels||[]).find(function(x){return x.owes&&!x.block;});
  if(c.isBoss&&c.asks.length)up.push({tab:'cartel',text:c.asks[0].name+' wants to join '+c.name,loud:true,pre:function(){gangTab=0;},find:function(){return document.querySelector('.askrow .btn');}});
  var f=c.front,me=f&&f.line.find(function(x){return x.id===netId().id&&x.us;}),W=function(t,sel){up.push({tab:'cartel',text:t,loud:true,pre:function(){gangTab=1;},find:function(){return document.querySelector(sel);}});};
  if(f&&f.state==='fight'&&me&&me.left&&f.line.some(function(x){return !x.us&&!x.down;}))W(me.left+(me.left===1?' attack':' attacks')+' left in the war with '+f.them.name,'.foe1:not(.out) .btn');
  else if(f&&f.state==='prep'&&!me)W('War with '+f.them.name+' in '+untilTxt(f.fight_in)+'. Are you in?','.wbox .btn');
  else if(r&&canDeclare())W(r.name+' beat the cartel. Pay them back','#g-'+r.id+' .btn');
  return up.concat(g);};
