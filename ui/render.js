/* ============================================================
   DOPE WARS — UI / RENDER LAYER  (ui/render.js)
   ============================================================ */

/* Everything that DRAWS THE SCREEN and handles taps: all render*()
   functions, tab routing, and do*() handlers. In a multiplayer build this
   is the CLIENT. Edit freely for layout/visual changes. */

// HOME
// ═══════════════════════════════════════════════════════════════════
function renderHome(el) {
  var co = COUNTRIES.find(function(c){return c.id===G.country;}), R=G.crewRoster||{};
  var line = CREW_TYPES.slice().reverse().filter(function(c){return R[c.id]>0;}).map(function(c){
    return '<div class="mem">'+getSprite(c.id,76)+'<em>'+R[c.id]+'</em></div>';}).join('');
  var tile = function(l,v,tab){return '<button class="tile" onclick="navTo(\''+tab+'\')"><span>'+l+'</span><b>'+v+'</b></button>';};
  var shelf = function(title,ids,special){
    var h=ids.filter(function(id){return (G.inv[id]||0)>0;}).map(function(id){return '<div class="trophy-item'+(special?' special':'')+'" data-tip="'+itemTooltip(id,G.inv[id])+'"><div class="ti">'+getSprite(id,56)+(G.inv[id]>1?'<span class="trophy-badge">x'+G.inv[id]+'</span>':'')+'</div></div>';}).join('');
    return h?'<div class="stitle">'+title+'</div><div class="trophy-grid">'+h+'</div>':'';};
  var cat = function(cs){return ITEMS.filter(function(i){return cs.indexOf(i.cat)>=0;}).map(function(i){return i.id;});};
  el.innerHTML =
    '<div class="hero"><div class="sky">'+(SKIES[G.country]||'')+'</div><div class="ht"><b>'+G.city+'</b><span>'+rankName()+(G.cartel?', head of '+G.cartel.name:'')+'</span></div>'+
      '<div class="line">'+(line||'<p>Just you out here for now. Hire somebody.</p>')+'</div></div>'+
    '<div class="tiles">'+tile('Crew',G.crew+' / '+crewCap(),'crew')+tile('Influence',fmtN(totalInfluence()),'inv')+tile('Attack',fmtN(totalAttack()),'inv')+tile('Dope',fmtN(dopeHeld())+' / '+fmtN(totalStorage()),'deal')+'</div>'+
    '<div class="xpl"><span>'+fmtN(G.xp)+' of '+fmtN(G.xpNext)+' XP to level '+(G.level+1)+'</span><div class="xbar"><div class="xfill" style="width:'+Math.min(100,100*G.xp/G.xpNext)+'%"></div></div></div>'+
    shelf('Trophies',Object.keys(SPECIAL_ITEMS),true)+shelf('Rides',cat(['vehicle']))+shelf('Guns and armor',cat(['weapon','armor']))+shelf('Assets',cat(['asset','storage','special']))+
    '<div class="stitle">Word on the street</div>'+
    (G.log.slice(0,8).map(function(l){return '<div class="note">'+l.msg+'</div>';}).join('')||'<div class="note">Quiet. Too quiet.</div>')+
    '<div class="note">'+(G.buyoffs.status[G.city]?'The cops in '+G.city+' work for you.':'The cops in '+G.city+' are still honest. Mostly.')+'</div>';
}

function itemTooltip(id, qty) {
  // Look up item data from ITEMS or SPECIAL_ITEMS
  var item = ITEMS.find(function(it){ return it.id === id; });
  var si   = SPECIAL_ITEMS[id];
  var name = item ? item.name : (si ? si.name : id);
  if (qty && qty > 1) name += ' (x' + qty + ')';

  // Collect non-zero stats in display order: ATK, DEF, PWR (crew-power proxy), INF, CAP
  var statPairs = [];
  var src = item || si || {};
  if (src.atk)  statPairs.push('ATK +' + src.atk);
  if (src.def)  statPairs.push('DEF +' + src.def);
  if (src.inf)  statPairs.push('INF +' + src.inf);
  if (src.stor) statPairs.push('CAP +' + fmtN(src.stor));
  if (src.consumable) statPairs.push('ONE-USE');

  if (statPairs.length === 0) return name;

  // Row 1: stats 1 & 2, Row 2: stats 3 & 4
  var row1 = statPairs.slice(0, 2).join('  ');
  var row2 = statPairs.slice(2, 4).join('  ');
  return name + '\n' + row1 + (row2 ? '\n' + row2 : '');
}

function renderInventoryGallery() {
  var allItems = [];
  // Regular inventory items (from shop)
  ITEMS.forEach(function(item) {
    var qty = G.inv[item.id] || 0;
    if (qty > 0) allItems.push({id: item.id, name: item.name, qty: qty, special: false});
  });
  // Special unique items (earned only)
  Object.keys(SPECIAL_ITEMS).forEach(function(id) {
    var qty = G.inv[id] || 0;
    if (qty > 0) allItems.push({id: id, name: SPECIAL_ITEMS[id].name, qty: qty, special: true});
  });
  if (allItems.length === 0) return '';
  var html = '<div class="stitle" style="margin-top:16px">My Inventory</div>';
  html += '<div class="trophy-grid">';
  allItems.forEach(function(item) {
    // Render at 56px for the home gallery; raster icons and emoji glyphs both
    // honor the explicit pixel size so trophies fill their tile.
    var bigSprite = getSprite(item.id, 56);
    var cls = item.special ? 'trophy-item special' : 'trophy-item';
    // Quantity badge for multiples
    var badge = item.qty > 1 ? '<span class="trophy-badge">x' + item.qty + '</span>' : '';
    html += '<div class="' + cls + '" style="padding:6px" data-tip="' + itemTooltip(item.id, item.qty) + '">' +
      '<div style="position:relative;width:56px;height:56px;display:flex;align-items:center;justify-content:center">' +
        (bigSprite || '<div style="width:56px;height:56px;background:var(--bg2);border-radius:2px"></div>') +
        badge +
      '</div>' +
    '</div>';
  });
  html += '</div>';
  return html;
}

// ═══════════════════════════════════════════════════════════════════
// DEAL DOPE
// ═══════════════════════════════════════════════════════════════════
var SKIES = {
        'usa': '<div style="position:absolute;inset:0;background-image:url(data:image/jpeg;base64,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);background-size:cover;background-position:center bottom;"></div>',
        'japan': '<div style="position:absolute;inset:0;background-image:url(data:image/jpeg;base64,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);background-size:cover;background-position:center bottom;"></div>',
        'netherlands': '<div style="position:absolute;inset:0;background-image:url(data:image/jpeg;base64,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);background-size:cover;background-position:center bottom;"></div>',
        'egypt': '<div style="position:absolute;inset:0;background-image:url(data:image/jpeg;base64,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);background-size:cover;background-position:center bottom;"></div>',
        'india': '<div style="position:absolute;inset:0;background-image:url(data:image/jpeg;base64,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);background-size:cover;background-position:center bottom;"></div>',
        'venezuela': '<div style="position:absolute;inset:0;background-image:url(data:image/jpeg;base64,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);background-size:cover;background-position:center bottom;"></div>',
            };
