/* TURF: real cartels run real cities. Their name is on the wall, outsiders leave 3% of what they sell there, members buy 5% cheaper.
   Empty cities are bought with the cartel's money, the rest change hands in wars (dw_gang 'claim', 'war', 'toll', 'crest', 'tag'). Nothing here shows until the server knows about turf. */
var TOLL=0.03;NET.turf=null;NET.crowd=null;
function turfOf(city){return NET.on&&NET.turf&&NET.turf[city]||null;}
function myTurf(city){var t=turfOf(city);return !!t&&!!NET.cartel&&t.id===NET.cartel.id;}
function toll(city){return turfOf(city)&&!myTurf(city)&&!tutOn()?TOLL:0;}
function payToll(city,worth){if(!toll(city))return;G.toll=G.toll||{};G.toll[city]=(G.toll[city]||0)+Math.round(worth*TOLL);}
var _nsT=netSync;netSync=function(){return Promise.resolve(_nsT()).then(function(r){var t=G&&G.toll;if(!t||!NET.turf||NET.state!=='ok'||!Object.keys(t).length)return r;G.toll={};payOp({rpc:'gang',what:'toll',x:t}).catch(function(){});return r;});};

/* how a cartel looks */
function crestOf(id){return CRESTS.find(function(x){return x[0]===id;});}
function tagOf(id){return TAGS.find(function(x){return x[0]===id;})||TAGS[0];}
function hasCrest(c){return !!(c&&c.crest&&pic('crest_'+c.crest));}
function gangFace(c){return hasCrest(c)?'<img class="own crst" src="'+pic('crest_'+c.crest)+'" alt="">':egoArt(ego(c.ego)?c.ego:'rookie');}
function brick(c,line,btn,city){var t=tagOf(c&&c.tag),n=c?c.name:'',i=c&&pic('tag_'+t[0]),w=city&&cityPic(city)||pic('wall_'+(c?c.id%3:0));
  return '<div class="wall'+(c?'':' bare')+(city&&cityPic(city)?' town':'')+'"'+(w?' style="background-image:url('+w+')"':'')+'>'+(c?(i?'<img class="wtag" src="'+i+'" alt="">':'')+'<div class="wname" style="font-size:'+Math.max(20,Math.min(46,Math.round(470/Math.max(6,n.length))))+'px;color:'+t[5]+';--o:'+t[6]+'">'+n+'</div>':'')+'<p>'+line+'</p>'+(btn||'')+'</div>';}
