/* ATMOSPHERE: the air behind the game, particles, page headers, the bottom bar and the tips behind the question mark.
   Every effect answers something: where you are, how hot it is, what you just gained or lost. "Calm effects" in Settings turns the moving parts off. */
function calmOn(){try{return localStorage.getItem('dwe_calm')==='1';}catch(e){return false;}}
function setCalm(v){try{localStorage.setItem('dwe_calm',v?'1':'0');}catch(e){}document.body.classList.toggle('calm',v);setAir();}
document.body.classList.toggle('calm',calmOn());

/* ── the air ── [near color, far color] of each country at night */
var AIR={usa:['124,58,237','37,99,180'],netherlands:['13,148,136','59,80,190'],japan:['219,39,119','109,40,217'],egypt:['202,120,20','150,50,90'],india:['220,90,30','130,40,150'],venezuela:['22,140,70','120,130,20']};
document.body.insertAdjacentHTML('afterbegin','<canvas id="air" width="48" height="72" aria-hidden="true"></canvas><canvas id="pfx" aria-hidden="true"></canvas>');
var _air={n:[124,58,237],f:[37,99,180],h:0}; // drawn tiny and stretched, so it costs a phone next to nothing
function setAir(){if(calmOn()||calmFx)drawAir(true);}
function drawAir(still){
  if(document.hidden)return;var a=(G&&AIR[G.country])||AIR.usa,c=document.getElementById('air'),g=c.getContext('2d'),k=still?1:0.06,t=still?0:performance.now()/1000,W=48,H=72;
  ['n','f'].forEach(function(z,i){a[i].split(',').forEach(function(v,j){_air[z][j]+=(v-_air[z][j])*k;});});
  _air.h+=((G&&getHeat(G.country)>=55?1:0)-_air.h)*k;
  g.globalCompositeOperation='source-over';g.fillStyle='#07050d';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';
  function blob(x,y,r,col,al){var q=g.createRadialGradient(x,y,0,x,y,r),s=col.map(Math.round).join(',');q.addColorStop(0,'rgba('+s+','+al+')');q.addColorStop(1,'rgba('+s+',0)');g.fillStyle=q;g.fillRect(0,0,W,H);}
  blob(W*(0.25+0.34*Math.sin(t/5)),H*(0.2+0.18*Math.cos(t/7)),44,_air.n,0.6);
  blob(W*(0.8+0.32*Math.cos(t/6.4)),H*(0.82+0.2*Math.sin(t/5.2)),50,_air.f,0.62);
  blob(W*(0.5+0.5*Math.sin(t/4.3+2)),H*(0.55+0.3*Math.cos(t/6+1)),24,_air.n,0.34);
  // city lights, out of focus, drifting up
  for(var i=0;i<9;i++){var y=1.1-((t*(0.012+0.004*(i%4))+i*0.137)%1.2),x=(0.09+0.61803*i)%1+0.05*Math.sin(t/3+i),q=Math.sin(Math.PI*Math.max(0,Math.min(1,(1.1-y)/1.2)));blob(W*x,H*y,2.6+1.7*(i%3),i%3?_air.n.map(function(v){return Math.min(255,v+90);}):[255,214,150],0.42*q*(0.7+0.3*Math.sin(t*1.3+i*2)));}
  if(_air.h>0.02){var p=still?0.5:0.5+0.5*Math.sin(t*1.7);blob(0,0,40,[255,30,60],0.75*_air.h*p);blob(W,0,46,[40,90,255],0.8*_air.h*(1-p));}}
drawAir(true);setInterval(function(){if(!calmOn()&&!calmFx)drawAir();},80);

