/* A LIVING MARKET. Prices breathe a little by themselves (3% at most, always less than the street cut, so there's nothing to farm).
   Huge deals make the news: dump a mountain and that country is a little stuffed while another one pays more, buy a mountain and prices there go up a touch. A feature, never a punishment. It fades in 3 hours. */
var NEWS_H=3,LIVE={};
function waves(c,d){if(tutOn())return 0;var s=0,k=c+d,t=Date.now()/1000;for(var i=0;i<k.length;i++)s=(s*31+k.charCodeAt(i))%997;return 0.015*Math.sin(t/9+s)+0.009*Math.sin(t/27+s*2.3)+0.006*Math.sin(t/4+s*5.1);}
function news(){var n=Date.now();G.news=(G.news||[]).filter(function(x){return n-x.t<NEWS_H*HOUR;});return G.news;}
function newsShift(c,d){var n=Date.now();return news().reduce(function(a,x){return a+(x.c===c&&x.d===d?x.x*(1-(n-x.t)/(NEWS_H*HOUR)):0);},0);}
function huge(id){return Math.max(2*depth(id),0.8*totalStorage());}
var _pwd=priceWithDemand;priceWithDemand=function(d,c,city){return Math.max(1,Math.round(_pwd(d,c,city)*(1+waves(c,d)+newsShift(c,d))));};
var NEWSTXT={stuffed:['{c} is swimming in {d}','{c} has {d} coming out of its ears','You can\'t give {d} away in {c}'],dry:['{c} ran out of {d}','Nobody in {c} can find {d}','People in {c} are asking about {d}'],empty:['Somebody bought all the {d} in {c}','{c}\'s {d} left in one truck','The {d} shelves in {c} are empty']};
function addNews(c,d,k,x){G.news=news().filter(function(z){return !(z.c===c&&z.d===d);}).concat([{c:c,d:d,k:k,x:x,t:Date.now(),i:Math.floor(Math.random()*3)}]).slice(-6);}
function newsLine(x){return fill(NEWSTXT[x.k][x.i],{c:x.c==='netherlands'||x.c==='usa'?'The '+COUNTRIES.find(function(z){return z.id===x.c;}).name:COUNTRIES.find(function(z){return z.id===x.c;}).name,d:DRUGS.find(function(z){return z.id===x.d;}).name}).replace(/^the/,'The').replace(/ (The) /g,' the ');}
function newsStrip(){var l=news().slice().reverse();return l.length?'<div class="mnews">'+l.slice(0,3).map(function(x){return '<div class="'+(x.x>0?'up':'dn')+'"><i>'+(x.x>0?'\u25B2':'\u25BC')+'</i>'+newsLine(x)+'</div>';}).join('')+'</div>':'';}
// was=what already went through here lately, q=this deal
function bigDeal(id,buy,was,q){
  var h=huge(id);if(tutOn()||was>=h||was+q<h)return;
  if(buy)addNews(G.country,id,'empty',0.04);
  else{addNews(G.country,id,'stuffed',-0.04);var o=COUNTRIES.filter(function(c){return c.id!==G.country&&!news().some(function(x){return x.c===c.id&&x.d===id;});});if(o.length)addNews(pick(o).id,id,'dry',0.08);}
  var l=newsLine(news().filter(function(x){return x.c===G.country&&x.d===id;})[0]);addLog(l+'.');if(typeof toast==='function')toast(l);}
var _dbM=doBuy;doBuy=function(id,p){var k=G.country+id,b=G.bought=G.bought||{},x=b[k]||{u:0,t:Date.now()},n=Date.now(),u=x.u*Math.pow(0.5,(n-x.t)/(2*HOUR)),e=document.getElementById('qty_'+id),q=Number(e?e.value:1),c=G.cash+(G.bank||0);
  _dbM(id,p);if(G.cash+(G.bank||0)<c&&q>=1){b[k]={u:u+q,t:n};bigDeal(id,true,u,q);save();if(news().length&&!modalOpen())render();}};
var _dsM=doSell;doSell=function(id,p){var u=flood(id).u,d=G.deals;_dsM(id,p);var q=flood(id).u-u;if(G.deals>d&&q>0.5){bigDeal(id,false,u,q);save();if(news().length&&!modalOpen())render();}};
// the tick: only the numbers change, whatever you typed stays
function dealAt(id){return LIVE[id]||priceWithDemand(id,dealCountry,dealCity);}
function maxBuyNow(id){var p=dealAt(id);if(G.cartel&&G.cartel.turf.indexOf(dealCity)>=0)p=Math.round(p*0.95);return Math.min(Math.floor((typeof bankRouteActive==='function'&&bankRouteActive()?G.cash+(G.bank||0):G.cash)/p),totalStorage()-dopeHeld());}
setInterval(function(){if(!G||document.hidden||currentTab!=='deal'||dealStep!=='deal'||modalOpen())return;
  DRUGS.forEach(function(d){var e=document.getElementById('lp_'+d.id);if(!e)return;var p=priceWithDemand(d.id,dealCountry,dealCity),o=LIVE[d.id];if(p===o)return;LIVE[d.id]=p;sumUp(d.id);e.innerHTML=fmt(p)+'<i class="'+(p>o?'up':'dn')+'">'+(p>o?'\u25B2':'\u25BC')+'</i>';});},4000);
// what you'll really get, before you press Sell: the typed amount, or everything you hold
function sumTxt(id){var h=G.dope[id]||0;if(!h||tutShow())return '';var e=document.getElementById('qty_'+id),v=Math.floor(Number(e?e.value:1)),q=v>1&&v<=h?v:h,got=sellEach(id,dealAt(id),q)*q,paid=(G.paid||{})[id],d=paid?got-Math.round(paid)*q:0;
  return (q===h?'Selling all '+fmtN(h):'Selling '+fmtN(q))+' brings <b>'+fmt(got)+'</b>'+(paid&&Math.abs(d)>=1?', <b class="'+(d>0?'good':'bad')+'">'+fmt(Math.abs(d))+(d>0?' more':' less')+'</b> than you paid':'')+'.';}
function sumUp(id){var e=document.getElementById('sum_'+id);if(e)e.innerHTML=sumTxt(id);}
var _smq=setMaxQty;setMaxQty=function(id){_smq.apply(this,arguments);sumUp(id);};
