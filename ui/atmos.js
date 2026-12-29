/* ATMOSPHERE: the air behind the game, particles, page headers, the bottom bar and the tips behind the question mark.
   Every effect answers something: where you are, how hot it is, what you just gained or lost. "Calm effects" in Settings turns the moving parts off. */
function calmOn(){try{return localStorage.getItem('dwe_fx')==='off';}catch(e){return false;}}
function setCalm(v){try{localStorage.setItem('dwe_fx',v?'off':'on');}catch(e){}document.body.classList.toggle('calm',v);setAir();}
document.body.classList.toggle('calm',calmOn());

/* ── the air ── [near color, far color] of each country at night */
var AIR={usa:['124,58,237','37,99,180'],netherlands:['13,148,136','59,80,190'],japan:['219,39,119','109,40,217'],egypt:['202,120,20','150,50,90'],india:['220,90,30','130,40,150'],venezuela:['22,140,70','120,130,20']};
document.body.insertAdjacentHTML('afterbegin','<canvas id="air" width="48" height="72" aria-hidden="true"></canvas><canvas id="pfx" aria-hidden="true"></canvas>');
var _air={n:[124,58,237],f:[37,99,180],h:0};
function setAir(){if(calmOn()||calmFx)drawAir(true);}
/* Smoke, drawn small and stretched so it costs a phone next to nothing. It rises, curls, takes the country's colors and is lit from below by something burning.
   The hotter you are in this country, the bigger the fire. When the police are really on you, red and blue run through it. */
var SMK={px:17000,slow:0,n:[],w:0,h:0,img:null};for(var _si=0;_si<4096;_si++)SMK.n.push(Math.random());
function puffN(x,y){var X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,N=SMK.n;u=u*u*(3-2*u);v=v*v*(3-2*v);var a=(Y&63)*64,b=((Y+1)&63)*64,c=X&63,d=(X+1)&63,p=N[a+c],q=N[b+c];p+=(N[a+d]-p)*u;q+=(N[b+d]-q)*u;return p+(q-p)*v;}
function drawAir(still){
  if(document.hidden)return;var t0=performance.now(),a=(G&&AIR[G.country])||AIR.usa,c=document.getElementById('air'),g=c.getContext('2d'),k=still?1:0.06,t=still?40:performance.now()/1000+40;
  var r=Math.sqrt(SMK.px/(innerWidth*innerHeight)),W=Math.max(40,Math.round(innerWidth*r)),H=Math.max(40,Math.round(innerHeight*r));
  if(SMK.w!==W||SMK.h!==H){c.width=SMK.w=W;c.height=SMK.h=H;SMK.img=g.createImageData(W,H);}
  ['n','f'].forEach(function(z,i){a[i].split(',').forEach(function(v,j){_air[z][j]+=(v-_air[z][j])*k;});});
  var heat=G?getHeat(G.country):0;_air.h+=((heat>=55?1:0)-_air.h)*k;_air.b=(_air.b||0)+(Math.min(1,heat/70)-(_air.b||0))*k;
  var D=SMK.img.data,n=_air.n,f=_air.f,o=0,S=1/30,cop=_air.h,flash=still?0.5:0.5+0.5*Math.sin(t*2.1),fire=0.42+0.58*_air.b,fl=0.88+0.12*Math.sin(t*5.3)*Math.sin(t*3.1);
  for(var y=0;y<H;y++){var up=y/H,low=Math.pow(up,3.2);
    for(var x=0;x<W;x++){var X=x*S,Y=y*S,w1=puffN(X*0.9+3,Y*0.9+t*0.10),w2=puffN(X*0.9+31,Y*0.9+t*0.075+17);
      var q=X+2.3*w1,z=Y+2*w2+t*0.13,a1=puffN(q*1.1,z*1.1),a2=puffN(q*2.4+9,z*2.4+t*0.06),a3=puffN(q*5+5,z*5+t*0.12),d=(1-Math.abs(2*a1-1))*0.5+(1-Math.abs(2*a2-1))*0.3+a3*0.2;
      d=(d-0.4)/0.52;d=d<0?0:d>1?1:d;d=d*d*(0.55+0.45*puffN(X*0.6+50,Y*0.6+t*0.04)*2);if(d>1)d=1;
      var m=w2,e=d*(0.26+0.16*up),fr=low*fire*fl*(0.1+0.8*d),R=8+(n[0]*(1-m)*0.75+f[0]*m*0.75+88)*e,Gn=6+(n[1]*(1-m)*0.75+f[1]*m*0.75+84)*e,B=13+(n[2]*(1-m)*0.75+f[2]*m*0.75+84)*e;
      R+=215*fr;Gn+=84*fr*(0.5+0.7*d);B+=14*fr;
      if(cop>0.02){var l=1-x/W,rr=cop*d*0.6*(1-up*0.4);R+=210*rr*l*flash;B+=230*rr*(1-l)*(1-flash);Gn+=50*rr*(1-l)*(1-flash);}
      D[o]=R;D[o+1]=Gn;D[o+2]=B;D[o+3]=255;o+=4;}}
  g.putImageData(SMK.img,0,0);
  SMK.slow=performance.now()-t0>11?SMK.slow+1:0;if(SMK.slow>5&&SMK.px>5000){SMK.px*=0.65;SMK.slow=0;}} // slow phone: less detail, same smoke
