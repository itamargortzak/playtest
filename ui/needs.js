/* WHAT YOU NEED, the same everywhere: an icon with a green ring when you have it and a red ring when you don't. Tap one to go and get it.
   GUT FEELING: the game never shows a chance as a number. It gives you a hint, and the hint depends on what you own and who you are. */
function need(ic,name,have,want,go,money){var ok=have>=want;
  return '<button type="button" class="req '+(ok?'ok':'no')+'" '+(go?'onclick="event.stopPropagation();'+go+'"':'disabled')+'><span class="ring">'+(ic==='power'||ic==='crew'?icon(ic,30):getSprite(ic,30).replace(/ data-tip="[^"]*"/g,''))+'</span><span>'+name+' <b>'+(money?fmt(want):fmtN(Math.min(have,want))+'/'+fmtN(want))+'</b></span></button>';}
function needCash(n){return need('money','Cash',G.cash,n,'',true);}
function needItem(id,n){var it=ITEMS.find(function(x){return x.id===id;})||SPECIAL_ITEMS[id]||{name:id};return need(id,it.name,G.inv[id]||0,n,'getIt(\''+id+'\')');}
function needCrew(t,n){var c=CREW_TYPES.find(function(x){return x.id===t;})||{name:'Crew'},r=G.crewRoster||{};return need(t,c.name,r[t]||0,n,'getMan(\''+t+'\')');}
function needDope(d,n){return need(d,DRUGS.find(function(x){return x.id===d;}).name,G.dope[d]||0,n,'showTab(\'deal\')');}
function needLevel(n){return G.level>=n?'':'<span class="req no rlv"><span class="ring"><b>'+n+'</b></span><span>Level <b>'+n+'</b></span></span>';}
function needs(a){a=a.filter(Boolean);return a.length?'<div class="reqs">'+a.join('')+'</div>':'';}
function getIt(id){var it=ITEMS.find(function(x){return x.id===id;});if(!it)return;document.getElementById('mwrap').classList.remove('open');follow({tab:'inv',pre:function(){invTab=it.cat;},find:function(){return document.querySelector('#main [onclick*="doBuyItem(\''+id+'\'"]');}});}
function getMan(t){document.getElementById('mwrap').classList.remove('open');follow({tab:'crew',find:function(){return document.querySelector('[data-hire='+(CREW_TYPES.some(function(c){return c.id===t;})?t:'thug')+']');}});}
reqChips=function(j){return needs([j.reqCrew?need('crew','Crew',G.crew,j.reqCrew,'getMan()'):''].concat(Object.keys(j.reqItems).map(function(i){return needItem(i,j.reqItems[i]);})));};
function projectNeeds(t){var c=t.cost,m=function(o,f){return Object.keys(o||{}).map(function(k){return f(k,o[k]);});};return needs([needLevel(t.unlockLvl),needCash(c.cash||0)].concat(m(c.items,needItem),m(c.crew,needCrew),m(c.dope,needDope)));}
// a better man can stand in for a smaller one at a facility, so the ring follows the real rule
function facilityNeeds(cost,crew){return needs([needCash(cost)].concat(Object.keys(crew||{}).map(function(k){var one={};one[k]=crew[k];return hasCrewFor(one)?needCrew(k,crew[k]).replace('req no','req ok').replace(/<b>\d+\//,'<b>'+crew[k]+'/'):needCrew(k,crew[k]);})));}
cartelNeeds=function(){var P={guns:['ak47','Guns, any kind'],vests:['kevlar','Vests and armor'],rides:['car','Rides']};return needs([needCash(CARTEL_CASH)].concat(CARTEL_GEAR.map(function(g){return need(P[g[0]][0],P[g[0]][1],gearCount(g[2]),g[1],'getIt(\''+g[2][0]+'\')');})));};
function missionNeeds(m){if(m.type==='ownItem')return needs([needItem(m.item,m.target)]);if(m.type==='ownEach')return needs(m.items.map(function(i){return needItem(i,1);}));if(m.type==='crewAndItem')return needs([need('crew','Crew',G.crew,m.crew,'getMan()'),needItem(m.item,m.itemQty)]);
  if(m.type==='crew')return needs([need('crew','Crew',G.crew,m.target,'getMan()')]);if(m.type==='worldDom')return needs([needItem('island',1)]);return '';}

/* pockets */
function pockets(){var h=dopeHeld(),c=totalStorage(),p=Math.min(100,100*h/c),k=p>=95?'bad':p>=70?'mid':'good';
  return '<div class="pock '+k+'"><div class="pt1"><span>Pockets</span><b>'+fmtN(h)+' <i>of '+fmtN(c)+'</i></b></div><div class="pbar"><i style="width:'+p+'%"></i></div><div class="pt2"><span>'+(c>h?'Room for '+fmtN(c-h)+' more':'Full. Sell something first')+'</span><button onclick="moreRoom()">Get more room</button></div></div>';}
function moreRoom(){if(G.level>=4&&projectTier('p1')&&!projectTier('p3')){document.getElementById('mwrap').classList.remove('open');enter('projects','p3');return;}if(NET.social&&!NET.social.friends.length&&!moreRoom.told){moreRoom.told=1;showModal('Bigger Pockets','Every friend you bring carries dope for you too. No limit on friends.',[{label:'Invite A Friend',cls:'s',cb:inviteFriends},{label:'Buy A Bigger Bag',cls:'p',cb:moreRoom}]);return;}var it=ITEMS.filter(function(i){return i.cat==='storage'&&i.lvl<=G.level;}).pop();if(!it){var f=ITEMS.filter(function(i){return i.cat==='storage';})[0];showModal('Bigger Pockets','You get 10 more slots every level. The first real storage, a '+f.name+', opens at level '+f.lvl+'.',[{label:'Got It',cls:'p'}]);return;}getIt(it.id);}

/* gut feeling: [likely, could go either way, unlikely] */
var GUT={fight:['They look nervous.','Could go either way.','There\'s a lot of them, and they\'re calm.'],hold:['Your armor should hold.','It might hold. Might.','You\'re not dressed for this.'],
 bribe:['He keeps looking at your pockets.','Hard to read, this one.','He\'s polishing his badge.'],talk:['You\'ve talked your way out of worse.','You have half a story ready.','You mumble when you\'re nervous.'],run:['Your legs know the way.','It\'s a long street.','You skipped cardio. For years.'],
 move:['They\'ve done this in the dark before.','Depends who\'s driving.','You have a wheelbarrow and a dream.'],fixer:['He usually picks up.','He usually picks up.','He usually picks up.'],tax:['Boring man, boring file.','He brought two pens.','He brought a team.'],border:['She wants to go home early.','Her boss is watching.','They changed the staff last week.']};
function band(p){return p>=0.62?0:p>=0.38?1:2;}
function gut(k,p){return '\n'+GUT[k][band(p)];}
function oddsWord(p){return p>=0.85?'Easy work':p>=0.62?'Looks good':p>=0.45?'Could go either way':p>=0.25?'Risky':p>=0.08?'Bad idea':'Don\'t even try';}
oddsBar=function(p){var q=p/100,n=q>=0.85?5:q>=0.62?4:q>=0.45?3:q>=0.25?2:q>=0.08?1:0,k=n>=4?'good':n>=3?'mid':'bad',h='';for(var i=0;i<5;i++)h+='<i class="'+(i<n?'f':'')+'"></i>';return '<div class="pips '+k+'">'+h+'</div><div class="oddsT '+k+'">'+oddsWord(q)+'</div>';};
// Risk of the job itself, in plain words. How well they know your face there is a separate line, only once you've been there.
var SPOTS=[['Coast is clear','Good to go','Quiet street'],['Somebody waved at you','They\'re starting to know your face','Same shirt again?'],['Somebody noticed','Curtains are moving','A dog keeps barking'],['They know your car','New cameras, huh','Too quiet'],['They\'re probably waiting','Everyone went silent','That van wasn\'t here'],['They saved you a seat','They\'re waiting for you','Don\'t go back there']];
function oneOf(a,j){var n=0;for(var i=0;i<j.id.length;i++)n=n*7+j.id.charCodeAt(i);return a[n%a.length];}
function riskLvl(r){return r<0.2?0:r<0.35?1:2;}
function riskTag(r){var i=riskLvl(r);return '<span class="tag rk'+i+'">'+['Low','Medium','High'][i]+' risk</span>';}
function spotLine(j){if(!recentRuns(j))return '';var h=heatChance(j);return '<p class="spotl s'+(h<=0?0:h<0.45?1:2)+'">'+spotWord(j)+'.</p>';}
function spotWord(j){var h=heatChance(j),free=freeRuns(j)-recentRuns(j);return oneOf(SPOTS[h<=0?(free>1?0:1):h<0.2?2:h<0.45?3:h<0.8?4:5],j);}
function copsWord(c){return (c.risk<0.055?'Sleepy cops':c.risk<0.085?'Cops on the corner':'Strict cops')+(c.failRate<0.045?', easy to pay off':c.failRate<0.09?', most of them take money':', hard to pay off');}
// buttons with a second line
var _showG=_show;_show=function(){_showG.apply(this,arguments);document.querySelectorAll('#mBtns button').forEach(function(b){var t=b.textContent.split('\n');if(t.length>1){b.textContent=t[0];var s=document.createElement('small');s.textContent=t[1];b.appendChild(s);}});};

/* FACE-OFF: you on the left, them on the right, only the two numbers that decide the fight */
function versus(mine,a,theirs,b,who,sub,small){var k=a>=1.25*b?'good':a>=0.8*b?'mid':'bad',p=Math.max(8,Math.min(92,100*a/Math.max(1,a+b))),L={power:'Attack',defense:'Defense'};
  function side(c,t,ic,v,s){return '<div class="'+c+'"><span>'+t+'</span><div>'+icon(ic,small?22:44)+'<b'+(v>=1000?' class="lng"':'')+'>'+(v>=(small?1e4:1e5)?fmtShort(v).replace('$',''):fmtN(v))+'</b></div>'+(small?'':'<small>'+L[ic]+(s?', '+s:'')+'</small>')+'</div>';}
  return '<div class="vs '+k+(small?' sm':'')+'">'+side('me','You',mine,a,'')+'<i>VS</i>'+side('foe',who||'Them',theirs,b,sub?sub.toLowerCase():'')+'<div class="tug"><u style="width:'+p+'%"></u></div></div>';}
