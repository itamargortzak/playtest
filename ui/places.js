/* PLACES: the countryside when you land in a country, the streets when you're in a city.
   art/place_<country>.jpg and art/city_<city>.jpg are 3:1, dark on the left for the words. They dress the Deal cards and Home, and hang behind every page while you're there. */
function slug(c){return c.toLowerCase().replace(/[^a-z]+/g,'_');}
function placePic(country){return pic('place_'+country);}
function cityPic(city){return pic('city_'+slug(city));}
function placeArt(src,cls){return src?'<div class="plimg '+(cls||'')+'" style="background-image:url('+src+')"></div>':'';}

document.getElementById('air').insertAdjacentHTML('beforebegin','<div id="place" aria-hidden="true"><i></i><i></i></div>');
var _plSrc='',_plOn=0;
function setPlace(){
  if(!G)return;var deal=currentTab==='deal',src=deal&&dealStep==='city'?placePic(dealCountry):deal&&dealStep==='deal'?cityPic(dealCity):cityPic(G.city),e=document.getElementById('place');
  e.className=currentTab==='home'||INSIDE?'':deal?'on near':'on';if(!src||src===_plSrc)return;_plSrc=src;
  var i=e.children[_plOn=1-_plOn],o=e.children[1-_plOn];i.style.backgroundImage='url('+src+')';i.className='in';o.className='';}
var _rP=render;render=function(){var x=_rP.apply(this,arguments);setPlace();return x;};

// Home: the city you're standing in
var _rhP=renderHome;renderHome=function(el){_rhP(el);var s=el.querySelector('.hero .sky'),p=cityPic(G.city);if(s&&p)s.outerHTML=placeArt(p,'hsky');};
