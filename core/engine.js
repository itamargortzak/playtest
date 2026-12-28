/* ============================================================
   DOPE WARS — CORE ENGINE  (core/engine.js)
   ============================================================ */

/* THIS IS THE GAME BRAIN. When this becomes multiplayer, most of this
   file is what moves to the server: pricing, supply/demand, combat odds,
   heat, interpol, borders, missions logic, save/load, XP, computed stats.

   SERVER-MIGRATION NOTE: a few functions here still call UI directly
   (showModal / updateBar) and use localStorage for saving. Those are the
   seam — when moving to a server, replace localStorage with a database and
   make showModal-outcome calls "return a result object" so the client
   decides how to display it. Search this file for showModal / localStorage. */

// STATE
// ═══════════════════════════════════════════════════════════════════
var G = null;
var currentTab = 'home';
var dealStep = 'country'; // 'country' | 'city' | 'deal'
var dealCountry = null;
var dealCity = null;
var invTab = 'dope';
var roulSel = null;
var roulResult = null;
var roulKicked = false;
var travelCosts = {}; // country id => cost, refreshed each render

function calcPrice(drugId, countryId, cityIdx) {
  var drug = DRUGS.find(function(d){return d.id===drugId;});
  var dist = DIST[drug.home][countryId];
  var base = drug.base * (1 + dist * 0.55);
  var cityMult = CITY_OFFSET[cityIdx !== undefined ? cityIdx : 0];
  var jitter = 0.92 + Math.random() * 0.16; // ±8%
  return Math.round(base * cityMult * jitter);
}

function buildPrices() {
  var prices = {};
  COUNTRIES.forEach(function(co) {
    prices[co.id] = {};
    co.cities.forEach(function(city, idx) {
      prices[co.id][city] = {};
      DRUGS.forEach(function(d) {
        prices[co.id][city][d.id] = calcPrice(d.id, co.id, idx);
      });
    });
  });
  return prices;
}
// ═══════════════════════════════════════════════════════════════════
// SUPPLY / DEMAND PRESSURE SYSTEM
// pressure[country][city][drug] : float, range ~-0.25 to +0.25
//   positive  = heavy buying drove local price UP   (supply drained)
//   negative  = heavy selling flooded market, price DOWN
// Each buy/sell nudges pressure. Decays ~3% per transaction toward 0.
// Price shown = base calcPrice * (1 + pressure)
// ═══════════════════════════════════════════════════════════════════
function getDemandPressure(countryId, city, drugId) {
  if (!G.demandPressure) return 0;
  return ((G.demandPressure[countryId] || {})[city] || {})[drugId] || 0;
}

function applyDemandShift(countryId, city, drugId, delta) {
  if (!G.demandPressure) G.demandPressure = {};
  if (!G.demandPressure[countryId]) G.demandPressure[countryId] = {};
  if (!G.demandPressure[countryId][city]) G.demandPressure[countryId][city] = {};
  var cur = G.demandPressure[countryId][city][drugId] || 0;
  // ±25% is the absolute ceiling/floor the deviation can ever reach, even
  // across many accumulated trades.
  G.demandPressure[countryId][city][drugId] = Math.max(-0.25, Math.min(0.25, cur + delta));
}

function decayDemandPressure() {
  if (!G.demandPressure) return;
  // 5% bleed per transaction — fast enough that casual play stays clean,
  // slow enough that a whale position takes many deals to fully unwind
  var DECAY = 0.05;
  COUNTRIES.forEach(function(co) {
    if (!G.demandPressure[co.id]) return;
    co.cities.forEach(function(city) {
      if (!G.demandPressure[co.id][city]) return;
      DRUGS.forEach(function(d) {
        var p = G.demandPressure[co.id][city][d.id] || 0;
        if (p === 0) return;
        var next = p * (1 - DECAY);
        G.demandPressure[co.id][city][d.id] = Math.abs(next) < 0.002 ? 0 : next;
      });
    });
  });
}

// ═══════════════════════════════════════════════════════════════════
// PASSIVE REAL-TIME DECAY
// Runs on a 30s interval AND on page load (catching offline time too).
// Decays all heat, interpol heat, and demand pressure based on real
// elapsed minutes — so a player who is wiped can always wait it out.
//
// Rates (per real minute, at full idle):
//   Country heat   : -2.0 per minute  → 100→0 in ~50 min
//   Interpol heat  : -1.0 per minute  → 100→0 in ~100 min
//   Demand pressure: -8%  per minute  → 40%→0 in ~50 min
// ═══════════════════════════════════════════════════════════════════
function passiveDecay() {
  if (!G) return;
  var now = Date.now();
  var last = G.lastPassiveDecay || now;
  var mins = (now - last) / 60000;
  if (mins < 0.4) return; // minimum 24s between runs to avoid micro-ticks
  G.lastPassiveDecay = now;

  // ── Country heat ── (× Counsel's heat-decay multiplier)
  var _hdMult = (typeof counselHeatDecayMult === 'function') ? counselHeatDecayMult() : 1;
  if (G.countryHeat) {
    Object.keys(G.countryHeat).forEach(function(cid) {
      G.countryHeat[cid] = Math.max(0, (G.countryHeat[cid]||0) - mins * 2.0 * _hdMult);
    });
    G.lastHeatDecay = now; // keep existing decay in sync
  }

  // ── Interpol heat ──
  if (G.interpolHeat) {
    G.interpolHeat = Math.max(0, (G.interpolHeat||0) - mins * 1.0 * _hdMult);
  }

  // ── Demand pressure ──
  if (G.demandPressure) {
    // Per-minute decay: pressure * (1 - 0.08)^mins
    var demandFactor = Math.pow(0.92, mins);
    COUNTRIES.forEach(function(co) {
      if (!G.demandPressure[co.id]) return;
      co.cities.forEach(function(city) {
        if (!G.demandPressure[co.id][city]) return;
        DRUGS.forEach(function(d) {
          var p = G.demandPressure[co.id][city][d.id] || 0;
          if (p === 0) return;
          var next = p * demandFactor;
          G.demandPressure[co.id][city][d.id] = Math.abs(next) < 0.002 ? 0 : next;
        });
      });
    });
  }

  // ── Facility production ──
  tickFacilities();

  // ── Project ticks (auto-flow, inf trickle, auto-sell) ──
  if (typeof tickProjects === 'function') tickProjects();

  save();
}

// ═══════════════════════════════════════════════════════════════════
// FACILITIES — passive drug production
// ═══════════════════════════════════════════════════════════════════
// Each built facility produces units/hour at a rate derived from its level
// and the per-facility outputMult. Production is accrued as a float in
// G.facilities[facId].pending and only converts to whole units of dope when
// the player clicks "Collect". This makes the per-tick math forgiving of
// long offline gaps and avoids losing fractional output between ticks.

function facilityRate(fac, st) {
  // Units per hour at this facility's current level, including the
  // drug-tier multiplier. Always returns a whole number (rounded UP) so the
  // hourly output never shows decimals and the per-tick accrual stays clean.
  // Returns 0 for unbuilt/malformed states.
  if (!fac || !st || !st.level) return 0;
  var L = Math.max(1, Math.min(13, st.level|0));
  var base = FAC_BASE_OUTPUT[L - 1] || 0;
  return Math.ceil(base * (fac.outputMult || 1));
}

function facilityStageIdx(level) {
  // 4 visual stages per facility — levels 1-3, 4-6, 7-9, 10-13.
  var L = Math.max(1, Math.min(13, level|0));
  if (L <= 3) return 0;
  if (L <= 6) return 1;
  if (L <= 9) return 2;
  return 3;
}

function facilityNextCost(fac, st) {
  // Cost to upgrade this facility from its current level to the next.
  // Returns null when already maxed.
  if (!fac || !st || st.level >= 13) return null;
  var idx = (st.level|0) - 1; // L1->L2 uses index 0
  var mult = FAC_COST_MULT[idx];
  if (mult == null) return null;
  return Math.round(fac.costBase * mult);
}

// Crew demand for the NEXT action on this facility (build if unbuilt,
// upgrade if built but not maxed). Returns an object like {dealer: 2}
// or null when there is nothing to demand.
function facilityNextCrewReq(fac, st) {
  if (!fac) return null;
  if (!st) return fac.buildCrew || null;
  if (st.level >= 13) return null;
  if (!fac.upgradeCrew) return null;
  var idx = (st.level|0) - 1; // L1->L2 uses index 0
  return fac.upgradeCrew[idx] || null;
}

// True if G.crewRoster has at least the demanded counts. The crew tier
// must match exactly: a Soldier cannot substitute for a Dealer even
// though it's "higher" - the upgrade narrative wants the matching tier.
function hasCrewFor(req) {
  if (!req) return true;
  var roster = G.crewRoster || {};
  for (var k in req) {
    if ((roster[k] || 0) < req[k]) return false;
  }
  return true;
}

// Consume the demanded crew from G.crewRoster and decrement G.crew by
// the same total. Caller MUST hasCrewFor() before invoking.
function consumeCrewReq(req) {
  if (!req) return;
  if (!G.crewRoster) G.crewRoster = {};
  for (var k in req) {
    var n = req[k] | 0;
    G.crewRoster[k] = Math.max(0, (G.crewRoster[k] || 0) - n);
    if (!G.crewRoster[k]) delete G.crewRoster[k];
    G.crew = Math.max(0, (G.crew || 0) - n);
  }
}

// Human-readable summary of a crew req for logs / button labels.
function fmtCrewReq(req) {
  if (!req) return '';
  var parts = [];
  for (var k in req) {
    var name = (CREW_TYPES.find(function(c){return c.id===k;}) || {}).name || k;
    parts.push(req[k] + ' ' + (req[k] === 1 ? name : name + 's'));
  }
  return parts.join(' + ');
}

function facilityUnlocked(fac) {
  // First facility is always unlocked. Subsequent facilities require the
  // previous facility (by array order) to be maxed (level 13) AND the
  // player to have reached the unlockLvl.
  if (!fac) return false;
  if ((G.level || 1) < (fac.unlockLvl || 1)) return false;
  var idx = FACILITIES.indexOf(fac);
  if (idx <= 0) return true;
  var prev = FACILITIES[idx - 1];
  var prevSt = G.facilities && G.facilities[prev.id];
  return !!(prevSt && prevSt.level >= 13);
}

// Hard ceiling on pending output: 24 hours worth at the current rate.
// Computed on every tick, no timers. Encourages regular collection — leave
// a facility for 48h and you still only get one day's haul. Cap scales with
// upgrades automatically (rate goes up -> cap goes up).
var FAC_CAP_HOURS = 24;

function facilityCap(fac, st) {
  return facilityRate(fac, st) * FAC_CAP_HOURS;
}

function tickFacilities() {
  if (!G || !G.facilities) return;
  var now = Date.now();
  FACILITIES.forEach(function(fac) {
    var st = G.facilities[fac.id];
    if (!st) return;
    var last = st.lastTickAt || now;
    var deltaH = (now - last) / 3600000;
    if (deltaH > 0) {
      st.pending = (st.pending || 0) + deltaH * facilityRate(fac, st);
    }
    var cap = facilityCap(fac, st);
    if (st.pending > cap) st.pending = cap;
    st.lastTickAt = now;
  });
}

function buildFacility(facId) {
  var fac = FACILITIES.find(function(f){ return f.id === facId; });
  if (!fac) return;
  if (!facilityUnlocked(fac)) {
    showModal('LOCKED', 'You need to max the previous facility (and reach level ' + fac.unlockLvl + ') before this one becomes available.', [{label:'Back'}]);
    return;
  }
  if (G.facilities[facId]) return; // already built
  var cost = fac.build || 0;
  if (G.cash < cost) {
    showModal('BROKE', 'Building ' + fac.name + ' costs ' + fmt(cost) + '. You\'re short.', [{label:'Back'}]);
    return;
  }
  var crewReq = facilityNextCrewReq(fac, null);
  if (!hasCrewFor(crewReq)) {
    showModal('NEED CREW', 'Building ' + fac.name + ' also requires ' + fmtCrewReq(crewReq) + '. They\'ll be consumed when you build.', [{label:'Back'}]);
    return;
  }
  G.cash -= cost;
  consumeCrewReq(crewReq);
  G.facilities[facId] = { level: 1, pending: 0, lastTickAt: Date.now() };
  var crewMsg = crewReq ? ' (and ' + fmtCrewReq(crewReq) + ')' : '';
  addLog('Built ' + fac.name + ' for ' + fmt(cost) + crewMsg + '.');
  checkMissions();
  save(); updateBar(); render();
}

function upgradeFacility(facId) {
  var fac = FACILITIES.find(function(f){ return f.id === facId; });
  var st = G.facilities && G.facilities[facId];
  if (!fac || !st) return;
  if (st.level >= 13) return;
  // Accrue any pending units up to now so the upgrade-time boundary is clean.
  tickFacilities();
  var cost = facilityNextCost(fac, st);
  if (cost == null) return;
  if (G.cash < cost) {
    showModal('BROKE', 'Upgrading costs ' + fmt(cost) + '. You\'re short.', [{label:'Back'}]);
    return;
  }
  var crewReq = facilityNextCrewReq(fac, st);
  if (!hasCrewFor(crewReq)) {
    showModal('NEED CREW', 'This upgrade also requires ' + fmtCrewReq(crewReq) + '. They\'ll be consumed permanently — must be paid in full.', [{label:'Back'}]);
    return;
  }
  G.cash -= cost;
  consumeCrewReq(crewReq);
  st.level += 1;
  st.lastTickAt = Date.now();
  var crewMsg = crewReq ? ' (and ' + fmtCrewReq(crewReq) + ')' : '';
  addLog('Upgraded ' + fac.name + ' to level ' + st.level + ' for ' + fmt(cost) + crewMsg + '.');
  checkMissions();
  save(); updateBar(); render();
}

function collectFacility(facId) {
  var fac = FACILITIES.find(function(f){ return f.id === facId; });
  var st = G.facilities && G.facilities[facId];
  if (!fac || !st) return;
  tickFacilities();
  var whole = Math.floor(st.pending || 0);
  if (whole <= 0) return;
  st.pending -= whole;
  G.dope[fac.drug] = (G.dope[fac.drug] || 0) + whole;
  addLog('Collected ' + whole + ' ' + (DRUGS.find(function(d){return d.id===fac.drug;})||{}).name + ' from ' + fac.name + '.');
  save(); updateBar(); render();
}

function collectAllFacilities() {
  if (!G.facilities) return;
  tickFacilities();
  var totals = {};
  FACILITIES.forEach(function(fac) {
    var st = G.facilities[fac.id];
    if (!st) return;
    var whole = Math.floor(st.pending || 0);
    if (whole <= 0) return;
    st.pending -= whole;
    G.dope[fac.drug] = (G.dope[fac.drug] || 0) + whole;
    totals[fac.drug] = (totals[fac.drug] || 0) + whole;
  });
  var parts = Object.keys(totals).map(function(d) {
    var name = (DRUGS.find(function(x){return x.id===d;})||{}).name || d;
    return totals[d] + ' ' + name;
  });
  if (parts.length) addLog('Collected from facilities: ' + parts.join(', ') + '.');
  save(); updateBar(); render();
}

// ═══════════════════════════════════════════════════════════════════
// PROJECTS — helpers, build, perks, ticks
// ═══════════════════════════════════════════════════════════════════
// Strict cross-project gating: the next slot to build is determined purely by
// the lowest tier across all five projects (the "tier floor"). Within the same
// tier, projects unlock in declared order: p1 → p2 → p3 → p4 → p5.
// See PROJECTS in data/config.js for the design rationale.
function projectTier(pid) {
  return (G.projects && G.projects[pid]) || 0;
}
function projectHas(pid, tierNum) {
  return projectTier(pid) >= tierNum;
}
function projectDef(pid) {
  return PROJECTS.find(function(p){ return p.id === pid; });
}
// Returns the next {pid, tierIdx} slot that is buildable right now (or null
// if every project is at max). The strict order is: all T1s before any T2,
// all T2s before any T3, and within a tier p1→p2→p3→p4→p5.
function projectNextSlot() {
  if (!G || !G.projects) return null;
  for (var t = 0; t < 3; t++) {
    for (var i = 0; i < PROJECTS.length; i++) {
      var p = PROJECTS[i];
      if ((G.projects[p.id] || 0) <= t) return { pid: p.id, tierIdx: t };
    }
  }
  return null; // everything maxed
}
// Is this exact (pid, tierIdx) slot the *current* one the player may build?
function projectSlotIsNext(pid, tierIdx) {
  var next = projectNextSlot();
  return !!(next && next.pid === pid && next.tierIdx === tierIdx);
}

// Capacity helpers ─ pulled from the highest-built tier's metadata.
function vaultCap() {
  var t = projectTier('p1');
  if (t <= 0) return 0;
  var def = projectDef('p1');
  return (def && def.tiers[t-1] && def.tiers[t-1].vaultCap) || 0;
}
function bankCap() {
  var t = projectTier('p2');
  if (t <= 0) return 0;
  var def = projectDef('p2');
  return (def && def.tiers[t-1] && def.tiers[t-1].bankCap) || 0;
}
function vaultHeld() {
  if (!G.vault) return 0;
  return Object.keys(G.vault).reduce(function(a, k){ return a + (G.vault[k] || 0); }, 0);
}

// Influence contributed by built projects (P4T1 chunk + P4T3 trickle pool).
// This rides in the PROTECTED layer of totalInfluence(): never erodes.
function projectInfluence() {
  var inf = 0;
  var p4 = projectDef('p4');
  if (p4 && G.projects) {
    var t = projectTier('p4');
    if (t >= 1) inf += (p4.tiers[0].bonusInfluence || 0);
  }
  // P4T3 trickle pool — accumulated into G.projectInfBank by tickProjects()
  inf += Math.floor(G.projectInfBank || 0);
  return inf;
}

// Multipliers from P5 (Counsel) — apply to bust/IRS/bail/escape/heat code paths.
function counselBustMult()     { var t = projectTier('p5'); if (t<=0) return 1; return projectDef('p5').tiers[t-1].bustMult || 1; }
function counselIrsMult()      { var t = projectTier('p5'); if (t<=0) return 1; return projectDef('p5').tiers[t-1].irsMult || 1; }
function counselBailMult()     { var t = projectTier('p5'); if (t<=0) return 1; return projectDef('p5').tiers[t-1].bailMult || 1; }
function counselEscapeMult()   { var t = projectTier('p5'); if (t<=0) return 1; return projectDef('p5').tiers[t-1].escapeMult || 1; }
function counselHeatDecayMult(){ var t = projectTier('p5'); if (t<=0) return 1; return projectDef('p5').tiers[t-1].heatDecayMult || 1; }

// P4T2: casualty reduction multiplier on jobs and fights.
function familyCasualtyMult() {
  var t = projectTier('p4');
  if (t < 2) return 1;
  var red = projectDef('p4').tiers[1].casualtyReduction || 0;
  return Math.max(0, 1 - red);
}

// True when transactions in Deal should route through the Bank (toggle + unlock).
function bankRouteActive() {
  return !!G.bankRouteEnabled && projectHas('p3', 2) && projectHas('p2', 1);
}
// True when the header should merge cash + bank into a single display.
function bankWalletMerged() {
  return projectHas('p3', 3) && projectHas('p2', 3);
}