function q1(s){return String(s).replace(/'/g,'\\x27');}

/* on the Deal page */
function crowdLine(){var c=NET.on&&NET.state==='ok'&&NET.crowd;return c?'<div class="crowd"><i></i>'+(c.now>1?'<b>'+fmtN(c.now)+'</b> dealers online':'You\'re the only dealer online')+(c.today>1?', '+fmtN(c.today)+' today':'')+'</div>':'';}
function runBy(city){var t=turfOf(city);return t?'<em class="runby'+(myTurf(city)?' me':'')+'"><u class="egof">'+gangFace(t)+'</u>'+(myTurf(city)?'Yours':t.name)+'</em>':'';}
function cityWall(city){if(!NET.on||!NET.turf||tutShow())return '';var t=turfOf(city),c=NET.cartel;
  if(!t)return brick(null,'Nobody runs '+city+'.',c&&canDeclare()&&canClaim()?'<button class="btn sm s" onclick="claimCity(\''+q1(city)+'\')">Take it for '+bigCash(c.claim)+'</button>':c||G.cartel?'':'<button class="btn sm" onclick="showTab(\'cartel\')">Get a cartel, take the city</button>',city);
  return '<div onclick="openGang('+t.id+')">'+brick(t,myTurf(city)?'Your turf.':'This is not your turf.','',city)+'</div>';}

/* the Turf page */
function canClaim(){var c=NET.cartel;return !!c&&c.cities.length<c.turfcap&&c.money>=c.claim;}
function claimCity(city){var c=NET.cartel;showModal('Take '+city+'?','',[{label:'Take It',cls:'s',cb:function(){gang('claim',city,{},code16()).then(function(d){if(d.why){say('why_'+d.why,{});return;}
    showModal(city+' Is Yours','',[{label:'Get The Paint',cls:'p'}],{out:'win',story:'Everybody who deals here now leaves 3% with the cartel. They\'ll complain about it to each other.',stats:brick(NET.cartel,'Fresh paint. Don\'t lean on it.')});}).catch(function(){say('no_signal');});}},{label:'Not Today'}],
  {out:'win',story:'It costs the vault '+fmt(c.claim)+' and nobody gets hurt. Other cartels can come and take it in a war.',stats:brick(c,'Outsiders leave 3% of every sale. Members buy 5% cheaper.')});}
function turfPage(c){var full=c.cities.length>=c.turfcap,h='<div class="emp"><h4>'+(c.cities.length?'You run '+c.cities.length+(c.cities.length===1?' city':' cities'):'No cities yet')+'</h4><p>Outsiders leave 3% of every sale with whoever runs the city. Members buy 5% cheaper there. In your league you can take up to '+c.turfcap+(c.turfcap===1?' city':' cities')+', and win more in wars.</p>'+
    (c.took>0?'<p class="tooks">'+clean('money',30)+'<b>'+fmt(c.took)+'</b> collected so far</p>':'')+(full?'':'<p>The next empty city costs '+bigCash(c.claim)+' from the vault'+(c.money<c.claim?'. '+bigCash(c.claim-c.money)+' short.':canDeclare()?'.':'. The boss or his Right Hand can take it.')+'</p>'+(c.money<c.claim?'<button class="btn s" style="width:100%" onclick="donate()">Donate</button>':''))+'</div>';
  return h+COUNTRIES.map(function(co){return '<div class="stitle">'+co.flag+' '+co.name+'</div>'+co.cities.map(function(city){var t=turfOf(city),me=myTurf(city),x=t&&NET.cartels.find(function(z){return z.id===t.id;}),b='';
      if(!t)b=canDeclare()&&canClaim()?'<button class="btn sm s" onclick="claimCity(\''+q1(city)+'\')">Take it</button>':'';
      else if(!me)b=canDeclare()&&x&&!x.block?'<button class="btn sm d" onclick="declare('+t.id+',\''+q1(city)+'\')">Fight for it</button>':'<button class="btn sm" onclick="openGang('+t.id+')">Look</button>';
      return '<div class="turfr'+(me?' me':t?'':' free')+'">'+(t?'<u class="egof" onclick="openGang('+t.id+')">'+gangFace(t)+'</u>':(cityPic(city)?'<u class="egof cth" style="background-image:url('+cityPic(city)+')"></u>':'<u class="egof none"></u>'))+'<span><b>'+city+'</b><small>'+(me?'Yours'+(t.took>0?', '+bigCash(t.took)+' collected':''):t?t.name:'Nobody runs it')+'</small></span>'+b+'</div>';}).join('');}).join('');}
function prizePick(ct){return ct.length?'<div class="przp"><p>'+(ct.length>1?'Win, and you also take one city:':'Win, and '+ct[0]+' is yours too.')+'</p>'+(ct.length>1?ct.map(function(x){return '<button class="'+(x===PRIZE?'on':'')+'" onclick="PRIZE=\''+q1(x)+'\';this.parentNode.querySelectorAll(\'button\').forEach(function(b){b.className=\'\'});this.className=\'on\'">'+x+'</button>';}).join(''):'')+'</div>':'';}
function prizeLine(f){return f.prize?'<p class="prz">'+(f.att?'Win and <b>'+f.prize+'</b> is yours':'They want <b>'+f.prize+'</b>')+'</p>':'';}

/* the face and the wall: picked by the boss, paid by the vault, kept forever */
var LOOK=null,LK={crest:0,tag:0};
function looksFor(k){return k==='tag'?TAGS:CRESTS.filter(function(x){return pic('crest_'+x[0]);});}
function lookCard(c){if(!c.tag)return '';return brick(c,c.cities.length?'On the walls of '+c.cities.join(', ')+'.':'Take a city and this goes on its walls.')+
  (c.isBoss?'<div class="two" style="margin:-4px 0 14px">'+(crestOf(c.crest)&&looksFor('crest').length?'<button class="btn" onclick="pickLook(\'crest\')">Change the emblem</button>':'')+'<button class="btn" onclick="pickLook(\'tag\')">Change the graffiti</button></div>':'');}
function hasLook(k,x){return !x[3]||NET.cartel.looks.indexOf(k+':'+x[0])>=0;}
function pickLook(k,id){var c=NET.cartel;LOOK=id||c[k];if(!looksFor(k).some(function(x){return x[0]===LOOK;}))LOOK=looksFor(k)[0][0];showModal(k==='tag'?'Graffiti':'Emblem','',[{label:'Done',cls:'p'}],{out:'win',stats:'<div id="lookPick">'+lookBody(k)+'</div>'});}
function lookSee(k,id){LOOK=id;document.getElementById('lookPick').innerHTML=lookBody(k);}
function lookBody(k){var c=NET.cartel,x=looksFor(k).find(function(z){return z[0]===LOOK;}),o={};Object.keys(c).forEach(function(z){o[z]=c[z];});o[k]=LOOK;var has=hasLook(k,x),on=c[k]===LOOK,low=c.league<x[4];
  return (k==='tag'?brick(o,x[2]):'<div class="bigface"><u class="egof">'+gangFace(o)+'</u></div><p class="gsum">'+x[2]+'</p>')+'<div class="lookt"><b>'+x[1]+'</b>'+
    (on?'<span>That\'s you</span>':has?'<button class="btn s" onclick="wearLook(\''+k+'\')">Use it</button>':low?'<span>Opens in the '+LEAGUES[x[4]]+' League, '+bigCash(x[3])+'</span>':'<button class="btn '+(c.money>=x[3]?'p':'')+'" '+(c.money>=x[3]?'':'disabled')+' onclick="wearLook(\''+k+'\')">Buy for '+bigCash(x[3])+'</button>')+'</div>'+
    '<div class="lookg '+k+'">'+looksFor(k).map(function(z){var l=!hasLook(k,z),q={crest:z[0],tag:z[0],name:c.name,ego:c.ego};return '<button class="'+(z[0]===LOOK?'on ':'')+(l?'lk':'')+'" onclick="lookSee(\''+k+'\',\''+z[0]+'\')" aria-label="'+z[1]+'">'+(k==='tag'?(pic('tag_'+z[0])?'<img src="'+pic('tag_'+z[0])+'" alt="">':'')+'<em style="color:'+z[5]+';--o:'+z[6]+'">'+z[1]+'</em>':gangFace(q))+(l?'<small>'+bigCash(z[3])+'</small>':'')+'</button>';}).join('')+'</div>';}
function wearLook(k){var id=LOOK;if(wearLook.on)return;wearLook.on=1;gang(k,id).then(function(d){wearLook.on=0;if(d.why){say('why_'+d.why,{});return;}toast(k==='tag'?'Fresh paint':'New emblem, same people');if(document.getElementById('lookPick'))lookSee(k,id);}).catch(function(){wearLook.on=0;say('no_signal');});}

/* friends carry for you: worth more as they grow, up to 5 levels above you, as long as they played in the last two weeks */
function carries(p){if(!G||p.ago>14*86400)return 0;var l=Math.min(p.level,G.level+5);return Math.round(10*l*Math.pow(1.06,l));}
function palRoom(fr){if(!G||!fr)return;var n=fr.reduce(function(a,p){return a+carries(p);},0);if(n!==G.palRoom){G.palRoom=n;save();}}
var _tsT=totalStorage;totalStorage=function(){return _tsT()+(G.palRoom||0);};
var _pbT=peopleBlock;peopleBlock=function(){var h=_pbT();return G.palRoom?h.replace('<div class="pals">','<div class="note palr">Your people carry <b>'+fmtN(G.palRoom)+'</b> for you. Bring more, there\'s no limit.</div><div class="pals">'):h;};

/* the arrow: an empty city you can afford */
var _guT=guides;guides=function(){var g=_guT();if(tutShow()||!NET.turf||!NET.cartel||!canDeclare()||!canClaim())return g;var f=[];COUNTRIES.forEach(function(c){f=f.concat(c.cities.filter(function(x){return !turfOf(x);}));});
  if(f.length)g.push({tab:'cartel',text:'The vault can pay for a city. Take one',pre:function(){gangTab=3;},find:function(){return document.querySelector('.turfr.free .btn');}});return g;};

// Fights always have something to suggest, so they never blink and never drag you past the tabs. The advice stays behind the question mark.
var _guF=guides;guides=function(){var g=_guF();if(tutShow())return g;var f=g.filter(function(x){return x.tab==='fights';});f.forEach(function(x){x.loud=false;});return g.filter(function(x){return x.loud;}).concat(g.filter(function(x){return !x.loud;}));};
