/* FACILITIES and PROJECTS: one design for both.
   Yours: full color, lights on, green edge, dust in the air. Not yours: grey and dark behind a chain-link fence. The next one you can get shows its price, the ones after that only show what stands in the way. */
function artOf(k){return (typeof ICON_PNGS!=='undefined'&&ICON_PNGS[k])||'';}
function pipsRow(n,of){var h='';for(var i=0;i<of;i++)h+='<i class="'+(i<n?'f':'')+'"></i>';return '<span class="spip">'+h+'</span>';}
var DUST='<span class="dust">'+[8,23,37,52,66,79,91].map(function(x,i){return '<i style="left:'+(38+x*0.6)+'%;animation-delay:-'+(i*1.7)+'s;animation-duration:'+(7+i%3*2)+'s"></i>';}).join('')+'</span>';
// state: own, max, ready (you can pay for it now), next (you can see the price), far (something else comes first)
function place(state,art,title,sub,n,of){var mine=state==='own'||state==='max';
  return '<div class="plc '+state+'"><div class="plimg" style="background-image:url('+artOf(art)+')"></div>'+(mine?DUST:'<span class="fence"></span>')+
    '<div class="pltx"><b>'+title+'</b><span>'+sub+'</span>'+pipsRow(n,of)+'</div><em>'+({own:'yours',max:'maxed',ready:'for sale',next:'not yours',far:'locked'})[state]+'</em></div>';}