drawAir(true);setInterval(function(){if(!calmOn()&&!calmFx)drawAir();},70);

/* ── particles ── one canvas, asleep unless something happens */
var PFX={list:[],on:false,x:innerWidth/2,y:innerHeight*0.6};
addEventListener('pointerdown',function(e){PFX.x=e.clientX;PFX.y=e.clientY;var b=e.target.closest&&e.target.closest('.btn.p,.btn.s,.btn.d,.dk');if(b&&!b.disabled)burst(b.matches('.btn.d')?'ember':b.matches('.btn.s')?'green':'spark',9);},{passive:true,capture:true});
function burst(kind,n,x,y,to){
  if(calmFx||calmOn()||document.hidden)return;x=x===undefined?PFX.x:x;y=y===undefined?PFX.y:y;
  var C={bill:['#7ef0a5','#4ade80','#2fae63'],spark:['#fff3d6','#ffc067','#ff8a2b'],gold:['#fff0c2','#ffd166','#d9921a'],ember:['#ffd0b0','#ff6a3d','#c22a1a'],green:['#eafff0','#8df5b2','#4ade80']}[kind],big=n>30;
  if(kind!=='bill')for(var j=0;j<(big?9:3);j++)PFX.list.push({k:'puff',x:x+(Math.random()-0.5)*(big?120:14),y:y+(Math.random()-0.5)*(big?26:6),vx:(Math.random()-0.5)*(big?2.4:1),vy:-0.5-Math.random()*0.9,s:big?34+Math.random()*34:9+Math.random()*8,c:kind,t:0,d:46+Math.random()*30,r:0,vr:0});
  if(kind!=='bill')n=Math.round(n*0.55);
  for(var i=0;i<n&&PFX.list.length<260;i++){var bl=kind==='bill',a=bl?Math.random()*6.283:-1.57+(Math.random()-0.5)*2.7,v=bl?2.4+Math.random()*4.4:2+Math.random()*(big?10:5.5);
    PFX.list.push({k:kind,x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(bl?2.6:0),r:Math.random()*6.283,vr:(Math.random()-0.5)*0.35,s:bl?10+Math.random()*6:0.8+Math.random()*1.3,c:C[i%C.length],t:0,d:bl?48+Math.random()*16:16+Math.random()*26,to:to});}
  if(!PFX.on){PFX.on=true;requestAnimationFrame(tickPfx);}}
function tickPfx(){
  var c=document.getElementById('pfx'),dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);}
  var g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  PFX.list=PFX.list.filter(function(p){p.t++;var k=p.t/p.d;if(k>=1)return false;
    if(p.to&&k>0.3){var q=(k-0.3)/0.7;p.x+=(p.to[0]-p.x)*0.05*(1+3*q);p.y+=(p.to[1]-p.y)*0.05*(1+3*q);p.vx*=0.9;p.vy*=0.9;}else if(p.k!=='puff')p.vy+=p.k==='bill'?0.13:0.24;
    p.x+=p.vx;p.y+=p.vy;p.vx*=0.97;p.vy*=0.97;p.r+=p.vr;g.globalAlpha=k>0.75?(1-k)*4:1;g.fillStyle=p.c;
    if(p.k==='bill'){g.save();g.translate(p.x,p.y);g.rotate(p.r);var h=p.s*0.55*Math.abs(Math.cos(p.t*0.16+p.r))+0.8;g.fillRect(-p.s,-h/1.2,p.s*2,h*1.7);g.fillStyle='rgba(4,40,20,.55)';g.beginPath();g.arc(0,0,Math.min(h,p.s*0.35),0,6.283);g.fill();g.restore();}
    else if(p.k==='puff'){var R=p.s*(0.6+1.5*k),q2=g.createRadialGradient(p.x,p.y,0,p.x,p.y,R),cl={green:'120,170,140',gold:'190,165,120',ember:'170,95,80',spark:'160,150,175'}[p.c];q2.addColorStop(0,'rgba('+cl+','+0.26*(1-k)+')');q2.addColorStop(1,'rgba('+cl+',0)');g.globalAlpha=1;g.fillStyle=q2;g.fillRect(p.x-R,p.y-R,R*2,R*2);}
    else{g.globalAlpha=1-k;g.strokeStyle=p.c;g.lineWidth=p.s;g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*2.2,p.y-p.vy*2.2);g.stroke();} // hot metal, not glitter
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