/* ── particles ── one canvas, asleep unless something happens */
var PFX={list:[],on:false,x:innerWidth/2,y:innerHeight*0.6};
addEventListener('pointerdown',function(e){PFX.x=e.clientX;PFX.y=e.clientY;var b=e.target.closest&&e.target.closest('.btn.p,.btn.s,.btn.d,.dk');if(b&&!b.disabled)burst(b.matches('.btn.d')?'ember':b.matches('.btn.s')?'green':'spark',9);},{passive:true,capture:true});
function burst(kind,n,x,y,to){
  if(calmFx||calmOn()||document.hidden)return;x=x===undefined?PFX.x:x;y=y===undefined?PFX.y:y;
  var C={bill:['#7ef0a5','#4ade80','#2fae63'],spark:['#d8b4fe','#a855f7','#4ade80','#fff'],gold:['#ffe9b0','#ffd166','#c98a1b'],ember:['#ff7d95','#ff4d6d','#7a1f33'],green:['#b9ffd0','#4ade80']}[kind];
  for(var i=0;i<n&&PFX.list.length<260;i++){var a=Math.random()*6.283,v=(kind==='ember'?1.2:2.4)+Math.random()*4.4;
    PFX.list.push({k:kind,x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(kind==='ember'?0:2.6),r:Math.random()*6.283,vr:(Math.random()-0.5)*0.35,s:kind==='bill'?10+Math.random()*6:2.6+Math.random()*3.8,c:C[i%C.length],t:0,d:kind==='bill'?48+Math.random()*16:38+Math.random()*34,to:to});}
  if(!PFX.on){PFX.on=true;requestAnimationFrame(tickPfx);}}
function tickPfx(){
  var c=document.getElementById('pfx'),dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);}
  var g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  PFX.list=PFX.list.filter(function(p){p.t++;var k=p.t/p.d;if(k>=1)return false;
    if(p.to&&k>0.3){var q=(k-0.3)/0.7;p.x+=(p.to[0]-p.x)*0.05*(1+3*q);p.y+=(p.to[1]-p.y)*0.05*(1+3*q);p.vx*=0.9;p.vy*=0.9;}else p.vy+=p.k==='ember'?-0.03:0.13;
    p.x+=p.vx;p.y+=p.vy;p.vx*=0.97;p.vy*=0.97;p.r+=p.vr;g.globalAlpha=k>0.75?(1-k)*4:1;g.fillStyle=p.c;
    if(p.k==='bill'){g.save();g.translate(p.x,p.y);g.rotate(p.r);var h=p.s*0.55*Math.abs(Math.cos(p.t*0.16+p.r))+0.8;g.fillRect(-p.s,-h/1.2,p.s*2,h*1.7);g.fillStyle='rgba(4,40,20,.55)';g.beginPath();g.arc(0,0,Math.min(h,p.s*0.35),0,6.283);g.fill();g.restore();}
    else{g.shadowBlur=8;g.shadowColor=p.c;g.beginPath();g.arc(p.x,p.y,p.s*(1-k*0.5),0,6.283);g.fill();g.shadowBlur=0;}
    return true;});
  if(PFX.list.length)requestAnimationFrame(tickPfx);else{PFX.on=false;g.clearRect(0,0,W,H);}}
var _ubA=updateBar,_wasA=null;updateBar=function(){var r=_ubA.apply(this,arguments);if(!G)return r;setAir();
  var w=_wasA;_wasA={cash:G.cash,lvl:G.level,n:G.name};if(!w||w.n!==G.name)return r;
  if(G.level>w.lvl)burst('spark',120,innerWidth/2,innerHeight*0.42);
  var d=G.cash-w.cash,c=document.getElementById('qC').getBoundingClientRect();
  if(d>0)burst('bill',d>=0.25*Math.max(1000,w.cash)?46:18,undefined,undefined,[c.left+c.width/2,c.top+c.height/2]); // bills fly to your pocket
  return r;};
var _shA=_show;_show=function(t,b,n,o){_shA.apply(this,arguments);var k=o&&o.out;if(!k)return;
  if(k==='loss')burst('ember',60,innerWidth/2,innerHeight*0.2);else if(k==='win'&&/tagw/.test(o.art||''))burst(/BUILT|YOURS|BIGGER|GIFT|RARE|KING/.test(o.art)?'gold':'green',70,innerWidth/2,innerHeight*0.2);};