function meter(l,v,m,cls,money){var p=m?Math.min(100,100*v/m):0;return '<div class="mtr '+(cls||'')+'"><div><span>'+l+'</span><b>'+(money?bigCash(v):fmtN(v))+' <i>of '+(money?bigCash(m):fmtN(m))+'</i></b></div><div class="pbar"><i style="width:'+p+'%"></i></div></div>';}
function jumpTo(id){var e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth',block:'center'});}
function thumb(id,state,pic,n,of){return '<button class="thm '+state+'" onclick="jumpTo(\''+id+'\')"><span>'+pic+'</span>'+pipsRow(n,of)+'</button>';}
function lineNow(ok,ic,t,d){return '<li class="'+(ok?'on':'off')+'">'+ic+'<div><b>'+t+'</b><span>'+d+'</span></div></li>';}

/* ── facilities ── */
function facState(f){var s=(G.facilities||{})[f.id];if(s)return s.level>=13?'max':'own';if(!facilityUnlocked(f))return 'far';return G.cash>=(f.build||0)&&hasCrewFor(facilityNextCrewReq(f,null))?'ready':'next';}
renderFacilities=function(el){
  tickFacilities();var have=0,rate=0,wait=0,cap=0,full=null;
  FACILITIES.forEach(function(f){var s=(G.facilities||{})[f.id];if(!s)return;have++;var r=facilityRate(f,s),c=facilityCap(f,s);rate+=r;cap+=Math.floor(c);wait+=Math.floor(s.pending||0);var h=(c-(s.pending||0))/r;if(full===null||h<full)full=h;});
  var room=Math.max(0,totalStorage()-dopeHeld()),drug=function(f){return DRUGS.find(function(d){return d.id===f.drug;});};
  var h='<div class="stitle">Facilities</div><div class="emp"><div class="thms">'+FACILITIES.map(function(f){var s=(G.facilities||{})[f.id];return thumb('fac-'+f.id,facState(f),getSprite(f.drug,40),s?facilityStageIdx(s.level)+1:0,4);}).join('')+'</div>';
  h+=have?'<div class="big"><b>'+fmtN(rate)+'</b><span>units an hour, day and night</span></div>'+meter('Waiting for you',wait,cap,wait>=cap?'bad':wait>=cap*0.8?'mid':'')+
      '<p>'+(wait>=cap?'Everything is full. Nothing grows until you collect.':'First one is full in '+(full<1?Math.max(1,Math.round(full*60))+' min':Math.round(full)+'h')+', then it stops.')+(wait>room?' Your pockets only have room for '+fmtN(room)+'.':'')+'</p>'+
      (wait?'<button class="btn s" onclick="collectAllFacilities()">Collect '+fmtN(Math.min(wait,room))+'</button>':'')
    :'<div class="big none"><b>0</b><span>units an hour. You only earn when you\'re awake.</span></div>';
  h+='</div>'+FACILITIES.map(function(f,i){
    var s=(G.facilities||{})[f.id],st=facState(f),L=s?s.level:0,si=s?facilityStageIdx(L):0,g=f.stages[si],o='<div class="est '+st+'" id="fac-'+f.id+'">'+place(st,g.art,f.name,s?g.name+', level '+L:g.name,s?si+1:0,4)+'<div class="estb">';
    if(s){var r=facilityRate(f,s),c=Math.floor(facilityCap(f,s)),w=Math.floor(s.pending||0),nc=facilityNextCost(f,s);
      o+='<div class="fx2"><div><b>'+fmtN(r)+'</b><span>'+drug(f).name+' an hour</span></div>'+meter('Waiting',w,c,w>=c?'bad':'')+'</div><button class="btn '+(w?'s':'')+'" '+(w?'':'disabled')+' onclick="collectFacility(\''+f.id+'\')">'+(w?'Collect '+fmtN(Math.min(w,room)||w):'Nothing yet')+'</button>';
      if(L<13){var n={level:L+1},ns=facilityStageIdx(L+1),can=G.cash>=nc&&hasCrewFor(facilityNextCrewReq(f,s));
        o+='<div class="nxt"><span>Level '+(L+1)+' makes <b class="good">'+fmtN(facilityRate(f,n))+'</b> an hour'+(ns>si?' and moves you to <b>'+f.stages[ns].name+'</b>':'')+'</span>'+facilityNeeds(nc,facilityNextCrewReq(f,s))+'<button class="btn '+(can?'p':'')+'" '+(can?'':'disabled')+' onclick="upgradeFacility(\''+f.id+'\')">Upgrade</button></div>';}
    }else if(st==='far'){var pr=FACILITIES[i-1],ps=pr&&(G.facilities||{})[pr.id],pl=ps?ps.level:0;
      o+='<div class="gate"><p>'+(pl<13?'Nobody trusts you with this until your '+pr.name+' is maxed.':'The people behind this want a bigger name.')+'</p>'+(pl<13?meter(pr.name+' level',pl,13):'')+needs([needLevel(f.unlockLvl)])+'</div>';
    }else{o+='<p class="fl">'+g.desc+'</p><div class="nxt"><span>Starts at <b class="good">'+fmtN(facilityRate(f,{level:1}))+'</b> '+drug(f).name+' an hour</span>'+facilityNeeds(f.build,facilityNextCrewReq(f,null))+'<button class="btn '+(st==='ready'?'p':'')+'" '+(st==='ready'?'':'disabled')+' onclick="buildFacility(\''+f.id+'\')">Build it</button></div>';}
    return o+'</div></div>';}).join('');
  el.innerHTML=h;};
// You can only carry what fits. The rest stays where it is.
collectFacility=function(id,quiet){tickFacilities();var f=FACILITIES.find(function(x){return x.id===id;}),s=(G.facilities||{})[id];if(!f||!s)return 0;
  var w=Math.floor(s.pending||0),n=Math.min(w,Math.max(0,totalStorage()-dopeHeld()));if(!w)return 0;
  if(!n){if(!quiet)showModal('Pockets Full','There\'s '+fmtN(w)+' waiting and nowhere to put it. Sell something or get more room.',[{label:'More Room',cls:'p',cb:moreRoom},{label:'Later'}]);return 0;}
  s.pending-=n;G.dope[f.drug]=(G.dope[f.drug]||0)+n;G.paid=G.paid||{};var h=G.dope[f.drug];G.paid[f.drug]=(G.paid[f.drug]||0)*(h-n)/h; // your own product cost you nothing
  addLog('Collected '+fmtN(n)+' '+f.drug+' from your '+f.name+'.');if(!quiet){toast('+'+fmtN(n)+' '+DRUGS.find(function(d){return d.id===f.drug;}).name+(n<w?'. '+fmtN(w-n)+' didn\'t fit':''));save();updateBar();render();}return n;};
collectAllFacilities=function(){var n=0,left=0;FACILITIES.slice().reverse().forEach(function(f){n+=collectFacility(f.id,true);var s=(G.facilities||{})[f.id];if(s)left+=Math.floor(s.pending||0);});
  if(!n&&left){var f=FACILITIES.find(function(x){return (G.facilities||{})[x.id]&&G.facilities[x.id].pending>=1;});collectFacility(f.id);return;}
  if(n)toast('+'+fmtN(n)+' units'+(left?'. '+fmtN(left)+' didn\'t fit':''));save();updateBar();render();};

/* ── the moment you get it ── */
function gotIt(art,word,title,text,plus,btn){showModal(title,'',[{label:btn,cls:'p'}],{out:'win',art:'<div class="oart win"><img class="own" src="'+artOf(art)+'" alt="">'+DUST+'<div class="tagw">'+word+'</div></div>',story:text,stats:'<div class="ledger"><div class="lgc"><span>From now on</span><div class="lg up"><b>'+plus+'</b></div></div></div>'});}
var _bfE=buildFacility;buildFacility=function(id){var had=!!(G.facilities||{})[id];_bfE(id);var s=(G.facilities||{})[id];if(had||!s)return;var f=FACILITIES.find(function(x){return x.id===id;});
  gotIt(f.stages[0].art,'YOURS',f.name,f.stages[0].desc,'+'+facilityRate(f,s)+' '+DRUGS.find(function(d){return d.id===f.drug;}).name+' every hour','Lock The Door');};
var _ufE=upgradeFacility;upgradeFacility=function(id){var s=(G.facilities||{})[id],f=FACILITIES.find(function(x){return x.id===id;});if(!s||!f)return;var L=s.level,r=facilityRate(f,s);_ufE(id);if(s.level===L)return;var d=facilityRate(f,s)-r,i=facilityStageIdx(s.level);
  if(i>facilityStageIdx(L))gotIt(f.stages[i].art,'BIGGER',f.stages[i].name,f.stages[i].desc,'+'+d+' more every hour, '+facilityRate(f,s)+' in total','Business Is Good');else toast('+'+d+' an hour');};
var _pbE=projectBuild;projectBuild=function(pid,ti){var b=projectTier(pid),s=showModal,t=projectDef(pid).tiers[ti];
  showModal=function(a,x,n,o){if(/^\u2605/.test(a)&&projectTier(pid)>b){gotItS(a);return;}return s(a,x,n,o);};
  function gotItS(){showModal=s;gotIt(t.art,'BUILT',t.name,t.flavor,PERK[pid][ti],'Empire Grows');}
  try{_pbE(pid,ti);}finally{showModal=s;}};

/* ── projects ── what each stage gives you, in plain words */
var PERK={p1:['200 units of dope no cop can touch','1,500 units of dope no cop can touch','15,000 units safe, and your crew sells from it by itself'],
 p2:['$50,000 nobody can take','$5,000,000 nobody can take','$500,000,000 safe, and you can spend it any time'],
 p3:['Your facilities fill the Vault by themselves','Deals can go straight to the Bank and back','Everything moves through the safe side first'],
 p4:['+500 influence that never goes away','30% fewer crew lost on jobs and fights','About +5 influence every hour, forever'],
 p5:['10% fewer police busts','18% fewer busts, 20% fewer tax visits, half the bail','25% fewer busts, half the tax visits, almost no bail']};
function projState(p,ti){if(projectTier(p.id)>ti)return ti===2?'max':'own';if(!projectSlotIsNext(p.id,ti))return 'far';return projectMissingReqs(p.id,ti).length?'next':'ready';}
function blocker(pid,ti){for(var t=0;t<=ti;t++)for(var i=0;i<PROJECTS.length;i++){if(projectTier(PROJECTS[i].id)<=t)return {p:PROJECTS[i],t:PROJECTS[i].tiers[projectTier(PROJECTS[i].id)]};}return null;}
var OPENP={};
renderProjects=function(el){
  if(typeof tickProjects==='function')tickProjects();var T=function(k){return projectTier(k);},ic=function(k){return getSprite(k,26).replace(/ data-tip="[^"]*"/g,'');},held=vaultHeld(),built=PROJECTS.reduce(function(a,p){return a+T(p.id);},0);
  var h='<div class="stitle">Projects</div><div class="emp"><div class="thms five">'+PROJECTS.map(function(p){var n=T(p.id),st=n?(n>2?'max':'own'):projState(p,0);return thumb('proj-'+p.id,st,'<i style="background-image:url('+artOf(p.tiers[Math.max(0,n-1)].art)+')"></i>',n,3);}).join('')+'</div><ul class="nowl">'+
    (T('p1')?lineNow(1,ic('stash'),'Safe dope',fmtN(held)+' of '+fmtN(vaultCap())+' units in the Vault'):lineNow(0,ic('stash'),'No safe place for dope','One bad bust and it\'s all gone'))+
    (T('p2')?lineNow(1,ic('money'),'Safe cash',bigCash(G.bank||0)+' of '+bigCash(bankCap())+' in the Books'):lineNow(0,ic('money'),'No safe place for cash','Every dollar you have is in your pocket'))+
    (T('p3')?lineNow(1,ic('van'),'Drivers',PERK.p3[T('p3')-1]):lineNow(0,ic('van'),'No drivers','You carry everything yourself'))+
    (T('p4')?lineNow(1,own('crew',26)||ic('thug'),'Family',PERK.p4.slice(0,T('p4')).join('. ')):lineNow(0,own('crew',26)||ic('thug'),'No family','Nobody on the block would hide you'))+
    (T('p5')?lineNow(1,ic('judge'),'Lawyers',PERK.p5[T('p5')-1]):lineNow(0,ic('judge'),'No lawyer','The cops do whatever they want'))+'</ul><p>'+(built?built+' of 15 built.':'Nothing built yet.')+' All five get their first stage before any of them gets a second.</p></div>';
  h+=PROJECTS.map(function(p){
    var n=T(p.id),st=n?(n>2?'max':'own'):projState(p,0),show=p.tiers[Math.max(0,n-1)],o='<div class="est '+st+'" id="proj-'+p.id+'">'+place(st,show.art,p.name,show.name,n,3)+'<div class="estb">';
    if(n)o+='<ul class="got">'+PERK[p.id].slice(0,n).map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>';
    var panel=[p.id==='p1'&&n?'Open the Vault':'',p.id==='p2'&&n?'Open the Books':'',p.id==='p3'&&n>1?'Routing':''].join('');
    if(panel)o+='<details class="mng" '+(OPENP[p.id]?'open':'')+' ontoggle="OPENP.'+p.id+'=this.open"><summary>'+panel+'</summary><div data-panel="'+p.id+'"></div></details>';
    if(n<3){var t=p.tiers[n],s=projState(p,n);
      o+='<div class="nxt '+s+'">'+(n?'<div class="mini"><i style="background-image:url('+artOf(t.art)+')"></i><span class="fence"></span></div>':'')+'<span>'+(n?'Next: <b>'+t.name+'</b><br>':'')+'<b class="good">'+PERK[p.id][n]+'</b></span>';
      if(s==='far'){var b=blocker(p.id,n);o+='<p class="gatep">'+(b?'First you need <a onclick="jumpTo(\'proj-'+b.p.id+'\')">'+b.t.name+'</a>.':'')+'</p>'+needs([needLevel(t.unlockLvl)]);}
      else o+=(n?'':'<p class="fl">'+t.flavor+'</p>')+projectNeeds(t)+'<button class="btn '+(s==='ready'?'p':'')+'" data-pid="'+p.id+'" '+(s==='ready'?'':'disabled')+' onclick="projectBuild(\''+p.id+'\','+n+')">Build it</button>';
      o+='</div>';
      if(n<2)o+='<div class="later">'+p.tiers.slice(n+1).map(function(x,i){return '<div class="mini"><i style="background-image:url('+artOf(x.art)+')"></i><span class="fence"></span></div><span>'+x.name+'<br><small>Level '+x.unlockLvl+'</small></span>';}).join('')+'</div>';}
    return o+'</div></div>';}).join('');
  el.innerHTML=h;
  el.querySelectorAll('[data-panel]').forEach(function(d){var k=d.getAttribute('data-panel');if(k==='p1'){d.appendChild(_vaultManagePanel());if(T('p1')>2)d.appendChild(_bunkerManagePanel());}if(k==='p2')d.appendChild(_bankManagePanel());if(k==='p3')d.appendChild(_routeManagePanel());});};
setProjectStep=function(step,pid){render();if(pid)jumpTo('proj-'+pid);};