// ── BUILD A PROJECT TIER ─────────────────────────────────────────────
// Checks the strict-order gate, level gate, and full payment requirements
// (cash, items, crew, dope). Everything is consumed atomically on success.
function projectMissingReqs(pid, tierIdx) {
  var def = projectDef(pid);
  if (!def) return ['Unknown project'];
  var tier = def.tiers[tierIdx];
  if (!tier) return ['Unknown tier'];
  var miss = [];
  if ((G.level || 1) < (tier.unlockLvl || 1)) miss.push('Lvl ' + tier.unlockLvl + ' required');
  if (G.cash < (tier.cost.cash || 0)) miss.push('Need ' + fmt((tier.cost.cash||0) - G.cash) + ' more cash');
  Object.keys(tier.cost.items || {}).forEach(function(id){
    var need = tier.cost.items[id]; var have = (G.inv && G.inv[id]) || 0;
    if (have < need) {
      var nm = (ITEMS.find(function(it){return it.id===id;})||{name:id}).name;
      miss.push('Need ' + (need - have) + ' more ' + nm);
    }
  });
  Object.keys(tier.cost.crew || {}).forEach(function(ct){
    var need = tier.cost.crew[ct]; var have = (G.crewRoster && G.crewRoster[ct]) || 0;
    if (have < need) {
      var nm = (CREW_TYPES.find(function(c){return c.id===ct;})||{name:ct}).name;
      miss.push('Need ' + (need - have) + ' more ' + nm);
    }
  });
  Object.keys(tier.cost.dope || {}).forEach(function(d){
    var need = tier.cost.dope[d]; var have = (G.dope && G.dope[d]) || 0;
    if (have < need) {
      var nm = (DRUGS.find(function(x){return x.id===d;})||{name:d}).name;
      miss.push('Need ' + (need - have) + ' more ' + nm);
    }
  });
  return miss;
}

function projectBuild(pid, tierIdx) {
  var def = projectDef(pid);
  if (!def) return;
  var tier = def.tiers[tierIdx];
  if (!tier) return;
  // Must be the immediate-next slot in the strict order.
  if (!projectSlotIsNext(pid, tierIdx)) {
    showModal('NOT YET', 'Projects unlock in strict order — every project must reach the previous tier before this one becomes available.', [{label:'Back', cls:'p'}]);
    return;
  }
  var miss = projectMissingReqs(pid, tierIdx);
  if (miss.length) {
    showModal('NOT READY', def.name + ' — ' + tier.name + ':\n\n• ' + miss.join('\n• ') + '\n\nEverything must be paid at once.', [{label:'Back', cls:'d'}]);
    return;
  }
  // Pay everything.
  G.cash -= (tier.cost.cash || 0);
  Object.keys(tier.cost.items || {}).forEach(function(id){
    G.inv[id] = (G.inv[id] || 0) - tier.cost.items[id];
    if (G.inv[id] <= 0) delete G.inv[id];
  });
  Object.keys(tier.cost.crew || {}).forEach(function(ct){
    var n = tier.cost.crew[ct];
    G.crewRoster[ct] = (G.crewRoster[ct] || 0) - n;
    if (G.crewRoster[ct] <= 0) delete G.crewRoster[ct];
    G.crew = Math.max(0, (G.crew || 0) - n);
  });
  Object.keys(tier.cost.dope || {}).forEach(function(d){
    G.dope[d] = (G.dope[d] || 0) - tier.cost.dope[d];
    if (G.dope[d] <= 0) delete G.dope[d];
  });
  // Commit the new tier.
  G.projects[pid] = tierIdx + 1;
  addLog('Built ' + def.name + ' — ' + tier.name + '. ' + tier.perk);
  showModal('★ ' + def.name.toUpperCase() + ' — ' + tier.name.toUpperCase(), tier.flavor + '\n\nPerk: ' + tier.perk, [{label:'Empire Grows', cls:'p'}]);
  checkMissions && checkMissions();
  save(); updateBar(); render();
}

// ── VAULT / BANK INTERACTIONS ────────────────────────────────────────
function vaultDeposit(drugId, qty) {
  qty = Math.max(0, Math.floor(qty || 0));
  if (qty <= 0) return;
  var have = G.dope[drugId] || 0;
  if (qty > have) qty = have;
  var space = vaultCap() - vaultHeld();
  if (qty > space) qty = Math.max(0, space);
  if (qty <= 0) return;
  G.dope[drugId] = have - qty;
  if (G.dope[drugId] <= 0) delete G.dope[drugId];
  G.vault[drugId] = (G.vault[drugId] || 0) + qty;
  addLog('Vaulted ' + qty + ' ' + ((DRUGS.find(function(d){return d.id===drugId;})||{}).name || drugId) + '.');
  save(); updateBar(); render();
}
function vaultWithdraw(drugId, qty) {
  qty = Math.max(0, Math.floor(qty || 0));
  if (qty <= 0) return;
  var have = G.vault[drugId] || 0;
  if (qty > have) qty = have;
  var pocketSpace = totalStorage() - dopeHeld();
  if (qty > pocketSpace) qty = Math.max(0, pocketSpace);
  if (qty <= 0) return;
  G.vault[drugId] = have - qty;
  if (G.vault[drugId] <= 0) delete G.vault[drugId];
  G.dope[drugId] = (G.dope[drugId] || 0) + qty;
  addLog('Withdrew ' + qty + ' ' + ((DRUGS.find(function(d){return d.id===drugId;})||{}).name || drugId) + ' from vault.');
  save(); updateBar(); render();
}
function bankDeposit(amt) {
  amt = Math.max(0, Math.floor(amt || 0));
  if (amt <= 0) return;
  if (amt > G.cash) amt = G.cash;
  var space = bankCap() - (G.bank || 0);
  if (amt > space) amt = Math.max(0, space);
  if (amt <= 0) return;
  G.cash -= amt;
  G.bank = (G.bank || 0) + amt;
  addLog('Banked ' + fmt(amt) + '.');
  save(); updateBar(); render();
}
function bankWithdraw(amt) {
  amt = Math.max(0, Math.floor(amt || 0));
  if (amt <= 0) return;
  if (amt > (G.bank || 0)) amt = G.bank || 0;
  if (amt <= 0) return;
  G.bank -= amt;
  G.cash += amt;
  addLog('Withdrew ' + fmt(amt) + ' from bank.');
  save(); updateBar(); render();
}

// ── BUNKER CREW (P1T3 auto-sell fuel) ────────────────────────────────
function bunkerCrewTotal() {
  if (!G.bunkerCrew) return 0;
  return Object.keys(G.bunkerCrew).reduce(function(a,k){ return a + (G.bunkerCrew[k]||0); }, 0);
}
function bunkerLoad(crewId, qty) {
  qty = Math.max(0, Math.floor(qty || 0));
  if (qty <= 0) return;
  var have = (G.crewRoster && G.crewRoster[crewId]) || 0;
  if (qty > have) qty = have;
  if (qty <= 0) return;
  G.crewRoster[crewId] = have - qty;
  if (G.crewRoster[crewId] <= 0) delete G.crewRoster[crewId];
  G.crew = Math.max(0, (G.crew || 0) - qty);
  G.bunkerCrew[crewId] = (G.bunkerCrew[crewId] || 0) + qty;
  addLog('Loaded ' + qty + ' ' + ((CREW_TYPES.find(function(c){return c.id===crewId;})||{name:crewId}).name) + ' into the Bunker.');
  save(); updateBar(); render();
}
function bunkerUnload(crewId, qty) {
  qty = Math.max(0, Math.floor(qty || 0));
  if (qty <= 0) return;
  var have = (G.bunkerCrew && G.bunkerCrew[crewId]) || 0;
  if (qty > have) qty = have;
  if (qty <= 0) return;
  // Respect crew cap on the way out.
  var roomInRoster = Math.max(0, crewCap() - (G.crew || 0));
  if (qty > roomInRoster) qty = roomInRoster;
  if (qty <= 0) { showModal('CREW FULL', 'Your roster is at capacity. Raise influence to grow it.', [{label:'OK'}]); return; }
  G.bunkerCrew[crewId] = have - qty;
  if (G.bunkerCrew[crewId] <= 0) delete G.bunkerCrew[crewId];
  G.crewRoster[crewId] = (G.crewRoster[crewId] || 0) + qty;
  G.crew = (G.crew || 0) + qty;
  addLog('Pulled ' + qty + ' ' + ((CREW_TYPES.find(function(c){return c.id===crewId;})||{name:crewId}).name) + ' back from the Bunker.');
  save(); updateBar(); render();
}

// ── PROJECT TICK ── auto-flow (P3T1), inf trickle (P4T3), auto-sell (P1T3)
// Called from passiveDecay() and on every tab open via render().
function tickProjects() {
  if (!G || !G.projects) return;
  var now = Date.now();

  // P3T1 — facility output streams straight into the Vault as it produces.
  // Implementation: after tickFacilities() has accrued .pending, drain whole
  // units into the vault up to remaining capacity.
  if (projectHas('p3', 1) && projectHas('p1', 1) && G.facilities) {
    var spaceLeft = vaultCap() - vaultHeld();
    if (spaceLeft > 0) {
      FACILITIES.forEach(function(fac){
        var st = G.facilities[fac.id];
        if (!st) return;
        var whole = Math.floor(st.pending || 0);
        if (whole <= 0) return;
        if (whole > spaceLeft) whole = spaceLeft;
        st.pending -= whole;
        G.vault[fac.drug] = (G.vault[fac.drug] || 0) + whole;
        spaceLeft -= whole;
        if (spaceLeft <= 0) return;
      });
    }
  }

  // P4T3 — slow protected-influence trickle.
  if (projectHas('p4', 3)) {
    var rate = projectDef('p4').tiers[2].infTrickleRate || 0; // per hour
    var dh = (now - (G.lastFamilyTrickleAt || now)) / 3600000;
    if (dh > 0 && rate > 0) {
      G.projectInfBank = (G.projectInfBank || 0) + rate * dh;
      G.lastFamilyTrickleAt = now;
    }
  } else {
    G.lastFamilyTrickleAt = now;
  }

  // P1T3 — auto-sell from the vault at current city prices. Consumes 1 crew
  // unit per AUTOSELL_PER_CREW units sold; pauses when bunker is empty.
  if (projectHas('p1', 3) && projectHas('p3', 1)) {
    var dh2 = (now - (G.lastAutoSellAt || now)) / 3600000;
    if (dh2 > 0) {
      var perHour = 80;                       // units of dope sold per hour at full crew
      var unitsBudget = Math.floor(perHour * dh2);
      var crewAvail = bunkerCrewTotal();
      var unitsPerCrew = 60;                  // each crew consumed sells ~60 units before tiring
      var maxByCrew = crewAvail * unitsPerCrew;
      if (unitsBudget > maxByCrew) unitsBudget = maxByCrew;
      if (unitsBudget > 0) {
        var totalProceeds = 0, totalSold = 0;
        DRUGS.forEach(function(d){
          if (unitsBudget <= 0) return;
          var have = G.vault[d.id] || 0;
          if (have <= 0) return;
          var sell = Math.min(have, unitsBudget);
          var price = priceWithDemand ? priceWithDemand(d.id, G.country, G.city) : ((G.prices[G.country] && G.prices[G.country][G.city] && G.prices[G.country][G.city][d.id]) || d.base);
          G.vault[d.id] = have - sell;
          if (G.vault[d.id] <= 0) delete G.vault[d.id];
          totalProceeds += sell * price;
          totalSold += sell;
          unitsBudget -= sell;
        });
        if (totalSold > 0) {
          // Consume bunker crew (cheapest tier first, mirroring loseCrewN style).
          var crewToBurn = Math.ceil(totalSold / unitsPerCrew);
          CREW_TYPES.slice().forEach(function(ct){
            if (crewToBurn <= 0) return;
            var h = G.bunkerCrew[ct.id] || 0;
            if (h <= 0) return;
            var take = Math.min(h, crewToBurn);
            G.bunkerCrew[ct.id] = h - take;
            crewToBurn -= take;
          });
          // Proceeds go to bank if Convoy T3 + Books T3 (header merge), else cash.
          if (bankWalletMerged() && bankCap() > 0) {
            var space = bankCap() - (G.bank || 0);
            var toBank = Math.min(space, totalProceeds);
            G.bank = (G.bank || 0) + toBank;
            G.cash += (totalProceeds - toBank);
          } else {
            G.cash += totalProceeds;
          }
          addLog('Mountain Bunker auto-sold ' + totalSold + ' units for ' + fmt(totalProceeds) + '.');
        }
      }
      G.lastAutoSellAt = now;
    }
  } else {
    G.lastAutoSellAt = now;
  }
}

// Power-curve demand impact — nearly invisible at small qty, brutal at large qty.
// Uses qty^1.8 so the relationship is strongly superlinear:
//   trading 2× the threshold causes ~3.5× the impact (not 2×)
//   trading 5× the threshold causes ~20× the impact
//
// Threshold is calibrated per drug by rarity (base price proxy):
//   Weed    base $150  → threshold ~4000 units  (very forgiving)
//   Cocaine base $600  → threshold ~1000 units
//   Opium   base $400  → threshold ~1500 units
//   E/X     base $300  → threshold ~2000 units
//   Acid    base $225  → threshold ~2700 units
//   Speed   base $250  → threshold ~2400 units
//
// At threshold qty: ~3% market move (barely visible)
// At 2× threshold:  ~10% move
// At 4× threshold:  ~32% move — late-game whale territory
function demandDeltaForQty(drugId, qty, countryId) {
  if (!qty || qty <= 0) return 0;
  var drug = DRUGS.find(function(d){ return d.id === drugId; });
  var basePrice = drug ? drug.base : 300;
  // ±25% is the absolute ceiling/floor for price deviation, and it takes a
  // genuinely massive ~100,000-unit trade to reach it. The curve is anchored so
  // 100k units hits the cap (slight per-drug tilt: pricier, scarcer drugs feel
  // it marginally sooner). At that anchor: ~10k units ≈ 0.7%, ~25k ≈ 3%,
  // ~50k ≈ 9% — anything short of a whale-sized dump barely moves the market.
  var ref = 100000 * Math.pow(300 / basePrice, 0.18); // weed→~113k, cocaine→~88k
  var norm = Math.pow(qty / ref, 1.5);
  return Math.min(norm * 0.25, 0.25);
}

function priceWithDemand(drugId, countryId, city) {
  var co = COUNTRIES.find(function(c){ return c.id === countryId; });
  if (!co) return 0;
  var idx = co.cities.indexOf(city);
  var base = calcPrice(drugId, countryId, idx >= 0 ? idx : 0);
  // Apply demand pressure to the stored price rather than recalculating
  // so the displayed price matches what was used at buy time
  var stored = (G.prices[countryId] && G.prices[countryId][city]) ? G.prices[countryId][city][drugId] || base : base;
  var pressure = getDemandPressure(countryId, city, drugId);
  return Math.max(1, Math.round(stored * (1 + pressure)));
}

function buildBuyoffs() {
  var o = {status:{}, cost:{}};
  // Fixed prices per city — $450M to $900M, deterministic
  var FIXED_COSTS = {
    'New York':500000000, 'Los Angeles':600000000, 'Chicago':550000000,
    'Tokyo':750000000,    'Osaka':650000000,        'Kyoto':700000000,
    'Amsterdam':480000000,'Rotterdam':520000000,    'The Hague':560000000,
    'Cairo':450000000,    'Alexandria':490000000,   'Luxor':470000000,
    'Mumbai':510000000,   'Delhi':540000000,        'Kolkata':480000000,
    'Caracas':460000000,  'Maracaibo':490000000,    'Valencia':500000000
  };
  COUNTRIES.forEach(function(co) {
    co.cities.forEach(function(city) {
      o.status[city] = false;
      o.cost[city] = FIXED_COSTS[city] || 500000000;
    });
  });
  return o;
}

function mkMissionProgress() {
  return {m0:0,m1:0,m2:0,m3:0,m4:new Set(['usa']),m5:0,m6:0,m7:0,m8:0,m9:0,m10:0,
          m11:0,m12:0,m13:0,m14:0,m15:0,m16:0,m17:new Set(['usa']),m18:0,m19:0,m20:0,m21:0,m22:0,m23:0,m24:0,m25:0};
}

function newGame(name) {
  return {
    name: name,
    cash: 5000, xp: 0, level: 1, xpNext: 1000,
    skillPoints: 0,                                  // unspent points available to allocate
    skills: { strength: 0, toughness: 0, charisma: 0, swag: 0 }, // points permanently invested per skill
    skillsGranted: 0,                                // total points ever granted (for migration/audit)
    country: 'usa', city: 'New York',
    dope: {},
    inv: {},
    crew: 0,
    crewRoster: {},
    prices: buildPrices(),
    buyoffs: buildBuyoffs(),
    deals: 0, streak: 0,
    mp: mkMissionProgress(),
    done: [],
    pending: [],
    wins: 0,
    jobCooldowns: {},
    jobsDone: [],
    jobFailStreak: {},
    jobAttempts: {},
    fightProgress: {},   // countryId -> stages cleared (0-3); 3 = boss beaten, path locked
    fightCooldowns: {},  // 'countryId:stageIndex' -> timestamp until winnable again (stages 1-2)
    cartel: null,
    log: [],
    raidCount: 0,
    raidCooldown: 0,
    demandPressure: {},
    countryHeat: {},
    interpolHeat: 0,
    infPenalty: 0,
    baseInf: 0,                                      // earned losable influence from jobs/missions
    lastHeatDecay: Date.now(),
    lastPassiveDecay: Date.now(),
    facilities: {},                                  // facId -> { level: 1-13, pending: float units, lastTickAt: ms }
    // ── PROJECTS ── empire macro-upgrades with per-tier perks (see PROJECTS in data/config.js).
    projects: { p1:0, p2:0, p3:0, p4:0, p5:0 },      // current tier built per project (0 = none)
    vault: {},                                       // drugId -> protected units (immune to seizure)
    bank: 0,                                         // protected cash (immune to IRS/bust/escape)
    bunkerCrew: { thug:0, dealer:0, soldier:0, hitman:0, captain:0, underboss:0 }, // crew on staff for vault auto-sell
    bankRouteEnabled: false,                         // toggle: route Deal transactions through bank (P3T2+)
    lastFamilyTrickleAt: Date.now(),                 // P4T3 influence trickle timer
    lastAutoSellAt: Date.now()                       // P1T3 auto-sell timer
  };
}

// ═══════════════════════════════════════════════════════════════════
// SAVE / LOAD
// ═══════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════
// CONFLICT ESCAPE DETECTION
// ═══════════════════════════════════════════════════════════════════
var CONFLICT_KEY = 'dw3_conflict';

function setConflict(type, meta) {
  try {
    localStorage.setItem(CONFLICT_KEY, JSON.stringify({type: type, meta: meta || {}}));
  } catch(e) {}
}

function clearConflict() {
  try { localStorage.removeItem(CONFLICT_KEY); } catch(e) {}
}