function renderDeal(el) {
  var html = '<div class="stitle">Deal Dope</div>';
  if (dealStep === 'country') {
    html += '<div class="note" style="margin-bottom:10px">Choose where to fly. Each country has different prices and police tolerance. Keep a low profile — too much heat draws unwanted attention.</div>';
    COUNTRIES.forEach(function(co) {
      var cost = flightCost(G.country, co.id);
      travelCosts[co.id] = cost;
      var here = co.id === G.country;

      var _sky = SKIES[co.id] ? '<div style="position:absolute;inset:0;pointer-events:none;overflow:hidden">' +'<div style="position:absolute;inset:0;background:#030a03;opacity:0.55"></div>' +'<div style="position:absolute;inset:0;opacity:0.50;mix-blend-mode:screen">' + SKIES[co.id] + '</div>' +'<div style="position:absolute;inset:0;background:linear-gradient(to right,#030a03 0%,#030a03 18%,rgba(3,10,3,0.85) 28%,rgba(3,10,3,0.4) 36%,rgba(3,10,3,0) 48%)"></div>' +'</div>' : '';
      html += '<div class="cbtn" style="position:relative;overflow:hidden;" onclick="doTravel(\''+co.id+'\','+cost+')">' +
        _sky +
        '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">' +
          
          '<span class="cname" style="font-family:var(--fh);font-size:16px;font-weight:600;letter-spacing:3px;color:#ffffff;text-shadow:0 0 8px var(--gold3),0 0 16px var(--gold2)">'+getSprite(co.id)+co.flag+' '+co.name+(here?' <span class="tag ts">HERE</span>':'')+' </span>' +
          '<span class="cname" style="font-size:10px;color:var(--ink2)">'+(here?'Free':(cost?fmt(cost):'Free'))+' &rarr;</span>' +
        '</div>' +
        '<div style="position:relative;z-index:2">' + countryHint(co.id) + '</div>' +
        '<div style="position:relative;z-index:2;font-size:10px;color:var(--ink3);margin-bottom:5px;">Police risk '+Math.round(co.risk*100)+'% &middot; Bribe backfire '+Math.round(co.failRate*100)+'%</div>' +
        '<div style="position:relative;z-index:2;display:flex;align-items:center;gap:8px;background:none">' +
          '<span style="font-size:9px;color:var(--ink3);letter-spacing:1px;min-width:28px">HEAT</span>' +
          '<div style="flex:1;height:6px;background:var(--bg4);border-radius:3px;overflow:hidden">' +
            '<div style="height:100%;width:'+Math.min(100,Math.round(getHeat(co.id)))+'%;background:'+(getHeat(co.id)<30?'var(--green2)':getHeat(co.id)<60?'var(--gold3)':'var(--red2)')+';border-radius:3px"></div>' +
          '</div>' +
          '<span style="font-size:9px;color:'+(getHeat(co.id)<30?'var(--green2)':getHeat(co.id)<60?'var(--gold3)':'var(--red2)')+';min-width:46px;text-align:right;letter-spacing:1px">'+(getHeat(co.id)<15?'Clean':getHeat(co.id)<35?'Low Profile':getHeat(co.id)<55?'Noticed':getHeat(co.id)<75?'High Profile':'Exposed')+'</span>' +
        '</div>' +
      '</div>';
    });
  } else if (dealStep === 'city') {
    var co2 = COUNTRIES.find(function(c){return c.id===dealCountry;});
    html += '<div style="margin-bottom:10px"><button class="btn sm" onclick="dealStep=\'country\';window._navScrollTop=true;render()">&#8592; Back</button></div>';
    html += '<div class="note" style="margin-bottom:8px">'+co2.flag+' '+co2.name+' — pick a city. Prices vary slightly between cities.</div>';
    co2.cities.forEach(function(city) {
      var boughtOff = G.buyoffs.status[city];
      var priceHtml = DRUGS.map(function(d) {
        var livePrice = priceWithDemand(d.id, co2.id, city);
        var pressure  = getDemandPressure(co2.id, city, d.id);
        var col = pressure > 0.05 ? 'var(--red2)' : pressure < -0.05 ? 'var(--gold3)' : 'var(--ink3)';
        return '<span style="color:' + col + '">' + d.name + ': ' + fmt(livePrice) + '</span>';
      }).join('<span style="color:var(--ink3);opacity:0.3"> &middot; </span>');
      var cityOnclick = "doSelectCity('" + city.replace(/"/g,'&quot;').replace(/'/g,'\\x27') + "')";
      var buyoffOnclick = "event.stopPropagation();doBuyoffCity('" + city.replace(/"/g,'&quot;').replace(/'/g,'\\x27') + "')";
      html += '<div class="cibtn" onclick="' + cityOnclick + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<span style="color:var(--ink);font-size:12px">' + city + (boughtOff ? ' <span class="tag ts">IMMUNE</span>' : '') + '</span>' +
          '<span style="font-size:12px;color:var(--ink3)">Deal here &rarr;</span>' +
        '</div>' +
        '<div style="font-size:10px;margin-top:4px;line-height:1.8;display:flex;flex-wrap:wrap;gap:2px 6px">' + priceHtml + '</div>' +
        (boughtOff ? '' : '<button class="buyoff' + (G.cash >= G.buyoffs.cost[city] ? ' can' : '') + '" onclick="' + buyoffOnclick + '">Buy off the police here: ' + fmt(G.buyoffs.cost[city]) + '</button>') +
      '</div>';
    });
    } else if (dealStep === 'deal') {
    var cp2 = cityPrices(dealCity);
    var held = dopeHeld();
    var cap = totalStorage();
    html += '<div style="margin-bottom:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" onclick="dealStep=\'city\';window._navScrollTop=true;render()">&#8592; Back</button></div>';
    html += '<div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:11px;color:var(--ink3)"><span>'+dealCity+', '+COUNTRIES.find(function(c){return c.id===dealCountry;}).name+'</span><span>Pocket: '+held+'/'+cap+'</span></div><div class="note" style="margin-bottom:10px">Selling costs a '+Math.round(100*streetCut())+'% street cut. Dump too much in one country and the price sinks for a few hours.'+((G.cartel&&G.cartel.turf.indexOf(dealCity)>=0)?' Your turf: 5% off when buying.':'')+'</div>';
    DRUGS.forEach(function(d) {
      var price = priceWithDemand(d.id, dealCountry, dealCity);
      var pressure = getDemandPressure(dealCountry, dealCity, d.id);
      var storedBase = (G.prices[dealCountry] && G.prices[dealCountry][dealCity]) ? (G.prices[dealCountry][dealCity][d.id] || d.base) : d.base;
      var isUp = pressure > 0;
      var pct = Math.round(Math.abs(pressure) * 100);
      var dopeQty = G.dope[d.id]||0;
      var maxBuy = price > 0 ? Math.min(Math.floor(G.cash/price), cap-held) : 0;
      var demandIndicator = '';
      if (pressure > 0.10)  demandIndicator = '<span style="font-size:9px;color:var(--red2);letter-spacing:1px" data-tip="Market bought up — price inflated">HOT</span>';
      else if (pressure < -0.10) demandIndicator = '<span style="font-size:9px;color:var(--gold3);letter-spacing:1px" data-tip="Market flooded — price suppressed, good to buy">COLD</span>';
      html += '<div class="drow">' +
        '<div class="drow-top">' +
          '<span style="display:flex;align-items:center;gap:7px;min-width:90px;font-size:11px;color:var(--ink);font-weight:500">'+getSprite(d.id, 40)+d.name+'</span>' +
          '<span style="font-family:var(--fh);font-size:16px;color:var(--gold3);min-width:80px">'+fmt(price)+'</span>' +
          '<span style="font-size:10px;min-width:50px;color:'+(isUp?'var(--green2)':'var(--red2)')+'">'+(pct?(isUp?'▲':'▼')+pct+'%':'')+'</span>' +
          demandIndicator +
          '<span style="font-size:10px;color:var(--ink3)">Held: '+dopeQty+floodTag(d.id)+'</span>' +
        '</div>' + dealHint(d.id, price) +
        '<div class="drow-bot">' +
          '<button class="btn sm s" onclick="setMaxQty(\''+d.id+'\','+maxBuy+','+dopeQty+',\'buy\')">MAX</button>' +
          '<button class="btn sm s" onclick="doBuy(\''+d.id+'\','+price+')">Buy</button>' +
          '<input type="number" id="qty_'+d.id+'" min="1" value="1" style="width:46px;text-align:center"/>' +
          '<button class="btn sm d" onclick="doSell(\''+d.id+'\','+price+')">Sell</button>' +
          '<button class="btn sm d" onclick="setMaxQty(\''+d.id+'\','+maxBuy+','+dopeQty+',\'sell\')">MAX</button>' +
        '</div>' +
      '</div>';
    });
  }
  el.innerHTML = html;
}

function doTravel(countryId, cost) {
  var co = COUNTRIES.find(function(c){return c.id===countryId;});
  if (countryId === G.country) {
    dealCountry = countryId; dealStep = 'city'; window._navScrollTop = true; render(); return;
  }
  showModal('FLY TO ' + co.name.toUpperCase() + '?',
    'Flight cost: ' + fmt(cost) + '. Your cash: ' + fmt(G.cash) + '. Prices refresh on arrival. No refunds.',
    [
      {label: cost ? 'Yes — Fly for ' + fmt(cost) : 'Yes — Fly for free', cls: 'p', cb: function() {
        if (G.cash < cost) { showModal('BROKE', "Can't afford the flight.", [{label:'Back'}]); return; }
        G.cash -= cost;
        G.country = countryId;
        G.city = co.cities[0];
        // Refresh prices for this country
        co.cities.forEach(function(city, idx) {
          G.prices[countryId][city] = {};
          DRUGS.forEach(function(d) { G.prices[countryId][city][d.id] = calcPrice(d.id, countryId, idx); });
        });
        gainXP(50);
        addLog('Flew to ' + co.name + '. Cost ' + fmt(cost) + '.');
        dealCountry = countryId; dealStep = 'city'; window._navScrollTop = true;
        save(); updateBar();
        // Border/customs encounter check on arrival
        if (tutOn()) { render(); return; }
        if (rollBorderEncounter(countryId)) {
          setTimeout(function() { triggerBorderEncounter(countryId); }, 300);
          return;
        }
        if(Math.random()<0.12){setTimeout(function(){rollAmbush();},400);}
      }},
      {label: 'Cancel', cls: 'd'}
    ]
  );
}

function doSelectCity(city) {
  G.city = city; dealCity = city; dealStep = 'deal'; window._navScrollTop = true; render();
}

function setMaxQty(drugId, maxBuy, dopeQty, type) {
  var el = document.getElementById('qty_'+drugId);
  if (!el) return;
  if (type==='buy') el.value = Math.max(1, maxBuy);
  else el.value = Math.max(1, dopeQty);
}

function doBuy(drugId, price) {
  var el = document.getElementById('qty_'+drugId);
  var qty = parseInt(el ? el.value : 1) || 1;
  var cost = price * qty;
  // Convoy T2 bank-routing: when the toggle is on, draw shortfalls from the bank.
  var routed = (typeof bankRouteActive === 'function') && bankRouteActive();
  var availableFunds = routed ? (G.cash + (G.bank || 0)) : G.cash;
  if (availableFunds < cost) { showModal('BROKE', 'Need ' + fmt(cost) + ' to buy ' + qty + ' units.', [{label:'Back'}]); return; }
  if (dopeHeld()+qty > totalStorage()) { showModal('POCKET FULL', 'Can only hold ' + totalStorage() + ' units. Sell some first.', [{label:'OK'}]); return; }
  if (routed) {
    // Spend wallet first, then bank for the remainder.
    var fromCash = Math.min(G.cash, cost);
    G.cash -= fromCash;
    G.bank = (G.bank || 0) - (cost - fromCash);
  } else {
    G.cash -= cost;
  }
  G.dope[drugId] = (G.dope[drugId]||0) + qty;
  addLog('Bought ' + qty + 'x ' + DRUGS.find(function(d){return d.id===drugId;}).name + ' for ' + fmt(cost) + ' in ' + G.city + '.');
  // Supply/demand: buying drains local supply → price nudges up
  applyDemandShift(G.country, G.city, drugId, +demandDeltaForQty(drugId, qty, G.country));
  decayDemandPressure();
  // SWAT raid check on large buys
  if (rollRaidCheck(qty)) { save(); updateBar(); triggerRaid(qty); return; }
  save(); updateBar(); render();
}

function doSell(drugId, price) {
  var el = document.getElementById('qty_'+drugId);
  var qty = parseInt(el ? el.value : 1) || 1;
  var held = G.dope[drugId]||0;
  if (qty > held) { showModal('NOT ENOUGH', 'You only have ' + held + ' units.', [{label:'Back'}]); return; }
  var earned = price * qty;
  // Convoy T2 bank-routing: proceeds go to bank up to its cap, overflow to wallet.
  var routedSell = (typeof bankRouteActive === 'function') && bankRouteActive();
  if (routedSell) {
    var bankSpace = Math.max(0, (typeof bankCap === 'function' ? bankCap() : 0) - (G.bank || 0));
    var toBank = Math.min(bankSpace, earned);
    G.bank = (G.bank || 0) + toBank;
    G.cash += (earned - toBank);
  } else {
    G.cash += earned;
  }
  G.dope[drugId] -= qty;
  if (!G.dope[drugId]) delete G.dope[drugId];
  G.deals++;
  G.streak++;
  gainXP(dealXP(earned));
  addLog('Sold ' + qty + 'x ' + DRUGS.find(function(d){return d.id===drugId;}).name + ' for ' + fmt(earned) + ' in ' + G.city + '.');
  // Supply/demand: flooding local market → price nudges down
  applyDemandShift(G.country, G.city, drugId, -demandDeltaForQty(drugId, qty, G.country));
  decayDemandPressure();
  trackSell(drugId);
  checkMissions();
  // Random ambush event
  rollAmbush();
  // Heat encounter
  addHeat(G.country, (2 + Math.random()*3) * dopeHeat(drugId));
  rollHeatEncounter(G.country);
  // Interpol
  addInterpol(1 + Math.random()*2);
  rollInterpolEncounter();
  // IRS on big deals (× Counsel multiplier)
  if (earned > 50000 && Math.random() < (0.08 * (typeof counselIrsMult === 'function' ? counselIrsMult() : 1))) { save(); updateBar(); irsInteraction(earned); return; }
  // SWAT raid check on large sells
  if (rollRaidCheck(qty)) { save(); updateBar(); triggerRaid(qty); return; }
  // Police check (× Counsel multiplier)
  var bustMult = (typeof counselBustMult === 'function') ? counselBustMult() : 1;
  var caught = !G.buyoffs.status[G.city] && Math.random() < (COUNTRIES.find(function(c){return c.id===G.country;}).risk * bustMult * dopeHeat(drugId) * (perk('charisma',25) ? 0.8 : 1)) && !tutOn();
  if (caught) { G.streak = 0; save(); updateBar(); policeInteraction(earned); return; }
  save(); updateBar(); render();
}

function doBuyoffCity(city) {
  var cost = G.buyoffs.cost[city];
  if (G.cash < cost) { showModal('BROKE', 'Buying off ' + city + ' costs ' + fmt(cost) + '.', [{label:'Back'}]); return; }
  showModal('BUY OFF ' + city.toUpperCase() + '?',
    'This permanently removes police encounters in ' + city + ' forever. Cost: ' + fmt(cost) + '.',
    [
      {label:'Pay ' + fmt(cost), cls:'p', cb:function(){
        G.cash -= cost; G.buyoffs.status[city] = true;
        gainXP(5000); addLog('Bought off ' + city + '. Police permanently blind there.');
      }},
      {label:'Cancel', cls:'d'}
    ]
  );
}

// ═══════════════════════════════════════════════════════════════════
// VEGAS
// ═══════════════════════════════════════════════════════════════════
var roulSession = 0;
function renderVegas(el) {
  // Check time-based ban
  var banLeft = casinoBanTimeLeft();
  if (banLeft) {
    el.innerHTML = '<div class="stitle">Casino</div>' +
      '<div class="card" style="border-color:var(--red);text-align:center;padding:24px">' +
        '<div style="font-size:14px;color:var(--red2);font-family:var(--fh);letter-spacing:2px;margin-bottom:8px">PERSONA NON GRATA</div>' +
        '<div style="font-size:11px;color:var(--ink2);margin-bottom:12px">You won too much. Security has your photo. Come back in:</div>' +
        '<div style="font-size:28px;color:var(--gold3);font-family:var(--fh)" id="banTimer">'+banLeft.mins+'m '+banLeft.secs+'s</div>' +
        '<div style="font-size:10px;color:var(--ink3);margin-top:8px">Won: '+fmt(banLeft.info.won)+' — Ban: '+banLeft.info.minutes+' min</div>' +
      '</div>';
    setTimeout(function(){ if(currentTab==='vegas') renderVegas(document.getElementById('main')); }, 1000);
    return;
  }

  var tabs = ['roulette','blackjack'];
  var casinoTab = window._casinoTab || 'roulette';
  var html = '<div class="stitle">Casino</div>' +
    '<div style="display:flex;gap:6px;margin-bottom:14px">' +
    tabs.map(function(t){ return '<button class="btn sm '+(casinoTab===t?'p':'')+'" onclick="window._casinoTab=\''+t+'\';window._navScrollTop=true;render()">'+t.charAt(0).toUpperCase()+t.slice(1)+'</button>'; }).join('') +
    '</div>';

  if (casinoTab === 'roulette') html += renderRoulette();
  else html += renderBlackjack();

  el.innerHTML = html;
}

// ── ROULETTE ──
function renderRoulette() {
  var reds = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
  var html = '<div style="background:var(--bg3);border:2px solid var(--gold2);border-radius:6px;padding:14px;max-width:560px">';
  // Zero
  html += '<div style="display:flex;justify-content:center;margin-bottom:4px">' +
    '<div class="rcel rg2 '+(roulSel==='0'?'on':'')+'" style="width:40px;height:32px;font-size:12px;border-radius:4px" onclick="roulSel=\'0\';render()">0</div>' +
  '</div>';
  // Number grid — 3 rows of 12
  html += '<div class="rgrid">';
  // Row 1: 3,6,9...36
  for(var i=3;i<=36;i+=3){ var ir=reds.indexOf(i)>=0; html+='<div style="--n:'+i+'" class="rcel rnum '+(ir?'rr':'rb')+' '+(roulSel===String(i)?'on':'')+'" onclick="roulSel=\''+i+'\';render()">'+i+'</div>'; }
  // Row 2: 2,5,8...35
  for(var i=2;i<=35;i+=3){ var ir=reds.indexOf(i)>=0; html+='<div style="--n:'+i+'" class="rcel rnum '+(ir?'rr':'rb')+' '+(roulSel===String(i)?'on':'')+'" onclick="roulSel=\''+i+'\';render()">'+i+'</div>'; }
  // Row 3: 1,4,7...34
  for(var i=1;i<=34;i+=3){ var ir=reds.indexOf(i)>=0; html+='<div style="--n:'+i+'" class="rcel rnum '+(ir?'rr':'rb')+' '+(roulSel===String(i)?'on':'')+'" onclick="roulSel=\''+i+'\';render()">'+i+'</div>'; }
  html += '</div>';
  // Outside bets
  html += '<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:3px;margin-bottom:10px">';
  [{id:'low',label:'1-18'},{id:'even',label:'EVEN'},{id:'red',label:'RED'},{id:'black',label:'BLACK'},{id:'odd',label:'ODD'},{id:'high',label:'19-36'}].forEach(function(b){
    html += '<div class="rcel '+(b.id==='red'?'rr':b.id==='black'?'rb':'rg2')+' '+(roulSel===b.id?'on':'')+'" style="width:100%;height:28px;font-size:9px;border-radius:3px" onclick="roulSel=\''+b.id+'\';render()">'+b.label+'</div>';
  });
  html += '</div>';
  // Dozen bets
  html += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;margin-bottom:12px">';
  [{id:'d1',label:'1st 12'},{id:'d2',label:'2nd 12'},{id:'d3',label:'3rd 12'}].forEach(function(b){
    html += '<div class="rcel rb '+(roulSel===b.id?'on':'')+'" style="width:100%;height:28px;font-size:10px;border-radius:3px" onclick="roulSel=\''+b.id+'\';render()">'+b.label+'</div>';
  });
  html += '</div>';
  // Bet controls
  html += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
    '<span style="font-size:11px;color:var(--ink3)">Bet:</span>' +
    '<input type="number" id="betAmt" value="'+(window._roulBet||100)+'" min="10" style="width:80px" onchange="window._roulBet=parseInt(this.value)||100"/>' +
    '<button class="btn p" onclick="doSpin()">SPIN</button>' +
    '<span style="font-size:10px;color:var(--ink3)">Session: '+fmt(roulSession||0)+'</span>' +
  '</div>';
  if (roulResult) html += '<div class="card" style="margin-top:10px;border-color:var(--gold2)"><div style="font-size:12px;color:var(--gold3)">'+roulResult+'</div></div>';
  html += '</div>';
  return html;
}

// ── BLACKJACK ──
var BJ = null;
function bjCard() { var v=Math.floor(Math.random()*13)+1; return v; }
function bjVal(hand) { var t=hand.reduce(function(a,b){return a+Math.min(b,10);},0); return (hand.indexOf(1)>=0&&t<=11)?t+10:t; }
function bjLabel(v) { if(v===1)return 'A'; if(v===11)return 'J'; if(v===12)return 'Q'; if(v===13)return 'K'; return String(v); }
function bjDisplay(hand) {
  return hand.map(function(v){
    var label = bjLabel(v);
    var val = Math.min(v,10);
    var col = (v%2===0)?'var(--red2)':'var(--ink)';
    return '<span style="display:inline-block;width:32px;height:44px;background:var(--bg4);border:1px solid var(--gold2);border-radius:4px;text-align:center;line-height:44px;font-size:18px;font-weight:700;font-family:var(--ff);color:'+col+';margin-right:4px">'+label+'</span>';
  }).join('');
}

function renderBlackjack() {
  var html = '<div style="background:var(--bg3);border:2px solid var(--gold2);border-radius:6px;padding:16px;max-width:480px">';
  if (!BJ || BJ.done) {
    html += '<div style="text-align:center;margin-bottom:14px">' +
      '<div style="font-size:11px;color:var(--ink3);margin-bottom:8px">Place your bet:</div>' +
      '<input type="number" id="bjBet" value="'+(window._bjBet||100)+'" min="10" style="width:90px;margin-right:8px"/>' +
      '<button class="btn p" onclick="bjDeal()">DEAL</button>' +
    '</div>';
    if (BJ && BJ.result) html += '<div class="card" style="border-color:var(--gold2);text-align:center"><div style="font-size:13px;color:var(--gold3)">'+BJ.result+'</div></div>';
  } else {
    var pVal = bjVal(BJ.player);
    var soft = BJ.player.indexOf(1)>=0 && pVal<=21 && BJ.player.reduce(function(a,v){return a+Math.min(v,10);},0)<=11;
    var dVal = bjVal(BJ.dealer);
    html += '<div style="margin-bottom:12px">' +
      '<div style="font-size:10px;color:var(--ink3);margin-bottom:6px;letter-spacing:1px">DEALER</div>' +
      bjDisplay(BJ.dealerVisible) +
      '<div style="font-size:10px;color:var(--ink3);margin-top:4px">Showing: '+bjVal(BJ.dealerVisible)+'</div>' +
    '</div>';
    html += '<div style="margin-bottom:14px">' +
      '<div style="font-size:10px;color:var(--ink3);margin-bottom:6px;letter-spacing:1px">YOUR HAND — '+(soft?'soft ':'')+pVal+'</div>' +
      bjDisplay(BJ.player) +
    '</div>';
    html += '<div style="display:flex;gap:8px;margin-bottom:10px">' +
      '<button class="btn s" onclick="bjHit()">HIT</button>' +
      '<button class="btn d" onclick="bjStand()">STAND</button>' +
      (BJ.player.length===2?'<button class="btn p" onclick="bjDouble()">DOUBLE DOWN</button>':'') +
    '</div>';
    html += '<div style="font-size:10px;color:var(--ink3)">Bet: '+fmt(BJ.bet)+'</div>';
    if (pVal > 21) { setTimeout(bjBust, 100); }
  }
  html += '</div>';
  return html;
}

function bjDeal() {
  var bet = Math.floor(Number(document.getElementById('bjBet').value))||0;
  if (bet < 10) { say(bet < 0 ? 'badbet' : 'minbet'); return; }
  window._bjBet = bet;
  if (bet > G.cash) { showModal('BROKE','Not enough cash.',[{label:'Back'}]); return; }
  G.cash -= bet;
  var dealer = [bjCard(), bjCard()];
  var player = [bjCard(), bjCard()];
  BJ = {bet:bet, player:player, dealer:dealer, dealerVisible:[dealer[0]], done:false, result:''};
  // Natural blackjack check
  if (bjVal(player)===21) { bjStand(); return; }
  save(); updateBar(); render();
}

function bjHit() {
  if (!BJ||BJ.done) return;
  BJ.player.push(bjCard());
  if (bjVal(BJ.player)>21) { bjBust(); return; }
  save(); render();
}

function bjBust() {
  if (!BJ) return;
  BJ.done=true; BJ.result='BUST! You went over 21. Lost '+fmt(BJ.bet)+'.'; roulSession-=BJ.bet;
  addLog('Blackjack: BUST. Lost '+fmt(BJ.bet));
  save(); render();
}

function bjStand() {
  if (!BJ) return;
  // Dealer draws to 17
  while (bjVal(BJ.dealer)<17) BJ.dealer.push(bjCard());
  BJ.dealerVisible = BJ.dealer;
  BJ.done=true;
  var pv=bjVal(BJ.player), dv=bjVal(BJ.dealer);
  var pBJ=BJ.player.length===2&&pv===21;
  var dBJ=BJ.dealer.length===2&&dv===21;
  if (pBJ&&!dBJ) {
    var win=Math.round(BJ.bet*1.5); G.cash+=BJ.bet+win;
    BJ.result='BLACKJACK! Won '+fmt(win)+'.'; roulSession+=win;
  } else if (pv>21||(dv<=21&&dv>=pv&&dv!==pv)) {
    BJ.result='Dealer wins ('+dv+' vs '+pv+'). Lost '+fmt(BJ.bet)+'.'; roulSession-=BJ.bet;
  } else if (dv>21||pv>dv) {
    G.cash+=BJ.bet*2; roulSession+=BJ.bet;
    BJ.result='You win! ('+pv+' vs '+dv+'). Won '+fmt(BJ.bet)+'.';
  } else {
    G.cash+=BJ.bet; BJ.result='Push. Bet returned.';
  }
  addLog('Blackjack: '+BJ.result);
  checkCasinoBan();
  save(); updateBar(); render();
}

function bjDouble() {
  if (!BJ||BJ.done||BJ.player.length!==2) return;
  if (G.cash < BJ.bet) { showModal('BROKE','Need '+fmt(BJ.bet)+' more to double.',[{label:'Back'}]); return; }
  G.cash -= BJ.bet; BJ.bet *= 2;
  BJ.player.push(bjCard());
  if (bjVal(BJ.player)>21) { bjBust(); return; }
  bjStand();
}

function checkCasinoBan() {
  // Big casino win might put a hit on you
  if ((roulSession||0) > 0.4*casinoLimit() && Math.random() < 0.3) {
    setTimeout(function(){
      if(G.level>=5) triggerAmbush();
    }, 800);
  }
  if (roulSession > casinoLimit()) {
    var info = setCasinoBan(roulSession);
    roulSession = 0; BJ = null;
    showModal('ESCORTED OUT','Security knows your face. You won '+fmt(info.won)+'. You are banned for '+info.minutes+' minutes — and refreshing won\'t help.',[{label:'Leave Quietly'}]);
  }
}



function doSpin() {
  var bet = Math.floor(Number(document.getElementById('betAmt') ? document.getElementById('betAmt').value : (window._roulBet||100)))||0;
  if (bet < 10) { say(bet < 0 ? 'badbet' : 'minbet'); return; }
  window._roulBet = bet;
  if (bet > G.cash) { showModal('BROKE', 'You only have '+fmt(G.cash)+'.', [{label:'Back'}]); return; }
  if (!roulSel) { showModal('SELECT','Pick a number or bet type first.',[{label:'OK'}]); return; }
  var reds=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
  var num=Math.floor(Math.random()*37);
  var isRed=reds.indexOf(num)>=0;
  var isEven=num>0&&num%2===0;
  var won=false,mult=1;
  var s=roulSel;
  if(!isNaN(parseInt(s))&&parseInt(s)===num){won=true;mult=35;}
  else if(s==='red'&&num>0&&isRed)won=true;
  else if(s==='black'&&num>0&&!isRed)won=true;
  else if(s==='even'&&isEven)won=true;
  else if(s==='odd'&&num>0&&!isEven)won=true;
  else if(s==='low'&&num>=1&&num<=18)won=true;
  else if(s==='high'&&num>=19)won=true;
  else if(s==='d1'&&num>=1&&num<=12){won=true;mult=2;}
  else if(s==='d2'&&num>=13&&num<=24){won=true;mult=2;}
  else if(s==='d3'&&num>=25&&num<=36){won=true;mult=2;}
  var color=num===0?'Green':(isRed?'Red':'Black');
  if(won){
    var profit=bet*mult; G.cash+=profit; roulSession=(roulSession||0)+profit;
    gainXP(dealXP(1500));
    roulResult='Ball landed on '+num+' ('+color+'). YOU WIN '+fmt(profit)+'!';
    checkCasinoBan();
  } else {
    G.cash-=bet; roulSession=(roulSession||0)-bet;
    roulResult='Ball landed on '+num+' ('+color+'). You lost '+fmt(bet)+'.';
  }
  save();updateBar();render();
}


// Roster gallery for the My Crew page — mirrors renderInventoryGallery()
// from the Home page: one tile per crew CLASS the player actually owns, with
// the same data-tip tooltip and quantity badge convention.
function renderCrewRoster() {
  if (!G.crewRoster) return '';
  var tiles = [];
  CREW_TYPES.forEach(function(ct) {
    var qty = G.crewRoster[ct.id] || 0;
    if (qty > 0) tiles.push({id: ct.id, name: ct.name, power: ct.power, qty: qty});
  });
  if (tiles.length === 0) return '';
  var html = '<div class="stitle" style="margin-top:16px">Active Roster</div>';
  html += '<div class="trophy-grid">';
  tiles.forEach(function(t) {
    var bigSprite = getSprite(t.id, 56);
    var totalPower = t.qty * t.power;
    var tip = t.name + '&#10;Power +' + t.power + ' each&#10;Roster: ' + t.qty + ' (contributes +' + fmtN(totalPower) + ' power)';
    var badge = '<span class="trophy-badge">x' + t.qty + '</span>';
    html += '<div class="trophy-item" style="padding:6px" data-tip="' + tip + '">' +
      '<div style="position:relative;width:56px;height:56px;display:flex;align-items:center;justify-content:center">' +
        (bigSprite || '<div style="width:56px;height:56px;background:var(--bg2);border-radius:2px"></div>') +
        badge +
      '</div>' +
    '</div>';
  });
  html += '</div>';
  return html;
}

function renderCrew(el) {
  var cap = crewCap();
  var html = '<div class="stitle">My Crew</div>' +
    '<div class="g2">' +
      '<div class="sb"><div class="sbl">Crew Members</div><div class="sbv w">'+G.crew+' / '+cap+'</div></div>' +
      '<div class="sb"><div class="sbl">Influence</div><div class="sbv">'+fmtN(totalInfluence())+'</div></div>' +
    '</div>' +
    '<div class="note">Influence determines crew cap. Buy art, yachts, and property to raise it. Jail takes shop assets; only trophies can never be taken.</div>' +
    renderCrewRoster() +
    '<div class="stitle">Hire Crew</div>';
  CREW_TYPES.forEach(function(ct) {
    var locked = G.level < ct.lvl;
    html += '<div class="irow">' +
      '<div class="irow-top">' +
        '<span style="display:flex;align-items:center;gap:7px;flex:1;font-size:11px;color:var(--ink)">'+getSprite(ct.id, 40)+ct.name+' <span class="tag '+(locked?'tw':'tg')+'">Lvl '+ct.lvl+'</span></span>' +
        '<span style="font-size:10px;color:var(--ink2)">Power +'+ct.power+' each &middot; '+fmt(Math.round(ct.cost*(perk('swag',25)?0.9:1)))+'</span>' +
      '</div>' +
      '<div class="irow-bot">' +
        '<button class="btn sm s" '+(locked?'disabled':'')+' data-hire="'+ct.id+'" onclick="doHireCrew(\''+ct.id+'\','+ct.cost+','+ct.power+')">'+(locked?'Locked':'Hire')+'</button>' +
      '</div>' +
    '</div>';
  });
  el.innerHTML = html;
}

function doHireCrew(id, cost, power) {
  if (G.cash < cost) { showModal('BROKE','Need '+fmt(cost)+'.',[{label:'Back'}]); return; }
  if (G.crew >= crewCap()) { showModal('CREW FULL','Max crew is '+crewCap()+'. Buy influence assets to expand.',[{label:'OK'}]); return; }
  G.cash -= cost; G.crew++;
  G.crewRoster = G.crewRoster || {};
  G.crewRoster[id] = (G.crewRoster[id] || 0) + 1;
  gainXP(dealXP(10000));
  trackCrew();
  checkMissions();
  addLog('Hired a '+CREW_TYPES.find(function(c){return c.id===id;}).name+'.');
  save(); updateBar(); render();
}

// ═══════════════════════════════════════════════════════════════════
// CARTEL
// ═══════════════════════════════════════════════════════════════════
function renderCartel(el) {
  if (!G.cartel) {
    el.innerHTML = '<div class="stitle">Cartel</div>' +
      '<div class="note">Cartels are alliances. Combined member power determines turf war outcomes. Holding a city gets you 5% off when buying there.</div>' +
      '<div class="card" style="margin-bottom:8px">' +
        '<div style="font-size:11px;color:var(--ink2);margin-bottom:8px">Nobody hands you a cartel. Put this on the table and the old men will listen. The gear goes to your soldiers.</div>' + cartelNeeds() + '<div style="height:8px"></div>' +
        '<input type="text" id="cartelNameIn" placeholder="Cartel name..." style="margin-right:8px;width:160px"/>' +
        '<button class="btn p" onclick="doCreateCartel()">Start The Cartel</button>' +
      '</div>' +
      '<div class="note">Multiplayer cartel wars require a server backend. This demo simulates the mechanics solo.</div>';
    return;
  }
  var c = G.cartel;
  var html = '<div class="stitle">'+c.name+'</div>' +
    '<div class="g2">' +
      '<div class="sb"><div class="sbl">Your Rank</div><div class="sbv w">'+c.rank+'</div></div>' +
      '<div class="sb"><div class="sbl">Turf Wars Won</div><div class="sbv">'+c.wars+'</div></div>' +
    '</div>' +
    '<div class="card" style="margin-bottom:8px">' +
      '<div class="row"><span class="rk">Cartel Power</span><span class="rv g">'+fmtN(totalPower())+'</span></div>' +
      '<div class="row"><span class="rk">Cities Held</span><span class="rv">'+(c.turf.length?c.turf.join(', '):'None')+'</span></div>' +
      '<div class="row"><span class="rk">Price Bonus in Turf</span><span class="rv gr">−5% when buying</span></div>' +
    '</div>' +
    '<div class="stitle">Turf Wars</div>' +
    '<div class="note" style="margin-bottom:8px">Attack cities to claim them. Your power against a crew around your level. One war per city per day.</div>';
  COUNTRIES.forEach(function(co2) {
    co2.cities.forEach(function(city) {
      var held = c.turf.indexOf(city)>=0;
      html += '<div class="irow">' +
        '<div class="irow-top">' +
          '<span style="flex:1;font-size:11px;color:var(--ink)">'+city+' <span style="font-size:9px;color:var(--ink3)">'+co2.name+'</span></span>' +
          '<span style="font-size:10px;margin-right:8px">'+(held?'<span class="tag ts">HELD</span>':'')+'</span>' +
          '<button class="btn sm '+(held?'d':'')+' " onclick="doTurfWar(\''+city+'\')">'+(held?'Defend':'Attack')+'</button>' +
        '</div>' +
      '</div>';
    });
  });
  el.innerHTML = html;
}

function doCreateCartel() {
  var name = document.getElementById('cartelNameIn').value.trim() || 'Unnamed';
  if (G.cash < 10000) { showModal('BROKE','Creating a cartel costs '+fmt(10000)+'.',[{label:'Back'}]); return; }
  G.cash -= 10000;
  G.cartel = {name:name, rank:'Founder', wars:0, turf:[]};
  gainXP(1000); addLog('Founded cartel: '+name+'.');
  save(); updateBar(); render();
}

function doTurfWar(city) {
  var rivalPower = Math.floor(Math.random()*totalPower()*1.5)+50;
  var win = totalPower() > rivalPower || Math.random() < 0.35;
  G.cartel.wars++;
  if (win && G.cartel.turf.indexOf(city)<0) {
    G.cartel.turf.push(city); gainXP(2000); addLog('Won turf war. Now control '+city+'.');
  } else if (!win && G.cartel.turf.indexOf(city)>=0) {
    G.cartel.turf = G.cartel.turf.filter(function(t){return t!==city;}); addLog('Lost turf war. Lost '+city+'.');
  } else if (win) { gainXP(1000); addLog('Defended '+city+' successfully.'); }
  else { addLog('Failed to take '+city+'.'); }
  if (G.cartel.wars>=5) G.cartel.rank='Underboss';
  if (G.cartel.wars>=10) G.cartel.rank='Cartel Boss';
  if (G.cartel.wars>=20) G.cartel.rank='Kingpin';
  save(); updateBar(); render();
}

// ═══════════════════════════════════════════════════════════════════
// INVENTORY / STORE
// ═══════════════════════════════════════════════════════════════════
function renderInv(el) {
  var cats = ['dope','weapon','armor','vehicle','asset','storage','special'];
  var labels = ['Dope','Weapons','Armor','Vehicles','Assets','Storage','Special'];
  var html = '<div class="stitle">Inventory & Store</div><div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:14px">';
  cats.forEach(function(cat,i){ html += '<button class="btn sm '+(invTab===cat?'p':'')+'" onclick="invTab=\''+cat+'\';window._navScrollTop=true;render()">'+labels[i]+'</button>'; });
  html += '</div>';

  if (invTab==='dope') {
    html += '<div class="note">Short-term inventory — LOST on jail. Capacity: '+dopeHeld()+' / '+totalStorage()+'</div>';
    DRUGS.forEach(function(d) {
      var qty = G.dope[d.id]||0;
      var localPrice = (G.prices[G.country]&&G.prices[G.country][G.city]) ? G.prices[G.country][G.city][d.id]||0 : 0;
      html += '<div class="irow"><span class="iname" style="display:flex;align-items:center;gap:7px">'+getSprite(d.id, 40)+d.name+'</span><span class="istat">Local value: '+fmt(qty*localPrice)+'</span><span class="iqty">'+qty+' units</span></div>';
    });
    if (!dopeHeld()) html += '<div class="note">No dope held. Head to Deal Dope.</div>';
  } else {
    var items = ITEMS.filter(function(it){return it.cat===invTab;});
    // best gear you can use first, then locked gear in unlock order
    items = items.filter(function(it){return it.lvl<=G.level;}).reverse().concat(items.filter(function(it){return it.lvl>G.level;}));
    var lockedRows=[];
    items.forEach(function(item) {
      var _top=html; html='';
      var qty = G.inv[item.id]||0;
      var locked = G.level < item.lvl;
      var stats = [];
      if (item.atk) stats.push('ATK +'+item.atk);
      if (item.def) stats.push('DEF +'+item.def);
      if (item.inf) stats.push('INF +'+item.inf);
      if (item.stor) stats.push('CAP +'+fmtN(item.stor));
      if (item.consumable) stats.push('ONE-USE');
      if (item.note) stats.push(item.note);
      html += '<div class="irow">' +
        '<div class="irow-top">' +
          '<span style="display:flex;align-items:center;gap:7px;flex:1;font-size:11px;color:var(--ink)">'+getSprite(item.id, 40)+item.name+' <span class="tag '+(locked?'tw':'tg')+'">Lvl '+item.lvl+'</span></span>' +
          '<span style="font-size:10px;color:var(--gold3)">'+fmt(item.cost)+'</span>' +
        '</div>' +
        '<div class="irow-bot">' +
          '<span style="font-size:10px;color:var(--ink2);flex:1">'+stats.join(' &middot; ')+'</span>' +
          '<span style="font-size:10px;color:var(--gold3);margin-right:4px">x'+qty+'</span>' +
          '<input type="number" id="invqty_'+item.id+'" min="1" value="1" style="width:44px;margin-right:4px" '+(locked?'disabled':'')+'/>' +
          '<button class="btn sm s" '+(locked?'disabled':'')+' onclick="doBuyItem(\''+item.id+'\',document.getElementById(\'invqty_'+item.id+'\')?.value)">'+(locked?'Locked':'Buy')+'</button>' +
        '</div>' +
      '</div>';
      if(locked){lockedRows.push(html);html=_top;}else html=_top+html;
    });
  }
  el.innerHTML = html;
  if(lockedRows)fold(el,'i'+invTab,'Locked until you level up',lockedRows,false);
}

// ═══════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════
// MISSIONS
// ═══════════════════════════════════════════════════════════════════
function doBuyItem(id, qtyRaw) {
  var item = ITEMS.find(function(i){return i.id===id;});
  if (!item) return;
  var qty = Math.max(1, parseInt(qtyRaw)||1);
  var totalCost = item.cost * qty;
  if (G.cash < totalCost) { showModal('BROKE', 'Need '+fmt(totalCost)+' for '+qty+'x '+item.name+'.', [{label:'Back'}]); return; }
  G.cash -= totalCost;
  G.inv[id] = (G.inv[id]||0) + qty;
  addLog('Bought '+qty+'x '+item.name+' for '+fmt(totalCost)+'.');
  checkMissions();
  // IRS check on large store purchases. Only triggers above the $1M threshold
  // so early/mid-game shop runs never draw a federal audit; only conspicuously
  // big-ticket buys (chopper, sub, exosuit, stealth, etc.) put the player on
  // the IRS radar. Uses the same hidden heat factor as dope-sell audits.
  if (totalCost > dayCash()/4 && Math.random() < (0.05 * (typeof counselIrsMult === 'function' ? counselIrsMult() : 1))) { save(); updateBar(); irsInteraction(totalCost); return; }
  save(); updateBar(); render();
}


function renderMissions(el) {
  G.pending = G.pending || [];
  var pendCount = G.pending.length;
  var html = '<div class="stitle">Achievements</div>';
  if (pendCount > 0) {
    html += '<div class="note" style="margin-bottom:10px;color:var(--gold);font-weight:bold;text-align:center;font-size:12px;cursor:pointer;text-decoration:underline" onclick="goToReward()">&#11088; ' + pendCount + ' reward' + (pendCount>1?'s':'') + ' ready to claim!</div>';
  } else {
    html += '<div class="note" style="margin-bottom:10px">Complete achievements to earn rewards. Rewards glow gold when ready to claim.</div>';
  }
  var bk={claim:[],going:[],done:[]};
  MISSIONS.forEach(function(m) {
    var _top=html; html='';
    var done    = G.done.indexOf(m.id) >= 0;
    var pending = G.pending.indexOf(m.id) >= 0;
    // Hidden missions (alpha playtest rewards) stay invisible in the list
    // until they auto-pend or get claimed — surprise factor preserved.
    if (m.hidden && !done && !pending) { html=_top; return; }
    var p = G.mp[m.id] || 0;
    var progVal = 0, progMax = m.target || 1, progLabel = '';
    if (m.type==='deals'||m.type==='drug'||m.type==='countryDeals'||m.type==='streak') {
      progVal=p; progLabel=p+'/'+m.target;
    } else if (m.type==='fights') {
      progVal=G.wins||0; progLabel=(G.wins||0)+'/'+m.target;
    } else if (m.type==='crew') {
      progVal=G.crew; progLabel=G.crew+'/'+m.target;
    } else if (m.type==='countries') {
      var s4=G.mp.m4; var sz4=(s4 instanceof Set?s4.size:((s4||[]).length));
      progVal=sz4; progMax=m.target; progLabel=sz4+'/'+m.target+' countries';
    } else if (m.type==='worldDom') {
      var s17=G.mp.m17; var sz17=(s17 instanceof Set?s17.size:((s17||[]).length));
      progVal=sz17; progMax=6; progLabel=sz17+'/6 countries + Island: '+(G.inv['island']||0);
    } else if (m.type==='ownItems') {
      var tot=0; ITEMS.filter(function(it){return it.cat===m.cat;}).forEach(function(it){tot+=(G.inv[it.id]||0);}); progVal=tot; progLabel=tot+'/'+m.target;
    } else if (m.type==='ownItem') {
      progVal=G.inv[m.item]||0; progLabel=progVal+'/'+m.target;
    } else if (m.type==='ownEach') {
      var owned=m.items.filter(function(id){return (G.inv[id]||0)>0;}).length; progVal=owned; progMax=m.items.length; progLabel=owned+'/'+m.items.length+' items';
    } else if (m.type==='crewAndItem') {
      progVal=Math.min(G.crew,m.crew); progMax=m.crew; progLabel=G.crew+'/'+m.crew+' crew, '+(G.inv[m.item]||0)+'/'+m.itemQty+' '+m.item;
    }
    var pct=Math.min(progVal/(progMax||1)*100,100);
    var diffCls=m.diff==='Starter'?'ts':m.diff==='Easy'?'ts':m.diff==='Medium'?'tg':m.diff==='Hard'?'tr':'tw';
    var nameStyle=m.diff==='Legend'?'color:var(--gold);font-weight:bold':'';
    var cardStyle=pending?'border:2px solid var(--gold);box-shadow:0 0 10px var(--gold3);animation:glowPulse 1.5s ease-in-out infinite;':'';
    // Constrain to the same banner width Facilities/Projects/Fights use, centered.
    var sizeStyle = 'max-width:460px;margin-left:auto;margin-right:auto;';
    html += '<div class="mc" id="mission-'+m.id+'" style="'+sizeStyle+cardStyle+'">';
    html += '<div style="display:flex;gap:10px;align-items:flex-start">';
    // LEFT
    html += '<div style="flex:1;min-width:0">';
    html += '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:4px">';
    html += '<span style="font-size:12px;color:var(--ink);'+nameStyle+'">'+m.name+'</span>';
    html += '<span class="tag '+diffCls+'">'+m.diff+'</span>';
    if (done) html += '<span class="tag ts">✓ DONE</span>';
    html += '</div>';
    html += '<div style="font-size:11px;color:var(--ink3);line-height:1.5;margin-bottom:5px">'+m.desc+'</div>';
    if (!done && !pending) {
      html += '<div class="pbar"><div class="pfill" style="width:'+pct+'%"></div></div>';
      html += '<div style="font-size:10px;color:var(--gold);margin-top:2px">'+progLabel+'</div>';
    }
    if (pending) {
      html += '<button class="btn sm p" style="margin-top:6px" data-mid="'+m.id+'" onclick="claimMission(this.getAttribute(\'data-mid\'))">&#11088; CLAIM REWARD</button>';
    }
    html += '</div>';
    // RIGHT
    html += rewardIcons(m.reward);
    html += '</div>';
    html += '</div>';
    bk[pending?'claim':done?'done':'going'].push({pct:pct,h:html}); html=_top;
  });
  el.innerHTML = html;
  var H=function(a){return a.map(function(x){return x.h;});}, go=bk.going.map(function(x,i){x.i=i;return x;}).sort(function(a,b){return b.pct-a.pct||a.i-b.i;});
  fold(el,'mc','Ready to claim',H(bk.claim),true);
  fold(el,'mg','Closest to done',H(go.slice(0,6)),true);
  fold(el,'ml','Everything else',H(go.slice(6)),false);
  fold(el,'md','Done',H(bk.done),false);

  // Roll to the first reward that is ready, and to the next one after each claim.
  if (G.pending.length) scrollToReward();
}
function scrollToReward() {
  setTimeout(function() {
    var m = MISSIONS.find(function(x){ return G.pending.indexOf(x.id) >= 0; });
    var card = m && document.getElementById('mission-' + m.id);
    if (card) card.scrollIntoView({behavior:'smooth', block:'center'});
  }, 50);
}
function goToReward() { if (currentTab === 'missions') scrollToReward(); else showTab('missions'); }

function renderJobs(el) {
  var now = Date.now();
  G.jobCooldowns = G.jobCooldowns || {};
  G.jobsDone = G.jobsDone || [];
  el.innerHTML = '';
  var hdr = document.createElement('div');
  hdr.innerHTML = '<div class="stitle">Jobs</div><div class="note" style="margin-bottom:10px">Complete jobs to earn cash, XP, and rare exclusive items. Run the same job as often as you like, but keep showing your face and somebody will be waiting. Armor makes jobs safer and buys you more quiet runs. Word dies down after 24h. Rare-item jobs can only be done once.</div>';
  while (hdr.firstChild) el.appendChild(hdr.firstChild);

  // Display jobs ordered by required level, lowest first. Sort a shallow copy
  // so the underlying JOBS data order is left untouched. Ties keep their
  // original (config) order via the id fallback for a stable arrangement.
  var jobsSorted = JOBS.slice().sort(function(a, b) {
    if (!!a.fallback !== !!b.fallback) return a.fallback ? -1 : 1; // always-open work first
    if (a.lvl !== b.lvl) return a.lvl - b.lvl;
    return JOBS.indexOf(a) - JOBS.indexOf(b);
  });
  var bk={ready:[],safe:[],need:[],locked:[],done:[]};
  jobsSorted.forEach(function(j) {
    var locked = G.level < j.lvl;
    var cdUntil = G.jobCooldowns[j.id] || 0;
    var onCooldown = false; // jobs have no timers: risk is the only deterrent
    var cdMins = onCooldown ? Math.ceil((cdUntil - now) / 60000) : 0;
    // Unique-item jobs: once the trophy is won, the job is permanently done.
    var isUnique = !!(j.reward && j.reward.item);
    var doneOnce = isUnique && G.jobsDone.indexOf(j.id) >= 0;
    // Overreach tracking: attempts in the last rolling 24h (excludes honest + unique jobs).
    var overreachable = !j.honest && !isUnique;
    var attemptsUsed = 0;
    if (overreachable) {
      var DAY_MS = 24 * 60 * 60 * 1000;
      attemptsUsed = ((G.jobAttempts && G.jobAttempts[j.id]) || []).filter(function(t){ return now - t < DAY_MS; }).length;
    }
    var overLimit = overreachable && false;
    var attemptsLeft = Math.max(0, 3 - attemptsUsed);
    var reqParts = [];
    if (j.reqCrew > 0) reqParts.push(j.reqCrew + ' crew');
    Object.keys(j.reqItems).forEach(function(id) {
      var itName = (ITEMS.find(function(i){return i.id===id;})||{name:id}).name;
      reqParts.push(j.reqItems[id]+'x '+itName);
    });
    var reqStr = reqParts.join(', ') || 'None';
    var hasItems = Object.keys(j.reqItems).every(function(id){return (G.inv[id]||0)>=j.reqItems[id];});
    var canRun = !locked && !onCooldown && !doneOnce && G.crew>=j.reqCrew && hasItems;
    var jr = jobRisk(j), heat = heatChance(j), free = Math.max(0, freeRuns(j) - recentRuns(j));
    var riskCls = jr<0.2?'ts':jr<0.4?'tg':'tr';
    // Over-limit jobs stay clickable (the player CAN try) but it's a guaranteed loss.
    var btnLabel = locked?('Lvl '+j.lvl+' Req'):doneOnce?'COMPLETED \u2713':overLimit?'\u26A0 TOO HOT':onCooldown?('CD: '+cdMins+'m'):!canRun?'Missing Req':'Run Job';

    var mc = document.createElement('div');
    mc.className = 'mc';
    // Match the banner width used by Facilities / Projects / Fights, centered.
    mc.style.maxWidth = '460px';
    mc.style.marginLeft = 'auto';
    mc.style.marginRight = 'auto';
    var inner = '<div style="display:flex;gap:10px;align-items:flex-start">';
    // LEFT
    inner += '<div style="flex:1;min-width:0">';
    inner += '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:4px">';
    inner += '<span style="font-size:12px;color:var(--ink)">'+j.name+'</span>';
    inner += '<span class="tag '+(locked?'tw':'tg')+'">Lvl '+j.lvl+'</span>';
    if (j.honest) inner += '<span class="tag ts">SAFE</span>';
    if (j.fallback) inner += '<span class="tag ts">ALWAYS OPEN</span>';
    if (j.reward.item) inner += '<span class="tag '+(doneOnce?'ts':'tw')+'">'+(doneOnce?'\u2605 CLAIMED':'\u2605 RARE')+'</span>';
    if (j.risk > 0) inner += '<span class="tag '+riskCls+'">Risk '+Math.round(jr*100)+'%</span>';
    if (overLimit) inner += '<span class="tag tr">\u26A0 TOO HOT \u2014 LAY LOW 24H</span>';
    else if (overreachable && !locked && recentRuns(j) > 0) inner += free > 0
      ? '<span class="tag tw">Quiet for '+free+' more</span>'
      : '<span class="tag tr">'+Math.round(100*heat)+'% they\'re waiting</span>';
    inner += '</div>';
    inner += '<div style="font-size:11px;color:var(--ink3);line-height:1.5;margin-bottom:5px">'+j.desc+'</div>';
    inner += reqChips(j);
    inner += '</div>';
    // RIGHT
    inner += rewardIcons(j.reward);
    inner += '</div>';
    mc.innerHTML = inner;

    var btn = document.createElement('button');
    // Over-limit: keep it enabled but mark it dangerous (guaranteed-loss interaction).
    var clickable = canRun || (overLimit && !locked && !doneOnce);
    btn.className = 'btn sm'+(overLimit?' d':(canRun?' p':''));
    btn.disabled = !clickable;
    btn.textContent = btnLabel;
    btn.setAttribute('data-jid', j.id);
    btn.onclick = function(){ doRunJob(this.getAttribute('data-jid')); };
    btn.style.marginTop = '8px';
    mc.appendChild(btn);
    bk[j.fallback?'safe':doneOnce?'done':locked?'locked':canRun?'ready':'need'].push(mc);
  });
  fold(el,'jr','Ready to run',bk.ready.reverse(),true); // toughest first
  fold(el,'js','Always open',bk.safe,!bk.ready.length);
  fold(el,'jn','Need crew or gear',bk.need,false);
  fold(el,'jl','Locked until you level up',bk.locked,false);
  fold(el,'jd','Finished',bk.done,false);
}
// Collapsible group that remembers whether the player opened it
var FOLDS={};
function fold(el,key,title,nodes,open){
  if(!nodes.length)return;
  var d=document.createElement('details');d.className='fold';d.open=key in FOLDS?FOLDS[key]:open;
  d.innerHTML='<summary><b>'+title+'</b><span>'+nodes.length+'</span></summary>';
  nodes.forEach(function(n){if(typeof n==='string'){var t=document.createElement('div');t.innerHTML=n;while(t.firstChild)d.appendChild(t.firstChild);}else d.appendChild(n);});
  d.addEventListener('toggle',function(){FOLDS[key]=d.open;});
  el.appendChild(d);
}

function doRunJob(id) {
  var j = JOBS.find(function(jj){return jj.id===id;});
  if (!j) return;
  // Unique-item jobs are once-per-player. If already completed, refuse.
  G.jobsDone = G.jobsDone || [];
  if (j.reward && j.reward.item && G.jobsDone.indexOf(j.id) >= 0) {
    showModal('ALREADY DONE', 'You\'ve already pulled off ' + j.name + ' and claimed its one-of-a-kind prize. This job can only be done once.', [{label:'Back', cls:'p'}]);
    return;
  }
  // Honest job — guaranteed pay, no risk, no xp, but spamming costs influence
  if (j.honest) {
    G.cash += j.reward.cash;
    // Honest work cools heat slightly
    if(G.countryHeat) Object.keys(G.countryHeat).forEach(function(k){G.countryHeat[k]=Math.max(0,(G.countryHeat[k]||0)-1);});
    G.honestShifts = (G.honestShifts||0) + 1;
    var msg = 'Worked a garbage truck shift. Earned '+fmt(j.reward.cash)+'.';

    // ── HIDDEN SPAM PENALTY ────────────────────────────────────────
    // The more the player spams the garbage truck, the more the street
    // assumes they've gone straight — eroding their reputation. This is a
    // hidden, escalating mechanic (no visible counter): recent shifts in a
    // rolling window drive BOTH the chance of a rep hit and its size. The
    // damage is applied as infPenalty, which totalInfluence() only subtracts
    // from the losable (regular) influence layer — trophy influence and any
    // influence already at the protected floor are never touched, so the hit
    // is clamped to whatever deductible influence currently exists.
    var SPAM_WINDOW = 6 * 60 * 60 * 1000; // 6h rolling window
    var nowTs = Date.now();
    G.honestSpam = (G.honestSpam || []).filter(function(t){ return nowTs - t < SPAM_WINDOW; });
    G.honestSpam.push(nowTs);
    var spam = G.honestSpam.length; // shifts within the window, including this one

    // Ramp: the first 5 shifts in the window are harmless. From the 6th on the
    // chance climbs toward near-certainty and the magnitude grows with spam.
    // The penalty ACCRUES regardless of the player's current inf — see the
    // inner comment for why this matters.
    if (spam > 5) {
      var over = spam - 5;                                  // shifts past the safe zone
      var hitChance = Math.min(0.9, 0.18 * over);           // ~18% per extra shift, capped 90%
      if (Math.random() < hitChance) {
        // Loss grows with spam: ~5 per extra shift, with some variance, then
        // clamped to the deductible influence actually available.
        var rawLoss = Math.round((4 + over * 4) * (0.8 + Math.random() * 0.5));
        // Accrue the full rawLoss to infPenalty — even if the player has no
        // erodable inf right now, the debt accumulates. totalInfluence()
        // already clamps erodable to max(0, baseInf - infPenalty), so any
        // inf they earn later gets eaten by the accrued penalty until paid
        // off. Closes the "spam-truck-before-earning-inf" loophole.
        var infLoss = rawLoss;
        if (infLoss > 0) {
          G.infPenalty = (G.infPenalty || 0) + infLoss;
          // Vague hint only — never reveal the counter or exact mechanic.
          var hints = [
            ' Word travels — a couple of your contacts didn\u2019t return your calls today.',
            ' Somebody on the corner smirked when you climbed down from the truck.',
            ' You catch a look from an old associate. Going straight has a smell.',
            ' A supplier you used to lean on suddenly stopped picking up.'
          ];
          msg += hints[Math.floor(Math.random() * hints.length)] + ' (-' + infLoss + ' inf)';
        }
      }
    }

    addLog(msg);
    showModal('SHIFT DONE', msg, [{label:'Back to Work', cls:'p'}]);
    save(); updateBar(); return;
  }
  // ── OVERREACH GATE ───────────────────────────────────────────────
  // Every job except the garbage truck (honest, handled above) and the
  // unique-item jobs (handled above) can be attempted at most 3 times in any
  // rolling 24h window. The 4th+ attempt is NOT the job — it's a guaranteed-
  // loss overreach interaction, and EACH such attempt restarts the 24h timer.
  // The player must leave the job alone for a full 24h to win it again.
  if (!j.honest && !(j.reward && j.reward.item)) {
    var DAY = 24 * 60 * 60 * 1000;
    var now = Date.now();
    G.jobAttempts = G.jobAttempts || {};
    // keep only attempts within the last 24h
    var recent = (G.jobAttempts[j.id] || []).filter(function(t){ return now - t < DAY; });
    if (Math.random() < heatChance(j)) {
      // Over the limit: record this attempt (resets the rolling window) and punish.
      recent.push(now);
      G.jobAttempts[j.id] = recent;
      save();
      triggerOverreach(j);
      return;
    }
    // Within the limit: count this attempt and let the job run normally.
    recent.push(now);
    G.jobAttempts[j.id] = recent;
  }
  // Jobs add heat
  addHeat(G.country, 5 + j.risk*15);
  addInterpol(2 + j.risk*5);
  var success = Math.random() > jobRisk(j); // armor lowers the listed risk
  // Crew casualties — even on success, scale with job risk and size.
  // Family T2 (Mafia Academy) reduces both chance and magnitude.
  var _cMult = (typeof familyCasualtyMult === 'function') ? familyCasualtyMult() : 1;
  var baseCasualty = j.risk * 0.6 * _cMult; // higher risk = more likely casualties
  var casualtyChance = success ? baseCasualty * 0.4 : baseCasualty;
  var casualties = 0;
  if (G.crew > 0 && Math.random() < casualtyChance) {
    // casualties scale with job crew requirement — bigger job, more potential losses
    var maxLoss = Math.max(1, Math.floor(j.reqCrew * j.risk * _cMult));
    casualties = Math.floor(Math.random() * maxLoss) + 1;
    casualties = Math.min(casualties, G.crew);
    loseCrewN(casualties);
  }
  var casualtyMsg = casualties > 0 ? ' Lost '+casualties+' crew member'+(casualties>1?'s':'')+' in the job.' : '';
  if (success) {
    G.cash += j.reward.cash;
    gainXP(j.reward.xp);
    if (j.reward.drug) G.dope[j.reward.drug.id] = (G.dope[j.reward.drug.id]||0)+j.reward.drug.qty;
    if (j.reward.inf) { grantBaseInfluence(j.reward.inf); addLog('Street cred up +'+j.reward.inf+' influence from '+j.name+'.'); }
    var infMsg = j.reward.inf ? ' +'+j.reward.inf+' influence.' : '';
    var itemMsg = '';
    if (j.reward.item) {
      G.inv[j.reward.item] = (G.inv[j.reward.item]||0) + 1;
      var si2 = getSpecialItem(j.reward.item);
      itemMsg = ' Got: ' + (si2 ? si2.name : j.reward.item) + '!';
      // One-of-a-kind reward earned — permanently lock this job.
      G.jobsDone = G.jobsDone || [];
      if (G.jobsDone.indexOf(j.id) < 0) G.jobsDone.push(j.id);
    }
    checkMissions();
    // Success clears the reckless-failure streak for this job.
    G.jobFailStreak = G.jobFailStreak || {};
    G.jobFailStreak[j.id] = 0;
    addLog('Job success: '+j.name+'. Earned '+fmt(j.reward.cash)+'.'+casualtyMsg+itemMsg);
    showModal('JOB DONE', j.name+' went down. '+fmt(j.reward.cash)+' earned.'+infMsg+casualtyMsg+itemMsg, [{label:'Nice', cls:'p'}]);
  } else {
    var loss = Math.round(j.reward.cash*0.3);
    G.cash = Math.max(0, G.cash-loss);
    // Reckless-spam penalty: the streets give you the first couple of failures
    // for free — bad days happen. From the 3rd consecutive flop of the SAME job
    // your homies start whispering you're getting them killed on suicide runs,
    // and influence starts to bleed. A success resets the streak.
    G.jobFailStreak = G.jobFailStreak || {};
    G.jobFailStreak[j.id] = (G.jobFailStreak[j.id] || 0) + 1;
    var streak = G.jobFailStreak[j.id];
    // Soft base: small starting hit, capped tier scaling on the job's prestige.
    var baseHit = 5 + Math.min(25, Math.floor((j.reward.xp || 0) / 2000));
    // Penalty multiplier: 0 on streaks 1-2, then linear from streak 3 onward.
    var penaltyMult = streak < 3 ? 0 : (streak - 2);
    var infHit = baseHit * penaltyMult;
    var spamMsg = '';
    if (infHit > 0) {
      G.infPenalty = (G.infPenalty || 0) + infHit;
      if (streak === 3) {
        spamMsg = ' Three botched runs in a row — your crew are whispering about reckless leadership (-'+infHit+' inf).';
      } else {
        spamMsg = ' That\'s '+streak+' botched runs in a row — the streets think you\'re getting your homies killed (-'+infHit+' inf).';
      }
    } else if (streak === 2) {
      spamMsg = ' Two in a row — your crew are starting to grumble. Don\'t make it three.';
    }
    addLog('Job failed: '+j.name+'. Lost '+fmt(loss)+'.'+casualtyMsg+spamMsg);
    showModal('JOB FAILED', j.name+' went sideways. Lost '+fmt(loss)+'.'+casualtyMsg+spamMsg, [{label:'Damn', cls:'d'}]);
  }
  // (The old per-job 24h cooldown is superseded by the overreach attempt-limit
  //  system above: 3 attempts per rolling 24h, then guaranteed-loss interaction.)
  save(); updateBar();
}


// ═══════════════════════════════════════════════════════════════════
// RPG SKILLS PANEL
// Opened by tapping the Level/XP area in the top header (openSkills).
// Allocation is PERMANENT (no respec). Each level grants 5 points to spend.
// Conversions (all PROTECTED — never erode):
//   Strength  : every 5 pts → +2 Attack,  +1 Defense
//   Toughness : every 5 pts → +1 Attack,  +2 Defense
//   Charisma  : every 3 pts → +1 Defense, +15 Influence
//   Swag      : every 3 pts → +45 Influence
// ═══════════════════════════════════════════════════════════════════
var SKILL_DEFS = [
  {key:'strength',  name:'Strength',  per:5, tip:'+2 Attack, +1 Defense per 5 pts'},
  {key:'toughness', name:'Toughness', per:5, tip:'+1 Attack, +2 Defense per 5 pts'},
  {key:'charisma',  name:'Charisma',  per:3, tip:'+1 Defense, +15 Influence per 3 pts'},
  {key:'swag',      name:'Swag',      per:3, tip:'+45 Influence per 3 pts'}
];

function skillsPanelBody() {
  var avail = G.skillPoints || 0;
  var atkBonus = skillsAttackBonus();
  var defBonus = skillsDefenseBonus();
  var infBonus = skillsInfluenceBonus();

  // Unspent points banner \u2014 full width, above the two columns.
  var html = '<div style="text-align:center;margin-bottom:10px">';
  html += '<span style="font-size:10px;color:var(--ink3);letter-spacing:1.5px">UNSPENT POINTS</span><br>';
  html += '<span style="font-family:var(--fh);font-size:30px;font-weight:600;color:'+(avail>0?'var(--gold3)':'var(--ink3)')+';text-shadow:'+(avail>0?'0 0 10px var(--gold2)':'none')+'">'+avail+'</span>';
  html += '</div>';

  // Two-column wrapper: LEFT = clean stat banners, RIGHT = bonuses + tips.
  html += '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:stretch">';

  // LEFT column: prestige stat banners (big number + name + +1 button).
  // Each banner carries a SUPER short data-tip describing what it grants.
  html += '<div style="flex:1 1 230px;min-width:0;display:flex;flex-direction:column;gap:6px">';
  SKILL_DEFS.forEach(function(def) {
    var pts = (G.skills && G.skills[def.key]) || 0;
    var canSpend = avail > 0;
    html += '<div class="skill-banner" data-tip="'+def.tip+'">';
    html += '  <div class="skill-banner-val">'+pts+'</div>';
    html += '  <div class="skill-banner-name">'+def.name+'</div>';
    html += '  <button class="btn sm'+(canSpend?' p':'')+'" '+(canSpend?'':'disabled')+' onclick="allocateSkill(\''+def.key+'\')" aria-label="Add 1 to '+def.name+'" style="min-width:40px;min-height:34px;font-size:18px;line-height:1;padding:3px 8px">+</button>';
    html += '</div>';
  });
  html += '</div>';

  // RIGHT column: bonus table only \u2014 descriptions live in per-stat tooltips now.
  html += '<div style="flex:1 1 170px;min-width:0;display:flex;flex-direction:column;gap:8px">';
  html += '<div class="skill-bonus-table">';
  html += '  <div class="skill-bonus-header">SKILL BONUSES</div>';
  function bonusRow(label, val) {
    var dotCount = Math.max(3, 22 - label.length - String(val).length - 1);
    var dots = new Array(dotCount + 1).join('.');
    return '<div class="skill-bonus-row"><span class="skill-bonus-label">'+label+'</span><span class="skill-bonus-dots">'+dots+'</span><span class="skill-bonus-val">+'+val+'</span></div>';
  }
  html += bonusRow('ATTACK', atkBonus);
  html += bonusRow('DEFENSE', defBonus);
  html += bonusRow('INFLUENCE', infBonus);
  html += '</div>';
  html += '</div>'; // /right column

  html += '</div>'; // /two-column wrapper
  return html;
}

function openSkills() {
  if (!G) return;
  G.skills = G.skills || { strength:0, toughness:0, charisma:0, swag:0 };
  if (typeof G.skills.swag !== 'number') G.skills.swag = 0;
  showModal('\u2605 SKILLS', '', [{label:'Done', cls:'p'}], { stats: skillsPanelBody() });
}

function allocateSkill(key) {
  if (!spendSkillPoint(key)) return;
  save();
  updateBar();
  // Redraw the open window in place so the player can keep spending.
  var st = document.getElementById('mStats');
  if (st && st.querySelector('.skill-banner')) st.innerHTML = skillsPanelBody(); else openSkills();
}

// ═══════════════════════════════════════════════════════════════════
// FIGHTS TAB — render
// One card per country (its faction), showing the 3-stage sequence:
// dealers → suppliers → BOSS. Combat rule shown to player: your POWER
// must beat their DEFENSE. Stages unlock in order; stages 1-2 repeat on a
// 24h cooldown; the boss is once-ever and locks the path on victory.
// ═══════════════════════════════════════════════════════════════════
// renderFights lives in ui/fights.js

// ═══════════════════════════════════════════════════════════════════
// FACILITIES — passive production page
// ═══════════════════════════════════════════════════════════════════
// One card per facility. Each card mirrors the Fights row aesthetic:
// a wide banner area on the left (placeholder for outsourced art, swapped
// in later via ICON_PNGS[stage.art]) with the dark vignette fading into
// the content on the right. The right side carries the level/output/
// pending status and the Collect + Upgrade buttons.
function renderFacilities(el) {
  // Roll the production clock forward so the UI shows fresh "pending"
  // numbers the moment the player opens the tab.
  if (typeof tickFacilities === 'function') tickFacilities();

  el.innerHTML = '';

  // Page header + summary
  var built = 0, totalRate = 0, pendingTotal = 0;
  FACILITIES.forEach(function(fac) {
    var st = G.facilities && G.facilities[fac.id];
    if (!st) return;
    built++;
    totalRate += facilityRate(fac, st);
    pendingTotal += Math.floor(st.pending || 0);
  });

  var hdr = document.createElement('div');
  hdr.innerHTML = '<div class="stitle">Facilities</div>'
    + '<div class="note" style="margin-bottom:10px">Your own product, made while you sleep. Come back and collect it. Max one out to unlock the next, tougher drug.</div>';
  while (hdr.firstChild) el.appendChild(hdr.firstChild);

  if (built > 0) {
    var summary = document.createElement('div');
    summary.className = 'g2';
    summary.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px';
    summary.innerHTML = ''
      + '<div class="sb"><div class="sbl">Facilities</div><div class="sbv w">' + built + ' / ' + FACILITIES.length + '</div></div>'
      + '<div class="sb"><div class="sbl">Combined Output</div><div class="sbv">' + totalRate + ' <span style="font-size:9px;color:var(--ink3)">u/hr</span></div></div>'
      + '<div class="sb"><div class="sbl">Pending Units</div><div class="sbv gr">' + fmtN(pendingTotal) + '</div></div>';
    el.appendChild(summary);

    if (pendingTotal > 0) {
      var collectAllBtn = document.createElement('button');
      collectAllBtn.className = 'btn s';
      collectAllBtn.style.cssText = 'margin-bottom:10px;width:100%;padding:8px';
      collectAllBtn.textContent = 'Collect All (' + fmtN(pendingTotal) + ' units)';
      collectAllBtn.onclick = function(){ collectAllFacilities(); };
      el.appendChild(collectAllBtn);
    }
  }

  // One card per facility, in unlock order
  FACILITIES.forEach(function(fac) {
    var st = G.facilities && G.facilities[fac.id];
    var unlocked = facilityUnlocked(fac);
    var built = !!st;
    var drug = DRUGS.find(function(d){ return d.id === fac.drug; }) || {name: fac.drug, base: 0};
    var stageIdx = built ? facilityStageIdx(st.level) : 0;
    var stage = fac.stages[stageIdx];
    var level = built ? st.level : 0;
    var isMaxed = built && level >= 13;
    var rate = built ? facilityRate(fac, st) : facilityRate(fac, {level: 1});
    var pending = built ? Math.floor(st.pending || 0) : 0;
    var nextCost = built && !isMaxed ? facilityNextCost(fac, st) : null;

    var card = document.createElement('div');
    card.className = 'card';

    // Card header — drug icon + facility name only. Status badge has moved
    // onto the banner overlay (top-right) for visual unity with Projects.
    var head = '<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:8px">'
      + '<span style="font-size:18px">' + getSprite(fac.drug, 16) + '</span>'
      + '<span style="font-family:var(--fh);font-size:14px;font-weight:600;letter-spacing:1px;color:var(--gold3)">' + fac.name + '</span>'
      + '</div>';
    var bannerStatus = isMaxed     ? '<span class="tag ts">★ MAXED</span>'
                     : !unlocked   ? '<span class="tag tw">🔒 LOCKED</span>'
                     : !built      ? '<span class="tag tg">READY TO BUILD</span>'
                     : '';
    card.innerHTML = head;

    // The row — same dimensions as a Fights row so the page feels coherent
    var row = document.createElement('div');
    row.className = 'mc art'; row.id = 'fac-' + fac.id;
    row.style.cssText = 'margin-bottom:6px;position:relative;overflow:hidden;background:#030a03;max-width:460px;margin-left:auto;margin-right:auto;min-height:118px';

    // Banner / art placeholder. If the artwork has been dropped into
    // ICON_PNGS under the stage.art key it shows as a full background;
    // otherwise we render a placeholder panel with the stage name and a
    // crate-on-dark feel that matches the rest of the game.
    var hasArt = (typeof ICON_PNGS !== 'undefined' && ICON_PNGS[stage.art]);
    var bannerHTML;
    if (hasArt) {
      // The generated banner art has the vignette and dark-left fade already
      // baked in - no overlay gradient needed. background-size:cover scales the
      // image to fill the entire row, cropping any overflow. The image is 3:1
      // and the row is closer to 3.9:1, so cover trims a sliver off the top
      // and bottom but the horizontal vignette stays intact.
      bannerHTML = '<div style="position:absolute;inset:0;pointer-events:none;overflow:hidden;background:#030a03">'
                 +   '<div style="position:absolute;inset:0;background-image:url(' + ICON_PNGS[stage.art] + ');background-size:cover;background-position:center center;background-repeat:no-repeat"></div>'
                 + '</div>';
    } else {
      // Placeholder — a dashed-bordered panel anchored to the right half of
      // the row, labelled "ART: <key>" so it's obvious what slot to drop the
      // final image into.
      bannerHTML = '<div style="position:absolute;inset:0;pointer-events:none;overflow:hidden;background:#030a03">'
                 +   '<div style="position:absolute;top:8px;right:8px;bottom:8px;width:55%;border:1px dashed var(--ink3);border-radius:3px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--ink3);font-family:var(--fh);font-size:9px;letter-spacing:2px;text-align:center;padding:6px">'
                 +     '<div style="font-size:22px;margin-bottom:4px;opacity:0.5">🏭</div>'
                 +     '<div>ART PLACEHOLDER</div>'
                 +     '<div style="margin-top:2px;color:var(--ink3);opacity:0.6;font-size:8px;letter-spacing:1px">' + stage.art + '</div>'
                 +   '</div>'
                 +   '<div style="position:absolute;inset:0;background:linear-gradient(to right,#030a03 0%,#030a03 18%,rgba(3,10,3,0.85) 28%,rgba(3,10,3,0.4) 40%,rgba(3,10,3,0) 55%)"></div>'
                 + '</div>';
    }

    // Two-column inner layout (text left ~38%, art on the right)
    var inner = '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;gap:10px;align-items:flex-start">';
    inner += '<div style="flex:0 0 38%;max-width:38%;min-width:0">';

    // Stage tag + level tag
    var tierTag = isMaxed ? 'tg' : (built ? 'tw' : (unlocked ? 'tg' : 'tw'));
    inner += '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:4px">';
    inner += '<span class="tag ' + tierTag + '">STAGE ' + (stageIdx + 1) + '/4</span>';
    if (built) inner += '<span style="font-size:10px;color:var(--gold3)">Lvl ' + level + '/13</span>';
    inner += '</div>';

    // Stage name
    inner += '<div style="font-size:11px;color:var(--ink);font-weight:600;margin-bottom:3px">' + stage.name + '</div>';
    // Stage flavor
    inner += '<div style="font-size:10px;color:var(--ink3);line-height:1.5;margin-bottom:5px">' + stage.desc + '</div>';

    // Crew requirement for the next action (build or next upgrade).
    var nextCrewReq = built
      ? (isMaxed ? null : facilityNextCrewReq(fac, st))
      : facilityNextCrewReq(fac, null);
    var hasCrew = nextCrewReq ? hasCrewFor(nextCrewReq) : true;

    if (built) {
      // OUTPUT line
      inner += '<div style="font-size:10px;margin-bottom:2px">'
        + '<span style="color:var(--ink3)">Output</span> '
        + '<strong style="color:var(--green2)">' + rate + '</strong>'
        + ' <span style="color:var(--ink3)">' + drug.name + ' / hr</span></div>';
      // PENDING line — shows cap so the player knows when the facility is
      // about to stop accumulating. Cap = 24h × current rate. Once full,
      // accrual stops; nothing is lost, but nothing more is gained either.
      var cap = Math.floor(facilityCap(fac, st));
      var atCap = pending >= cap && cap > 0;
      var pendingColor = atCap ? 'var(--red2)' : (pending > 0 ? 'var(--gold3)' : 'var(--ink3)');
      inner += '<div style="font-size:10px;margin-bottom:2px">'
        + '<span style="color:var(--ink3)">Pending</span> '
        + '<strong style="color:' + pendingColor + '">' + fmtN(pending) + '</strong>'
        + ' <span style="color:var(--ink3)">/ ' + fmtN(cap) + ' cap</span>'
        + (atCap ? ' <span style="color:var(--red2);font-weight:600">FULL</span>' : '')
        + '</div>';
      // CREW REQUIREMENT line for next upgrade (skip when maxed)
      if (!isMaxed && nextCrewReq) {
        inner += '<div style="font-size:10px;margin-bottom:2px">'
          + '<span style="color:var(--ink3)">Next Upgrade Crew</span> '
          + '<strong style="color:' + (hasCrew ? 'var(--green2)' : 'var(--red2)') + '">' + fmtCrewReq(nextCrewReq) + '</strong></div>';
      }
    } else if (unlocked) {
      // Unbuilt but unlockable — show what it WILL produce at L1
      inner += '<div style="font-size:10px;margin-bottom:2px">'
        + '<span style="color:var(--ink3)">Start Output</span> '
        + '<strong style="color:var(--green2)">' + rate + '</strong>'
        + ' <span style="color:var(--ink3)">' + drug.name + ' / hr</span></div>';
      inner += '<div style="font-size:10px;margin-bottom:2px">'
        + '<span style="color:var(--ink3)">Build Cost</span> '
        + '<strong style="color:var(--gold3)">' + fmt(fac.build) + '</strong></div>';
      if (nextCrewReq) {
        inner += '<div style="font-size:10px;margin-bottom:2px">'
          + '<span style="color:var(--ink3)">Build Crew</span> '
          + '<strong style="color:' + (hasCrew ? 'var(--green2)' : 'var(--red2)') + '">' + fmtCrewReq(nextCrewReq) + '</strong></div>';
      }
    } else {
      // Locked — explain how to unlock
      var idx = FACILITIES.indexOf(fac);
      var prev = idx > 0 ? FACILITIES[idx - 1] : null;
      var reasons = [];
      if (prev) {
        var prevSt = G.facilities && G.facilities[prev.id];
        if (!prevSt || prevSt.level < 13) reasons.push('Max ' + prev.name);
      }
      if ((G.level || 1) < fac.unlockLvl) reasons.push('Reach Lvl ' + fac.unlockLvl);
      inner += '<div style="font-size:10px;color:var(--red2);margin-bottom:2px">🔒 ' + reasons.join(' • ') + '</div>';
    }

    inner += '</div>';
    inner += '</div>';
    row.innerHTML = bannerHTML + inner;

    // Action buttons anchored bottom-right of the row
    var actions = document.createElement('div');
    actions.className = 'acts';

    if (built) {
      // Collect button
      var collectBtn = document.createElement('button');
      collectBtn.className = 'btn sm' + (pending > 0 ? ' s' : ' d');
      collectBtn.disabled = pending <= 0;
      collectBtn.textContent = pending > 0 ? ('Collect ' + fmtN(pending)) : 'Nothing Ready';
      collectBtn.setAttribute('data-fac', fac.id);
      collectBtn.onclick = function(){ collectFacility(this.getAttribute('data-fac')); };
      actions.appendChild(collectBtn);

      // Upgrade button OR maxed badge
      if (!isMaxed) {
        var upBtn = document.createElement('button');
        var canAfford = G.cash >= nextCost;
        var canAct = canAfford && hasCrew;
        upBtn.className = 'btn sm' + (canAct ? ' p' : ' d');
        upBtn.disabled = !canAct;
        upBtn.textContent = !canAfford ? ('Upgrade — ' + fmt(nextCost)) : (!hasCrew ? ('Need ' + fmtCrewReq(nextCrewReq)) : ('Upgrade — ' + fmt(nextCost)));
        upBtn.setAttribute('data-fac', fac.id);
        upBtn.onclick = function(){ upgradeFacility(this.getAttribute('data-fac')); };
        actions.appendChild(upBtn);
      } else {
        var maxedDiv = document.createElement('div');
        maxedDiv.className = 'tag ts';
        maxedDiv.style.cssText = 'padding:4px 8px;font-size:10px';
        maxedDiv.textContent = '★ FULLY UPGRADED';
        actions.appendChild(maxedDiv);
      }
    } else if (unlocked) {
      var buildBtn = document.createElement('button');
      var canAfford = G.cash >= fac.build;
      var canAct = canAfford && hasCrew;
      buildBtn.className = 'btn sm' + (canAct ? ' p' : ' d');
      buildBtn.disabled = !canAct;
      buildBtn.textContent = !canAfford ? ('Build — ' + fmt(fac.build)) : (!hasCrew ? ('Need ' + fmtCrewReq(nextCrewReq)) : ('Build — ' + fmt(fac.build)));
      buildBtn.setAttribute('data-fac', fac.id);
      buildBtn.onclick = function(){ buildFacility(this.getAttribute('data-fac')); };
      actions.appendChild(buildBtn);
    } else {
      var lockedDiv = document.createElement('div');
      lockedDiv.className = 'tag tw';
      lockedDiv.style.cssText = 'padding:4px 8px;font-size:10px';
      lockedDiv.textContent = '🔒 LOCKED';
      actions.appendChild(lockedDiv);
    }
    row.appendChild(actions);
    // Status badge anchored top-right of the banner (overlaid on the image).
    if (bannerStatus) {
      var sbWrap = document.createElement('div');
      sbWrap.style.cssText = 'position:absolute;top:6px;right:6px;z-index:4;pointer-events:none';
      sbWrap.innerHTML = bannerStatus;
      row.appendChild(sbWrap);
    }
    card.appendChild(row);
    el.appendChild(card);
  });
}

// ═══════════════════════════════════════════════════════════════════
// PROJECTS — landing + per-project sub-page (Deal-Dope navigation
// pattern, Facilities card aesthetic). Each banner is clickable and
// routes to a sub-page where the player builds tiers and manages perks.
// ═══════════════════════════════════════════════════════════════════
var projectStep = 'list';     // 'list' or 'project'
var projectSelected = null;   // current project id when on the sub-page

function setProjectStep(step, pid) {
  projectStep = step;
  projectSelected = pid || null;
  window._navScrollTop = true;
  render();
}

function _projectBannerHTML(art, icon) {
  var hasArt = (typeof ICON_PNGS !== 'undefined' && ICON_PNGS[art]);
  if (hasArt) {
    return '<div style="position:absolute;inset:0;pointer-events:none;overflow:hidden;background:#030a03">'
         +   '<div style="position:absolute;inset:0;background-image:url(' + ICON_PNGS[art] + ');background-size:cover;background-position:center center;background-repeat:no-repeat"></div>'
         + '</div>';
  }
  return '<div style="position:absolute;inset:0;pointer-events:none;overflow:hidden;background:#030a03">'
       +   '<div style="position:absolute;top:8px;right:8px;bottom:8px;width:55%;border:1px dashed var(--ink3);border-radius:3px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--ink3);font-family:var(--fh);font-size:9px;letter-spacing:2px;text-align:center;padding:6px">'
       +     '<div style="font-size:22px;margin-bottom:4px;opacity:0.5">' + (icon || '🏛') + '</div>'
       +     '<div>ART PLACEHOLDER</div>'
       +     '<div style="margin-top:2px;color:var(--ink3);opacity:0.6;font-size:8px;letter-spacing:1px">' + art + '</div>'
       +   '</div>'
       +   '<div style="position:absolute;inset:0;background:linear-gradient(to right,#030a03 0%,#030a03 18%,rgba(3,10,3,0.85) 28%,rgba(3,10,3,0.4) 40%,rgba(3,10,3,0) 55%)"></div>'
       + '</div>';
}

// Project icon glyph fallback (used in placeholder + page header).
var PROJECT_ICONS = { p1:'🔒', p2:'🏦', p3:'🛻', p4:'👥', p5:'⚖️' };

function renderProjects(el) {
  if (typeof tickProjects === 'function') tickProjects();
  el.innerHTML = '';
  if (projectStep === 'project' && projectSelected) {
    renderProjectPage(el, projectSelected);
    return;
  }
  projectStep = 'list';
  projectSelected = null;

  // Page header + summary
  var built = 0, atMax = 0;
  PROJECTS.forEach(function(p){
    var t = projectTier(p.id);
    if (t > 0) built++;
    if (t >= 3) atMax++;
  });
  var nextSlot = projectNextSlot();
  var nextName = nextSlot ? (projectDef(nextSlot.pid).name + ' — ' + projectDef(nextSlot.pid).tiers[nextSlot.tierIdx].name) : '★ All projects complete';

  var hdr = document.createElement('div');
  hdr.innerHTML = '<div class="stitle">Projects</div>'
    + '<div class="note" style="margin-bottom:10px">Five big builds, three tiers each, in order. Pay everything in one go and the perks stack.</div>';
  while (hdr.firstChild) el.appendChild(hdr.firstChild);

  var summary = document.createElement('div');
  summary.className = 'g2';
  summary.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px';
  summary.innerHTML = ''
    + '<div class="sb"><div class="sbl">Projects Built</div><div class="sbv w">' + built + ' / ' + PROJECTS.length + '</div></div>'
    + '<div class="sb"><div class="sbl">Maxed</div><div class="sbv gr">' + atMax + ' / ' + PROJECTS.length + '</div></div>'
    + '<div class="sb"><div class="sbl">Next Up</div><div class="sbv" style="font-size:11px">' + nextName + '</div></div>';
  el.appendChild(summary);

  // One card per project (Facilities-style banner, clickable like Deal-Dope).
  PROJECTS.forEach(function(p){
    var tier = projectTier(p.id);
    var atMaxP = tier >= 3;
    var nextTierIdx = atMaxP ? null : tier; // tierIdx of the next slot for this project
    var nextSlot2 = projectNextSlot();
    var isNextGlobal = !!(nextSlot2 && nextSlot2.pid === p.id);
    var canBuildNow = isNextGlobal && nextTierIdx != null && projectMissingReqs(p.id, nextTierIdx).length === 0;
    var showTier = atMaxP ? p.tiers[2] : (tier >= 1 ? p.tiers[tier - 1] : p.tiers[0]);
    var artKey = showTier.art;

    var card = document.createElement('div');
    card.className = 'card';
    card.style.cursor = 'pointer';
    card.setAttribute('data-pid', p.id);
    card.onclick = function(){ setProjectStep('project', this.getAttribute('data-pid')); };

    // Card head — project name only. Emoji and "short" pill removed; the
    // banner artwork conveys identity, and status now lives on the banner.
    var head = '<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:8px">'
      + '<span style="font-family:var(--fh);font-size:14px;font-weight:600;letter-spacing:1px;color:var(--gold3)">' + p.name + '</span>'
      + '</div>';
    var bannerStatus = atMaxP                                ? '<span class="tag ts">★ MAXED</span>'
                     : (tier === 0 && !isNextGlobal)         ? '<span class="tag tw">🔒 LOCKED</span>'
                     : (tier === 0 && isNextGlobal)          ? '<span class="tag tg">READY TO BUILD</span>'
                     : canBuildNow                           ? '<span class="tag tg">READY TO UPGRADE</span>'
                                                             : '<span class="tag tw">TIER ' + tier + '/3</span>';
    card.innerHTML = head;

    // Row with banner art + text overlay (Facilities style). The inline TIER
    // tag is only shown once a tier is built — before that, "READY TO BUILD"
    // on the banner top-right carries the state on its own.
    var row = document.createElement('div');
    row.className = 'mc art';
    row.style.cssText = 'margin-bottom:6px;position:relative;overflow:hidden;background:#030a03;max-width:460px;margin-left:auto;margin-right:auto;min-height:118px';
    var innerTierTag = tier > 0
      ? '<div style="display:flex;align-items:center;gap:5px;margin-bottom:4px"><span class="tag ' + (atMaxP ? 'ts' : 'tg') + '">TIER ' + tier + '/3</span></div>'
      : '';
    row.innerHTML = _projectBannerHTML(artKey, PROJECT_ICONS[p.id])
      + '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;gap:10px;align-items:flex-start">'
      +   '<div style="flex:0 0 42%;max-width:42%;min-width:0">'
      +     innerTierTag
      +     '<div style="font-size:11px;color:var(--ink);font-weight:600;margin-bottom:3px">' + showTier.name + '</div>'
      +     '<div style="font-size:10px;color:var(--ink3);line-height:1.5;margin-bottom:5px">' + p.desc + '</div>'
      +     '<div style="font-size:10px;color:var(--green2);font-weight:600">Tap to open →</div>'
      +   '</div>'
      + '</div>';
    // Status badge anchored top-right of the banner (clicks fall through to
    // the card so the whole tile remains clickable).
    var sbWrap2 = document.createElement('div');
    sbWrap2.style.cssText = 'position:absolute;top:6px;right:6px;z-index:4;pointer-events:none';
    sbWrap2.innerHTML = bannerStatus;
    row.appendChild(sbWrap2);
    card.appendChild(row);
    el.appendChild(card);
  });
}

// ── Per-project sub-page ──────────────────────────────────────────────
function renderProjectPage(el, pid) {
  var p = projectDef(pid);
  if (!p) { setProjectStep('list'); return; }
  var tier = projectTier(pid);
  var nextTierIdx = tier < 3 ? tier : null;
  var isNextGlobal = projectSlotIsNext(pid, nextTierIdx == null ? -1 : nextTierIdx);
  var nextSlot = projectNextSlot();

  // Back button
  var back = document.createElement('div');
  back.style.cssText = 'margin-bottom:10px';
  back.innerHTML = '<button class="btn sm" onclick="setProjectStep(\'list\')">← Back to Projects</button>';
  el.appendChild(back);

  // Title — just the project name, fancy header treatment.
  var ttl = document.createElement('div');
  ttl.className = 'stitle';
  ttl.textContent = p.name;
  el.appendChild(ttl);
  var blurb = document.createElement('div');
  blurb.className = 'note';
  blurb.style.marginBottom = '10px';
  blurb.textContent = p.desc;
  el.appendChild(blurb);

  // Current perks summary
  var perkBlock = document.createElement('div');
  perkBlock.className = 'card';
  perkBlock.style.marginBottom = '10px';
  var perkHTML = '<div style="font-family:var(--fc);font-size:11px;letter-spacing:2px;color:var(--green2);margin-bottom:6px">ACTIVE PERKS</div>';
  if (tier === 0) {
    perkHTML += '<div style="font-size:10px;color:var(--ink3)">No tier built yet.</div>';
  } else {
    for (var i = 0; i < tier; i++) {
      perkHTML += '<div style="font-size:10px;color:var(--ink2);margin-bottom:4px"><strong style="color:var(--gold3)">T' + (i+1) + ' ' + p.tiers[i].name + ':</strong> ' + p.tiers[i].perk + '</div>';
    }
  }
  perkBlock.innerHTML = perkHTML;
  el.appendChild(perkBlock);

  // Project-specific management panels (vault, bank, bunker, route toggle).
  if (pid === 'p1' && tier >= 1) el.appendChild(_vaultManagePanel());
  if (pid === 'p2' && tier >= 1) el.appendChild(_bankManagePanel());
  if (pid === 'p1' && tier >= 3) el.appendChild(_bunkerManagePanel());
  if (pid === 'p3' && tier >= 2) el.appendChild(_routeManagePanel());

  // Tier roadmap: 3 cards (one per tier). The next-buildable one has Build action.
  p.tiers.forEach(function(t, idx) {
    var built = tier >= idx + 1;
    var isNext = isNextGlobal && nextTierIdx === idx;
    var blocked = !built && !isNext;

    var card = document.createElement('div');
    card.className = 'card';

    var bannerStatus3 = built ? '<span class="tag ts">★ BUILT</span>'
                      : (isNext ? '<span class="tag tg">READY TO BUILD</span>'
                                : '<span class="tag tw">🔒 LOCKED</span>');
    var head = '<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:8px">'
      + '<span style="font-family:var(--fh);font-size:13px;font-weight:600;letter-spacing:1px;color:var(--gold3)">TIER ' + (idx+1) + ' — ' + t.name + '</span>'
      + '</div>';
    card.innerHTML = head;

    var row = document.createElement('div');
    row.className = 'mc art';
    row.style.cssText = 'margin-bottom:6px;position:relative;overflow:hidden;background:#030a03;max-width:460px;margin-left:auto;margin-right:auto;min-height:160px';

    var inner = _projectBannerHTML(t.art, PROJECT_ICONS[pid])
      + '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;gap:10px;align-items:flex-start">'
      +   '<div style="flex:0 0 42%;max-width:42%;min-width:0">'
      +     '<div style="font-size:10px;color:var(--ink3);font-style:italic;line-height:1.5;margin-bottom:6px">' + t.flavor + '</div>'
      +     '<div style="font-size:10px;color:var(--green2);font-weight:600;margin-bottom:4px">' + t.perk + '</div>'
      +     '<div style="font-size:10px;color:var(--ink3)">Lvl ' + t.unlockLvl + ' req</div>'
      +   '</div>'
      + '</div>';
    row.innerHTML = inner;

    // Cost panel + build action (anchored bottom)
    if (!built) {
      var costPanel = document.createElement('div');
      costPanel.style.cssText = 'position:relative;z-index:3;margin-top:8px;padding:8px;background:rgba(15,15,30,0.75);border:1px solid var(--brd-c);border-radius:3px';
      var costHTML = '<div style="font-size:9px;letter-spacing:1.5px;color:var(--ink3);margin-bottom:4px">REQUIRED — PAY ALL AT ONCE</div>';
      costHTML += '<div style="font-size:10px;color:var(--ink);line-height:1.7">';
      costHTML += '<span style="color:var(--gold3)">' + fmt(t.cost.cash || 0) + '</span>';
      Object.keys(t.cost.items || {}).forEach(function(id){
        var it = ITEMS.find(function(x){return x.id===id;}) || {name:id};
        var have = (G.inv && G.inv[id]) || 0;
        var need = t.cost.items[id];
        var col = have >= need ? 'var(--green2)' : 'var(--red2)';
        costHTML += ' · <span style="color:' + col + '">' + need + 'x ' + it.name + ' (' + have + ')</span>';
      });
      Object.keys(t.cost.crew || {}).forEach(function(ct){
        var c = CREW_TYPES.find(function(x){return x.id===ct;}) || {name:ct};
        var have2 = (G.crewRoster && G.crewRoster[ct]) || 0;
        var need2 = t.cost.crew[ct];
        var col2 = have2 >= need2 ? 'var(--green2)' : 'var(--red2)';
        costHTML += ' · <span style="color:' + col2 + '">' + need2 + ' ' + c.name + ' (' + have2 + ')</span>';
      });
      Object.keys(t.cost.dope || {}).forEach(function(d){
        var dr = DRUGS.find(function(x){return x.id===d;}) || {name:d};
        var have3 = (G.dope && G.dope[d]) || 0;
        var need3 = t.cost.dope[d];
        var col3 = have3 >= need3 ? 'var(--green2)' : 'var(--red2)';
        costHTML += ' · <span style="color:' + col3 + '">' + need3 + ' ' + dr.name + ' (' + have3 + ')</span>';
      });
      costHTML += '</div>';
      costPanel.innerHTML = costHTML;
      row.appendChild(costPanel);

      // Build button (sits in actions area at bottom of card)
      var btn = document.createElement('button');
      var miss = projectMissingReqs(pid, idx);
      var ready = isNext && miss.length === 0;
      btn.className = 'btn sm' + (ready ? ' p' : ' d');
      btn.disabled = !ready;
      btn.style.cssText = 'margin-top:8px;width:100%;padding:8px';
      btn.textContent = blocked ? '🔒 LOCKED — finish earlier projects first'
                     : (miss.length === 0 ? ('Build ' + t.name) : ('Missing: ' + miss[0] + (miss.length>1 ? ' (+' + (miss.length-1) + ' more)' : '')));
      btn.setAttribute('data-pid', pid);
      btn.setAttribute('data-tierIdx', String(idx));
      btn.onclick = function(){ projectBuild(this.getAttribute('data-pid'), parseInt(this.getAttribute('data-tierIdx'), 10)); };
      // Banner-top-right status badge for visual parity with Facilities/landing.
      var sbWrap3 = document.createElement('div');
      sbWrap3.style.cssText = 'position:absolute;top:6px;right:6px;z-index:4;pointer-events:none';
      sbWrap3.innerHTML = bannerStatus3;
      row.appendChild(sbWrap3);
      card.appendChild(row);
      card.appendChild(btn);
    } else {
      var sbWrap4 = document.createElement('div');
      sbWrap4.style.cssText = 'position:absolute;top:6px;right:6px;z-index:4;pointer-events:none';
      sbWrap4.innerHTML = bannerStatus3;
      row.appendChild(sbWrap4);
      card.appendChild(row);
    }
    el.appendChild(card);
  });
}

// ── Vault management ──────────────────────────────────────────────────
function _vaultManagePanel() {
  var panel = document.createElement('div');
  panel.className = 'card';
  panel.style.marginBottom = '10px';
  var cap = vaultCap();
  var held = vaultHeld();
  var html = '<div style="font-family:var(--fc);font-size:11px;letter-spacing:2px;color:var(--green2);margin-bottom:6px">VAULT — DEPOSIT / WITHDRAW</div>';
  html += '<div style="font-size:11px;color:var(--ink2);margin-bottom:6px">Stored: <strong style="color:var(--gold3)">' + fmtN(held) + ' / ' + fmtN(cap) + '</strong> units</div>';
  DRUGS.forEach(function(d){
    var inPocket = G.dope[d.id] || 0;
    var inVault = G.vault[d.id] || 0;
    html += '<div class="drow" style="padding:6px 0">'
      + '<div class="drow-top" style="gap:6px">'
      +   '<span style="display:flex;align-items:center;gap:6px;min-width:90px;font-size:11px;color:var(--ink)">' + getSprite(d.id, 28) + d.name + '</span>'
      +   '<span style="font-size:10px;color:var(--ink3);min-width:84px">Pocket: <strong style="color:var(--ink)">' + inPocket + '</strong></span>'
      +   '<span style="font-size:10px;color:var(--ink3);min-width:84px">Vault: <strong style="color:var(--gold3)">' + inVault + '</strong></span>'
      +   '<input type="number" id="vqty_' + d.id + '" min="1" value="1" style="width:60px">'
      +   '<button class="btn sm s" onclick="vaultDeposit(\'' + d.id + '\', parseInt(document.getElementById(\'vqty_' + d.id + '\').value)||0)">Deposit</button>'
      +   '<button class="btn sm" onclick="vaultWithdraw(\'' + d.id + '\', parseInt(document.getElementById(\'vqty_' + d.id + '\').value)||0)">Withdraw</button>'
      + '</div></div>';
  });
  panel.innerHTML = html;
  return panel;
}

// ── Bank management ───────────────────────────────────────────────────
function _bankManagePanel() {
  var panel = document.createElement('div');
  panel.className = 'card';
  panel.style.marginBottom = '10px';
  var cap = bankCap();
  var have = G.bank || 0;
  var html = '<div style="font-family:var(--fc);font-size:11px;letter-spacing:2px;color:var(--green2);margin-bottom:6px">BANK — DEPOSIT / WITHDRAW</div>';
  html += '<div style="font-size:11px;color:var(--ink2);margin-bottom:6px">Banked: <strong style="color:var(--gold3)">' + fmt(have) + ' / ' + fmt(cap) + '</strong></div>';
  html += '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'
    + '<input type="number" id="bankQty" min="1" value="1000" style="width:120px">'
    + '<button class="btn sm s" onclick="bankDeposit(parseInt(document.getElementById(\'bankQty\').value)||0)">Deposit</button>'
    + '<button class="btn sm" onclick="bankWithdraw(parseInt(document.getElementById(\'bankQty\').value)||0)">Withdraw</button>'
    + '<button class="btn sm" onclick="document.getElementById(\'bankQty\').value=G.cash;bankDeposit(G.cash)">Deposit All Cash</button>'
    + '<button class="btn sm" onclick="bankWithdraw(G.bank||0)">Withdraw All</button>'
    + '</div>';
  panel.innerHTML = html;
  return panel;
}

// ── Bunker (P1T3) — crew loading panel for the auto-sell engine ───────
function _bunkerManagePanel() {
  var panel = document.createElement('div');
  panel.className = 'card';
  panel.style.marginBottom = '10px';
  var totalOnStaff = bunkerCrewTotal();
  var html = '<div style="font-family:var(--fc);font-size:11px;letter-spacing:2px;color:var(--green2);margin-bottom:6px">MOUNTAIN BUNKER — CREW ON STAFF</div>';
  html += '<div style="font-size:11px;color:var(--ink2);margin-bottom:6px">Crew on staff: <strong style="color:var(--gold3)">' + totalOnStaff + '</strong>. Auto-sell pauses when empty. ~60 units sold per crew burned.</div>';
  CREW_TYPES.forEach(function(ct){
    var inRoster = (G.crewRoster && G.crewRoster[ct.id]) || 0;
    var inBunker = (G.bunkerCrew && G.bunkerCrew[ct.id]) || 0;
    html += '<div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap">'
      + '<span style="min-width:90px;font-size:11px;color:var(--ink)">' + ct.name + '</span>'
      + '<span style="font-size:10px;color:var(--ink3);min-width:80px">Roster: ' + inRoster + '</span>'
      + '<span style="font-size:10px;color:var(--ink3);min-width:80px">Bunker: <strong style="color:var(--gold3)">' + inBunker + '</strong></span>'
      + '<input type="number" id="bcqty_' + ct.id + '" min="1" value="1" style="width:60px">'
      + '<button class="btn sm s" onclick="bunkerLoad(\'' + ct.id + '\', parseInt(document.getElementById(\'bcqty_' + ct.id + '\').value)||0)">Load</button>'
      + '<button class="btn sm" onclick="bunkerUnload(\'' + ct.id + '\', parseInt(document.getElementById(\'bcqty_' + ct.id + '\').value)||0)">Pull Back</button>'
      + '</div>';
  });
  panel.innerHTML = html;
  return panel;
}

// ── Bank routing toggle (P3T2+) ───────────────────────────────────────
function _routeManagePanel() {
  var panel = document.createElement('div');
  panel.className = 'card';
  panel.style.marginBottom = '10px';
  var on = !!G.bankRouteEnabled;
  panel.innerHTML = '<div style="font-family:var(--fc);font-size:11px;letter-spacing:2px;color:var(--green2);margin-bottom:6px">TRANSACTION ROUTING</div>'
    + '<div style="font-size:11px;color:var(--ink2);margin-bottom:6px">When ON, deal-dope buys can draw from the Bank, and sells deposit straight into it (up to capacity). Independent of the header merge.</div>'
    + '<button class="btn sm ' + (on ? 's' : 'd') + '" onclick="G.bankRouteEnabled=!G.bankRouteEnabled;save();render();">'
    + (on ? 'Routing: ON' : 'Routing: OFF') + '</button>';
  return panel;
}