/* ── every page opens with its own picture ── */
var MOOD={home:'you',missions:'you',board:'you',deal:'cash',jobs:'cash',vegas:'cash',facilities:'cash',inv:'str',crew:'str',fights:'str',cartel:'str',projects:'str'};
function markDock(){document.querySelectorAll('.dk').forEach(function(b){b.classList.toggle('on',currentTab===b.getAttribute('data-dk'));});}
var _rA=render;render=function(){var x=_rA.apply(this,arguments);if(!G)return x;var m=document.getElementById('main'),e=m.querySelector('.stitle');document.body.setAttribute('data-mood',MOOD[currentTab]||'you');markDock();
  if(e&&currentTab!=='home'&&!e.classList.contains('phd')&&MOOD[currentTab]){e.classList.add('phd');if(e.textContent.length>13)e.classList.add('lng');e.innerHTML='<b>'+e.innerHTML+'</b>'+icon(currentTab,118);}return x;};

/* ── bottom bar: the four places you go most, the menu and the tips ── */
(function(){var d=document.getElementById('dock'),g=document.getElementById('goal');
  ['home','jobs','deal','crew'].forEach(function(t,i){d.insertAdjacentHTML('beforeend','<button class="dk" data-dk="'+t+'" onclick="navTo(\''+t+'\')">'+icon(t,34)+'<span>'+['Home','Jobs','Deal','Crew'][i]+'</span></button>');});
  d.insertAdjacentHTML('beforeend','<button id="tipBtn" onclick="toggleTips()" aria-label="What now?" aria-expanded="false"><b>?</b><span>Tips</span></button>');
  var w=document.createElement('div');w.id='tips';d.insertAdjacentElement('beforebegin',w);w.appendChild(g);w.insertAdjacentHTML('beforeend','<div id="tipMore"></div>');
  document.addEventListener('click',function(e){if(document.body.classList.contains('tips')&&!e.target.closest('#tips,#tipBtn'))closeTips();});})();
var _peek=0,_lastTip=null;
function closeTips(){document.body.classList.remove('tips','peek');document.getElementById('tipBtn').setAttribute('aria-expanded','false');}
function toggleTips(){var o=!document.body.classList.contains('tips');clearTimeout(_peek);document.body.classList.remove('peek');document.body.classList.toggle('tips',o);document.getElementById('tipBtn').setAttribute('aria-expanded',o);}
var _dgA=drawGuide;drawGuide=function(){_dgA();var g=guides(),loud=g.filter(function(x){return x.loud;}),tb=document.getElementById('tipBtn');
  tb.classList.toggle('loud',loud.length>0);document.body.classList.toggle('tutor',tutShow());
  document.getElementById('tipMore').innerHTML=tutShow()?'':g.slice(1,4).map(function(x,i){return '<button class="'+(x.loud?'loud':'')+'" onclick="closeTips();follow(guides()['+(i+1)+'])">'+x.text+'</button>';}).join('');
  document.getElementById('goal').onclick=function(){closeTips();follow(guides()[0]);};
  var me=document.querySelector('[data-tab=ego]'),im=egoArt(myEgo());if(me._e!==myEgo()){me._e=myEgo();(me.querySelector('.ico')||{outerHTML:''}).outerHTML='<span class="ico">'+im+'</span>';}me.classList.toggle('loud',newEgos().length>0);
  document.querySelectorAll('.dk').forEach(function(b){var t=b.getAttribute('data-dk');b.classList.toggle('loud',loud.some(function(x){return x.tab===t;}));});
  // something new came up: show it for a moment, then tuck it back behind the question mark
  var top=loud[0]&&loud[0].text;if(top&&top!==_lastTip&&_lastTip!==null&&!tutShow()&&!modalOpen()&&!document.body.classList.contains('tips')){document.body.classList.add('peek');clearTimeout(_peek);_peek=setTimeout(function(){document.body.classList.remove('peek');},4500);}
  _lastTip=top||'';};
var _nvA=navTo;navTo=function(t){if(t==='ego'){if(!sideDocked())closeSide();pickEgo();return;}closeTips();_nvA(t);};
var _osA=openSettings;openSettings=function(){_osA();var b=document.getElementById('calmBtn');b.textContent='Light effects: '+(calmOn()?'off':'on');b.classList.toggle('s',!calmOn());};
document.getElementById('tutBtn').insertAdjacentHTML('afterend','<button class="btn" id="calmBtn" style="width:100%;margin-bottom:8px" onclick="setCalm(!calmOn());openSettings()"></button>');