function checkEscapedConflict() {
  var raw;
  try { raw = localStorage.getItem(CONFLICT_KEY); } catch(e) { return; }
  if (!raw) return;
  var conflict;
  try { conflict = JSON.parse(raw); } catch(e) { clearConflict(); return; }
  clearConflict();

  var type = conflict.type;
  var msgs = [];

  // Counsel T3 softens escape penalties.
  var escMult = (typeof counselEscapeMult === 'function') ? counselEscapeMult() : 1;

  // ── Apply maximum penalties based on conflict type ──
  // NOTE: G.vault and G.bank are PROTECTED by the Vault (P1) and Books (P2)
  // projects and never touched here. Only G.dope, G.inv and G.cash are at risk.
  if (type === 'police_bust' || type === 'border' || type === 'interpol') {
    // Full jail: lose all dope, all regular inv, 50% cash fine (× escMult)
    var fine = Math.round(G.cash * 0.50 * escMult);
    G.dope = {};
    wipeInv();
    G.cash = Math.max(0, G.cash - fine);
    G.streak = 0;
    msgs.push('Everything was seized — all product and regular assets gone.');
    msgs.push('A ' + fmt(fine) + ' emergency fine was levied on top.');
  } else if (type === 'irs') {
    // Full audit: 80% cash (× escMult)
    var seized = Math.round(G.cash * 0.80 * escMult);
    G.cash = Math.max(0, G.cash - seized);
    msgs.push('The IRS ran a full unrestricted audit. ' + fmt(seized) + ' frozen and seized.');
  } else if (type === 'fight' || type === 'heat_fight') {
    // Max fight loss: 40% cash, all dope
    var cashLost = Math.round(G.cash * 0.40 * escMult);
    G.cash = Math.max(0, G.cash - cashLost);
    G.dope = {};
    msgs.push('They caught you off guard and took everything. Lost ' + fmt(cashLost) + ' and all product.');
  } else if (type === 'raid') {
    // Seize ALL storage units and all dope
    ITEMS.filter(function(it){ return it.cat === 'storage'; }).forEach(function(it){
      delete G.inv[it.id];
    });
    G.dope = {};
    msgs.push('Every storage facility was seized and fully stripped.');
  }

  // ── Crew / influence destruction: 60-90% of crew gone ──
  if (G.crew > 0) {
    var crewLossPct = 0.60 + Math.random() * 0.30; // 60-90%
    var crewLost = Math.max(1, Math.round(G.crew * crewLossPct));
    crewLost = Math.min(crewLost, G.crew);
    loseCrewN(crewLost);
    msgs.push('Your crew scattered — ' + crewLost + ' members gone, loyalty destroyed.');
  }

  // ── Influence penalty: heavy infPenalty ──
  var infHit = 200 + G.level * 20;
  G.infPenalty = (G.infPenalty || 0) + infHit;
  msgs.push('Word spread fast. Your influence collapsed (-' + infHit + ' effective influence).');

  // ── Heat spike everywhere ──
  if (G.countryHeat) {
    Object.keys(G.countryHeat).forEach(function(k){
      G.countryHeat[k] = Math.min(100, (G.countryHeat[k]||0) + 40);
    });
  }

  addLog('ESCAPE PENALTY [' + type + ']: ' + msgs.join(' '));
  save();
  updateBar();

  var typeLabels = {
    police_bust: 'A POLICE BUST',
    border:      'A BORDER INSPECTION',
    interpol:    'AN INTERPOL OPERATION',
    irs:         'AN IRS AUDIT',
    fight:       'A STREET FIGHT',
    heat_fight:  'A FACTION CONFRONTATION',
    raid:        'A FACILITY RAID'
  };
  var label = typeLabels[type] || 'A CONFLICT';

  showModal(
    '🐀 YOU WEASELED OUT',
    'You tried to dodge ' + label + ' by going dark. The streets noticed. The consequences came anyway — and then some.\n\n' + msgs.join(' '),
    [{label: 'Take What You Deserve', cls: 'd'}]
  );
}

function save() {
  if (!G) return;
  try {
    var s = JSON.parse(JSON.stringify(G));
    s.mp.m4 = Array.from(G.mp.m4 instanceof Set ? G.mp.m4 : new Set(G.mp.m4||[]));
    s.mp.m17 = Array.from(G.mp.m17 instanceof Set ? G.mp.m17 : new Set(G.mp.m17||[]));
    s.countryHeat = G.countryHeat||{};
    s.interpolHeat = G.interpolHeat||0;
    s.lastHeatDecay = G.lastHeatDecay||Date.now();
    s.lastPassiveDecay = G.lastPassiveDecay||Date.now();
    s.honestShifts = G.honestShifts||0;
    s.honestSpam = G.honestSpam||[];
    s.infPenalty = G.infPenalty||0;
    s.baseInf = G.baseInf||0;
    s.pending = G.pending||[];
    s.wins = G.wins||0;
    s.jobCooldowns = G.jobCooldowns||{};
    s.demandPressure = G.demandPressure||{};
    s.projects = G.projects || { p1:0, p2:0, p3:0, p4:0, p5:0 };
    s.vault = G.vault || {};
    s.bank = G.bank || 0;
    s.bunkerCrew = G.bunkerCrew || { thug:0, dealer:0, soldier:0, hitman:0, captain:0, underboss:0 };
    s.bankRouteEnabled = !!G.bankRouteEnabled;
    s.lastFamilyTrickleAt = G.lastFamilyTrickleAt || Date.now();
    s.lastAutoSellAt = G.lastAutoSellAt || Date.now();
    localStorage.setItem('dw3', JSON.stringify(s));
  } catch(e) {}
}

function loadSave() {
  try {
    var raw = localStorage.getItem('dw3');
    if (!raw) return null;
    var s = JSON.parse(raw);
    s.mp = s.mp || mkMissionProgress();
    s.mp.m4 = new Set(Array.isArray(s.mp.m4) ? s.mp.m4 : ['usa']);
    s.mp.m17 = new Set(Array.isArray(s.mp.m17) ? s.mp.m17 : ['usa']);
    if (!s.buyoffs) s.buyoffs = buildBuyoffs();
    // Always rebuild costs from current formula (preserves which cities are bought off)
    var freshBuyoffs = buildBuyoffs();
    Object.keys(freshBuyoffs.cost).forEach(function(city) {
      s.buyoffs.cost[city] = freshBuyoffs.cost[city];
    });
    if (!s.done) s.done = [];
    if (!s.pending) s.pending = [];
    if (!s.wins) s.wins = 0;
    if (!s.jobCooldowns) s.jobCooldowns = {};
    // Unique-item jobs are once-per-player. Migrate old saves: if the player
    // already owns the trophy item a job awards, that job is considered done
    // (locked). New completions get pushed to jobsDone in doRunJob.
    if (!s.jobsDone) {
      s.jobsDone = [];
      s.inv = s.inv || {};
      JOBS.forEach(function(j) {
        if (j.reward && j.reward.item && (s.inv[j.reward.item] || 0) > 0) {
          if (s.jobsDone.indexOf(j.id) < 0) s.jobsDone.push(j.id);
        }
      });
    }
    if (!s.jobFailStreak) s.jobFailStreak = {};
    if (!s.jobAttempts) s.jobAttempts = {};
    if (!Array.isArray(s.honestSpam)) s.honestSpam = [];
    if (typeof s.baseInf !== 'number') s.baseInf = 0;
    if (!s.fightProgress) s.fightProgress = {};
    if (!s.fightCooldowns) s.fightCooldowns = {};
    // RPG skills migration. Total points a player should have earned over their
    // life = (level - 1) * 5. Back-credit any not yet granted (covers old saves
    // and any missed level-ups) as unspent points. Old saves on the previous
    // 3-per-level rate get auto-topped-up to the new 5-per-level total here.
    if (!s.skills) s.skills = { strength: 0, toughness: 0, charisma: 0, swag: 0 };
    if (typeof s.skills.swag !== 'number') s.skills.swag = 0;
    if (typeof s.skillPoints !== 'number') s.skillPoints = 0;
    if (typeof s.skillsGranted !== 'number') s.skillsGranted = 0;
    var shouldHaveEarned = Math.max(0, (s.level - 1) * 5);
    if (s.skillsGranted < shouldHaveEarned) {
      var backlog = shouldHaveEarned - s.skillsGranted;
      s.skillPoints += backlog;
      s.skillsGranted = shouldHaveEarned;
    }
    if (!s.raidCount) s.raidCount = 0;
    if (!s.raidCooldown) s.raidCooldown = 0;
    if (!s.crewRoster) s.crewRoster = {};
    if (!s.demandPressure) s.demandPressure = {};
    if (!s.lastPassiveDecay) s.lastPassiveDecay = Date.now();
    if (!s.facilities) s.facilities = {};
    // ── PROJECTS migration ──
    if (!s.projects) s.projects = { p1:0, p2:0, p3:0, p4:0, p5:0 };
    ['p1','p2','p3','p4','p5'].forEach(function(pid){
      if (typeof s.projects[pid] !== 'number') s.projects[pid] = 0;
    });
    if (!s.vault) s.vault = {};
    if (typeof s.bank !== 'number') s.bank = 0;
    if (!s.bunkerCrew) s.bunkerCrew = { thug:0, dealer:0, soldier:0, hitman:0, captain:0, underboss:0 };
    ['thug','dealer','soldier','hitman','captain','underboss'].forEach(function(ct){
      if (typeof s.bunkerCrew[ct] !== 'number') s.bunkerCrew[ct] = 0;
    });
    if (typeof s.bankRouteEnabled !== 'boolean') s.bankRouteEnabled = false;
    if (typeof s.lastFamilyTrickleAt !== 'number') s.lastFamilyTrickleAt = Date.now();
    if (typeof s.lastAutoSellAt !== 'number') s.lastAutoSellAt = Date.now();
    return s;
  } catch(e) { return null; }
}

// ═══════════════════════════════════════════════════════════════════
// COMPUTED STATS
// ═══════════════════════════════════════════════════════════════════
// RPG skill bonuses (tiered conversions, composite — each skill feeds multiple stats):
//   Strength  : every 5 points  → +2 Attack,  +1 Defense
//   Toughness : every 5 points  → +1 Attack,  +2 Defense
//   Charisma  : every 3 points  → +1 Defense, +15 Influence
//   Swag      : every 3 points  → +45 Influence
// All four feed PROTECTED layers — none can be eroded by infPenalty.
function _skillPts(k) { return (G.skills && G.skills[k]) || 0; }
function _tier(k, per) { return Math.floor(_skillPts(k) / per); }

function skillsAttackBonus()    { return _tier('strength', 5) * 2 + _tier('toughness', 5) * 1; }
function skillsDefenseBonus()   { return _tier('strength', 5) * 1 + _tier('toughness', 5) * 2 + _tier('charisma', 3) * 1; }
function skillsInfluenceBonus() { return _tier('charisma', 3) * 15 + _tier('swag', 3) * 45; }

// Allocate one unspent skill point into a skill. Permanent — no respec.
function spendSkillPoint(skill) {
  if (!G.skills) G.skills = { strength: 0, toughness: 0, charisma: 0 };
  if ((G.skillPoints || 0) <= 0) return false;
  if (!(skill in G.skills)) return false;
  G.skillPoints--;
  G.skills[skill]++;
  return true;
}

function totalPower() {
  // Offensive stat: weapon atk + level bonus + crew (by type)
  var p = G.level * 1;
  // Sum actual power per crew type from roster
  CREW_TYPES.forEach(function(ct) {
    p += ((G.crewRoster && G.crewRoster[ct.id]) || 0) * ct.power;
  });
  // Fallback for old saves with no roster: use flat crew * 3
  if (!G.crewRoster || Object.keys(G.crewRoster).length === 0) p += G.crew * 3;
  CREW_TYPES.forEach(function(ct) { p += (G.inv[ct.id]||0) * ct.power; });
  ITEMS.forEach(function(it) { p += (G.inv[it.id]||0) * it.atk; });
  Object.keys(SPECIAL_ITEMS).forEach(function(id) { if(SPECIAL_ITEMS[id].atk) p += (G.inv[id]||0) * SPECIAL_ITEMS[id].atk; });
  p += skillsAttackBonus(); // RPG skill attack bonus (Strength + Toughness)
  return Math.max(1, p);
}

function totalAttack() {
  // Weapon/item attack contribution + skill bonus (for display)
  var atk = 0;
  ITEMS.forEach(function(it) { atk += (G.inv[it.id]||0) * it.atk; });
  Object.keys(SPECIAL_ITEMS).forEach(function(id) { if(SPECIAL_ITEMS[id].atk) atk += (G.inv[id]||0) * SPECIAL_ITEMS[id].atk; });
  atk += skillsAttackBonus();
  return atk;
}

function totalDefense() {
  // Defensive stat: armor/def items + skill bonus
  var def = G.level * 1;
  ITEMS.forEach(function(it) { def += (G.inv[it.id]||0) * it.def; });
  Object.keys(SPECIAL_ITEMS).forEach(function(id) { if(SPECIAL_ITEMS[id].def) def += (G.inv[id]||0) * SPECIAL_ITEMS[id].def; });
  def += skillsDefenseBonus(); // RPG skill defense bonus (Toughness + Strength + Charisma)
  return Math.max(0, def);
}

function trophyInfluence() {
  // Influence granted by unique earned trophies (SPECIAL_ITEMS).
  // This portion is PERMANENT — no penalty or confiscation can ever reduce it.
  var inf = 0;
  Object.keys(SPECIAL_ITEMS).forEach(function(id) { if(SPECIAL_ITEMS[id].inf) inf += (G.inv[id]||0) * SPECIAL_ITEMS[id].inf; });
  return inf;
}

function totalInfluence() {
  // Influence is split by erosion behaviour:
  //   PROTECTED (no penalty can reduce it): trophy items + Charisma skill +
  //     shop-item influence. These represent stature / sweat-equity / hardware
  //     and stay yours regardless of overreach.
  //   ERODABLE: only G.baseInf — flat inf rewards earned from jobs and missions.
  //     This is the ONE pool that infPenalty (from overreach) can deduct from.
  var protectedInf = 0;
  ITEMS.forEach(function(it) { if(it.inf) protectedInf += (G.inv[it.id]||0) * it.inf; });
  protectedInf += skillsInfluenceBonus(); // RPG Charisma + Swag - protected, never erodes
  protectedInf += trophyInfluence();      // unique trophies - protected
  protectedInf += projectInfluence();     // Project P4 (Family) - protected

  var erodable = Math.max(0, (G.baseInf || 0) - (G.infPenalty || 0));

  return protectedInf + erodable;
}

// Grant losable base influence (from a job or mission flat `inf` reward).
// Distinct from rare-item influence: this pool CAN be eroded by infPenalty.
function grantBaseInfluence(amt) {
  if (!amt) return;
  G.baseInf = (G.baseInf || 0) + amt;
}

function totalStorage() {
  var s = 100;
  ITEMS.forEach(function(it) { if(it.stor) s += (G.inv[it.id]||0) * it.stor; });
  return s;
}

function dopeHeld() {
  return Object.values(G.dope).reduce(function(a,b){return a+b;}, 0);
}

function crewCap() { return 1 + Math.floor(totalInfluence() / 300); }

function cityPrices(city) {
  var co = COUNTRIES.find(function(c){return c.cities.indexOf(city)>=0;});
  if (!co) return {};
  return (G.prices[co.id] && G.prices[co.id][city]) ? G.prices[co.id][city] : {};
}

// ═══════════════════════════════════════════════════════════════════
// XP / LEVEL
// ═══════════════════════════════════════════════════════════════════
function gainXP(amt) {
  G.xp += amt;
  while (G.xp >= G.xpNext) {
    G.xp -= G.xpNext;
    G.level++;
    G.xpNext = Math.round(G.xpNext * 1.4);
    // RPG: every level grants 5 skill points to allocate.
    G.skillPoints = (G.skillPoints || 0) + 5;
    G.skillsGranted = (G.skillsGranted || 0) + 5;
    showModal('LEVEL UP!', 'You reached Level ' + G.level + '. You earned 5 Skill Points \u2014 tap your Level in the top bar to spend them. New items may now be available in the store.', [{label:'Keep Going', cls:'p'}]);
  }
}

