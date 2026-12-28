/* PICTURE SLOTS: job banners, menu and skill icons, outcome scenes. Uses the file from art/ when it exists, otherwise a stand-in made from the art we have. */
function pic(k){return ART.indexOf(k)>=0?'art/'+k+'.jpg':'';}
// sharp versions of items and trophies replace the small ones
ART.forEach(function(k){if(k.indexOf('item_')===0)ICON_DATA[k.slice(5)]='art/'+k+'.jpg';});
function jobStand(j){var ids=Object.keys(j.reqItems||{}).slice(0,3);if(j.reward.item)ids=[j.reward.item].concat(ids).slice(0,3);if(!ids.length)ids=j.reqCrew?['thug']:['money'];return ids;}
function jobBanner(j,tags,locked){
  var p=pic('job_'+j.id),sky=typeof FIGHT_BANNERS!=='undefined'&&FIGHT_BANNERS[G.country];
  return '<div class="jban'+(locked?' off':'')+(p?'':' tmp')+'">'+(p?'<img src="'+p+'" alt="" loading="lazy">':(sky?'<i style="background-image:url('+sky+')"></i>':'')+'<div class="gear">'+jobStand(j).map(function(i){return getSprite(i,64);}).join('')+'</div>')+
    '<div class="jtx"><b>'+j.name+'</b><div>'+tags+'</div></div></div>';}
// Outcome scenes and job results pick up their own pictures by themselves
var SAME={waved:'paid',settled:'paid',border:'jail',interpol:'jail',caughtlaw:'jail',stage:'held',ladder:'beaten',caughtbiz:'beaten',slipped:'ran',caughtwin:'ran',runwin:'ran',runride:'ran',talkwin:'walked'}; // endings that can share a picture
function sceneFile(k){return pic('out_'+k)||SAME[k]&&pic('out_'+SAME[k])||'';}

// STAND-INS ONLY. Trophies are one of a kind and must never be used as decoration: each of these disappears when its own ico_ picture arrives.
var ICONS={home:'mansion',missions:'war_medallion',skills:'xp',board:'crown_of_vice',ego:'captain',deal:'weed',jobs:'pistol',vegas:'x_die',facilities:'speed_bowl',inv:'money',crew:'thug',fights:'brass_knuckles',cartel:'cartel_signet',projects:'proj_logistics_ring',settings:'proj_fleet_watch',
  strength:'golden_knuckles',toughness:'kevlar',charisma:'cocaine_card',swag:'narco_grill'};
function own(k,px){return pic('ico_'+k)?icon(k,px):'';} // only when it has its own picture, never a stand-in
function icon(k,px){var p=pic('ico_'+k);return p?'<img class="ico" src="'+p+'" alt="" style="width:'+px+'px;height:'+px+'px">':'<span class="ico">'+getSprite(ICONS[k]||'xp',px).replace(/ data-tip="[^"]*"/g,'')+'</span>';}
[['qP','power'],['qDef','defense']].forEach(function(x){var e=document.getElementById(x[0]);if(e)e.parentNode.insertAdjacentHTML('afterbegin',own(x[1],18));});
document.querySelectorAll('#tabs .tab').forEach(function(t){t.insertAdjacentHTML('afterbegin',icon(t.getAttribute('data-tab'),36));});
