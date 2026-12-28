/* FEEL: money counts up, wins pop, hits shake. Effects only fire when something real changed.
   SOUND: put files in a sounds folder and fill in the paths, e.g. cash:'sounds/cash.mp3'. Empty = silent. */
var SOUNDS={cash:'',bigcash:'',spend:'',levelup:'',hit:'',win:'',siren:'',jumped:''};
function playSound(n){if(!SOUNDS[n])return;try{var a=new Audio(SOUNDS[n]);a.play().catch(function(){});}catch(e){}}
var calmFx=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function fx(cls,html,ms){var old=document.querySelector('.fx.'+cls.split(' ')[0]);if(old)old.remove();var d=document.createElement('div');d.className='fx '+cls;d.innerHTML=html||'';document.getElementById('app').appendChild(d);setTimeout(function(){d.remove();},ms);}
var _seen=null,_barJ=updateBar,_cnt=0;
updateBar=function(){
  _barJ();if(!G)return;
  var cash=G.cash,was=_seen;_seen={cash:cash,level:G.level,name:G.name};
  if(!was||was.name!==G.name)return;
  if(G.level>was.level){playSound('levelup');fx('lvl','<b>Level '+G.level+'</b><span>'+rankName()+'</span>',1500);}
  var d=cash-was.cash;if(!d||bankWalletMerged())return;
  var big=Math.abs(d)>=0.25*Math.max(1000,was.cash);
  playSound(d>0?(big?'bigcash':'cash'):'spend');
  if(calmFx)return;
  fx('coin '+(d>0?'up':'down')+(big?' big':''),(d>0?'+':'\u2212')+fmt(Math.abs(d)),1300);
  var e=document.getElementById('qC'),t0=performance.now(),id=++_cnt,T=big?800:400;
  (function step(t){if(id!==_cnt)return;var k=Math.min(1,Math.max(0,(t-t0)/T));e.textContent=fmt(was.cash+d*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step);})(t0);
};
var BAD=/BEATEN|PUSHED BACK|BEHIND BARS|DEFEAT|SEIZED|WEASELED|JOB FAILED|FULL AUDIT/,HOT=/JUMPED|WAITING|BITES BACK|BUSTED|INTERPOL|IRS/,WIN=/VICTORY|EXPANDED|CLAIMED|HELD/;
var _showJ=_show;
_show=function(t,b,n,o){
  _showJ(t,b,n,o);var m=document.querySelector('#mwrap .modal'),k=o&&o.out,bad=k?k==='loss':BAD.test(t),hot=!k&&HOT.test(t),win=k?k==='win':WIN.test(t);
  m.classList.remove('shake','pop');void m.offsetWidth;m.scrollTop=0;
  if(bad||hot){m.classList.add('shake');playSound(/BUSTED|WAITING|INTERPOL|IRS/.test(t)?'siren':bad?'hit':'jumped');}
  else if(win){m.classList.add('pop');playSound('win');}
};