// ═══════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════
function fmt(n) { return '$' + Math.round(n).toLocaleString(); }
function fmtN(n) { return Math.round(n).toLocaleString(); }
function fmtShort(n) {
  if (n >= 1000000) return (n/1000000).toFixed(n%1000000===0?0:1)+'m';
  if (n >= 1000)    return (n/1000).toFixed(n%1000===0?0:1)+'k';
  return ''+Math.round(n);
}
// rewardIconsFights - 2x2 grid version used by the Fights page rival rows.
// Smaller icons (~28px) than the standard rewardIcons (40px), arranged in a
// fixed 2x2 layout so the boss row (XP/INF/Trophy, no cash) reads as the same
// visual weight as the dealer/supplier rows (XP/Cash/INF, no trophy). Missing
// cells stay empty so the grid keeps its shape. INF is rendered as a gold
// pixel-art star matching the XP star treatment.
function rewardIconsFights(reward) {
  var cell = function(inner, title) {
    // Encode newlines as &#10; so the title attribute renders multi-line on hover.
    var t = title ? ' data-tip="' + title.replace(/"/g, '&quot;').replace(/\n/g, '&#10;') + '"' : '';
    return '<div' + t + ' style="display:flex;flex-direction:column;align-items:center;gap:1px;min-height:38px">' + inner + '</div>';
  };
  var empty = '<div style="min-height:38px"></div>';
  // Uniform gold-bordered icon box. Used for every cell type so XP / Cash /
  // INF / Item read as visually consistent slots.
  var boxStyle = 'width:26px;height:26px;border:1px solid var(--gold);border-radius:3px;background:var(--bg3);display:flex;align-items:center;justify-content:center;overflow:hidden';

  // XP (top-left, always) - dedicated sprite in icon box.
  var xpCell = '<div style="' + boxStyle + '">' + getSprite('xp', 24) + '</div>'
             + '<span style="font-size:7px;color:var(--gold);font-weight:bold">' + fmtShort(reward.xp || 0) + '</span>';
  var xpTip = 'Experience Points\n+' + fmtN(reward.xp || 0) + ' XP on win';

  // Cash (top-right). Skipped when 0 (boss stages). Uses dedicated 'money' sprite.
  var cashCell = empty;
  if (reward.cash > 0) {
    var cashInner = '<div style="' + boxStyle + '">' + getSprite('money', 24) + '</div>'
                  + '<span style="font-size:7px;color:var(--gold3);font-weight:bold">' + fmtShort(reward.cash) + '</span>';
    cashCell = cell(cashInner, 'Cash Reward\n$' + fmtN(reward.cash) + ' on win');
  }

  // INF (bottom-left). Dedicated 'inf' sprite in icon box.
  var infCell = empty;
  if (reward.inf) {
    var infInner = '<div style="' + boxStyle + '">' + getSprite('inf', 24) + '</div>'
                 + '<span style="font-size:7px;color:var(--gold2);font-weight:bold">+' + reward.inf + '</span>';
    infCell = cell(infInner, 'Influence\n+' + reward.inf + ' on win\nRaises your crew cap');
  }

  // Trophy / item (bottom-right). Boss stages only.
  var itemCell = empty;
  if (reward.item) {
    var si = (typeof SPECIAL_ITEMS !== 'undefined') ? SPECIAL_ITEMS[reward.item] : null;
    var sp = getSprite(reward.item, 24);
    var iname = si ? si.name.split(' ').slice(0,2).join(' ') : reward.item;
    var itemInner = '<div style="' + boxStyle + '">' + (sp || '<span style="font-size:14px;color:var(--gold)">★</span>') + '</div>'
                  + '<span style="font-size:6px;color:var(--gold);font-weight:bold;text-align:center;line-height:1.05;max-width:38px;word-break:break-word">' + iname + '</span>';
    itemCell = '<div style="display:flex;flex-direction:column;align-items:center;gap:1px;min-height:38px" data-tip="' + itemTooltip(reward.item).replace(/"/g, '&quot;').replace(/\n/g, '&#10;') + '">' + itemInner + '</div>';
  }

  return ''
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;min-width:74px;align-content:center">'
    +   cell(xpCell, xpTip) + cashCell + infCell + itemCell
    + '</div>';
}

function rewardIcons(reward) {
  // Encode quotes and newlines for the title attribute so tooltips render multi-line.
  var _esc = function(s) { return String(s).replace(/"/g, '&quot;').replace(/\n/g, '&#10;'); };
  // Uniform gold-bordered icon box at 40px (matches the trophy / item cell).
  var boxStyle = 'width:40px;height:40px;border:1px solid var(--gold);border-radius:3px;background:var(--bg3);display:flex;align-items:center;justify-content:center;overflow:hidden';
  var col = '<div style="display:flex;flex-direction:column;align-items:center;gap:5px;min-width:56px">';
  // XP - dedicated sprite in icon box.
  col += '<div data-tip="' + _esc('Experience Points\n+' + fmtN(reward.xp || 0) + ' XP') + '" style="display:flex;flex-direction:column;align-items:center;gap:2px">';
  col += '<div style="' + boxStyle + '">' + getSprite('xp', 36) + '</div>';
  col += '<span style="font-size:9px;color:var(--gold);font-weight:bold">' + fmtShort(reward.xp) + '</span>';
  col += '</div>';
  // Cash - dedicated 'money' sprite (replaces the old 'fixer' stand-in).
  // Skipped when reward.cash is 0 so the reward column doesn't grow an empty slot.
  if (reward.cash > 0) {
    col += '<div data-tip="' + _esc('Cash Reward\n$' + fmtN(reward.cash)) + '" style="display:flex;flex-direction:column;align-items:center;gap:2px">';
    col += '<div style="' + boxStyle + '">' + getSprite('money', 36) + '</div>';
    col += '<span style="font-size:9px;color:var(--gold3);font-weight:bold">' + fmtShort(reward.cash) + '</span>';
    col += '</div>';
  }
  // Influence - dedicated 'inf' sprite in icon box.
  if (reward.inf) {
    col += '<div data-tip="' + _esc('Influence\n+' + reward.inf + '\nRaises your crew cap') + '" style="display:flex;flex-direction:column;align-items:center;gap:2px">';
    col += '<div style="' + boxStyle + '">' + getSprite('inf', 36) + '</div>';
    col += '<span style="font-size:9px;color:var(--gold2);font-weight:bold">+' + reward.inf + '</span>';
    col += '</div>';
  }
  // Rare item
  if (reward.item) {
    var si = SPECIAL_ITEMS[reward.item];
    var sp = getSprite(reward.item, 34);
    var iname = si ? si.name.split(' ').slice(0,2).join(' ') : reward.item;
    col += '<div style="display:flex;flex-direction:column;align-items:center;gap:2px" data-tip="' + itemTooltip(reward.item) + '">';
    col += '<div style="width:40px;height:40px;border:1px solid var(--gold);border-radius:3px;background:var(--bg3);display:flex;align-items:center;justify-content:center;overflow:hidden">';
    if (sp) col += sp;
    else col += '<span style="font-size:22px;color:var(--gold)">★</span>';
    col += '</div>';
    col += '<span style="font-size:8px;color:var(--gold);font-weight:bold;text-align:center;line-height:1.1;max-width:52px;word-break:break-word">' + iname + '</span>';
    col += '</div>';
  }
  col += '</div>';
  return col;
}

function addLog(msg) {
  G.log.unshift({msg:msg, deal:G.deals});
  if (G.log.length > 100) G.log.pop();
}

function updateBar() {
  document.getElementById('qN').textContent = G.name;
  document.getElementById('qL').textContent = G.level;
  var xpPctBar = Math.min(G.xp/G.xpNext*100,100);
  document.getElementById('qX').textContent = Math.round(xpPctBar)+'%';
  var xb = document.getElementById('qXBar');
  if(xb) xb.style.width = xpPctBar+'%';
  // Header cash: when both Convoy T3 and Books T3 are built, wallet and bank
  // are displayed as one fused total (Convoy makes funds move seamlessly).
  if (typeof bankWalletMerged === 'function' && bankWalletMerged()) {
    document.getElementById('qC').textContent = fmt(G.cash + (G.bank || 0));
  } else {
    document.getElementById('qC').textContent = fmt(G.cash);
  }
  document.getElementById('qP').textContent = fmtN(totalPower());
  var qd=document.getElementById('qDef'); if(qd) qd.textContent=fmtN(totalDefense());
  document.getElementById('qCr').textContent = G.crew+'/'+crewCap();
  document.getElementById('qLoc').textContent = G.city;
  // RPG: skill-point notification on the header Level/XP opener
  var sp = G.skillPoints || 0;
  var badge = document.getElementById('skillBadge');
  var opener = document.getElementById('skillsOpener');
  if (badge) {
    if (sp > 0) { badge.textContent = sp; badge.style.display = ''; }
    else { badge.style.display = 'none'; }
  }
  if (opener) {
    if (sp > 0) opener.classList.add('has-points');
    else opener.classList.remove('has-points');
  }
}

// ═══════════════════════════════════════════════════════════════════
// MODAL
// ═══════════════════════════════════════════════════════════════════
function openSettings() {
  document.getElementById('restartConfirm').style.display = 'none';
  document.getElementById('settingsWrap').classList.add('open');
}

function confirmRestart() {
  // Clear ALL game-related localStorage keys — nothing carries over
  try { localStorage.removeItem('dw3'); } catch(e) {}
  try { localStorage.removeItem('dw3_casino_ban'); } catch(e) {}
  try { localStorage.removeItem('dw3_conflict'); } catch(e) {}
  // Clear any other dw3_* keys
  try {
    Object.keys(localStorage).filter(function(k){ return k.indexOf('dw3') === 0; })
      .forEach(function(k){ localStorage.removeItem(k); });
  } catch(e) {}
  document.getElementById('settingsWrap').classList.remove('open');
  // Reset state and reload to start screen
  G = null;
  document.getElementById('tabs').style.display = 'none';
  document.getElementById('main').innerHTML =
    '<div id="startScreen" style="max-width:360px;margin:80px auto;text-align:center;padding:0 16px">' +
    '<div style="font-family:var(--fh);font-size:42px;font-weight:600;color:var(--gold3);letter-spacing:5px;margin-bottom:4px">DOPE WARS</div>' +
    '<div style="font-size:10px;color:var(--ink3);letter-spacing:5px;margin-bottom:32px">EMPIRE EDITION</div>' +
    '<div style="font-size:11px;color:var(--ink3);margin-bottom:6px;text-align:left">Your street name:</div>' +
    '<input type="text" id="startName" placeholder="Enter name..." maxlength="18" style="width:100%;margin-bottom:12px"/>' +
    '<button class="btn p" style="width:100%;padding:10px" onclick="initGame()">Run the Streets</button>' +
    '<div id="loadInfo" style="font-size:10px;color:var(--ink3);margin-top:12px"></div>' +
    '</div>';
}

function showModal(title, body, btns, opts) {
  // opts = {art, story, stats} for fight modals
  opts = opts || {};
  document.getElementById('mT').textContent = title;
  document.getElementById('mB').textContent = opts.story ? '' : body;
  document.getElementById('mB').style.display = opts.story ? 'none' : '';
  var artEl = document.getElementById('mArt');
  if (opts.art) { artEl.innerHTML = opts.art; artEl.style.display = ''; }
  else { artEl.innerHTML = ''; artEl.style.display = 'none'; }
  var storyEl = document.getElementById('mStory');
  if (opts.story) { storyEl.textContent = opts.story; storyEl.style.display = ''; }
  else { storyEl.textContent = ''; storyEl.style.display = 'none'; }
  var statsEl = document.getElementById('mStats');
  if (opts.stats) { statsEl.innerHTML = opts.stats; statsEl.style.display = ''; }
  else { statsEl.innerHTML = ''; statsEl.style.display = 'none'; }
  var bc = document.getElementById('mBtns');
  bc.innerHTML = '';
  btns.forEach(function(b) {
    var el = document.createElement('button');
    el.className = 'btn ' + (b.cls||'');
    el.textContent = b.label;
    el.onclick = function() {
      document.getElementById('mwrap').classList.remove('open');
      if (b.cb) b.cb();
      save();
      updateBar();
      render();
    };
    bc.appendChild(el);
  });
  document.getElementById('mwrap').classList.add('open');
}

// ═══════════════════════════════════════════════════════════════════
// POLICE / JAIL
// ═══════════════════════════════════════════════════════════════════
// Wipe regular inventory but preserve special/unique earned items
function wipeInv() {
  var preserved = {};
  Object.keys(SPECIAL_ITEMS).forEach(function(id) {
    if (G.inv[id]) preserved[id] = G.inv[id];
  });
  G.inv = preserved;
}

function goToJail() {
  clearConflict();
  G.dope = {};
  wipeInv();
  G.streak = 0;
  addLog('JAILED. Lost all dope and regular assets. Earned trophies, cash, crew, level, XP kept.');
  showModal('BEHIND BARS', 'You lost everything — dope, weapons, armor, vehicles, all assets. Your exclusively earned items survive confiscation. Your cash, crew, level and XP survive..', [{label:'Back on the Streets', cls:'p'}]);
}

// ═══════════════════════════════════════════════════════════════════
// JOB OVERREACH INTERACTION
// Mimics the cops/fights encounters. Triggered when a player hammers the
// same job too many times in a 24h window (handled in doRunJob). ALWAYS a
// loss — enemy power is defense × a fixed multiplier purely for flavor; the
// resolution is hard-coded. Two themed variations chosen by job.bustType:
//   'law' → jail (regular inventory wiped, trophies kept) + 90% funds as bail
//   'biz' → all crew killed + 99% funds taken
// ART NOTE: getFightArt('overreach_law' | 'overreach_biz') renders a
// placeholder until real artwork is dropped into the art layer for those
// scene IDs. Story/labels live here so they connect to the storyline.
// ═══════════════════════════════════════════════════════════════════
var OVERREACH_MULT = 3; // enemy power = player defense × this (flavor only)

function overreachLawResolve(job) {
  // Counsel softens bail (Defense Firm / Federal Connections).
  var _bailMult = (typeof counselBailMult === 'function') ? counselBailMult() : 1;
  var bail = Math.round(G.cash * 0.90 * _bailMult);
  clearConflict();
  G.dope = {};
  wipeInv();              // trophies (SPECIAL_ITEMS) are preserved inside wipeInv
  G.cash = Math.max(0, G.cash - bail);
  G.streak = 0;
  // Street-cred collapse. Applied as infPenalty, which totalInfluence() only
  // subtracts from NON-trophy influence — trophy influence stays untouchable.
  var infHit = overreachInfHit(job);
  G.infPenalty = (G.infPenalty || 0) + infHit;
  addLog('OVERREACHED on ' + job.name + '. A task force was waiting. Jailed — assets seized, ' + fmt(bail) + ' bail paid, reputation gutted (-' + infHit + ' influence). Trophies survived.');
}

function overreachInfHit(job) {
  // The overreach is the harshest punishment in the game, so its cred hit is
  // heavier than the spam-fail penalty. Scales with the job's prestige.
  return 150 + Math.floor((job.reward && job.reward.xp ? job.reward.xp : 0) / 100);
}

function overreachBizResolve(job) {
  var taken = Math.round(G.cash * 0.99);
  clearConflict();
  G.cash = Math.max(0, G.cash - taken);
  // wipe all crew
  G.crew = 0;
  G.crewRoster = {};
  G.streak = 0;
  // Trophy influence is protected (see overreachLawResolve note).
  var infHit = overreachInfHit(job);
  G.infPenalty = (G.infPenalty || 0) + infHit;
  addLog('OVERREACHED on ' + job.name + '. They were ready and waiting. Your whole crew was wiped out, ' + fmt(taken) + ' taken, your name dragged through the mud (-' + infHit + ' influence). Trophies survived.');
}

function triggerOverreach(job) {
  var enemyPower = Math.round(totalDefense() * OVERREACH_MULT);
  var isLaw = (job.bustType === 'law');
  var scene = isLaw ? 'overreach_law' : 'overreach_biz';
  var title, story, outcomeLabel, resolve;

  if (isLaw) {
    title = '\uD83D\uDEA8 THEY WERE WAITING';
    story = 'You went back to ' + job.name.toLowerCase() + ' one too many times. They saw the pattern coming a mile off. '
          + 'Unmarked cars boxed you in before you reached the door — feds, detectives, a full task force built on weeks of watching you repeat yourself. '
          + 'There is no talking your way out of this one. The cuffs are already out, and the only gap is the one behind you.';
    outcomeLabel = 'Run for it';
    resolve = function(){ overreachLawResolve(job); };
  } else {
    title = '\uD83D\uDD2A THE STREET BITES BACK';
    story = 'You hit ' + job.name.toLowerCase() + ' so many times the whole block knows your face. '
          + 'This time they were ready — owners, their cousins, every local you ever robbed, armed and waiting in the dark. '
          + 'It was never going to be a robbery. It was an ambush, and you walked right into it.';
    outcomeLabel = 'Fight your way out';
    resolve = function(){ overreachBizResolve(job); };
  }

  var p = caughtChance(job), c = caughtCost(job), risk = [];
  if (c.cash) risk.push(fmt(c.cash)); if (c.crew) risk.push(c.crew + ' crew'); if (isLaw) risk.push('your dope'); if (c.jail) risk.push('all shop gear'); risk.push(c.inf + ' inf');
  var stats = '<span style="color:var(--ink3)">If it goes wrong you lose:</span> <strong style="color:var(--red2)">' + risk.join(', ') + '</strong>';
  setConflict(scene);
  showModal(title, '', [{label: outcomeLabel + ' (' + Math.round(100 * p) + '% you get out)', cls:'d', cb: function(){
    if (Math.random() < p) caughtEscape(job); else resolve();
    save(); updateBar(); render(); }}], {art: getFightArt(scene), story: story, stats: stats});
}

function policeInteraction(dealValue) {
  var co = COUNTRIES.find(function(c){return c.id===G.country;});
  var bribeAmt = Math.round(dealValue * Math.min(1, 0.10 * G.level) * bribeScale());
  var failPct = Math.round(co.failRate * 100);
  var hasJudge = (G.inv['judge']||0) > 0;
  var hasFixer = (G.inv['fixer']||0) > 0;
  var btns = [];
  if (hasJudge) {
    btns.push({label:'Use Judge Buyoff — guaranteed walk', cls:'p', cb:function(){
      G.inv['judge']--; if(!G.inv['judge']) delete G.inv['judge'];
      G.streak++; addLog('Used Judge Buyoff. Charges dropped.'); checkMissions();
    }});
  }
  if (hasFixer) {
    btns.push({label:'Use The Fixer — 70% chance', cls:'', cb:function(){
      G.inv['fixer']--; if(!G.inv['fixer']) delete G.inv['fixer'];
      if (Math.random() < 0.7) { G.streak++; addLog('Fixer came through. Walking free.'); checkMissions(); }
      else { addLog('Fixer failed. Going to jail.'); goToJail(); }
    }});
  }
  btns.push({label:'Bribe — ' + fmt(bribeAmt) + ' (' + failPct + '% backfire \u2192 jail)', cls:'', cb:function(){
    bribeCop(bribeAmt, co);
  }});
  btns.push({label:'Go to Jail', cls:'d', cb:function(){ goToJail(); }});
  var story = 'A routine sweep caught you mid-deal in ' + G.city + '. The officer knows what he saw. Your options are running out fast — every second you stall he is calling for backup.';
  var stats = '<span style="color:var(--ink3)">Bribe:</span> <strong style="color:var(--gold3)">' + fmt(bribeAmt) + '</strong>' +
              ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Backfire risk:</span> <strong style="color:var(--red2)">' + failPct + '%</strong>' +
              ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Deal value:</span> <strong style="color:var(--green2)">' + fmt(dealValue) + '</strong>'
  setConflict('police_bust');
  showModal('\uD83D\uDE94 BUSTED', '', btns, {art: getFightArt('police_bust'), story: story, stats: stats});
}

function bribeCop(amt, co) {
  if (G.cash < amt) {
    showModal('BROKE', "Can't afford the bribe. You're going to jail.", [{label:'Take the Fall', cls:'d', cb:function(){goToJail();}}]);
    return;
  }
  if (Math.random() < co.failRate) {
    var fine = amt * 2;
    G.cash = Math.max(0, G.cash - fine);
    addLog('Bribe backfired in ' + G.city + '. Paid ' + fmt(fine) + ' fine. Jailed.');
    goToJail();
  } else {
    clearConflict();
    G.cash -= amt;
    G.streak++;
    addLog('Bribed cop in ' + G.city + ' for ' + fmt(amt) + '. Walked free.');
    checkMissions();
  }
}

function irsInteraction(amount) {
  var hasP = (G.inv['politician']||0) > 0;
  var _irsScale = bribeScale();
  var bribeAmt = Math.round(amount * 0.2 * _irsScale);

  // Hidden "heat factor": more cash = higher base fail chance on the bribe.
  // At <$1B: 3%–18%. At higher tiers the ceiling scales with bribeScale.
  var cashHeat = Math.min(G.cash / 5000000, 1);   // 0→1 over $5M
  var bribeFailChance = Math.min(0.03 + cashHeat * 0.15 * _irsScale, 0.65); // capped 65%

  var failPctDisplay = Math.round(bribeFailChance * 100);

  var btns = [];
  if (hasP) {
    btns.push({label:'Use Politician Buyoff — guaranteed', cls:'p', cb:function(){
      G.inv['politician']--; if(!G.inv['politician']) delete G.inv['politician'];
      addLog('Politician bought off. IRS investigation killed.');
    }});
  }
  btns.push({label:'Pay Settlement — ' + fmt(bribeAmt) + ' (' + failPctDisplay + '% triggers audit)', cls:'', cb:function(){
    irsPayBribe(bribeAmt, bribeFailChance);
  }});
  btns.push({label:'Go to Jail', cls:'d', cb:function(){goToJail();}});

  var story = 'A transaction of ' + fmt(amount) + ' flagged a federal algorithm. Two agents in grey suits are already at the door with a subpoena. Pay the settlement now and they might close the file. Or they might dig deeper.';
  var stats = '<span style="color:var(--ink3)">Flagged amount:</span> <strong style="color:var(--red2)">' + fmt(amount) + '</strong>' +
              ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Settlement:</span> <strong style="color:var(--gold3)">' + fmt(bribeAmt) + '</strong>' +
              ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Full audit risk:</span> <strong style="color:var(--red2)">' + failPctDisplay + '%</strong>';
  setConflict('irs');
  showModal('IRS INVESTIGATION', '', btns, {art: getFightArt('irs_audit'), story: story, stats: stats});
}

function irsPayBribe(bribeAmt, failChance) {
  if (G.cash < bribeAmt) {
    showModal('BROKE', "Can't pay IRS. Going to jail.", [{label:'Damn', cls:'d', cb:function(){goToJail();}}]);
    return;
  }
  if (Math.random() < failChance) {
    // Bribe backfires: full audit — lose 60%–90% of cash, devastating
    var losePct = 0.60 + Math.random() * 0.30;
    var lost = Math.round(purse() * losePct); // an audit reaches a day of income, not everything you ever made
    G.cash = Math.max(0, G.cash - lost);
    addLog('IRS bribe backfired. Full audit. Lost ' + fmt(lost) + '.');
    showModal('💸 FULL AUDIT',
      'The payment triggered a full federal audit. They froze your accounts and seized ' + fmt(lost) + '. The IRS does not negotiate twice.',
      [{label:'Absorb the Hit', cls:'d'}]);
  } else {
    clearConflict();
    G.cash -= bribeAmt;
    addLog('Paid IRS ' + fmt(bribeAmt) + '. Investigation closed.');
    showModal('CLEARED', 'The settlement was accepted. Investigation closed. Watch your transaction sizes.', [{label:'Understood', cls:'p'}]);
  }
}

// ═══════════════════════════════════════════════════════════════════
// SWAT RAID SYSTEM
// Trigger: buying or selling >5000 units, only if player owns ≥1
// storage item. 5-deal cooldown between chances. Bigger moves =
// more storage seized. Each hit makes the next raid 10-15% harder.
// Base raid power: 10,000. Combat: Player Power vs Raid Power.
// ═══════════════════════════════════════════════════════════════════
var RAID_SCENES = [
  {
    id: 'swat_raid',
    title: 'SWAT TEAMS RAIDED YOUR FACILITY',
    flavor: 'Black SUVs blocked every exit at 4 AM. Tactical units with flash-bangs and battering rams. Someone tipped them off — the operation was too precise to be random. Your warehouses are lit up like daylight and officers are already photographing everything inside.',
    winMsg: 'Your crew bought you thirty seconds. You torched what you could, scattered the rest, and slipped out the loading dock. They seized some product but the storage is intact. This time.',
    loseMsg: 'They hit every exit simultaneously. By the time you realized what was happening it was over. Storage units seized, product catalogued as evidence. The lawyers will be busy for months.'
  },
  {
    id: 'fed_bust',
    title: 'THE FEDS BUSTED YOUR OPERATION',
    flavor: 'Three unmarked sedans, DEA badges, and a federal warrant that covers every property you have touched in the last six months. This is not local police — this is a coordinated federal takedown built on months of surveillance. They have photographs, transaction records, and informant testimony.',
    winMsg: 'A contact inside tipped you thirty minutes before the raid. You moved fast, cleared the most incriminating storage, and left them with just enough to waste their time without making an arrest stick.',
    loseMsg: 'Federal agents move differently than local cops — they do not improvise. Every unit was hit simultaneously by pre-briefed teams. Your storage and most of the product is gone and the DA is already drafting charges.'
  },
  {
    id: 'dea_tip',
    title: 'SOMEONE TIPPED THE DEA',
    flavor: 'The tip came from inside. A rival, a jealous associate, someone who owed you and decided to clear their debt another way. The DEA does not waste resources on bad intel — when they move they move hard. Your facilities have been under surveillance for days and the teams outside are already in position.',
    winMsg: 'You found out about the snitch twenty minutes before the raid dropped. Just enough time to move the most sensitive inventory and make sure your storage looks clean from the outside. They found traces but nothing actionable.',
    loseMsg: 'The tip was accurate and the timing was perfect. You never had a chance to react. DEA seized your storage units and everything inside them. Find out who talked — then find out what loyalty actually costs.'
  },
  {
    id: 'interpol_facility',
    title: 'INTERPOL TARGETED YOUR STORAGE',
    flavor: 'This crosses borders. Interpol coordinated with local authorities using intelligence gathered across multiple countries. Your operation grew large enough to attract international attention. The teams outside are not local — they have jurisdiction that follows you anywhere in the world.',
    winMsg: 'You had contingency plans for exactly this scenario. Your crew activated the secondary extraction route while you destroyed records. They hit the facility but found it partially stripped. Expensive lesson. Necessary one.',
    loseMsg: 'Interpol does not need a local warrant. They had authorization at every level and moved faster than any domestic agency could. Your storage is gone. Your product is evidence. And they will be watching the rebuild.'
  }
];

function hasAnyStorage() {
  var storItems = ITEMS.filter(function(it) { return it.cat === 'storage'; });
  return storItems.some(function(it) { return (G.inv[it.id]||0) > 0; });
}

function rollRaidCheck(qty) {
  // Only trigger if: qty > 5000 AND player owns at least 1 storage item
  if (qty <= 5000) return false;
  if (!hasAnyStorage()) return false;

  // Cooldown: must have done 5 buys/sells since last raid
  if (!G.raidCooldown) G.raidCooldown = 0;
  if (G.raidCooldown > 0) { G.raidCooldown--; return false; }

  // Chance: 8% base, scales with qty (larger = higher chance), max 35%
  var qtyFactor = Math.min((qty - 5000) / 45000, 1); // 0 at 5k, 1 at 50k+
  var chance = 0.08 + qtyFactor * 0.27;
  return Math.random() < chance;
}

function triggerRaid(qty) {
  if (!G.raidCount) G.raidCount = 0;
  G.raidCount++;
  G.raidCooldown = 5;

  var evt = RAID_SCENES[Math.floor(Math.random() * RAID_SCENES.length)];

  setConflict('raid');
  showModal(
    evt.title,
    '',
    [
      {label: 'TAKE THE HIT', cls: 'd', cb: function() { clearConflict(); resolveRaid(evt, qty); }}
    ],
    {
      art: getFightArt(evt.id),
      story: evt.flavor
    }
  );
}

function resolveRaid(evt, qty) {
  // Always a loss — only the scale of seizure varies (60–90% of storage units)
  var storItems = ITEMS.filter(function(it) { return it.cat === 'storage' && (G.inv[it.id]||0) > 0; });

  // Count total storage unit instances owned
  var totalUnits = 0;
  storItems.forEach(function(it) { totalUnits += (G.inv[it.id]||0); });

  // Seize 60–90% of total units, at least 1
  var seizePct = 0.60 + Math.random() * 0.30;
  var numToSeize = Math.max(1, Math.round(totalUnits * seizePct));
  numToSeize = Math.min(numToSeize, totalUnits);

  // Build a flat list of all owned unit instances (largest first) to seize from
  var sortedStor = storItems.slice().sort(function(a, b) { return b.stor - a.stor; });
  var seizedCounts = {};
  var seizedTotal = 0;
  var totalDopeCap = 0;
  var remaining = numToSeize;

  for (var i = 0; i < sortedStor.length && remaining > 0; i++) {
    var it = sortedStor[i];
    var owned = G.inv[it.id] || 0;
    var take = Math.min(owned, remaining);
    G.inv[it.id] = owned - take;
    if (!G.inv[it.id]) delete G.inv[it.id];
    seizedCounts[it.name] = (seizedCounts[it.name] || 0) + take;
    seizedTotal += take;
    totalDopeCap += it.stor * take;
    remaining -= take;
  }

  var seizedList = Object.keys(seizedCounts).map(function(name) {
    return seizedCounts[name] + 'x ' + name;
  }).join(', ');
  var msg = evt.loseMsg + ' Seized ' + seizedTotal + ' storage unit' + (seizedTotal !== 1 ? 's' : '') + ': ' + seizedList + '.';

  // Dope loss: proportional to seized storage capacity (65% chance product was inside)
  var dopeLost = 0;
  if (dopeHeld() > 0 && Math.random() < 0.65) {
    var dopeCap = totalDopeCap;
    Object.keys(G.dope).forEach(function(k) {
      if (dopeCap <= 0) return;
      var take = Math.min(G.dope[k] || 0, dopeCap);
      G.dope[k] = Math.max(0, (G.dope[k] || 0) - take);
      if (!G.dope[k]) delete G.dope[k];
      dopeLost += take;
      dopeCap -= take;
    });
    if (dopeLost > 0) msg += ' ' + fmtN(dopeLost) + ' units of product confiscated with the facility.';
  }

  gainXP(15);
  addLog('RAID: ' + evt.title + '. Lost ' + seizedTotal + ' storage unit(s) (' + seizedList + '). Product lost: ' + fmtN(dopeLost));
  showModal('🚨 FACILITY SEIZED', msg, [{label: 'Count the Losses', cls: 'd'}]);
}

// ═══════════════════════════════════════════════════════════════════
// MISSIONS
// ═══════════════════════════════════════════════════════════════════
// ── helper: get special item stat ──
function getSpecialItem(id) { return SPECIAL_ITEMS[id] || null; }

function checkMissions() {
  G.pending = G.pending || [];
  MISSIONS.forEach(function(m) {
    if (G.done.indexOf(m.id) >= 0) return;
    if (G.pending.indexOf(m.id) >= 0) return; // already queued for pickup
    var p = G.mp[m.id];
    var done = false;
    if (m.type==='deals'       && p >= m.target) done = true;
    if (m.type==='drug'        && p >= m.target) done = true;
    if (m.type==='countries'   && (p instanceof Set ? p.size : (p||[]).length) >= m.target) done = true;
    if (m.type==='countryDeals'&& p >= m.target) done = true;
    if (m.type==='streak'      && p >= m.target) done = true;
    if (m.type==='fights'      && (G.wins||0) >= m.target) done = true;
    if (m.type==='crew'        && G.crew >= m.target) done = true;
    if (m.type==='ownItems') {
      var total = 0;
      ITEMS.filter(function(it){return it.cat===m.cat;}).forEach(function(it){total+=(G.inv[it.id]||0);});
      if (total >= m.target) done = true;
    }
    if (m.type==='ownItem'  && (G.inv[m.item]||0) >= m.target) done = true;
    if (m.type==='ownEach'  && m.items.every(function(id){return (G.inv[id]||0)>0;})) done = true;
    if (m.type==='crewAndItem' && G.crew >= m.crew && (G.inv[m.item]||0) >= m.itemQty) done = true;
    if (m.type==='goal') { var g = m.prog(); if (g[0] >= g[1]) done = true; }
    if (m.type==='worldDom') {
      var cnt = G.mp.m17 instanceof Set ? G.mp.m17 : new Set(G.mp.m17||[]);
      if (cnt.size >= 6 && (G.inv['island']||0) >= 1) done = true;
    }
    if (m.type==='facilityTier') {
      var fst = G.facilities && G.facilities[m.facility];
      if (fst && fst.level >= m.minLevel) done = true;
    }
    if (m.type==='projectTier') {
      // Auto-pends once the corresponding project tier has been built.
      var pt = (G.projects && G.projects[m.project]) || 0;
      if (pt >= m.minTier) done = true;
    }
    // ── ALPHA-PLAYTEST trigger types (used by hidden:true missions hm1-hm8).
    // Each fires on the first time the player touches a major system.
    if (m.type==='firstSpawn') done = true;
    if (m.type==='firstDeal'    && (G.deals||0) >= 1) done = true;
    if (m.type==='firstFight'   && (G.wins ||0) >= 1) done = true;
    if (m.type==='firstCrew'    && (G.crew ||0) >= (m.target||1)) done = true;
    if (m.type==='firstFacility'&& G.facilities && Object.keys(G.facilities).length >= 1) done = true;
    if (m.type==='levelReached' && (G.level||1) >= (m.target||1)) done = true;
    if (m.type==='firstProject') {
      if (G.projects && (['p1','p2','p3','p4','p5'].some(function(p){ return (G.projects[p]||0) >= 1; }))) done = true;
    }
    if (m.type==='firstBoss') {
      if (G.fightProgress && Object.keys(G.fightProgress).some(function(c){ return G.fightProgress[c] >= 3; })) done = true;
    }
    if (done) {
      G.pending.push(m.id);
      addLog('Achievement unlocked: ' + m.name + ' — visit Missions to claim!');
      // Hidden alpha-playtest missions pop a celebratory modal the moment
      // they trigger, since the player wouldn't know to look for them.
      if (m.hidden) {
        showModal('🎁 SECRET ALPHA REWARD!', '“' + m.name + '”\n\n' + (m.desc || '') + '\n\nThanks for playtesting — head to the Missions tab to claim your reward.', [{label:'Hell Yeah', cls:'p'}]);
      }
      updateTabBadge();
    }
  });
}

function claimMission(mid) {
  G.pending = G.pending || [];
  var idx = G.pending.indexOf(mid);
  if (idx < 0) return;
  var m = MISSIONS.find(function(x){return x.id===mid;});
  if (!m) return;
  G.pending.splice(idx, 1);
  G.done.push(mid);
  G.cash += m.reward.cash;
  gainXP(m.reward.xp);
  if (m.reward.inf) { grantBaseInfluence(m.reward.inf); }
  // protInf goes into the PROTECTED influence pool (never erodes), via the
  // same G.projectInfBank used by the Family T3 trickle. Used by the 15
  // project-tier mission rewards (m100-m114).
  if (m.reward.protInf) { G.projectInfBank = (G.projectInfBank || 0) + m.reward.protInf; }
  if (m.reward.item) {
    G.inv[m.reward.item] = SPECIAL_ITEMS[m.reward.item] ? 1 : (G.inv[m.reward.item]||0) + 1; // trophies are one of a kind
    var si = getSpecialItem(m.reward.item);
    var iname = si ? si.name : m.reward.item;
    addLog('Mission reward claimed: ' + m.name + '. Got ' + iname + '!');
    showModal('ACHIEVEMENT CLAIMED', '"' + m.name + '" — Reward: ' + fmt(m.reward.cash) + ' + ' + fmtN(m.reward.xp) + ' XP + ' + iname, [{label:'Hell Yeah', cls:'p'}]);
  } else {
    addLog('Mission claimed: ' + m.name + '. Earned ' + fmt(m.reward.cash) + '.');
    showModal('ACHIEVEMENT CLAIMED', '"' + m.name + '" — Reward: ' + fmt(m.reward.cash) + ' + ' + fmtN(m.reward.xp) + ' XP' + (m.reward.inf ? ' + ' + m.reward.inf + ' Influence' : ''), [{label:'Collect', cls:'p'}]);
  }
  updateTabBadge();
  save(); updateBar(); render();
}

function updateTabBadge() {
  var count = (G.pending||[]).length;
  var tabs = document.querySelectorAll('.tab');
  tabs.forEach(function(t) {
    if (t.textContent.replace(/\s/g,'').indexOf('Missions') >= 0 || t.getAttribute('onclick')&&t.getAttribute('onclick').indexOf('missions')>=0) {
      var badge = t.querySelector('.tbadge');
      if (count > 0) {
        if (!badge) { badge = document.createElement('span'); badge.className='tbadge'; t.appendChild(badge); }
        badge.textContent = count;
      } else {
        if (badge) badge.remove();
      }
    }
  });
}

function trackSell(drugId) {
  G.mp.m0  = (G.mp.m0||0)  + 1;
  G.mp.m1  = (G.mp.m1||0)  + 1;
  G.mp.m5  = (G.mp.m5||0)  + 1;
  G.mp.m22 = (G.mp.m22||0) + 1; // 50 deals
  if (drugId==='weed')    G.mp.m2  = (G.mp.m2||0)  + 1;
  if (drugId==='cocaine') G.mp.m3  = (G.mp.m3||0)  + 1;
  if (drugId==='acid')    G.mp.m7  = (G.mp.m7||0)  + 1;
  if (drugId==='speed')   G.mp.m11 = (G.mp.m11||0) + 1;
  if (drugId==='opium')   G.mp.m14 = (G.mp.m14||0) + 1;
  if (G.country==='japan') G.mp.m6  = (G.mp.m6||0)  + 1;
  if (G.country==='egypt') G.mp.m18 = (G.mp.m18||0) + 1;
  G.mp.m4 = G.mp.m4 instanceof Set ? G.mp.m4 : new Set(G.mp.m4||['usa']);
  G.mp.m4.add(G.country);
  G.mp.m17 = G.mp.m17 instanceof Set ? G.mp.m17 : new Set(G.mp.m17||['usa']);
  G.mp.m17.add(G.country);
  G.mp.m8  = G.streak;
  G.mp.m20 = G.streak;
  G.mp.m25 = G.streak;
}

function trackFightWin() {
  G.wins = (G.wins||0) + 1;
  G.mp.m12 = G.wins;
  G.mp.m23 = G.wins;
}

function trackCrew() {
  G.mp.m13 = G.crew;
  G.mp.m15 = G.crew;
}



// ═══════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════
// LOCAL-GANG AMBUSH COMBAT MODEL  (level-anchored)
// ───────────────────────────────────────────────────────────────────
// STORYLINE: the player deals dope on turf owned by local gangs (themed to
// each country's faction). Moving weight on someone's block gets you flagged
// and jumped. This is the gang's STREET MUSCLE coming for you — NOT the boss
// or supplier (those live in the Fights tab). The enemy's strength tracks the
// PLAYER LEVEL, not their defense, so progression actually outpaces enemies
// when the player gears up (defense > enemy power = clean win). Skill > luck.
//
//   Decisive stat is still PLAYER DEFENSE vs ENEMY POWER (deterministic).
//   ENEMY LEVEL = player level ± 1 (hard cap). Heat skews the ±1 upward.
//   ENEMY POWER = fixed lookup from the enemy's level (no wobble).
// ═══════════════════════════════════════════════════════════════════

// Per-level enemy-power table. Anchors are the design targets; values between
// anchors are log-interpolated; past L60 the curve continues at the dominant
// trend of ~2.5× per decade. Tunable in one place.
var OPP_LVL_ANCHORS = [[1,35],[10,140],[20,300],[30,700],[40,1750],[50,4000],[60,10000]];

function opponentStat(lvl) {
  lvl = Math.max(1, Math.round(lvl));
  if (lvl >= 60) {
    // 2.5× per decade past L60 (continues the trend of L20→30, L30→40, L50→60)
    return Math.round(10000 * Math.pow(Math.pow(2.5, 0.1), lvl - 60));
  }
  for (var i = 0; i < OPP_LVL_ANCHORS.length - 1; i++) {
    var a = OPP_LVL_ANCHORS[i], b = OPP_LVL_ANCHORS[i+1];
    if (lvl >= a[0] && lvl <= b[0]) {
      var t = (lvl - a[0]) / (b[0] - a[0]);
      return Math.round(Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * t));
    }
  }
  return 35;
}

// Pick the ambushing enemy's level — always within ±1 of the player. Heat skews
// the probability upward (hot streets attract tougher men). At player L1, the
// floor is L1 (never go below 1).
//   playerLvl : the player's current level (G.level)
//   heatMult  : territory-heat multiplier (1.0 cold → 1.25 hot)
function pickEnemyLevel(playerLvl, heatMult) {
  var hb = Math.max(0, ((heatMult || 1) - 1) / 0.25);   // 0 cold → 1 hot
  var pUp   = 0.30 + 0.20 * hb;                          // 30% cold → 50% hot
  var pDown = 0.30 - 0.20 * hb;                          // 30% cold → 10% hot
  var r = Math.random();
  if (playerLvl <= 1) {
    // L1 floor: only L1 or L2 possible (no negative deviation)
    return r < pUp ? 2 : 1;
  }
  if (r < pDown) return playerLvl - 1;
  if (r > 1 - pUp) return playerLvl + 1;
  return playerLvl;
}

// Roll the incoming enemy's level + power for a surprise attack. Returns both
// so the modal can show "Enemy Level: 18 | Enemy Power: 257".
//   playerLvl : player's level (G.level)
//   heatMult  : territory-heat multiplier (>=1)
//   floor     : minimum enemy power (keeps fights meaningful at very low lvls)
function rollIncomingPower(playerLvl, heatMult, floor) {
  var enemyLvl = pickEnemyLevel(playerLvl, heatMult || 1);
  var power = opponentStat(enemyLvl);
  return { lvl: enemyLvl, power: Math.max(floor || 1, power) };
}

// ═══════════════════════════════════════════════════════════════════
// FIGHT / AMBUSH SYSTEM  (local-gang street muscle)
// ═══════════════════════════════════════════════════════════════════
// The local gang that owns the turf you deal on sends muscle after you. WHICH
// muscle depends on the player's DEFENSE (their stature on the block): fresh
// meat draws the lowest soldier; as you gear up the turf escalates and sends
// tougher men. Themed per country to the faction that runs it. Tier is chosen
// by DEF, NOT player level. Outcome + enemy power come from the shared curve.
// Consequences scale with DEF: gentle when small, brutal when big. A WIN gives
// no loot — only a little hard-earned INFLUENCE — and can still cost crew.
// ─────────────────────────────────────────────────────────────────────
// ART: every tier carries its own `scene` id (ga_<country>_<tier>) so each
// of the 18 enemies gets dedicated artwork. Until real photos are dropped in,
// getFightArt() renders an escalating, faction-themed labelled PLACEHOLDER for
// each one (see assets/art.js -> GANG_AMBUSH_ART). Country codes match the art
// layer's short forms: netherlands->neth, venezuela->venz.
// ─────────────────────────────────────────────────────────────────────
var GANG_AMBUSH = {
  usa: { faction:'The Commission', tiers:[
    {name:'Commission Corner Boy', scene:'ga_usa_1', flavor:'Harlem, after dark. You slung a few bags on a block that isn\'t yours and a wiry corner kid noticed. He cracks his knuckles, two friends peel off the stoop behind him. \u201cThis the Commission\u2019s corner, homie. You don\u2019t pay rent here.\u201d Just kids \u2014 but kids with something to prove.'},
    {name:'Commission Soldier',     scene:'ga_usa_2', flavor:'You\u2019re moving real weight now, and the corner kids grew up. A made soldier steps out from between two parked Lincolns, gold pinky ring catching the streetlight, three button-men fanning behind him. \u201cThe family hears you been eatin\u2019 good. Time you kicked up.\u201d This one does it for a living.'},
    {name:'Commission Enforcer',    scene:'ga_usa_3', flavor:'You\u2019re a name in the five boroughs now, and names get a visit. A heavy with dead eyes and four soldiers blocks the sidewalk \u2014 no shouting, no show. \u201cThe old men want their respect, kid. One way or another.\u201d The Commission only sends this kind when they\u2019ve decided you matter.'}
  ]},
  japan: { faction:'Yakuza', tiers:[
    {name:'Yakuza Kobun', scene:'ga_japan_1', flavor:'A Shinjuku back-alley, red lanterns buzzing. A low kobun and two others slide into your path and bow \u2014 the polite kind that ends in blood. You moved product on Yamaguchi streets without paying respect. \u201cThis is our floor. You forgot to ask.\u201d They mean to teach you manners.'},
    {name:'Yakuza Shatei',  scene:'ga_japan_2', flavor:'Word climbed the clan. A shatei \u2014 a sworn younger brother, sleeve inked to the wrist \u2014 waits by the Osaka docks with his men. He doesn\u2019t raise his voice. \u201cYou were warned once. The clan does not warn twice.\u201d Calm, disciplined, and far harder than the kid they sent before.'},
    {name:'Yakuza Lieutenant', scene:'ga_japan_3', flavor:'You\u2019ve grown enough that a shateigashira handles you himself. A lieutenant and a tight knot of clan men step from a black Century, every movement rehearsed. \u201cYou have become a debt of honor.\u201d Sixty years of structure stand behind every man here, and not one of them blinks.'}
  ]},
  netherlands: { faction:'Mocro Maffia', tiers:[
    {name:'Mocro Runner', scene:'ga_neth_1', flavor:'A foggy canal path, scooters idling under the bridge. A young Mocro runner in a hood flicks his cigarette at your feet, his boys spreading out across the cobbles. \u201cDit is onze gracht. You sell here, you sell for us.\u201d Fast, fearless, and stronger than you are right now \u2014 and the Maffia answers quick.'},
    {name:'Mocro Soldier',  scene:'ga_neth_2', flavor:'You\u2019re bigger now, so the Maffia escalates. A blooded soldier and his cell box you into a Rotterdam loading bay. These are the ones who map a whole network before they touch it \u2014 every supplier, every safehouse. \u201cWe already know where you sleep.\u201d And they\u2019ve mapped yours.'},
    {name:'Mocro Hitter',   scene:'ga_neth_3', flavor:'You operate at a level that draws a hitter now. A lone professional waits in the dark, long gun cased at his side, a single car running behind him. No crew, no noise, no threats. The Mocro Maffia don\u2019t send this man to talk \u2014 they send him to close an account.'}
  ]},
  egypt: { faction:'The Brotherhood', tiers:[
    {name:'Bazaar Tough', scene:'ga_egypt_1', flavor:'Khan el-Khalili at dusk, torchlight and spice smoke. A bazaar tough and two others step from a tea-house doorway, prayer beads clicking in one fist. You\u2019re a stranger dealing on Brotherhood ground. \u201cThe river that runs too loud attracts the crocodile,\u201d he murmurs \u2014 and you\u2019ve been very loud.'},
    {name:'Brotherhood Enforcer', scene:'ga_egypt_2', flavor:'You\u2019ve made noise, and the old families answer. A Brotherhood enforcer who dresses like a merchant and hits like a hammer finds you in the souk, three men drifting in behind him. \u201cWe gave you the courtesy of silence. You mistook it for weakness.\u201d That mistake ends now.'},
    {name:'Brotherhood Collector', scene:'ga_egypt_3', flavor:'You\u2019re a debt now, and the Brotherhood collects to the gram. The Accountant\u2019s own man surrounds you with a ring of muscle loyal to families older than the state. \u201cEverything is written. Your name is on the page.\u201d These families do not forgive an offense the size of yours.'}
  ]},
  india: { faction:'D-Company', tiers:[
    {name:'D-Company Spotter', scene:'ga_india_1', flavor:'A Dharavi chai stall, horns blaring, rickshaws hissing past. A D-Company spotter sets down his cutting glass and nods, two street boys rising off the bench. Mumbai talks fast \u2014 you got reported up a chain that ends in Dubai, and the lowest rung came to collect first. \u201cBhai wants his cut, boss.\u201d'},
    {name:'D-Company Muscle', scene:'ga_india_2', flavor:'You\u2019ve grown, and so has the response. Too-well-dressed muscle who \u201cfacilitates introductions\u201d \u2014 and enforces them \u2014 corners you behind a Chembur garage, a TATA truck idling for whatever\u2019s left of you. \u201cThe company likes order, friend. You\u2019ve been disorderly.\u201d Smiling, pressed, and very dangerous.'},
    {name:'D-Company Shooter', scene:'ga_india_3', flavor:'You\u2019re a liability worth a shooter now. A hardened D-Company veteran and his cell intercept your run, the kind of men who took orders across an ocean and never missed. \u201cThe organization survived exile and the law, brother. It will survive you.\u201d They do not warn twice.'}
  ]},
  venezuela: { faction:'Los Zetas', tiers:[
    {name:'Zetas Halc\u00f3n', scene:'ga_venz_1', flavor:'A Caracas barrio rooftop at night, the city glittering below the tin. A Zetas halc\u00f3n \u2014 a lookout \u2014 whistles low and two sicarios-in-training rise from the shadows with pistols loose at their sides. \u201cEsta es nuestra plaza, primo.\u201d You\u2019re new in their lane, and Los Zetas tolerate no competition, however small.'},
    {name:'Zetas Sicario', scene:'ga_venz_2', flavor:'You\u2019ve scaled up and drawn a real sicario. He and his men step out of the trees by a Maracaibo stash, rifles slung, faces covered, moving with the calm of people who have done this a hundred times. \u201cEl jefe noticed you.\u201d No anger in it \u2014 just arithmetic, and you\u2019re on the wrong side of it.'},
    {name:'Zetas Plaza Crew', scene:'ga_venz_3', flavor:'You run big enough to draw a plaza crew now. Former-soldier discipline, kit squared away, no warning and no message first \u2014 that\u2019s for people they still consider negotiable. Los Zetas have decided you\u2019re a problem to erase. The only question left is how much it costs you to still be standing after.'}
  ]}
};

// Pick gang-muscle tier from the player's LEVEL (their stature on the block).
// Bands match the enemy stat curve so visual tier matches power tier.
function gangTierForLvl(lvl) {
  if (lvl < 16) return 0;    // fresh meat -> lowest muscle
  if (lvl < 36) return 1;    // established -> mid muscle
  return 2;                  // strong operator -> top street muscle
}

function rollAmbush() {
  var aHeat = getHeat(G.country);
  var aHeatMult = aHeat < 33 ? 1.0 : aHeat < 66 ? 1.12 : 1.25;
  var hb = Math.max(0, (aHeatMult - 1) / 0.25);            // 0 cold → 1 hot
  var base = 0.18 + (G.level * 0.006);
  var chance = base * (1 + 0.60 * hb);                      // hot streets attract more trouble
  if (Math.random() > Math.min(chance, 0.40)) return;       // cap raised so hot is felt
  triggerAmbush();
}

function triggerAmbush() {
  var myPower = totalPower();
  var myDef = totalDefense();
  var aHeat = getHeat(G.country);
  var aHeatMult = aHeat < 33 ? 1.0 : aHeat < 66 ? 1.12 : 1.25;

  // Themed local gang for the current country (fallback to USA theme). The
  // muscle TIER (sprite/name) is picked by player LEVEL — bands match the
  // enemy-stat curve so visual tier tracks power tier.
  var gang = GANG_AMBUSH[G.country] || GANG_AMBUSH.usa;
  var tierIdx = gangTierForLvl(G.level);
  var enemy = gang.tiers[tierIdx];

  // DECISIVE STAT: PLAYER DEFENSE vs ENEMY POWER. Enemy LEVEL is rolled within
  // ±1 of the player (heat skews upward); enemy POWER is the fixed stat for
  // that level. Outcome decided purely on the two numbers shown — no second roll.
  var floor = 12 + tierIdx * 6;
  var roll = rollIncomingPower(G.level, aHeatMult, floor);
  var rivalLvl = roll.lvl;
  var rivalPower = roll.power;

  // Deterministic: DEFENSE >= ENEMY POWER -> WIN. Shown == decided.
  var winPct = Math.round(100 * odds(myDef, rivalPower));
  var willWin = winPct >= 50; // colours only; the roll happens on STAND AND FIGHT

  // Colour the matchup so the player reads win/loss straight off the stats.
  var defCls = willWin ? 'var(--green2)' : 'var(--red2)';
  var powCls = willWin ? 'var(--gold3)' : 'var(--red2)';
  // Tint enemy lvl green when below player, red when above (heat skewed up).
  var lvlCls = rivalLvl > G.level ? 'var(--red2)' : rivalLvl < G.level ? 'var(--green2)' : 'var(--ink2)';
  var statsHtml = '<span style="color:var(--ink3)">Your Defense:</span> <strong style="color:'+defCls+'">'+fmtN(myDef)+'</strong>'
                + ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Enemy Lvl:</span> <strong style="color:'+lvlCls+'">'+rivalLvl+'</strong>'
                + ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Enemy Power:</span> <strong style="color:'+powCls+'">'+fmtN(rivalPower)+'</strong>'
                + ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Your Power:</span> <strong style="color:var(--ink2)">'+fmtN(myPower)+'</strong>';

  var title = 'JUMPED \u2014 ' + enemy.name;
  var story = enemy.flavor + ' [' + gang.faction + ' turf]';
  var fightLabel = 'STAND AND FIGHT \u2014 ' + winPct + '% to hold them';
  var sceneId = enemy.scene || ('heat_' + G.country); // per-tier art (falls back to country heat art)

  setConflict('fight');
  showModal(
    title,
    '',
    [
      {label:fightLabel, cls:'d', cb:function(){ clearConflict(); resolveFight(enemy, gang, rivalPower, Math.random() < odds(myDef, rivalPower), myDef, aHeatMult); }},
      {label:'RUN \u2014 Lose 10% cash', cls:'', cb:function(){ clearConflict(); resolveAmbushRun(enemy); }}
    ],
    {
      art: getFightArt(sceneId),
      story: story,
      stats: statsHtml
    }
  );
}

// Consequence scaling with the player's LEVEL (their stature). Stays FULLY
// FORGIVING through L10 (severity 0 → only the gentle base penalties), so new
// players are never punished hard while still learning to gear up. From L11
// onward it ramps up, approaching 1.0 for elite operators, making late-game
// defeats brutal. A win can still thin the crew, scaled the same way.
function ambushSeverity(playerLvl) {
  // 0 at/below L10; then 1 - e^-((lvl-10)/25):
  // L15 ~0.18, L20 ~0.33, L30 ~0.55, L45 ~0.75, L60 ~0.86, L100 ~0.97.
  return 1 - Math.exp(-Math.max(0, playerLvl - 10) / 25);
}

function resolveFight(enemy, gang, rivalPower, willWin, myDef, heatMult) {
  // Deterministic: the DEF-vs-POWER matchup the player saw decides the fight.
  var won = !!willWin;
  var sev = ambushSeverity(G.level);
  // Heat bite: hot streets make losses noticeably worse. hb 0 cold → 1 hot.
  var hb = Math.max(0, ((heatMult || 1) - 1) / 0.25);
  var heatBite = 1 + 0.40 * hb;                // cold = 1.0, hot = 1.40

  if (won) {
    // WIN = you fended them off. No cash/dope loot — you only held what's yours.
    // Reward: a little hard-earned INFLUENCE (street respect), scaling slightly
    // with how tough the attacker was. A win can still cost a crew member.
    var infGain = 2 + Math.round(sev * 8); // small win-respect: ~2 early -> ~10 when you're big
    grantBaseInfluence(infGain);
    var msg = 'You stood your ground and the ' + enemy.name + ' backed off. ' + gang.faction + ' will remember you held the line. +' + infGain + ' influence.';
    // Even a win bleeds crew sometimes — more exposure the bigger your crew.
    if (G.crew > 0) {
      var _famCM1 = (typeof familyCasualtyMult === 'function') ? familyCasualtyMult() : 1;
      var winLossMax = Math.min(2, Math.floor(G.crew * 0.12 * (0.4 + sev) * _famCM1)) // winning costs two people at the very most;
      var winLoss = Math.floor(Math.random() * (winLossMax + 1));
      if (winLoss > 0) { loseCrewN(winLoss); msg += ' Lost ' + winLoss + ' crew member' + (winLoss > 1 ? 's' : '') + ' fending them off.'; }
    }
    gainXP(40 + G.level * 8);
    trackFightWin();
    checkMissions();
    addLog('AMBUSH HELD: fended off ' + enemy.name + ' (' + gang.faction + '). +' + infGain + ' influence.');
    showModal('\u26A1 HELD THE LINE', msg, [{label:'Walk Away', cls:'p'}]);
  } else {
    // LOSS = they beat you. Consequences scale HARD with your LEVEL (stature):
    // early losses sting a little, late losses are brutal. Hot streets bite
    // harder still — heatBite multiplies each loss percentage up to ×1.40.
    var cashPct = (0.08 + sev * 0.17) * heatBite * (perk('toughness',10) ? 0.8 : 1);   // 10% -> ~45% cold; ~63% hot at L60
    var dopePct = (0.20 + sev * 0.30) * heatBite;   // 20% -> ~75% cold; ~94% hot at L60
    var msg = 'The ' + enemy.name + ' put you down.';
    var lost = Math.round(purse() * cashPct);
    if (lost > 0) { G.cash = Math.max(0, G.cash - lost); msg += ' Lost ' + fmt(lost) + '.'; }
    var dopeTaken = false;
    Object.keys(G.dope).forEach(function(k){ var rem=Math.ceil((G.dope[k]||0)*dopePct); if(rem>0){G.dope[k]=Math.max(0,(G.dope[k]||0)-rem); dopeTaken=true;} if(!G.dope[k])delete G.dope[k]; });
    if (dopeTaken) msg += ' They took ' + (dopePct >= 0.7 ? 'most of' : 'some of') + ' your product.';
    if (G.crew > 0) {
      var _famCM2 = (typeof familyCasualtyMult === 'function') ? familyCasualtyMult() : 1;
      var crewPct = 0.15 * _famCM2; // up to ~45% cold / ~63% hot
      var maxLose = Math.max(1, Math.floor(G.crew * crewPct));
      var crewLost = Math.min(Math.max(1, Math.round(maxLose * (0.67 + 0.33 * Math.random()))), G.crew); // 10 to 15%
      loseCrewN(crewLost);
      msg += ' Lost ' + crewLost + ' crew member' + (crewLost > 1 ? 's' : '') + '.';
    }
    gainXP(10);
    addLog('AMBUSH LOST: beaten by ' + enemy.name + ' (' + gang.faction + ').');
    showModal('\uD83D\uDC80 BEATEN', msg, [{label:'Regroup', cls:'d'}]);
  }
  save(); updateBar(); render();
}

function resolveAmbushRun(enemy) {
  var cost = Math.round(purse() * 0.10);
  G.cash = Math.max(0, G.cash - cost);
  addLog('Ran from the ' + enemy.name + '. Lost ' + fmt(cost) + ' getting clear.');
  showModal('GOT AWAY', 'You slipped the ' + enemy.name + ' and disappeared into the crowd. Cost you ' + fmt(cost) + ' to vanish fast.', [{label:'Keep Moving', cls:''}]);
  save(); updateBar(); render();
}

// ═══════════════════════════════════════════════════════════════════
// RIVAL FIGHTS (Fights tab) — engine logic
// COMBAT RULE: player POWER must be greater than the opponent's DEFENSE.
// Deterministic — no RNG on the outcome, so a boss's defense is a hard wall.
// ═══════════════════════════════════════════════════════════════════
function rivalStageState(countryId, stageIdx) {
  // 'pathLocked' (boss beaten), 'locked' (prior stage not cleared),
  // 'cooldown' (stage 1-2 on 24h timer), or 'available'.
  var cleared = (G.fightProgress && G.fightProgress[countryId]) || 0;
  if (cleared >= 3) return 'pathLocked';
  if (stageIdx > cleared) return 'locked';
  var key = countryId + ':' + stageIdx;
  var until = (G.fightCooldowns && G.fightCooldowns[key]) || 0;
  if (until > Date.now()) return 'cooldown';
  return 'available';
}

function rivalCooldownLeftMins(countryId, stageIdx) {
  var key = countryId + ':' + stageIdx;
  var until = (G.fightCooldowns && G.fightCooldowns[key]) || 0;
  return until > Date.now() ? Math.ceil((until - Date.now())/60000) : 0;
}

function triggerRivalFight(countryId, stageIdx) {
  var path = RIVAL_FIGHTS[countryId];
  if (!path) return;
  var stage = path.stages[stageIdx];
  if (!stage) return;
  var state = rivalStageState(countryId, stageIdx);
  if (state === 'locked' || state === 'pathLocked' || state === 'cooldown') return;

  var myPower = totalPower();
  var isBoss = (stage.tier === 'boss');
  var powerOK = myPower > stage.def;
  var crewOK = G.crew >= stage.reqCrew;
  var canWin = powerOK && crewOK;
  var pcls = powerOK ? 'var(--green2)' : 'var(--red2)';
  var ccls = crewOK ? 'var(--green2)' : 'var(--red2)';
  var stats = '<span style="color:var(--ink3)">Your Power:</span> <strong style="color:'+pcls+'">' + fmtN(myPower) + '</strong>'
            + ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Their Defense:</span> <strong style="color:var(--gold3)">' + fmtN(stage.def) + '</strong><br>'
            + '<span style="color:var(--ink3)">Your Crew:</span> <strong style="color:'+ccls+'">' + fmtN(G.crew) + '</strong>'
            + ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Crew needed:</span> <strong style="color:var(--gold3)">' + fmtN(stage.reqCrew) + '</strong>'
            + ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Enemy force:</span> <strong style="color:var(--red2)">~' + fmtN(stage.enemyCrew) + '</strong>';
  if (isBoss) stats += ' &nbsp;|&nbsp; <strong style="color:var(--gold)">\u2605 ONCE ONLY</strong>';

  var label;
  if (canWin) label = 'Attack (' + Math.round(100*odds(myPower, stage.def)) + '% chance)';
  else if (!crewOK && !powerOK) label = 'Attack anyway (outgunned & outnumbered)';
  else if (!crewOK) label = 'Attack anyway (not enough crew)';
  else label = 'Attack anyway (not enough power)';
  var btns = [
    {label: label, cls: canWin?'s':'d', cb:function(){ resolveRivalFight(countryId, stageIdx); }},
    {label:'Back down', cls:''}
  ];
  // No conflict flag here: the player chose this fight and can back out freely.
  showModal(path.faction + ' \u2014 ' + stage.name, '', btns, {art: getFightArt(stage.scene), story: stage.story, stats: stats});
}

function rivalRandomDrop() {
  // Stages 1-2 bonus: random dope OR a couple of regular inventory items.
  var msg = '';
  if (Math.random() < 0.5) {
    var did = DRUGS[Math.floor(Math.random()*DRUGS.length)].id;
    var space = totalStorage() - dopeHeld();
    var qty = Math.min(10 + Math.floor(Math.random()*40), Math.max(0, space));
    if (qty > 0) { G.dope[did] = (G.dope[did]||0) + qty; msg = ' Looted ' + qty + ' units of product.'; }
  } else {
    var pool = ITEMS.filter(function(it){ return (it.cat==='weapon'||it.cat==='vehicle'||it.cat==='armor') && it.lvl <= G.level; });
    if (pool.length) {
      var it = pool[Math.floor(Math.random()*pool.length)];
      var n = 1 + Math.floor(Math.random()*3);
      G.inv[it.id] = (G.inv[it.id]||0) + n;
      msg = ' Seized ' + n + 'x ' + it.name + '.';
    }
  }
  return msg;
}

function resolveRivalFight(countryId, stageIdx) {
  var path = RIVAL_FIGHTS[countryId];
  var stage = path.stages[stageIdx];
  var myPower = totalPower();
  // COMBAT RULE: deterministic — must out-power their DEFENSE *and* field at
  // least the required crew. Miss either and you lose.
  var powerOK = myPower > stage.def;
  var crewOK = G.crew >= stage.reqCrew;
  var won = crewOK && Math.random() < odds(myPower, stage.def);
  var isBoss = (stage.tier === 'boss');
  var lossMsg = '';

  if (won) {
    // Casualties scale INVERSELY with how much you out-crewed them: barely
    // meeting the minimum is bloody; bringing overwhelming numbers is clean.
    if (G.crew > 0) {
      var crewRatio = stage.reqCrew / Math.max(1, G.crew);   // 1 = scraped by, ->0 = overwhelming
      var maxLoss = Math.max(1, Math.floor(G.crew * 0.06 * crewRatio));
      var lost = Math.floor(Math.random() * (maxLoss + 1));
      if (lost > 0) { loseCrewN(lost); lossMsg = ' Lost ' + lost + ' crew in the assault.'; }
    }
    if (isBoss) {
      G.fightProgress[countryId] = 3; // path locked forever
      var tId = path.trophy;
      G.inv[tId] = (G.inv[tId]||0) + 1;
      var si = getSpecialItem(tId);
      var tName = si ? si.name : tId;
      G.cash += stage.reward.cash;
      gainXP(stage.reward.xp);
      grantBaseInfluence(stage.reward.inf);
      trackFightWin(); checkMissions();
      addLog('BOSS DOWN: defeated ' + stage.name + ' (' + path.faction + '). Claimed ' + tName + '! ' + path.faction + ' territory is yours.');
      showModal('\uD83D\uDC51 EMPIRE EXPANDED', 'You destroyed ' + stage.name + ' and broke ' + path.faction + '.' + lossMsg + ' You claimed the ' + tName + ', ' + fmt(stage.reward.cash) + ' and ' + fmtN(stage.reward.xp) + ' XP. It is a one-of-a-kind trophy that can never be taken from you.', [{label:'Claim Your Throne', cls:'s'}]);
    } else {
      if ((G.fightProgress[countryId]||0) === stageIdx) G.fightProgress[countryId] = stageIdx + 1;
      G.cash += stage.reward.cash;
      gainXP(stage.reward.xp);
      grantBaseInfluence(stage.reward.inf);
      var drop = rivalRandomDrop();
      G.fightCooldowns[countryId + ':' + stageIdx] = Date.now() + 24*60*60*1000;
      trackFightWin(); checkMissions();
      addLog('FIGHT WON: ' + stage.name + ' (' + path.faction + '). +' + fmt(stage.reward.cash) + ', +' + fmtN(stage.reward.xp) + ' XP.' + drop + lossMsg);
      showModal('\u26A1 VICTORY', 'You crushed the ' + stage.name + '. Earned ' + fmt(stage.reward.cash) + ' and ' + fmtN(stage.reward.xp) + ' XP.' + drop + lossMsg + ' Next stage unlocked.', [{label:'Onward', cls:'s'}]);
    }
  } else {
    if (G.crew > 0) {
      var maxL = Math.max(1, Math.floor(G.crew * 0.20));
      var crewLost = Math.max(1, Math.floor(Math.random() * (maxL + 1)));
      loseCrewN(crewLost);
      lossMsg = ' Lost ' + crewLost + ' crew.';
    }
    gainXP(20);
    var why;
    if (!powerOK && !crewOK) why = 'Outgunned (power ' + fmtN(myPower) + ' vs defense ' + fmtN(stage.def) + ') and outnumbered (crew ' + fmtN(G.crew) + ' vs ' + fmtN(stage.reqCrew) + ' needed).';
    else if (!crewOK)        why = 'You didn\'t bring enough crew \u2014 ' + fmtN(G.crew) + ' against a force of ~' + fmtN(stage.enemyCrew) + '. You needed at least ' + fmtN(stage.reqCrew) + '.';
    else                     why = 'Their defense of ' + fmtN(stage.def) + ' held against your power of ' + fmtN(myPower) + '.';
    addLog('FIGHT LOST: ' + stage.name + ' (' + path.faction + '). ' + why + lossMsg);
    showModal('\uD83D\uDC80 DEFEAT', why + lossMsg + ' Build up and come back.', [{label:'Retreat', cls:'d'}]);
  }
  save(); updateBar(); render();
}

// Drain N crew from roster, weakest type first, keeping G.crew in sync
function loseCrewN(n) {
  if (!n || n <= 0) return;
  n = Math.min(n, G.crew);
  G.crew = Math.max(0, G.crew - n);
  if (!G.crewRoster) return;
  // Drain from cheapest (lowest power) type first
  var order = CREW_TYPES.slice().sort(function(a,b){return a.power - b.power;});
  var remaining = n;
  order.forEach(function(ct) {
    if (remaining <= 0) return;
    var have = G.crewRoster[ct.id] || 0;
    var take = Math.min(have, remaining);
    G.crewRoster[ct.id] = have - take;
    remaining -= take;
  });
}

function resolveRun(evt) {
  var cost=Math.round(purse()*0.10);
  G.cash=Math.max(0,G.cash-cost);
  addLog('Ran from: '+evt.title+'. Lost '+fmt(cost)+' escaping.');
  showModal('GOT AWAY','You slipped away. Cost you '+fmt(cost)+' to disappear fast.',[{label:'Keep Moving',cls:''}]);
}

// ═══════════════════════════════════════════════════════════════════
// CASINO BAN SYSTEM (time-based, survives refresh)
// ═══════════════════════════════════════════════════════════════════
function getCasinoBanInfo() {
  try {
    var raw = localStorage.getItem('dw3_casino_ban');
    if (!raw) return null;
    var info = JSON.parse(raw);
    if (Date.now() < info.until) return info;
    localStorage.removeItem('dw3_casino_ban');
    return null;
  } catch(e) { return null; }
}

function setCasinoBan(amountWon) {
  // Ban duration scales with winnings: 100k = 5min, 1m = 30min, 10m = 3hrs
  var minutes = Math.round(5 * Math.pow(amountWon / 100000, 0.6));
  minutes = Math.max(2, Math.min(minutes, 360));
  var until = Date.now() + minutes * 60000;
  var info = {until: until, minutes: minutes, won: amountWon};
  G.bounced = 1;
  try { localStorage.setItem('dw3_casino_ban', JSON.stringify(info)); } catch(e){}
  return info;
}

function casinoBanTimeLeft() {
  var info = getCasinoBanInfo();
  if (!info) return null;
  var ms = info.until - Date.now();
  if (ms <= 0) return null;
  var mins = Math.floor(ms / 60000);
  var secs = Math.floor((ms % 60000) / 1000);
  return {mins: mins, secs: secs, info: info};
}



// ═══════════════════════════════════════════════════════════════════
// HEAT SYSTEM — per-country, hidden meter, themed factions
// ═══════════════════════════════════════════════════════════════════
var HEAT_FACTIONS = {
  usa: {
    name:'The Commission',
    low:{title:'EYES ON YOU', body:'Word reached the wrong ears. A couple of guys in a diner were asking about someone matching your description. In this city that is never casual. The Commission runs a quiet intelligence network and right now you are a data point.'},
    mid:{title:'THE COMMISSION IS WATCHING', body:'A black Lincoln has been parked outside three different spots you use this week. Different plates each time. Same two guys inside. The Commission does not make moves without surveillance first — and the surveillance phase just ended.'},
    high:{title:'COMMISSION ENFORCER', body:'Tony Calabrese does not take meetings. He takes contracts. When word gets to you that he has been asking around about your operation you understand immediately what that means. The Commission has decided you are a problem that needs a permanent solution.'}
  },
  japan: {
    name:'Yakuza',
    low:{title:'YAKUZA INTEREST', body:'A man in a tailored suit watched you make two transactions from across the street. He did not move. Did not call anyone. Just watched and then walked away. In Tokyo the Yakuza do not need to rush. They have been running these streets for sixty years.'},
    mid:{title:'YAKUZA LIEUTENANT', body:'You receive a beautifully wrapped gift — an empty box with a business card inside. The card has a single phone number. In Japan this is not a threat. It is an invitation. Decline and things escalate. Accept and you negotiate from a position of weakness.'},
    high:{title:'YAKUZA CLEANSING', body:'The Yamaguchi-gumi has formally decided that your operation is an insult to their control of this territory. Three of their enforcers — highly trained, utterly calm, completely without mercy — have been assigned to resolve the situation. This is business. It is nothing personal. That makes it worse.'}
  },
  netherlands: {
    name:'Mocro Maffia',
    low:{title:'MOCRO MAFFIA NOTICE', body:'Graffiti appeared overnight on your most-used corner — a specific tag that locals recognize as a territorial marker. The Mocro Maffia do not waste words. They communicate in actions and symbols. This one means: we see you.'},
    mid:{title:'MOCRO MAFFIA PRESSURE', body:'Three of your regular buyers suddenly stopped answering. Then you find out they were each visited by young men who asked very specific questions about your supply chain. The Mocro Maffia are mapping your network before they move. They are almost done.'},
    high:{title:'MOCRO MAFFIA HIT SQUAD', body:'The Mocro Maffia built their reputation in Amsterdam on one principle: nobody operates on their turf without their blessing, and nobody survives taking that blessing without asking. You have been operating for too long. A squad of four is already mobilized.'}
  },
  egypt: {
    name:'The Brotherhood',
    low:{title:'CAIRO UNDERWORLD STIRS', body:'An old man at the tea house told you a proverb: the river that runs too loud attracts the crocodile. You have been running loud. The Brotherhood — Cairo\'s oldest criminal network stretching from the bazaars to the port — has heard the noise.'},
    mid:{title:'BROTHERHOOD ENFORCERS', body:'Two men in galabeyyas who look like merchants have been following you for three days. They never come close enough to confront. They are establishing your patterns. In a city where everyone knows everyone, the Brotherhood is the eyes of the street and right now the street is watching you.'},
    high:{title:'BROTHERHOOD DECREE', body:'The old families of Cairo\'s underworld have deliberated and reached a verdict: you are operating outside sanctioned boundaries and this is an offense that carries a specific penalty. The Brotherhood enforcer assigned to collect is known as The Accountant. He settles debts precisely.'}
  },
  india: {
    name:'D-Company',
    low:{title:'D-COMPANY SPOTTERS', body:'Mumbai moves fast and talks faster. D-Company has ears in every chai stall, every taxi rank, every back-alley exchange. Someone described your operation to someone who reported it up a chain that ends in Dubai. Dawood Ibrahim\'s network is aware you exist.'},
    mid:{title:'D-COMPANY MUSCLE', body:'A Bollywood-looking man — too well dressed, too calm, too deliberate — introduced himself as someone who facilitates introductions. What he actually meant: D-Company wants a conversation about your future. The fact that he is the one delivering the message means they have already decided what the answer should be.'},
    high:{title:'D-COMPANY CONTRACT', body:'The organization that survived exile, international pressure and decades of Indian law enforcement does not send warnings twice. D-Company\'s local cell has received explicit instructions from overseas. You have made yourself a liability and the company is about to restructure.'}
  },
  venezuela: {
    name:'Los Zetas',
    low:{title:'LOS ZETAS ARE LISTENING', body:'A contact at the port told you to watch yourself — someone has been asking around about independent operators in your lane. Los Zetas did not become the most feared cartel in Latin America by tolerating competition. They are still in the information-gathering phase. That phase ends.'},
    mid:{title:'ZETAS CREW MOVING', body:'Your shipment got intercepted — not by police. By four men who knew exactly where it was, when it was moving and who was carrying it. This is not a coincidence. Los Zetas have informants inside your operation and they have been draining your intelligence for days while they position.'},
    high:{title:'ZETAS DEATH SQUAD', body:'Los Zetas were founded by former Mexican special forces. Their enforcers are trained, disciplined and completely brutal. When the cartel decides an independent operator needs to be eliminated they do not send a message first. You found out about this one only because someone owed you a favor. Now you have minutes.'}
  },
};

// Heat per country: 0-100, hidden from player
function getHeat(countryId) {
  if (!G.countryHeat) G.countryHeat = {};
  return G.countryHeat[countryId] || 0;
}
function addHeat(countryId, amount) {
  if (!G.countryHeat) G.countryHeat = {};
  G.countryHeat[countryId] = Math.min(100, (G.countryHeat[countryId]||0) + amount);
}
function decayHeat() {
  if (!G.countryHeat) return;
  var now = Date.now();
  var last = G.lastHeatDecay || now;
  var minutesPassed = (now - last) / 60000;
  if (minutesPassed < 1) return;
  // Decay 1 heat per minute per country (× Counsel's heat-decay multiplier).
  var _decayMult = (typeof counselHeatDecayMult === 'function') ? counselHeatDecayMult() : 1;
  Object.keys(G.countryHeat).forEach(function(cid) {
    G.countryHeat[cid] = Math.max(0, (G.countryHeat[cid]||0) - minutesPassed * _decayMult);
  });
  G.lastHeatDecay = now;
}

function rollHeatEncounter(countryId) {
  decayHeat();
  var heat = getHeat(countryId);
  if (heat < 5) return; // too cold to matter
  // Chance of encounter scales with heat
  var chance = heat / 300; // max ~33% at full heat
  if (Math.random() > chance) return;
  triggerHeatEncounter(countryId, heat);
}

function triggerHeatEncounter(countryId, heat) {
  var faction = HEAT_FACTIONS[countryId];
  var myPower = totalPower();
  var myDef = totalDefense();
  var hHeatMult = heat < 33 ? 1.0 : heat < 66 ? 1.12 : 1.35;
  // Enemy strength scales off the player's POWER (the stat shown and the stat
  // the fight is decided on), so the displayed matchup matches the outcome.
  // Defense still matters: it tilts the win chance in the player's favor.
  var rivalPower;
  if (myPower < 60) {
    rivalPower = myPower + 25 + Math.floor(Math.random() * 26);
    rivalPower = Math.round(rivalPower * hHeatMult);
  } else {
    var trackFactor = 0.70 + Math.random() * 0.55; // 0.70–1.25 of player power
    rivalPower = Math.round(myPower * trackFactor * hHeatMult);
  }
  rivalPower = Math.max(1, rivalPower);
  // Win chance driven by POWER vs enemy power (what the player sees), with a
  // smaller defensive bonus so armor still helps. Higher power than the enemy
  // => above-even odds; lower power => below-even, exactly as displayed.
  var powerMargin = (myPower - rivalPower) / Math.max(rivalPower, 1);
  var defBonus = Math.min(0.15, (myDef / Math.max(rivalPower, 1)) * 0.12);
  var winChance = Math.min(0.92, Math.max(0.08, 0.50 + powerMargin * 0.55 + defBonus));
  var intensity = heat < 35 ? 'low' : heat < 70 ? 'mid' : 'high';
  var ev = faction[intensity];
  var penalty = heat < 35 ? {cashPct:0.1, dopePct:0.2, crewLoss:1}
              : heat < 70 ? {cashPct:0.2, dopePct:0.4, crewLoss:2}
              :              {cashPct:0.35, dopePct:0.6, crewLoss:3};
  var pcls = myPower >= rivalPower ? 'var(--green2)' : 'var(--red2)';
  var statsHtml2 = '<span style="color:var(--ink3)">Your Power:</span> <strong style="color:'+pcls+'">'+fmtN(myPower)+'</strong>' + ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Enemy Power:</span> <strong style="color:var(--red2)">'+fmtN(rivalPower)+'</strong>' + ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Your Defense:</span> <strong style="color:var(--gold3)">'+fmtN(myDef)+'</strong>' + ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Win chance:</span> <strong style="color:var(--gold3)">'+Math.round(winChance*100)+'%</strong>';
  setConflict('heat_fight');
  showModal(
    faction.name + ' — ' + ev.title,
    '',
    [
      {label: 'STAND AND FIGHT', cls:'d', cb: function() { clearConflict(); resolveHeatFight(countryId, rivalPower, winChance, penalty, faction); }},
      {label: 'DISAPPEAR — Lose 15% cash', cls:'', cb: function() { clearConflict(); resolveHeatRun(countryId, penalty); }}
    ],
    {
      art: getFightArt('heat_' + countryId),
      story: ev.body,
      stats: statsHtml2
    }
  );
}

function resolveHeatFight(countryId, rivalPower, winChance, penalty, faction) {
  var won = Math.random() < winChance;
  if (won) {
    var earn = Math.round(purse() * 0.05);
    G.cash += earn;
    gainXP(60 + G.level * 8);
    // Win reduces heat a bit
    addHeat(countryId, -15);
    var msg = 'You held them off. ' + faction.name + ' backed down for now. Took ' + fmt(earn) + ' off them.';
    if (G.crew > 0 && Math.random() < 0.2) { loseCrewN(1); msg += ' Lost 1 crew member.'; }
    addLog('Heat encounter won vs ' + faction.name + ' in ' + countryId);
    showModal('⚡ HELD THEM OFF', msg, [{label:'Stay Sharp', cls:'p'}]);
  } else {
    var lost = Math.round(purse() * penalty.cashPct);
    G.cash = Math.max(0, G.cash - lost);
    if (penalty.dopePct) { Object.keys(G.dope).forEach(function(k){ var r=Math.ceil((G.dope[k]||0)*penalty.dopePct); G.dope[k]=Math.max(0,(G.dope[k]||0)-r); if(!G.dope[k])delete G.dope[k]; }); }
    if (G.crew > 0) {
      var maxHeatCrew = Math.max(1, Math.floor(G.crew * 0.15));
      var heatCrewLost = Math.min(Math.max(1, Math.floor(Math.random() * (maxHeatCrew + 1))), G.crew);
      loseCrewN(heatCrewLost);
    }
    addHeat(countryId, 10); // losing emboldens them
    gainXP(10);
    addLog('Heat encounter LOST vs ' + faction.name);
    showModal('💀 PUSHED BACK', faction.name + ' made an example of you. Lost ' + fmt(lost) + ' and product.', [{label:'Regroup', cls:'d'}]);
  }
}

function resolveHeatRun(countryId, penalty) {
  var cost = Math.round(purse() * 0.15);
  G.cash = Math.max(0, G.cash - cost);
  addHeat(countryId, 5); // running emboldens them slightly
  addLog('Ran from heat encounter. Lost ' + fmt(cost));
  showModal('SLIPPED AWAY', 'You got out but it cost you ' + fmt(cost) + '. They will be back.', [{label:'Move', cls:''}]);
}

// ═══════════════════════════════════════════════════════════════════
// INTERPOL SYSTEM
// Only activates once ALL cities bought off
// ═══════════════════════════════════════════════════════════════════
function allCitiesBoughtOff() {
  if (!G.buyoffs) return false;
  return COUNTRIES.every(function(co) {
    return co.cities.every(function(city) { return G.buyoffs.status[city]; });
  });
}

function addInterpol(amount) {
  if (!allCitiesBoughtOff()) return;
  G.interpolHeat = Math.min(100, (G.interpolHeat||0) + amount);
}

function rollInterpolEncounter() {
  if (!allCitiesBoughtOff()) return;
  decayHeat();
  var ih = G.interpolHeat || 0;
  if (ih < 10) return;
  var chance = ih / 400;
  if (Math.random() > chance) return;
  triggerInterpolEncounter();
}

function triggerInterpolEncounter() {
  var myPower = totalPower();
  var myDef = totalDefense();
  // Interpol: always significantly harder than regular encounters
  // Interpol skips Phase 1 — always Phase 2 but with a nastier range (0.90-1.60×)
  // meaning even a well-geared player will often face a stronger opponent
  var iHeat = getHeat(G.country);
  var iHeatMult = iHeat < 33 ? 1.0 : iHeat < 66 ? 1.15 : 1.40;
  var iTrackFactor = 0.90 + Math.random() * 0.70; // 0.90-1.60×
  var rivalPower = Math.round(myDef * iTrackFactor * iHeatMult);
  rivalPower = Math.max(80, rivalPower); // hard floor so fresh arrests still sting
  var iMargin = (myDef - rivalPower) / Math.max(rivalPower, 1);
  var winChance = Math.min(0.72, Math.max(0.05, 0.40 + iMargin * 0.55));

  setConflict('interpol');
  showModal(
    'INTERPOL OPERATION',
    '',
    [
      {label:'FIGHT THE TASK FORCE', cls:'d', cb:function(){ clearConflict(); resolveInterpolFight(winChance); }},
      {label:'SURRENDER — Jail + Massive Fine', cls:'', cb:function(){ clearConflict(); resolveInterpolJail(); }}
    ],
    {art: getFightArt('interpol_facility'), story: 'International authorities have been tracking your global operation. An Interpol task force has moved in.',
     stats: '<span style="color:var(--ink3)">Your Defense:</span> <strong>' + fmtN(myDef) + '</strong> &nbsp;|&nbsp; <span style="color:var(--ink3)">Task force:</span> <strong style="color:var(--red2)">' + fmtN(rivalPower) + '</strong> &nbsp;|&nbsp; <span style="color:var(--ink3)">Win chance:</span> <strong style="color:var(--gold3)">' + Math.round(winChance*100) + '%</strong>'}
  );
}

function resolveInterpolFight(winChance) {
  var won = Math.random() < winChance;
  if (won) {
    G.interpolHeat = Math.max(0, (G.interpolHeat||0) - 30);
    gainXP(500 + G.level * 20);
    addLog('Escaped Interpol task force.');
    showModal('ESCAPED', 'You slipped through the net. Interpol will regroup. Your global heat dropped significantly.', [{label:'Disappear', cls:'p'}]);
  } else {
    resolveInterpolJail();
  }
}

function resolveInterpolJail() {
  var fine = Math.round(purse() * 0.5);
  G.dope = {};
  wipeInv();
  loseCrewN(G.crew);
  G.cash = Math.max(0, G.cash - fine);
  G.interpolHeat = 0;
  addLog('INTERPOL: Arrested. Lost everything + ' + fmt(fine) + ' fine. Earned trophies kept.');
  showModal(
    'INTERPOL ARREST',
    'Interpol has brought down your operation. You lost ALL inventory, assets, and crew, AND paid a ' + fmt(fine) + ' fine on top. Your exclusively earned items survive. Your global heat has been reset. Start rebuilding.',
    [{label:'Back to Zero', cls:'d'}]
  );
}


// ═══════════════════════════════════════════════════════════════════
// BORDER / CUSTOMS ENCOUNTER SYSTEM
// Triggers on international travel (~28% base chance).
// Bypassed if ALL cities in the destination country are bought off.
// Three encounter types: drug dogs, cash/undeclared funds, arms search.
// ═══════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════
// BRIBE SCALING SYSTEM
// Returns a multiplier on top of the base bribe % based on player wealth.
// Intervals (on G.cash):
//   < $1B          : 1.0×  (vanilla)
//   $1B  – $10B    : 2.0×  (noticeable)
//   $10B – $100B   : 3.5×  (painful)
//   $100B– $1T     : 6.0×  (crippling)
//   > $1T          : 10.0× (existential)
// Applied multiplicatively to all bribe percentages and cop-deal bribes.
// ═══════════════════════════════════════════════════════════════════
function bribeScale() {
  var cash = G.cash || 0;
  var B  = 1e9;   // 1 Billion
  var T  = 1e12;  // 1 Trillion
  if (cash < B)          return 1.0;
  if (cash < 10 * B)     return 2.0;
  if (cash < 100 * B)    return 3.5;
  if (cash < T)          return 6.0;
  return 10.0;
}

// Returns a human-readable label for the current tier (shown in modal stats)
function bribeTierLabel() {
  var cash = G.cash || 0;
  var B  = 1e9;
  var T  = 1e12;
  if (cash < B)          return null; // no label below 1B — silent
  if (cash < 10 * B)     return '🔴 BILLIONAIRE TIER ×2';
  if (cash < 100 * B)    return '🔴 MEGA-RICH TIER ×3.5';
  if (cash < T)          return '🔴 OLIGARCH TIER ×6';
  return '💀 TRILLIONAIRE TIER ×10';
}

var BORDER_EVENTS = [
  // — DRUG SNIFFERS —
  {
    id: 'drug_dogs',
    type: 'drugs',
    title: '🐕 SNIFFER DOGS FLAGGED YOUR BAGS',
    flavor: {
      usa:         'TSA K-9 units went rigid the moment you stepped through the terminal. The handler is already on his radio. Two more officers are walking towards you from the far gate. You have approximately fifteen seconds to decide.',
      japan:       'Japanese Customs Service dogs are a different breed — trained to detect trace quantities invisible to human senses. The dog sat. That is the signal. Two officers in white gloves are already snapping on latex.',
      netherlands: 'Schiphol customs canines are legendary among smugglers. The beagle locked onto your luggage and the handler called it in before you could even reach for your boarding pass. FIOD agents are on their way.',
      egypt:       'Cairo airport security dogs work every international terminal. The German Shepherd stopped, sat, and stared at your carry-on with absolute conviction. The handler spoke quietly into his earpiece. You are surrounded.',
      india:       'BSF narcotic detection dogs work Mumbai\'s international terminal in rotating shifts. This one found something. The NDPS officer approaching you has seen this scene a hundred times and is completely unmoved.',
      venezuela:   'SEBIN drug interdiction dogs patrol Maiquetía airport with their handlers around the clock. The dog sat. The handler smiled. In Venezuela that smile means a conversation is about to get very expensive.'
    },
    penalty: function() {
      // Seize 30-60% of dope held
      var pct = 0.30 + Math.random() * 0.30;
      var lost = 0;
      Object.keys(G.dope).forEach(function(k) {
        var take = Math.ceil((G.dope[k]||0) * pct);
        G.dope[k] = Math.max(0, (G.dope[k]||0) - take);
        if (!G.dope[k]) delete G.dope[k];
        lost += take;
      });
      return lost > 0
        ? fmtN(lost) + ' units of product confiscated at the border.'
        : 'Officers found traces but nothing seized — you got lucky on quantity.';
    },
    bribeLabel: function(co) { var pct = 0.08 * bribeScale(); return 'Tip the Handler — ' + fmt(Math.round(purse() * pct)); },
    bribeAmt: function() { return Math.round(purse() * 0.08 * bribeScale()); },
    noCanAfford: function() { return G.cash < Math.round(G.cash * 0.08) || dopeHeld() === 0; }
  },
  // — UNDECLARED FUNDS —
  {
    id: 'cash_check',
    type: 'cash',
    title: '💵 CUSTOMS FLAGGED UNDECLARED FUNDS',
    flavor: {
      usa:         'FinCEN and Customs work every major terminal for cash smuggling. They pulled you for secondary screening and the body scanner flagged dense masses of currency. A Homeland Security Investigations agent is flipping through a thick stack of bills with professional calm.',
      japan:       'Japan Customs requires declaration of all cash exceeding ¥1 million. An officer politely but firmly asked you to step aside. Your luggage is open on the inspection table. The counting machine is already running.',
      netherlands: 'EU customs regulations mandate declaration of cash above €10,000. A FIOD-ECD officer identified you based on a passenger risk profile and pulled you for a full financial inspection. The forms on his desk are already filled in with your name.',
      egypt:       'Egyptian Customs Authority controls are strict on foreign currency — both import and export. A senior inspector in a crisp uniform is methodically going through your bags while a currency-counting machine hums beside him.',
      india:       'CBIC officers flagged your profile at Mumbai Chhatrapati Shivaji. Cash beyond customs limits is a serious offense under FEMA. An officer with epaulettes is already consulting with a supervisor on the amount found.',
      venezuela:   'SENIAT customs agents pulled you from the international queue. Bolivar controls and hard currency restrictions make any undeclared cash a severe offense. Two agents are counting your money on a steel table.'
    },
    penalty: function() {
      var pct = 0.25 + Math.random() * 0.25;
      var lost = Math.round(purse() * pct);
      G.cash = Math.max(0, G.cash - lost);
      return fmt(lost) + ' seized as undeclared funds. No charges filed — this time.';
    },
    bribeLabel: function(co) { var pct = 0.12 * bribeScale(); return 'Pay Off the Inspector — ' + fmt(Math.round(purse() * pct)); },
    bribeAmt: function() { return Math.round(purse() * 0.12 * bribeScale()); },
    noCanAfford: function() { return false; }
  },
  // — ARMS / CONTRABAND CHECK —
  {
    id: 'arms_check',
    type: 'arms',
    title: '🔫 BORDER CONTROL FOUND CONTRABAND',
    flavor: {
      usa:         'TSA flagged your luggage in the X-ray. The supervisor pulled the belt and put your bag in a separate room. ATF liaisons work international arrivals and one is already walking towards the screening area pulling on latex gloves.',
      japan:       'Japan has some of the strictest arms import laws on the planet. Zero tolerance. The customs X-ray operator called a supervisor immediately. National Police Agency officers are already in the terminal and they are not walking slowly.',
      netherlands: 'Dutch Marechaussee border security runs automated X-ray AI flagging on all international arrivals. Your scan triggered an automatic alert. Three officers arrived within ninety seconds — thorough, efficient, and completely by the book.',
      egypt:       'Egyptian airport security maintains strict contraband controls. Military intelligence works the international terminal. An officer who introduced himself only as Colonel has your bag on the table and has not looked up since he opened it.',
      india:       'CISF arms interdiction at international airports is rigorous. Your carry-on flagged the X-ray operator who called BSF backup immediately. Two armed officers escorted you to secondary inspection without a word.',
      venezuela:   'FANB military intelligence controls Venezuelan international borders. They are not looking for contraband — they are looking for anything that gives them leverage. One officer found something and now three more have joined him.'
    },
    penalty: function() {
      // Seize one random weapon/armor item if owned, else small cash fine
      var ownedWeapons = ITEMS.filter(function(it) {
        return (it.cat === 'weapon' || it.cat === 'armor') && (G.inv[it.id]||0) > 0;
      });
      if (ownedWeapons.length > 0) {
        var target = ownedWeapons[Math.floor(Math.random() * ownedWeapons.length)];
        G.inv[target.id] = Math.max(0, (G.inv[target.id]||0) - 1);
        if (!G.inv[target.id]) delete G.inv[target.id];
        return target.name + ' confiscated at the border. No arrest — not this time.';
      } else {
        var fine = Math.round(purse() * 0.10);
        G.cash = Math.max(0, G.cash - fine);
        return 'Nothing found but they hit you with a processing fine of ' + fmt(fine) + '.';
      }
    },
    bribeLabel: function(co) { var pct = 0.10 * bribeScale(); return 'Grease the Officer — ' + fmt(Math.round(purse() * pct)); },
    bribeAmt: function() { return Math.round(purse() * 0.10 * bribeScale()); },
    noCanAfford: function() { return false; }
  }
];

function allDestCitiesBoughtOff(countryId) {
  if (!G.buyoffs) return false;
  var co = COUNTRIES.find(function(c) { return c.id === countryId; });
  if (!co) return false;
  return co.cities.every(function(city) { return G.buyoffs.status[city]; });
}

function rollBorderEncounter(destCountryId) {
  // Skip if destination is fully bought off
  if (allDestCitiesBoughtOff(destCountryId)) return false;
  // Base 28% chance, scales slightly with dope held
  var dopeBonus = Math.min(dopeHeld() / 2000, 0.12); // up to +12% extra if carrying lots
  var chance = 0.28 + dopeBonus;
  return Math.random() < chance;
}

function triggerBorderEncounter(destCountryId) {
  var co = COUNTRIES.find(function(c) { return c.id === destCountryId; });
  // Pick a random event — filter drug dogs if carrying nothing
  var pool = BORDER_EVENTS.slice();
  if (dopeHeld() === 0) pool = pool.filter(function(e) { return e.type !== 'drugs'; });
  var evt = pool[Math.floor(Math.random() * pool.length)];
  var flavor = evt.flavor[destCountryId] || evt.flavor['usa'];
  var bribeAmt = evt.bribeAmt();
  var hasFixer = (G.inv['fixer']||0) > 0;

  var btns = [];
  if (hasFixer) {
    btns.push({label:'Use The Fixer — 70% chance', cls:'', cb: function() {
      G.inv['fixer']--; if (!G.inv['fixer']) delete G.inv['fixer'];
      if (Math.random() < 0.70) {
        addLog('Fixer smoothed it over at ' + co.name + ' border. Clean entry.');
      } else {
        addLog('Fixer failed at border.');
        addHeat(destCountryId, 12);
        if (Math.random() < 0.20) {
          borderJail(co, "The fixer's contact blew the cover. Officers pressed full charges.");
        } else {
          var msg2 = evt.penalty();
          showModal('\u274C FIXER FAILED', msg2, [{label:'Cut the Losses', cls:'d'}]);
        }
      }
    }});
  }
  btns.push({label:'Bribe — ' + fmt(bribeAmt) + ' (' + Math.round(co.failRate * 100) + '% backfire \u2192 jail)', cls:'', cb: function() {
    borderBribe(bribeAmt, co, evt, destCountryId);
  }});
  btns.push({label:'Submit — Take the Search', cls:'d', cb: function() {
    if (Math.random() < 0.10) {
      addHeat(destCountryId, 12);
      borderJail(co, "Even cooperating wasn't enough — they found too much to ignore.");
    } else {
      var msg = evt.penalty();
      addHeat(destCountryId, 10);
      addLog('Border check in ' + co.name + ': submitted. ' + msg);
      clearConflict();
      showModal('\uD83D\uDEC2 SEARCHED & SEIZED', msg, [{label:'Walk It Off', cls:'d'}]);
    }
  }});

  var stats = '<span style="color:var(--ink3)">Bribe:</span> <strong style="color:var(--gold3)">' + fmt(bribeAmt) + '</strong>' +
              ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Backfire risk:</span> <strong style="color:var(--red2)">' + Math.round(co.failRate * 100) + '%</strong>' +
              ' &nbsp;|&nbsp; <span style="color:var(--ink3)">Carrying:</span> <strong style="color:var(--ink)">' + dopeHeld() + ' units</strong>';
  setConflict('border');
  showModal(co.flag + ' ' + evt.title, '', btns, {art: getFightArt('border_' + destCountryId), story: flavor, stats: stats});
}

function borderJail(co, reason) {
  // Jail at border: lose all dope & regular inv, 50% cash fine, keep level/crew/xp + special items
  var fine = Math.round(purse() * 0.50);
  G.dope = {};
  wipeInv();
  G.cash = Math.max(0, G.cash - fine);
  G.streak = 0;
  addLog('BORDER ARREST in ' + co.name + '. ' + reason + ' Lost all dope & assets. Paid ' + fmt(fine) + ' fine. Earned trophies kept.');
  showModal(
    '🚨 DETAINED & DEPORTED',
    reason + ' Authorities confiscated everything — all product, all regular assets. A ' + fmt(fine) + ' fine was levied on the spot. Your exclusively earned items survive. You keep your cash remainder, your crew, your level and your XP.',
    [{label: 'Back to Square One', cls: 'd'}]
  );
}
function borderBribe(amt, co, evt, destCountryId) {
  if (G.cash < amt) {
    showModal('BROKE', "Can't afford the bribe. You're submitting to the search.", [{label:'Damn', cls:'d', cb: function() {
      // Submitting without bribe money: penalty + small jail risk (15%)
      if (Math.random() < 0.15) {
        borderJail(co, 'No bribe and they found enough to press charges.');
      } else {
        var msg = evt.penalty();
        addHeat(destCountryId, 10);
        addLog('Border check: no bribe money. Took the hit. ' + msg);
        showModal('🛂 SEARCHED & SEIZED', msg, [{label:'Move On', cls:'d'}]);
      }
    }}]);
    return;
  }
  // Bribe attempt — backfire chance uses country failRate (same as cop bribes)
  if (Math.random() < co.failRate) {
    // Bribe backfired: officer escalated — jail + 50% fine
    G.cash = Math.max(0, G.cash - amt); // bribe money is gone too
    addHeat(destCountryId, 20);
    borderJail(co, 'The officer took your money and called his supervisor. They pressed full charges.');
  } else {
    G.cash -= amt;
    addHeat(destCountryId, 3);
    clearConflict();
    addLog('Bribed border officer in ' + co.name + ' for ' + fmt(amt) + '. Waved through.');
    showModal('✅ WAVED THROUGH', 'The officer pocketed the cash without breaking eye contact. You are clear to proceed.', [{label:'Move Fast', cls:'p'}]);
  }
}

// TAB ROUTING
// ═══════════════════════════════════════════════════════════════════
function showTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.tab').forEach(function(t) {
    t.classList.toggle('active', t.getAttribute('data-tab') === tab);
  });
  // Projects tab always lands on the project list, not a stale sub-page.
  if (tab === 'projects') { try { projectStep = 'list'; projectSelected = null; } catch (e) {} }
  scrollToTop();
  render();
}

function scrollToTop() {
  window.scrollTo(0, 0);
  var main = document.getElementById('main');
  if (main) main.scrollTop = 0;
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function render() {
  if (!G) return;
  if (window._navScrollTop) { window._navScrollTop = false; scrollToTop(); }
  var el = document.getElementById('main');
  if (currentTab==='home')     renderHome(el);
  else if (currentTab==='deal')     renderDeal(el);
  else if (currentTab==='vegas')    renderVegas(el);
  else if (currentTab==='crew')     renderCrew(el);
  else if (currentTab==='cartel')   renderCartel(el);
  else if (currentTab==='inv')      renderInv(el);
  else if (currentTab==='missions') renderMissions(el);
  else if (currentTab==='jobs')     renderJobs(el);
  else if (currentTab==='fights')   renderFights(el);
  else if (currentTab==='facilities') renderFacilities(el);
  else if (currentTab==='projects') renderProjects(el);
}

