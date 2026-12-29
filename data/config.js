/* ============================================================
   DOPE WARS — GAME DATA / CONFIG  (data/config.js)
   ============================================================ */

/* Pure design data — the numbers you tune to balance the game:
   drugs, countries, distances, items, crew, missions, jobs.
   No logic here. Safe to edit freely. Loaded first. */

var DRUGS = [
  {id:'weed',    name:'Weed',    home:'usa',         base:150},
  {id:'cocaine', name:'Cocaine', home:'venezuela',   base:600},
  {id:'shrooms', name:'Shrooms', home:'japan',       base:820},
  {id:'tusi',    name:'Tusi',    home:'venezuela',   base:1150},
  {id:'x',       name:'E / X',   home:'netherlands', base:300},
  {id:'acid',    name:'Acid',    home:'usa',         base:225},
  {id:'speed',   name:'Speed',   home:'india',       base:250},
  {id:'opium',   name:'Opium',   home:'egypt',       base:400}
];

var COUNTRIES = [
  {id:'usa',         name:'USA',         flag:'🇺🇸', failRate:0.07, risk:0.08, cities:['New York','Los Angeles','Chicago']},
  {id:'japan',       name:'Japan',       flag:'🇯🇵', failRate:0.15, risk:0.12, cities:['Tokyo','Osaka','Kyoto']},
  {id:'netherlands', name:'Netherlands', flag:'🇳🇱', failRate:0.04, risk:0.05, cities:['Amsterdam','Rotterdam','The Hague']},
  {id:'egypt',       name:'Egypt',       flag:'🇪🇬', failRate:0.06, risk:0.07, cities:['Cairo','Alexandria','Luxor']},
  {id:'india',       name:'India',       flag:'🇮🇳', failRate:0.05, risk:0.06, cities:['Mumbai','Delhi','Kolkata']},
  {id:'venezuela',   name:'Venezuela',   flag:'🇻🇪', failRate:0.02, risk:0.04, cities:['Caracas','Maracaibo','Valencia']}
];

// Distance from drug home to each country — determines price multiplier
var DIST = {
  usa:        {usa:0, netherlands:2, japan:4, egypt:4, india:5, venezuela:1},
  netherlands:{usa:2, netherlands:0, japan:4, egypt:2, india:3, venezuela:3},
  japan:      {usa:4, netherlands:4, japan:0, egypt:4, india:3, venezuela:5},
  egypt:      {usa:4, netherlands:2, japan:4, egypt:0, india:2, venezuela:4},
  india:      {usa:5, netherlands:3, japan:3, egypt:2, india:0, venezuela:4},
  venezuela:  {usa:1, netherlands:3, japan:5, egypt:4, india:4, venezuela:0}
};

// City micro-variance offsets — first city in country is cheapest hub, last is premium
var CITY_OFFSET = [0.93, 1.00, 1.08]; // index = position in country.cities array

var ITEMS = [
  // WEAPONS  ─ sorted by lvl ascending. UNIFIED ECONOMY (cohesive with Armor + Assets):
  //   - Primary atk follows a mild efficiency curve: $/atk drops smoothly
  //     from ~$1500 at bat tier to ~$700 at war jet (≈2.1× spread). Closes
  //     the stack-cheap-weapons exploit without min/max math.
  //   - Top-tier weapons (M2B and up) carry SECONDARY def / inf to justify
  //     the bigger prices. Secondary stats are priced INEFFICIENTLY against
  //     their specialist categories — $5k/def vs armor's ~$600/def; $50k/inf
  //     vs assets' ~$3-5k/inf — so weapons are not the smart way to buy def
  //     or influence. They're combat tools that flex prestige at the top.
  //   - Anchor: 3,500-atk War Jet hits $20M via 1,000 secondary def + 250
  //     secondary inf, sitting below the $120M Aircraft Carrier (which
  //     carries more inf for crew-cap purposes).
  {id:'bat',            name:'Baseball Bat',         cat:'weapon', atk:1,    def:0,    inf:0,   stor:0, cost:1500,       lvl:1},
  {id:'knife',          name:'Knife',                cat:'weapon', atk:3,    def:0,    inf:0,   stor:0, cost:4200,       lvl:1},
  {id:'brass_knuckles', name:'Brass Knuckles',       cat:'weapon', atk:2,    def:0,    inf:0,   stor:0, cost:2800,       lvl:1},
  {id:'pistol',         name:'Pistol',               cat:'weapon', atk:9,    def:0,    inf:0,   stor:0, cost:11500,      lvl:3},
  {id:'revolver',       name:'Revolver',             cat:'weapon', atk:13,   def:0,    inf:0,   stor:0, cost:15500,      lvl:4},
  {id:'shotgun',        name:'Shotgun',              cat:'weapon', atk:18,   def:0,    inf:0,   stor:0, cost:20500,      lvl:5},
  {id:'katana',         name:'Katana',               cat:'weapon', atk:22,   def:0,    inf:0,   stor:0, cost:24500,      lvl:6},
  {id:'uzi',            name:'Uzi',                  cat:'weapon', atk:30,   def:0,    inf:0,   stor:0, cost:32500,      lvl:8},
  {id:'crossbow',       name:'Crossbow',             cat:'weapon', atk:42,   def:0,    inf:0,   stor:0, cost:44500,      lvl:10},
  {id:'grenade',        name:'Grenade',              cat:'weapon', atk:65,   def:0,    inf:0,   stor:0, cost:67000,      lvl:12},
  {id:'mp5',            name:'MP5 SMG',              cat:'weapon', atk:88,   def:0,    inf:0,   stor:0, cost:89000,      lvl:14},
  {id:'rpg',            name:'RPG',                  cat:'weapon', atk:130,  def:0,    inf:0,   stor:0, cost:128000,     lvl:15},
  {id:'ak47',           name:'AK-47',                cat:'weapon', atk:175,  def:0,    inf:0,   stor:0, cost:170000,     lvl:19},
  {id:'flame',          name:'Flamethrower',         cat:'weapon', atk:230,  def:0,    inf:0,   stor:0, cost:218000,     lvl:23},
  {id:'sniper',         name:'Dragunov Sniper',      cat:'weapon', atk:300,  def:0,    inf:0,   stor:0, cost:282000,     lvl:27},
  {id:'m2b',            name:'M2 Browning',          cat:'weapon', atk:420,  def:0,    inf:40,   stor:0, cost:510000,     lvl:31},
  {id:'minigun',        name:'Minigun',              cat:'weapon', atk:700,  def:0,    inf:130,  stor:0, cost:1000000,    lvl:35},
  {id:'tank',           name:'Tank',                 cat:'weapon', atk:1500, def:500,  inf:1390, stor:0, cost:5100000,    lvl:50},
  {id:'warjet',         name:'War Jet',              cat:'weapon', atk:3500, def:1000, inf:6700, stor:0, cost:20000000,   lvl:60},
  // ARMOR  ─ stackable; each adds to totalDefense(). Sorted by lvl ascending.
  // Mild efficiency curve: $/def IMPROVES with tier (helmet ~$700/def → reactive
  // armor ~$608/def, ≈1.15× spread). Higher-tier armor is the smarter def buy,
  // matching the philosophy applied to weapons. Secondary stats (atk/inf on a
  // few pieces) ride as free flavor — armor's job is just to be the efficient
  // def source.
  {id:'helmet',         name:'Helmet',               cat:'armor',  atk:0,   def:3,  inf:0,  stor:0, cost:2100,      lvl:1},
  {id:'vest',           name:'Bulletproof Vest',     cat:'armor',  atk:0,   def:5,  inf:0,  stor:0, cost:3500,      lvl:2},
  {id:'stab_vest',      name:'Stab Vest',            cat:'armor',  atk:0,   def:7,  inf:0,  stor:0, cost:4800,      lvl:3},
  {id:'tactical_gloves',name:'Tactical Gloves',      cat:'armor',  atk:0,   def:9,  inf:0,  stor:0, cost:6100,      lvl:4},
  {id:'forearm_guards', name:'Forearm Guards',       cat:'armor',  atk:0,   def:11, inf:0,  stor:0, cost:7400,      lvl:5},
  {id:'combat_boots',   name:'Combat Boots',         cat:'armor',  atk:0,   def:14, inf:0,  stor:0, cost:9400,      lvl:6},
  {id:'bodyarmour',     name:'Body Armour',          cat:'armor',  atk:0,   def:17, inf:0,  stor:0, cost:11400,     lvl:7},
  {id:'kevlar_gloves',  name:'Kevlar Gloves',        cat:'armor',  atk:0,   def:21, inf:0,  stor:0, cost:14000,     lvl:8},
  {id:'kevlar',         name:'Kevlar Suit',          cat:'armor',  atk:0,   def:28, inf:0,  stor:0, cost:18600,     lvl:10},
  {id:'ballistic_mask', name:'Ballistic Mask',       cat:'armor',  atk:0,   def:33, inf:7,  stor:0, cost:52500,     lvl:11},
  {id:'shield',         name:'Riot Shield',          cat:'armor',  atk:3,   def:48, inf:0,  stor:0, cost:35600,     lvl:14},
  {id:'tactical_helmet',name:'Tactical Helmet',      cat:'armor',  atk:0,   def:70, inf:0,  stor:0, cost:46200,     lvl:18},
  {id:'spider_silk_vest',name:'Spider-Silk Vest',    cat:'armor',  atk:0,   def:105,inf:12, stor:0, cost:111400,    lvl:24},
  {id:'ceramic_plate',  name:'Ceramic Plate Carrier',cat:'armor',  atk:0,   def:150,inf:0,  stor:0, cost:96000,     lvl:30},
  {id:'exosuit',        name:'Exo Suit',             cat:'armor',  atk:18,  def:260,inf:22, stor:0, cost:245200,    lvl:38},
  {id:'reactive_armor', name:'Reactive Armor Suit',  cat:'armor',  atk:12,  def:420,inf:0,  stor:0, cost:267700,    lvl:45},
  // VEHICLES ─ multi-role units. UNIFIED ECONOMY (specialist curves with 1.25×
  //   secondary penalty across every stat — vehicles aren't specialists in any
  //   single stat). Atk at weapon $/atk × 1.25, def at armor $/def × 1.25,
  //   inf at asset $/inf × 1.25. Prices anchored where the user wanted them
  //   (AC at $120M, Stealth at $25M, etc.); INF takes the load to fit the
  //   anchors because 300 inf = 1 crew slot, making big inf counts a real
  //   in-game lever rather than wasted padding.
  // Low-tier vehicles (car/motorbike) stay atk-focused — at $5k+/inf even
  //   1 inf doesn't fit a $12k vehicle's budget. High-tier vehicles carry
  //   substantial INF as a presence/crew-cap dividend on top of combat stats.
  // Asset hierarchy preserved: AC at 45,500 inf for $120M = $2640/inf vs
  //   Private Archipelago at 60,000 inf for $150M = $2500/inf — archipelago
  //   stays the cheapest inf source.
  {id:'car',            name:'Street Car',           cat:'vehicle', atk:6,    def:1,    inf:0,     stor:0, cost:12000,      lvl:2},
  {id:'motorbike',      name:'Sport Motorbike',      cat:'vehicle', atk:12,   def:0,    inf:0,     stor:0, cost:18000,      lvl:4},
  {id:'suv',            name:'Armoured SUV',         cat:'vehicle', atk:20,   def:13,   inf:9,     stor:0, cost:80000,      lvl:8},
  {id:'van',            name:'Armored Cargo Van',    cat:'vehicle', atk:10,   def:22,   inf:17,    stor:0, cost:120000,     lvl:10},
  {id:'boat',           name:'Speedboat',            cat:'vehicle', atk:80,   def:10,   inf:20,    stor:0, cost:200000,     lvl:12},
  {id:'muscle_car',     name:'Muscle Car',           cat:'vehicle', atk:150,  def:15,   inf:41,    stor:0, cost:380000,     lvl:13},
  {id:'sports_car',     name:'Sports Car',           cat:'vehicle', atk:100,  def:15,   inf:72,    stor:0, cost:450000,     lvl:14},
  {id:'chopper',        name:'Attack Chopper',       cat:'vehicle', atk:200,  def:80,   inf:247,   stor:0, cost:1200000,    lvl:22},
  {id:'drone',          name:'Strike Drone',         cat:'vehicle', atk:400,  def:40,   inf:296,   stor:0, cost:1500000,    lvl:27},
  {id:'sub',            name:'Submarine',            cat:'vehicle', atk:200,  def:80,   inf:423,   stor:0, cost:1600000,    lvl:30},
  {id:'destroyer',      name:'Destroyer Ship',       cat:'vehicle', atk:400,  def:100,  inf:867,   stor:0, cost:3200000,    lvl:32},
  {id:'stealth',        name:'Stealth Bomber',       cat:'vehicle', atk:800,  def:500,  inf:9155,  stor:0, cost:25000000,   lvl:45},
  {id:'aircraft_carrier',name:'Aircraft Carrier',    cat:'vehicle', atk:2000, def:2000, inf:45500, stor:0, cost:120000000,  lvl:55},
  // ASSETS (influence — raises crew cap). INFLUENCE EFFICIENCY CURVE:
  // inf-per-dollar RISES up this ladder (Sculpture ~200/$1M → Archipelago ~400/$1M),
  // so bigger assets are always the smarter influence buy. Assets are THE
  // influence engine; vehicles below carry only token clout at poor efficiency.
  // A small asset portfolio (a couple of each) reaches the Fights-tab boss
  // crew caps — making the bosses a genuine mid/late-game goal, reachable
  // through normal empire-building rather than stacking cheap items. Sorted by lvl.
  {id:'sculpture',          name:'Sculpture',           cat:'asset', atk:0, def:0, inf:10,    stor:0, cost:50000,     lvl:3},
  {id:'painting',           name:'Painting',            cat:'asset', atk:0, def:0, inf:24,    stor:0, cost:100000,    lvl:5},
  {id:'restaurant',         name:'Restaurant',          cat:'asset', atk:0, def:0, inf:80,    stor:0, cost:300000,    lvl:8},
  {id:'gallery',            name:'Art Gallery',         cat:'asset', atk:0, def:0, inf:230,   stor:0, cost:800000,    lvl:12},
  {id:'nightclub',          name:'Nightclub',           cat:'asset', atk:0, def:0, inf:380,   stor:0, cost:1300000,   lvl:15},
  {id:'yacht',              name:'Yacht',               cat:'asset', atk:0, def:0, inf:680,   stor:0, cost:2000000,   lvl:20},
  {id:'hotel',              name:'Hotel',               cat:'asset', atk:0, def:0, inf:1400,  stor:0, cost:4000000,   lvl:25},
  {id:'casino',             name:'Casino',              cat:'asset', atk:0, def:0, inf:2300,  stor:0, cost:6000000,   lvl:28},
  {id:'mansion',            name:'Mansion',             cat:'asset', atk:0, def:0, inf:3400,  stor:0, cost:8000000,   lvl:35},
  {id:'skyscraper',         name:'Skyscraper',          cat:'asset', atk:0, def:0, inf:9000,  stor:0, cost:25000000,  lvl:40},
  {id:'island',             name:'Private Island',      cat:'asset', atk:0, def:0, inf:24000, stor:0, cost:50000000,  lvl:45},
  {id:'private_archipelago',name:'Private Archipelago', cat:'asset', atk:0, def:0, inf:60000, stor:0, cost:150000000, lvl:55},
  // STORAGE
  {id:'stash',     name:'Stash House',       cat:'storage',atk:0,   def:0,  inf:0,  stor:50, cost:125000,  lvl:10},
  {id:'containers',name:'Containers Yard',   cat:'storage',atk:0,   def:0,  inf:0,  stor:175, cost:250000,  lvl:15},
  {id:'warehouse', name:'Commercial Warehouse',cat:'storage',atk:0, def:0,  inf:0,  stor:650,cost:500000, lvl:20},
  {id:'distcenter',name:'Distribution Center',cat:'storage',atk:0, def:0,  inf:0,  stor:2300,cost:1500000, lvl:25},
  {id:'hub',       name:'Logistics Hub',     cat:'storage',atk:0,   def:0,  inf:0,  stor:4800,cost:3750000,lvl:30},
  {id:'terminal',  name:'Intermodal Terminal',cat:'storage',atk:0,  def:0,  inf:0,  stor:15500,cost:7500000,lvl:35},
  {id:'port',      name:'Maritime Port',     cat:'storage',atk:0,   def:0,  inf:0,  stor:50000,cost:50000000,lvl:40},
  // SPECIAL (consumables)
  {id:'fixer',     name:'The Fixer',         cat:'special',atk:0,   def:0,  inf:0,  stor:0,  cost:5000000,  lvl:3,  consumable:true, note:'70% chance to walk — cheaper gamble'},
  {id:'judge',     name:'Buy Off Judge',     cat:'special',atk:0,   def:0,  inf:0,  stor:0,  cost:30000000, lvl:5,  consumable:true, note:'Guaranteed get out of jail card'},
  {id:'politician',name:'Buy Off Politician',cat:'special',atk:0,   def:0,  inf:0,  stor:0,  cost:80000000, lvl:10, consumable:true, note:'Kills IRS investigation instantly'}
];

var CREW_TYPES = [
  // Rebalanced so higher tiers are MORE cost-efficient per unit of power
  // (was the reverse). $/power curve: 750 → 625 → 556 → 444 → 360.
  // Power scales aggressively at the top because higher tiers are gated by
  // crew-cap slots; once you can hold them, they should hit hard. Used
  // both as combat power AND as currency for facility upgrades.
  {id:'thug',      name:'Street Thug', power:2,    cost:1500,    lvl:1},
  {id:'dealer',    name:'Dealer',      power:8,    cost:5000,    lvl:3},
  {id:'soldier',   name:'Soldier',     power:36,   cost:20000,   lvl:8},
  {id:'hitman',    name:'Hitman',      power:180,  cost:80000,   lvl:15},
  {id:'captain',   name:'Captain',     power:1000, cost:360000,  lvl:25},
  {id:'underboss', name:'Underboss',   power:3000, cost:1000000, lvl:35}
];

var MISSIONS = [
  // ── STARTER ──
  {id:'m0',  name:'Dead Broke',        desc:'Sell anything, just once. Starter lifeline.',                       type:'deals',       target:1,   reward:{cash:500,    xp:100,   inf:2},   diff:'Starter'},
  // ── EASY — cash + xp + small influence ──
  {id:'m1',  name:'First Deals',       desc:'Make 5 dope deals anywhere.',                                      type:'deals',       target:5,   reward:{cash:2000,   xp:500,   inf:5},   diff:'Easy'},
  {id:'m2',  name:'Weed Run',          desc:'Sell Weed 10 times.',                                              type:'drug',        drug:'weed',    target:10,  reward:{cash:5000,   xp:1200,  inf:8},   diff:'Easy'},
  {id:'m11', name:'Speed Freak',       desc:'Sell Speed 5 times.',                                              type:'drug',        drug:'speed',   target:5,   reward:{cash:4000,   xp:800,   inf:6},   diff:'Easy'},
  {id:'m12', name:'First Blood',       desc:'Win your first fight.',                                            type:'fights',      target:1,   reward:{cash:3000,   xp:700,   inf:5},   diff:'Easy'},
  {id:'m13', name:'Street Cred',       desc:'Recruit 5 crew members.',                                          type:'crew',        target:5,   reward:{cash:6000,   xp:1500,  inf:10},  diff:'Easy'},
  // ── MEDIUM ──
  {id:'m3',  name:'Snow Business',     desc:'Sell Cocaine 5 times.',                                            type:'drug',        drug:'cocaine', target:5,   reward:{cash:8000,   xp:2000,  inf:15},  diff:'Medium'},
  {id:'m4',  name:'Globe Trotter',     desc:'Deal in 3 different countries.',                                   type:'countries',   target:3,   reward:{cash:15000,  xp:3000,  inf:20, item:'painting'}, diff:'Medium'},
  {id:'m5',  name:'High Roller',       desc:'Make 20 deals total.',                                             type:'deals',       target:20,  reward:{cash:20000,  xp:5000,  inf:25},  diff:'Medium'},
  {id:'m7',  name:'Acid Test',         desc:'Sell Acid 8 times.',                                               type:'drug',        drug:'acid',    target:8,   reward:{cash:10000,  xp:2200,  inf:15},  diff:'Medium'},
  {id:'m14', name:'Opium Dreams',      desc:'Sell Opium 5 times.',                                              type:'drug',        drug:'opium',   target:5,   reward:{cash:12000,  xp:2800,  inf:18},  diff:'Medium'},
  {id:'m15', name:'Well Connected',    desc:'Build 30 total crew.',                                             type:'crew',        target:30,  reward:{cash:25000,  xp:4000,  inf:50},  diff:'Medium'},
  {id:'m16', name:'War Machine',       desc:'Own at least one each: Bat, Knife, Pistol.',                       type:'ownEach',     items:['bat','knife','pistol'], reward:{cash:18000,  xp:3500,  inf:25},  diff:'Medium'},
  {id:'m17', name:'Globalist',         desc:'Deal in all 6 countries.',                                         type:'countries',   target:6,   reward:{cash:40000,  xp:8000,  inf:80},  diff:'Medium'},
  // ── HARD ──
  {id:'m6',  name:'Far East Run',      desc:'Make 3 deals in Japan.',                                           type:'countryDeals',country:'japan',  target:3, reward:{cash:12000,  xp:2500,  inf:35},  diff:'Hard'},
  {id:'m8',  name:'Untouchable',       desc:'Make 10 deals in a row without being caught.',                     type:'streak',      target:10,  reward:{cash:25000,  xp:6000,  inf:40, item:'judge'}, diff:'Hard'},
  {id:'m9',  name:'Arms Dealer',       desc:'Own 20 weapons of any type.',                                      type:'ownItems',    cat:'weapon',   target:20,  reward:{cash:30000,  xp:7000,  inf:50},  diff:'Hard'},
  {id:'m10', name:'The Armada',        desc:'Own a Submarine.',                                                 type:'ownItem',     item:'sub',     target:1,   reward:{cash:50000,  xp:10000, inf:100}, diff:'Hard'},
  {id:'m18', name:'Pharaoh\'s Gold',   desc:'Make 5 deals in Egypt.',                                           type:'countryDeals',country:'egypt',  target:5, reward:{cash:35000,  xp:7500,  inf:60},  diff:'Hard'},
  {id:'m19', name:'Boardroom',         desc:'Own a Casino and a Mansion.',                                      type:'ownEach',     items:['casino','mansion'], reward:{cash:80000,  xp:15000, inf:120}, diff:'Hard'},
  {id:'m20', name:'Ghost Protocol',    desc:'Make 20 deals in a row without being caught.',                     type:'streak',      target:20,  reward:{cash:75000,  xp:20000, inf:100}, diff:'Hard'},
  {id:'m21', name:'Cartel Boss',       desc:'Own 5 AK-47s and 50 crew.',                                        type:'crewAndItem', item:'ak47', itemQty:5, crew:50, reward:{cash:100000, xp:25000, inf:150}, diff:'Hard'},
  // ── LEGEND ──
  {id:'m22', name:'The Golden Touch',  desc:'Make 50 total deals.',                                             type:'deals',       target:50,  reward:{cash:150000, xp:40000, inf:150, item:'golden_knuckles'},  diff:'Legend'},
  {id:'m23', name:'Apex Predator',     desc:'Win 25 fights.',                                                   type:'fights',      target:25,  reward:{cash:200000, xp:60000, inf:180, item:'war_medallion'},    diff:'Legend'},
  {id:'m24', name:'World Dominator',   desc:'Deal in all 6 countries AND own an Island.',                       type:'worldDom',    target:1,   reward:{cash:500000, xp:100000, inf:250, item:'cartel_signet'},    diff:'Legend'},
  {id:'m25', name:'Untouchable God',   desc:'Make 30 deals in a row without being caught.',                     type:'streak',      target:30,  reward:{cash:300000, xp:80000, inf:200, item:'ghost_blade'},      diff:'Legend'},
  // ── FACILITY TIER ACHIEVEMENTS ── 24 auto-completed missions tied to facility
  // progression. Trigger when G.facilities[facility].level >= minLevel:
  //   minLevel:1  = facility built / unlocked (tier 1)
  //   minLevel:4  = stage 2 reached
  //   minLevel:7  = stage 3 reached
  //   minLevel:10 = stage 4 (endgame stage) reached
  // Each awards a unique influence-only trophy (in SPECIAL_ITEMS) plus modest
  // cash + xp scaled to facility tier.
  // WEED
  {id:'m50', name:'First Toke',         desc:'Build your first Weed Grow-Op.',                                      type:'facilityTier', facility:'fac_weed',    minLevel:1,  reward:{cash:1000,    xp:200,    item:'weed_pipe'},        diff:'Starter'},
  {id:'m51', name:'Big Boy Bud',        desc:'Reach 2nd tier (Backyard Patch) on the Weed Grow-Op.',                type:'facilityTier', facility:'fac_weed',    minLevel:4,  reward:{cash:5000,    xp:1000,   item:'weed_nug'},         diff:'Easy'},
  {id:'m52', name:'Cup Day',            desc:'Reach 3rd tier (Dummy Apartment) on the Weed Grow-Op.',               type:'facilityTier', facility:'fac_weed',    minLevel:7,  reward:{cash:25000,   xp:5000,   item:'weed_cup'},         diff:'Medium'},
  {id:'m53', name:'Uncle Smoke Approved',     desc:'Reach 4th tier (Concealed Field) on the Weed Grow-Op.',               type:'facilityTier', facility:'fac_weed',    minLevel:10, reward:{cash:100000,  xp:25000,  item:'weed_blunt'},       diff:'Hard'},
  // ACID
  {id:'m54', name:'Mind Expanded',      desc:'Build your first Acid Cookhouse.',                                    type:'facilityTier', facility:'fac_acid',    minLevel:1,  reward:{cash:2000,    xp:400,    item:'acid_tape'},        diff:'Starter'},
  {id:'m55', name:'Bicycle Day',        desc:'Reach 2nd tier (Garage Lab) on the Acid Cookhouse.',                  type:'facilityTier', facility:'fac_acid',    minLevel:4,  reward:{cash:10000,   xp:2000,   item:'acid_poster'},      diff:'Easy'},
  {id:'m56', name:'Professor O\'s Heir',     desc:'Reach 3rd tier (Warehouse Cookhouse) on the Acid Cookhouse.',         type:'facilityTier', facility:'fac_acid',    minLevel:7,  reward:{cash:50000,   xp:10000,  item:'acid_notebook'},    diff:'Medium'},
  {id:'m57', name:'Wonderland Wall',    desc:'Reach 4th tier (Underground Lab) on the Acid Cookhouse.',             type:'facilityTier', facility:'fac_acid',    minLevel:10, reward:{cash:200000,  xp:50000,  item:'acid_mural'},       diff:'Hard'},
  // SPEED
  {id:'m58', name:'Bowl Cooker',        desc:'Build your first Speed Lab.',                                         type:'facilityTier', facility:'fac_speed',   minLevel:1,  reward:{cash:3000,    xp:600,    item:'speed_bowl'},       diff:'Starter'},
  {id:'m59', name:'Snack Run',          desc:'Reach 2nd tier (Trailer Lab) on the Speed Lab.',                      type:'facilityTier', facility:'fac_speed',   minLevel:4,  reward:{cash:15000,   xp:3000,   item:'speed_funions'},    diff:'Easy'},
  {id:'m60', name:'The Chemist\'s Honor',   desc:'Reach 3rd tier (Industrial Park Lab) on the Speed Lab.',              type:'facilityTier', facility:'fac_speed',   minLevel:7,  reward:{cash:75000,   xp:15000,  item:'speed_hat'},        diff:'Medium'},
  {id:'m61', name:'Pure Blue Maker',    desc:'Reach 4th tier (Mountain Compound) on the Speed Lab.',                type:'facilityTier', facility:'fac_speed',   minLevel:10, reward:{cash:300000,  xp:75000,  item:'speed_crystal'},    diff:'Hard'},
  // E/X
  {id:'m62', name:'Pacifier Memories', desc:'Build your first E / X Pill Mill.',                                    type:'facilityTier', facility:'fac_x',       minLevel:1,  reward:{cash:5000,    xp:1000,   item:'x_pacifier'},       diff:'Starter'},
  {id:'m63', name:'Stamp of Fame',      desc:'Reach 2nd tier (Club Backroom) on the E / X Pill Mill.',              type:'facilityTier', facility:'fac_x',       minLevel:4,  reward:{cash:25000,   xp:5000,   item:'x_die'},            diff:'Easy'},
  {id:'m64', name:'Bunker Club VIP',       desc:'Reach 3rd tier (Boutique Pill Mill) on the E / X Pill Mill.',         type:'facilityTier', facility:'fac_x',       minLevel:7,  reward:{cash:125000,  xp:25000,  item:'x_stamp'},          diff:'Medium'},
  {id:'m65', name:'Designer Hit',       desc:'Reach 4th tier (Pharma-Grade Plant) on the E / X Pill Mill.',         type:'facilityTier', facility:'fac_x',       minLevel:10, reward:{cash:500000,  xp:125000, item:'x_blister'},        diff:'Hard'},
  // OPIUM
  {id:'m66', name:'Ancient Smoke',      desc:'Build your first Opium Refinery.',                                    type:'facilityTier', facility:'fac_opium',   minLevel:1,  reward:{cash:8000,    xp:1600,   item:'opium_pipe'},       diff:'Starter'},
  {id:'m67', name:'Hilltop Tea',          desc:'Reach 2nd tier (Hill Tribe Field) on the Opium Refinery.',            type:'facilityTier', facility:'fac_opium',   minLevel:4,  reward:{cash:40000,   xp:8000,   item:'opium_teaset'},     diff:'Easy'},
  {id:'m68', name:'Hill King',          desc:'Reach 3rd tier (Hidden Valley Plantation) on the Opium Refinery.',    type:'facilityTier', facility:'fac_opium',   minLevel:7,  reward:{cash:200000,  xp:40000,  item:'opium_headdress'},  diff:'Medium'},
  {id:'m69', name:'Pharaoh\'s Stash', desc:'Reach 4th tier (Cartel Refinery) on the Opium Refinery.',               type:'facilityTier', facility:'fac_opium',   minLevel:10, reward:{cash:800000,  xp:200000, item:'opium_jar'},        diff:'Hard'},
  // COCAINE
  {id:'m70', name:'Decorated Spoon',    desc:'Build your first Coca Refinery.',                                     type:'facilityTier', facility:'fac_cocaine', minLevel:1,  reward:{cash:15000,   xp:3000,   item:'cocaine_spoon'},    diff:'Starter'},
  {id:'m71', name:'Paquito\'s Approval', desc:'Reach 2nd tier (Riverbank Camp) on the Coca Refinery.',                type:'facilityTier', facility:'fac_cocaine', minLevel:4,  reward:{cash:75000,   xp:15000,  item:'cocaine_card'},     diff:'Easy'},
  {id:'m72', name:'Hippo Hunter',       desc:'Reach 3rd tier (Coastal Lab) on the Coca Refinery.',                  type:'facilityTier', facility:'fac_cocaine', minLevel:7,  reward:{cash:375000,  xp:75000,  item:'cocaine_tusk'},     diff:'Medium'},
  {id:'m73', name:'King of the Cartel', desc:'Reach 4th tier (Cartel Mega-Lab) on the Coca Refinery.',              type:'facilityTier', facility:'fac_cocaine', minLevel:10, reward:{cash:1500000, xp:375000, item:'cocaine_crown'},    diff:'Legend'},
  // ── PROJECT-TIER ACHIEVEMENTS ── 15 missions, one per project tier
  // (5 projects × 3 tiers). Auto-pend in checkMissions when the player builds
  // the relevant tier; player then claims at the Missions tab like any other
  // mission. Reward = 10% cash refund + protInf refund (10% of the inf the
  // build consumed, granted to the PROTECTED influence pool via G.projectInfBank)
  // + a unique accessory trophy (see SPECIAL_ITEMS proj_* entries). Trophy
  // stats follow the 50/25/10 diminishing rule on the project's consumed
  // atk/def/inf — partial compensation for what the build destroyed.
  {id:'m100', name:'Behind the Washing Machine', desc:'Build The Vault — Grandma’s Basement.',     type:'projectTier', project:'p1', minTier:1, reward:{cash:19500,    xp:2500,       protInf:0,    item:'proj_grannys_cozy'},     diff:'Medium'},
  {id:'m101', name:'Cash in the Insulation',     desc:'Build The Books — Safe in the Attic.',           type:'projectTier', project:'p2', minTier:1, reward:{cash:22400,    xp:5000,       protInf:0,    item:'proj_attic_locket'},     diff:'Medium'},
  {id:'m102', name:'First Trusted Driver',       desc:'Build The Convoy — Trusted Driver Network.',     type:'projectTier', project:'p3', minTier:1, reward:{cash:36200,    xp:8000,       protInf:2,    item:'proj_trucker_dice'},     diff:'Medium'},
  {id:'m103', name:'The Block Remembers',        desc:'Build The Family — Neighborhood Loyalty.',       type:'projectTier', project:'p4', minTier:1, reward:{cash:37300,    xp:16000,      protInf:0,    item:'proj_block_polaroid'},   diff:'Medium'},
  {id:'m104', name:'First Stamp',                desc:'Build The Counsel — Crooked Notary.',            type:'projectTier', project:'p5', minTier:1, reward:{cash:152000,   xp:35000,      protInf:29,   item:'proj_notary_stamp'},     diff:'Medium'},
  {id:'m105', name:'Three Doors Out',            desc:'Build The Vault — Private Stash House.',         type:'projectTier', project:'p1', minTier:2, reward:{cash:116000,   xp:35000,      protInf:0,    item:'proj_cousin_burner'},    diff:'Hard'},
  {id:'m106', name:'Numbered Accounts',          desc:'Build The Books — Offshore LLC.',                type:'projectTier', project:'p2', minTier:2, reward:{cash:235500,   xp:120000,     protInf:40,   item:'proj_llc_pen'},          diff:'Hard'},
  {id:'m107', name:'Armored Wheels',             desc:'Build The Convoy — Armored Transport Fleet.',    type:'projectTier', project:'p3', minTier:2, reward:{cash:336300,   xp:250000,     protInf:7,    item:'proj_fleet_watch'},      diff:'Hard'},
  {id:'m108', name:'Schooled to Survive',        desc:'Build The Family — Mafia Academy.',              type:'projectTier', project:'p4', minTier:2, reward:{cash:286000,   xp:500000,     protInf:4,    item:'proj_pinkie_ring'},      diff:'Hard'},
  {id:'m109', name:'Suits on Speed Dial',        desc:'Build The Counsel — Defense Firm on Retainer.',  type:'projectTier', project:'p5', minTier:2, reward:{cash:966000,   xp:900000,     protInf:198,  item:'proj_partner_cuffs'},    diff:'Hard'},
  {id:'m110', name:'Buried in the Mountain',     desc:'Build The Vault — Mountain Bunker.',             type:'projectTier', project:'p1', minTier:3, reward:{cash:5900000,  xp:10000000,   protInf:25,   item:'proj_bunker_bracelet'},  diff:'Legend'},
  {id:'m111', name:'Untouchable Money',          desc:'Build The Books — Private-Island Vault.',        type:'projectTier', project:'p2', minTier:3, reward:{cash:7040000,  xp:50000000,   protInf:2510, item:'proj_island_token'},     diff:'Legend'},
  {id:'m112', name:'Logistics Mastered',         desc:'Build The Convoy — Logistics Empire.',           type:'projectTier', project:'p3', minTier:3, reward:{cash:5830000,  xp:26000000,   protInf:1097, item:'proj_logistics_ring'},   diff:'Legend'},
  {id:'m113', name:'Standing Army',              desc:'Build The Family — Private Army Compound.',      type:'projectTier', project:'p4', minTier:3, reward:{cash:15870000, xp:100000000,  protInf:4561, item:'proj_patriarch_pin'},    diff:'Legend'},
  {id:'m114', name:'Untouchable in Court',       desc:'Build The Counsel — Federal Connections.',       type:'projectTier', project:'p5', minTier:3, reward:{cash:35580000, xp:270000000,  protInf:8472, item:'proj_senator_pen'},      diff:'Legend'},
  // ── HIDDEN ALPHA-PLAYTEST MISSIONS ── 8 surprise rewards designed to
  // launch playtester friends through early/mid game so they see lots of
  // systems quickly. hidden:true means these don't appear in the Missions
  // tab until they auto-pend, at which point a celebratory modal fires.
  // Rewards are intentionally OUTSIZED (huge cash, levels of XP, sharp
  // trophies) — a thank-you-card from the dev to whoever's testing.
  {id:'hm1', name:'Hey, You Made It Past the Loading Screen', desc:'Thanks for booting up the alpha. Here’s a starter kit.',  hidden:true, type:'firstSpawn',                  reward:{cash:1000000,  xp:4000,    item:'pt_lanyard'},  diff:'Alpha'},
  {id:'hm2', name:'First Sale! No Crashes Yet',                 desc:'You made a deal. Somewhere a dev is dancing.',                  hidden:true, type:'firstDeal',                   reward:{cash:500000,   xp:8000,    item:'pt_quarter'},  diff:'Alpha'},
  {id:'hm3', name:'First Punch! Thanks for Hitting Things',     desc:'Combat works. The dev did not, in fact, break it last week.',   hidden:true, type:'firstFight',                  reward:{cash:1000000,  xp:15000,   item:'pt_boxing'},   diff:'Alpha'},
  {id:'hm4', name:'5 Goons Hired, the Dev is Crying Happy Tears',desc:'You built a small army. The dev is taking the rest of the day off.', hidden:true, type:'firstCrew', target:5,    reward:{cash:1500000,  xp:20000,   item:'pt_moneybag'}, diff:'Alpha'},
  {id:'hm5', name:'Facility Online! Empire Mode Engaged',       desc:'Passive income confirmed. The dev wants you to know they love you.', hidden:true, type:'firstFacility',           reward:{cash:3000000,  xp:50000,   item:'pt_hardhat'},  diff:'Alpha'},
  {id:'hm6', name:'Level 10! You’re Carrying This Whole Build',desc:'Halfway through the curve. The dev owes you pizza.',            hidden:true, type:'levelReached', target:10,    reward:{cash:5000000,  xp:100000,  item:'pt_speedrun'}, diff:'Alpha'},
  {id:'hm7', name:'Projects Work! The Dev Owes You Pizza',      desc:'You built a project. The whole roadmap just got greenlit.',     hidden:true, type:'firstProject',                reward:{cash:8000000,  xp:250000,  item:'pt_bowtie'},   diff:'Alpha'},
  {id:'hm8', name:'Boss Slain! Sending You a Bottle of Whiskey',desc:'You toppled a syndicate. Pour one out for the build that survived.', hidden:true, type:'firstBoss',                reward:{cash:25000000, xp:600000,  item:'pt_plaque'},   diff:'Alpha'}
];

// Special mission-only & job-only items (not in ITEMS shop)
var SPECIAL_ITEMS = {
  // ── MISSION REWARDS ──
  golden_knuckles: {name:'Golden Brass Knuckles', cat:'weapon', atk:180, def:0,   inf:300,  desc:'Pure flex. Made of solid gold — impractical but untouchable.',    icon:'golden_knuckles'},
  war_medallion:   {name:'War Medallion',         cat:'special',atk:0,   def:120,  inf:450,  desc:'A battlefield honour. Commanders respect this more than a gun.',   icon:'war_medallion'},
  cartel_signet:   {name:'Cartel Signet Ring',    cat:'special',atk:0,   def:0,   inf:800,  desc:'Proof of total control. Doors open. Enemies scatter.',             icon:'cartel_signet'},
  ghost_blade:     {name:'Ghost Blade',           cat:'weapon', atk:350, def:90,  inf:200,  desc:'A custom obsidian stiletto. No noise, no trace, no mercy.',        icon:'ghost_blade'},
  // ── JOB REWARDS ──
  prison_shiv:     {name:'Prison Shiv',           cat:'weapon', atk:220, def:0,   inf:150,  desc:'Improvised inside. Earned the hard way. Marks you as a survivor.', icon:'prison_shiv'},
  military_dog_tag:{name:'Military Dog Tag',      cat:'special',atk:0,   def:160,  inf:350,  desc:'Lifted off an unconscious soldier. A quiet trophy.',               icon:'military_dog_tag'},
  blood_diamond:   {name:'Blood Diamond',         cat:'special',atk:0,   def:0,   inf:650,  desc:'Smuggled across three borders. Worth a small fortune in influence.',icon:'blood_diamond'},
  stolen_badge:    {name:'Stolen Police Badge',   cat:'special',atk:80,  def:200,  inf:280,  desc:'Walk through checkpoints like you own the place.',                 icon:'stolen_badge'},
  // ── EARLY/MID JOB REWARDS (new) — small→medium influence to start stacking ──
  // One-of-a-kind, untouchable trophies (protected influence floor). Each is
  // earned ONCE via its job (auto-locks via jobsDone). Influence curve rises
  // 40→280 across levels 2→18, nesting below the existing 150+ job rares so the
  // early game finally has influence-bearing unique loot. atk/def kept light so
  // these are prestige pieces, not combat power spikes. icon ids ready for art.
  jewellers_loupe:    {name:'Jeweller\u2019s Loupe',    cat:'special',atk:0,  def:10, inf:40,  desc:'A master jeweller\u2019s eye-piece, lifted mid-heist. The right people notice when you wear one.', icon:'jewellers_loupe'},
  bootleggers_flask:  {name:'Bootlegger\u2019s Flask',  cat:'special',atk:0,  def:20, inf:75,  desc:'Engraved silver from a Prohibition-era kingpin. A quiet nod to the old ways earns respect.', icon:'bootleggers_flask'},
  platinum_record:    {name:'Platinum Record',          cat:'special',atk:0,  def:0,  inf:130, desc:'A framed plaque worth more as a symbol than as plastic. Hang it where everyone sees who you are.', icon:'platinum_record'},
  antique_pocketwatch:{name:'Antique Pocket Watch',     cat:'special',atk:0,  def:40, inf:200, desc:'A dead industrialist\u2019s heirloom timepiece. Old money opens doors new money cannot.', icon:'antique_pocketwatch'},
  black_opal_signet:  {name:'Black Opal Signet',        cat:'special',atk:60, def:80, inf:280, desc:'A flawless black opal set in platinum, pried from a private vault. Unmistakable. Untouchable.', icon:'black_opal_signet'},
  // ── BOSS FIGHT REWARDS (one per country — themed to the faction you topple) ──
  // FINALIZED & BALANCED. Each is a one-of-a-kind trophy: untouchable (in
  // SPECIAL_ITEMS) and earnable only once via that country's boss.
  // Tuning curve tracks boss difficulty (USA easiest → Venezuela hardest):
  //   • atk/def: every trophy gives a meaningful combat stat (no zero-atk dead
  //     weight); weapon-type trophies lean attack, amulet/ledger types lean defense.
  //   • inf: rises monotonically 500→1000. Influence raises the crew cap
  //     (cap = 1 + floor(influence/300)), so each trophy directly helps field
  //     the larger crew the NEXT syndicate requires — chaining the fights together.
  //   • None is strong enough to trivialize later content; biggest weapon trophy
  //     (Vatos Skull, atk 1000) is one elite weapon against a 34,000 defense.
  commission_ring: {name:'Committee Pinky Ring',  cat:'special',atk:150, def:150, inf:500, desc:'Pried from the cold hand of a made man. In this city, it means every door opens and no one asks questions.', icon:'commission_ring'},
  yakuza_tanto:    {name:'Oyabun\'s Tant\u014d',    cat:'weapon', atk:600, def:120, inf:600, desc:'The ceremonial blade of a fallen Kazuya boss. Folded steel, centuries of fear. Carrying it is a declaration.', icon:'yakuza_tanto'},
  mocro_crown:     {name:'Macro Crown',            cat:'special',atk:250, def:300, inf:700, desc:'A diamond-set medallion taken off the Amsterdam kingpin himself. The streets answer to whoever wears it.', icon:'mocro_crown'},
  brotherhood_scarab:{name:'Scarab of the Neighborhood',cat:'special',atk:200, def:450, inf:800, desc:'An ancient amulet the old families believed made its bearer untouchable. You took it. Maybe they were right.', icon:'brotherhood_scarab'},
  dcompany_ledger: {name:'C-Platoon Ledger',       cat:'special',atk:300, def:350, inf:950, desc:'Every name, every debt, every secret of Colonel Dada\'s network. Pure leverage. Pure power.', icon:'dcompany_ledger'},
  zetas_skull:     {name:'Plated Vatos Skull',     cat:'weapon', atk:1000, def:400, inf:1000, desc:'The gold-plated trophy of a cartel commander who ran out of enemies to make. Now it runs out of you.', icon:'zetas_skull'},
  // ── ADDITIONAL JOB TROPHIES ── 10 new one-of-a-kind trophies dropped by the
  // new j30-j49 jobs. Inf curve climbs 55 → 1200 across early-mid (lvl 3-12),
  // mid-late (lvl 14-19), late (lvl 30, 38). Icon ids match trophy ids; sprite
  // art will be commissioned and dropped into icons.js later.
  bloody_mouthguard:  {name:'Bloody Mouthguard',       cat:'weapon', atk:30,  def:0,   inf:55,   desc:'A losing fighter’s mouthguard set in a brass case. Respect lives in the bite marks.',                  icon:'bloody_mouthguard'},
  inkwell_ledger:     {name:'Irezumi Ledger',          cat:'special',atk:0,   def:25,  inf:90,   desc:'Every irezumi the master ever inked — names, sins, prices.',                                            icon:'inkwell_ledger'},
  gold_pole:          {name:'Gold Pole Trophy',        cat:'special',atk:30,  def:0,   inf:130,  desc:'A miniature gold-plated stripper pole gifted by a launderer who didn’t want to give it up.',           icon:'gold_pole'},
  crystal_vial:       {name:'Crystal Vial',            cat:'special',atk:0,   def:0,   inf:180,  desc:'A handblown crystal vial, wax-sealed. The purist’s last batch — a city legend.',                   icon:'crystal_vial'},
  emerald_spider:     {name:'Emerald Spider Brooch',   cat:'special',atk:0,   def:50,  inf:240,  desc:'A diplomat’s lapel pin. Black-market diamonds for the body, emeralds for the legs.',                    icon:'emerald_spider'},
  narco_grill:        {name:'Narco Grill',             cat:'special',atk:0,   def:0,   inf:350,  desc:'A cartel-issued gold dental grill set with cocaine-white diamonds. Smile like the devil.',                  icon:'narco_grill'},
  faberge_egg:        {name:'Fabergé Egg of Vice',cat:'special',atk:0,   def:60,  inf:450,  desc:'A Tsarist relic recovered off an oligarch’s yacht. The shell hides a fortune in cut stones.',          icon:'faberge_egg'},
  senators_blackbook: {name:'Senator’s Black Book',cat:'special',atk:0,  def:80,  inf:560,  desc:'Every name, every meeting, every favour. Pure leverage in leather and ink.',                                icon:'senators_blackbook'},
  ivory_revolver:     {name:'Ivory Revolver',          cat:'weapon', atk:700, def:200, inf:900,  desc:'An ivory-handled antique revolver, said to have killed fifty men. Carved with a count.',                    icon:'ivory_revolver'},
  crown_of_vice:      {name:'Crown of Vice',           cat:'special',atk:500, def:300, inf:1200, desc:'A jewelled crown forged from stolen gems and beat-down gold. Wearing it announces your reign.',             icon:'crown_of_vice'},
  // ── FACILITY-TIER TROPHIES ── 24 unique INF-only mementos awarded on facility
  // milestones (build + 3 stage transitions per facility). Storyline-themed,
  // dramatic-but-foolish street-culture artefacts. INF curve climbs gently
  // within each facility (build is a sentimental relic, tier 4 is a kingpin
  // flex) and aggressively across facilities (weed 2-25 INF, cocaine 20-250).
  // All atk:0/def:0 — pure influence, pure prestige. Icon ids match item keys.
  weed_pipe:        {name:'Crooked Garden Gnome',     cat:'special', atk:0, def:0, inf:2,   desc:'A chipped ceramic gnome with a faded happy face, dirt-caked from the closet. The plant\'s silent witness.', icon:'weed_pipe'},
  weed_nug:         {name:'Fat Nug',                  cat:'special', atk:0, def:0, inf:5,   desc:'A trophy-grade marijuana bud sealed in a glass case. The kind you don\'t smoke.',                          icon:'weed_nug'},
  weed_cup:         {name:'Cannabis Cup Trophy',      cat:'special', atk:0, def:0, inf:12,  desc:'A gold plastic award from the High Times Cannabis Cup. Worth less than the entry fee. Pure flex.',         icon:'weed_cup'},
  weed_blunt:       {name:'Uncle Smoke\'s Signed Blunt',    cat:'special', atk:0, def:0, inf:25,  desc:'A perfectly rolled blunt, sealed in plastic, autographed by the Doggfather himself.',                       icon:'weed_blunt'},
  acid_tape:        {name:'Grateful Dead Bootleg',    cat:'special', atk:0, def:0, inf:3,   desc:'A faded cassette of a 1977 Cornell show. Carry it and people assume you\'re deep.',                        icon:'acid_tape'},
  acid_poster:      {name:'Hofmann Bicycle Poster',   cat:'special', atk:0, def:0, inf:8,   desc:'A vintage signed print commemorating the first acid trip. Hangs above the lab bench.',                     icon:'acid_poster'},
  acid_notebook:    {name:'Professor O\'s Notebook Page',  cat:'special', atk:0, def:0, inf:18,  desc:'One torn page from THE Bear\'s chemistry journals. Half a mansion to the right collector.',               icon:'acid_notebook'},
  acid_mural:       {name:'Framed Blotter-Art Mural', cat:'special', atk:0, def:0, inf:40,  desc:'A wall-mounted display of vintage Wonderland-themed LSD blotter sheets, museum-framed.',                  icon:'acid_mural'},
  speed_bowl:       {name:'Cracked Lab Beaker',       cat:'special', atk:0, def:0, inf:5,   desc:'Your first chemistry vessel. Crazed glass, scorched at the rim, mostly held together by prayer and tape.',  icon:'speed_bowl'},
  speed_funions:    {name:'Family-Size Bag of Funions',cat:'special',atk:0, def:0, inf:12,  desc:'Sealed party-size bag, never opened. A monument to the snack of the meth-fueled.',                          icon:'speed_funions'},
  speed_hat:        {name:'Pork Pie Hat',             cat:'special', atk:0, def:0, inf:30,  desc:'A bone-grey pork pie hat, slightly stained. Worn by the kingpin who taught the world to cook.',           icon:'speed_hat'},
  speed_crystal:    {name:'Blue Crystal Award',       cat:'special', atk:0, def:0, inf:60,  desc:'A sculpted royal-blue crystal trophy from a fake industrial-conference award. The brand made flesh.',       icon:'speed_crystal'},
  x_pacifier:       {name:'Bitten Plastic Pacifier',  cat:'special', atk:0, def:0, inf:8,   desc:'Deep teeth marks on a hot-pink rubber pacifier. Worn around the neck. Mandatory.',                          icon:'x_pacifier'},
  x_die:            {name:'Engraved Pill-Press Die',  cat:'special', atk:0, def:0, inf:20,  desc:'A custom-machined steel stamper bearing your logo. Every brand starts here.',                              icon:'x_die'},
  x_stamp:          {name:'Bunker Club VIP Stamp',       cat:'special', atk:0, def:0, inf:48,  desc:'A black hand-stamp preserved on a glass coaster. The Berlin door said yes.',                               icon:'x_stamp'},
  x_blister:        {name:'Designer Pill Blister',    cat:'special', atk:0, def:0, inf:100, desc:'A pristine pharma-grade blister pack of branded MDMA. Indistinguishable from real medicine.',              icon:'x_blister'},
  opium_pipe:       {name:'Antique Bamboo Opium Pipe',cat:'special', atk:0, def:0, inf:12,  desc:'A century-old Chinese opium pipe with a carved ivory mouthpiece. Sacred craft.',                          icon:'opium_pipe'},
  opium_teaset:     {name:'Hilltop Ceremonial Tea Set', cat:'special', atk:0, def:0, inf:30,  desc:'A black-lacquered tea set, slightly stained. Reserved for sealing bloody bargains.',                       icon:'opium_teaset'},
  opium_headdress:  {name:'Hill-Tribe Headdress',     cat:'special', atk:0, def:0, inf:72,  desc:'A woven crown with gold coin trim, gifted by a poppy-village elder. Implies tribute — demands it.',      icon:'opium_headdress'},
  opium_jar:        {name:'Pharaoh\'s Resin Jar',     cat:'special', atk:0, def:0, inf:150, desc:'A sealed clay jar of "authentic" Egyptian opium resin, three thousand years old. Probably.',              icon:'opium_jar'},
  cocaine_spoon:    {name:'Decorated Cocaine Spoon',  cat:'special', atk:0, def:0, inf:20,  desc:'A gold-plated coke spoon set with a single diamond. Hangs on a chain. Pure flex.',                         icon:'cocaine_spoon'},
  cocaine_card:     {name:'Paquito\'s Calling Card',    cat:'special', atk:0, def:0, inf:50,  desc:'An embossed business card from a dead legend. Old men still hold their breath when you show it.',         icon:'cocaine_card'},
  cocaine_tusk:     {name:'Cocaine-Hippo Tusk',       cat:'special', atk:0, def:0, inf:120, desc:'An ivory tusk from one of Paquito\'s escaped hippos. Allegedly. The legend persists.',                      icon:'cocaine_tusk'},
  cocaine_crown:    {name:'El Patrón\'s Gold Crown',cat:'special',atk:0, def:0, inf:250, desc:'A jewelled crown forged from cartel gold. The cocaine king\'s last possession before the bullets came.', icon:'cocaine_crown'},
  // ── PROJECT-MISSION TROPHIES ── 15 one-of-a-kind accessories, one per
  // project tier (5 projects × 3 tiers). Awarded by missions m100-m114 when
  // the corresponding tier is built and the mission is claimed. Stats follow
  // the diminishing-returns rule: 50% / 25% / 10% of the project's CONSUMED
  // atk / def / inf at T1 / T2 / T3 respectively. Themes lean criminal-comic:
  // grandma's basement, cousin's burner, biometric bunker keys, shell-company
  // pens, signet rings, sworn-brother oaths, federal pens. Icon ids match keys.
  proj_grannys_cozy:    {name:'Granny’s Crocheted Pistol Cozy',  cat:'special', atk:5,   def:2,    inf:0,    desc:'Pink yarn, knit by hand to fit a snub-nose just right. Lives behind the kitchen kettle. Family heirloom on multiple counts.',           icon:'proj_grannys_cozy'},
  proj_cousin_burner:   {name:'Cousin Eddie’s Burner Pendant',   cat:'special', atk:14,  def:4,    inf:0,    desc:'A burner phone shrink-wrapped on a chain. Never makes calls; only receives them, and only from family.',                                icon:'proj_cousin_burner'},
  proj_bunker_bracelet: {name:'Bunker Biometric Bracelet',            cat:'special', atk:108, def:22,   inf:25,   desc:'Leather and titanium, fingerprint-keyed to a blast door deep in the mountain. Engraved with a faulty pickaxe — granny’s nod to humility.', icon:'proj_bunker_bracelet'},
  proj_attic_locket:    {name:'Safe-Cracker’s Locket',           cat:'special', atk:5,   def:3,    inf:0,    desc:'A pendant shaped like a miniature wall safe. The tiny dial spins, the tiny door opens. Inside: a faded photograph of cash.',           icon:'proj_attic_locket'},
  proj_llc_pen:         {name:'Shell-Company Fountain Pen',           cat:'special', atk:11,  def:6,    inf:101,  desc:'Mahogany barrel engraved "Aldworth Holdings, Bahamas." Has never written a true word and never signed the same name twice.',             icon:'proj_llc_pen'},
  proj_island_token:    {name:'Island Vault Access Token',            cat:'special', atk:195, def:36,   inf:2510, desc:'Stainless-steel pendant with a biometric chip that glows pale blue when scanned. Opens a vault no court can subpoena.',                  icon:'proj_island_token'},
  proj_trucker_dice:    {name:'Trucker’s Fuzzy Dice Pendant',    cat:'special', atk:13,  def:14,   inf:9,    desc:'Two fuzzy dice on a brass chain, lifted off a road-warrior who knew every weighbridge by name. Worn by every wheelman in the network.',  icon:'proj_trucker_dice'},
  proj_fleet_watch:     {name:'Bulletproof Fleet Wristwatch',         cat:'special', atk:264, def:48,   inf:17,   desc:'Cracked watch face; the flattened bullet that stopped it is preserved in resin where the hour-hand used to be. Stopped time, stopped a man.', icon:'proj_fleet_watch'},
  proj_logistics_ring:  {name:'Logistics Crown Signet',               cat:'special', atk:330, def:81,   inf:1097, desc:'Gold signet ring embossed with a cargo plane crossed by an anchor. Worn by port masters, pilots, and the man who counts the freight.',  icon:'proj_logistics_ring'},
  proj_block_polaroid:  {name:'Block-Party Polaroid Locket',          cat:'special', atk:5,   def:8,    inf:0,    desc:'A locket holding a faded polaroid of you handing out turkeys at Thanksgiving. The block remembers — and the block has eyes.',         icon:'proj_block_polaroid'},
  proj_pinkie_ring:     {name:'Sworn Brother’s Pinkie Ring',     cat:'special', atk:28,  def:41,   inf:9,    desc:'Heavy gold band with the academy crest. The blood-oath ceremony left a tiny scar under the ring. Welcome to the family.',              icon:'proj_pinkie_ring'},
  proj_patriarch_pin:   {name:'Patriarch’s Lapel Pin',           cat:'special', atk:359, def:330,  inf:4561, desc:'Bronze pin bearing the patriarch’s profile. Every soldier on the compound wears one. Take it off and questions get asked, quietly.',  icon:'proj_patriarch_pin'},
  proj_notary_stamp:    {name:'Notary’s Pocket Stamp',           cat:'special', atk:5,   def:3,    inf:144,  desc:'A tiny brass stamp on a watch chain. Stamps anything "officially notarized" — the ink dries before anyone reads it.',                icon:'proj_notary_stamp'},
  proj_partner_cuffs:   {name:'Partner’s Mahogany Cufflinks',    cat:'special', atk:0,   def:41,   inf:494,  desc:'Inlaid mahogany with the defense firm’s seal. Marks you as a man the prosecutors learn to call by his first name.',                  icon:'proj_partner_cuffs'},
  proj_senator_pen:     {name:'Senator’s Black-Ink Fountain Pen',cat:'special', atk:120, def:60,   inf:8472, desc:'Heavy onyx-and-gold pen, used to sign pardons, favours, and one infamous Sunday breakfast tab. Its ink is darker than the night it came from.', icon:'proj_senator_pen'},
  // ── ALPHA PLAYTEST TROPHIES ── 8 one-of-a-kind comical "thank-you-card"
  // items awarded by the hidden alpha missions (hm1-hm8) granted as
  // playtest-appreciation rewards. Stats are intentionally generous so
  // playtester friends rocket through the early/mid game and see lots of
  // systems quickly. All cat:'special'; icons match each pt_* key.
  pt_lanyard:   {name:'Alpha Founder’s Lanyard',           cat:'special', atk:50,   def:50,   inf:300,  desc:'A laminated VIP lanyard signed by the developer in glitter sharpie. Wing-pin reads "I broke the alpha and all I got was this lanyard." Smells faintly of pizza.', icon:'pt_lanyard'},
  pt_quarter:   {name:'Dev’s Lucky Quarter',                cat:'special', atk:50,   def:50,   inf:200,  desc:'A taped 1995 quarter the dev was holding when the build finally compiled. There’s a tiny handwritten note attached that says THANKS. Don’t lose it.', icon:'pt_quarter'},
  pt_boxing:    {name:'Office Boxing Trophy',                    cat:'special', atk:100,  def:80,   inf:200,  desc:'A miniature gold boxing trophy with a googly eye glued on crooked. Engraved “OFFICE CHAMP — TUESDAY” in dymo tape. The match was definitely fixed.',           icon:'pt_boxing'},
  pt_moneybag:  {name:'Stolen Lunch Money Sack',                 cat:'special', atk:80,   def:80,   inf:400,  desc:'A faded little drawstring bag with $$$ scrawled in crayon. The dev assures you it was returned to the kid. The dev is lying.',                                  icon:'pt_moneybag'},
  pt_hardhat:   {name:'Bedazzled “BOSS” Hard Hat',     cat:'special', atk:200,  def:200,  inf:800,  desc:'A neon-yellow construction helmet covered in glued-on rhinestones spelling BOSS. The chinstrap is fraying. The swagger is not.',                                  icon:'pt_hardhat'},
  pt_speedrun:  {name:'Speedrunner’s Trophy',               cat:'special', atk:400,  def:300,  inf:1500, desc:'Gold-plastic statuette of a tiny figure mid-sprint. Base reads “NEW WORLD RECORD” — no record was set, no records were checked.',                       icon:'pt_speedrun'},
  pt_bowtie:    {name:'Architect’s Tiny Bowtie',            cat:'special', atk:800,  def:600,  inf:3000, desc:'A clip-on bowtie printed with microscopic blueprints. Worn unironically by the kind of person who builds empires and then asks if you noticed.',                  icon:'pt_bowtie'},
  pt_plaque:    {name:'Plush “Boss Defeated” Plaque',  cat:'special', atk:1500, def:1000, inf:6000, desc:'Synthetic fake-fur stapled to a velvet plaque, marker label reads BOSS — DEFEATED. The dev insists no real bosses were harmed in the making of this prize.',  icon:'pt_plaque'}
};

// ═══════════════════════════════════════════════════════════════════
// RIVAL FIGHTS (Fights tab)
// 6 country paths, each a 3-stage sequence themed to the country's faction:
//   stage 1 = dealers, stage 2 = suppliers, stage 3 = BOSS.
// COMBAT RULE: player POWER must exceed the opponent's DEFENSE to win.
// Stages 1-2: substantial cash + XP + random dope/regular-item drop;
//   winnable once per 24h each (per-stage cooldown), repeatable.
// Stage 3 (boss): ONCE-EVER. Win locks the country path forever and drops
//   a one-of-a-kind themed trophy (see SPECIAL_ITEMS above). Bosses are huge:
//   their `def` is what the player must out-power. Scaled & varied per country.
// ART: each stage has a `scene` id; getFightArt(scene) shows a labeled
//   placeholder until real artwork is dropped in. Story text lives here.
// `power`/`def` below are the opponent's stats. Boss def values escalate by
//   country to create a difficulty curve (USA easiest → Venezuela hardest).
// ═══════════════════════════════════════════════════════════════════
var RIVAL_FIGHTS = {
  usa: { faction:'The Committee', trophy:'commission_ring',
    stages:[
      {tier:'dealers', enemyCrew:12, reqCrew:4,   name:'Committee Street Crews', scene:'rf_usa_1', power:400,   def:300,   reward:{cash:4000,   xp:1500,  inf:10},  story:'Corner crews run the Committee\'s day-to-day. Hit them and the Six Families notice.'},
      {tier:'suppliers', enemyCrew:40, reqCrew:18, name:'Committee Suppliers',    scene:'rf_usa_2', power:2500,  def:2000,  reward:{cash:20000,  xp:5000,  inf:25},  story:'Warehouses, union muscle, dirty longshoremen — they move the weight. Cut the supply.'},
      {tier:'boss', enemyCrew:150, reqCrew:90,      name:'Tony Calabrese',          scene:'rf_usa_3', power:14000, def:11000, reward:{cash:1500000,xp:185000,inf:200}, story:'Tony Calabrese doesn\'t take meetings — he takes contracts. A small army of made men behind bulletproof glass.'}
    ]},
  japan: { faction:'Kazuya', trophy:'yakuza_tanto',
    stages:[
      {tier:'dealers', enemyCrew:15, reqCrew:5,   name:'Kazuya Foot Soldiers',    scene:'rf_japan_1', power:700,   def:550,   reward:{cash:5000,   xp:2200,  inf:12},  story:'Tokyo kobun work the night — disciplined, polite, lethal. They test you first.'},
      {tier:'suppliers', enemyCrew:55, reqCrew:24, name:'Kazuya Lieutenants',      scene:'rf_japan_2', power:3500,  def:2900,  reward:{cash:26000,  xp:7000,  inf:35},  story:'Shateigashira control product through Osaka\'s ports. Breaking it draws the Oyabun out.'},
      {tier:'boss', enemyCrew:170, reqCrew:100,      name:'The Oyabun',              scene:'rf_japan_3', power:18000, def:14500, reward:{cash:2000000,xp:230000,inf:240}, story:'The Kazuya-kai Oyabun has never been touched. His personal guard is ex-military — calm and merciless.'}
    ]},
  netherlands: { faction:'Macro Maffia', trophy:'mocro_crown',
    stages:[
      {tier:'dealers', enemyCrew:18, reqCrew:7,   name:'Macro Runners',           scene:'rf_neth_1', power:1000,  def:800,   reward:{cash:7000,   xp:2800,  inf:15},  story:'Macro runners own the Amsterdam canals — young, fast, fearless. They tagged your corner.'},
      {tier:'suppliers', enemyCrew:70, reqCrew:32, name:'Macro Maffia Cell',       scene:'rf_neth_2', power:5000,  def:4200,  reward:{cash:35000,  xp:10000, inf:50},  story:'The cell that maps networks before it strikes has finished mapping yours. Hit them first.'},
      {tier:'boss', enemyCrew:190, reqCrew:115,      name:'The Amsterdam Kingpin',   scene:'rf_neth_3', power:23000, def:18000, reward:{cash:2500000,xp:290000,inf:290}, story:'He built an empire on one rule: nobody operates without his blessing. His hit squad is already moving.'}
    ]},
  egypt: { faction:'The Neighborhood', trophy:'brotherhood_scarab',
    stages:[
      {tier:'dealers', enemyCrew:22, reqCrew:9,   name:'Bazaar Enforcers',        scene:'rf_egypt_1', power:1400,  def:1100,  reward:{cash:9000,   xp:3400,  inf:20},  story:'The Neighborhood\'s eyes are everywhere in Cairo. The river that runs too loud attracts the crocodile.'},
      {tier:'suppliers', enemyCrew:90, reqCrew:42, name:'Neighborhood Smugglers',   scene:'rf_egypt_2', power:6500,  def:5500,  reward:{cash:46000,  xp:13000, inf:60},  story:'Old families control the smuggling routes from port to desert. Sever them and the elders convene.'},
      {tier:'boss', enemyCrew:210, reqCrew:130,      name:'The Accountant',          scene:'rf_egypt_3', power:27000, def:21500, reward:{cash:3500000,xp:400000,inf:360}, story:'The Accountant settles debts precisely. Loyal men, generations served. He has never failed to collect.'}
    ]},
  india: { faction:'C-Platoon', trophy:'dcompany_ledger',
    stages:[
      {tier:'dealers', enemyCrew:26, reqCrew:11,   name:'C-Platoon Spotters',      scene:'rf_india_1', power:1900,  def:1500,  reward:{cash:11000,  xp:4200,  inf:25},  story:'Mumbai talks fast. C-Platoon has ears in every chai stall. Silence them — send a message back.'},
      {tier:'suppliers', enemyCrew:110, reqCrew:52, name:'C-Platoon Muscle',        scene:'rf_india_2', power:8500,  def:7200,  reward:{cash:57000,  xp:18000, inf:80},  story:'Too-well-dressed men who facilitate introductions — and enforce them. Break the muscle.'},
      {tier:'boss', enemyCrew:240, reqCrew:150,      name:'The Don\'s Right Hand',   scene:'rf_india_3', power:32000, def:26000, reward:{cash:5000000,xp:560000,inf:450}, story:'The Don\'s Right Hand commands hardened veterans. Survived exile, pressure, decades of enforcement.'}
    ]},
  venezuela: { faction:'Los Vatos', trophy:'zetas_skull',
    stages:[
      {tier:'dealers', enemyCrew:32, reqCrew:14,   name:'Vatos Sicarios',          scene:'rf_venz_1', power:2600,  def:2100,  reward:{cash:14000,  xp:5200,  inf:30},  story:'Los Vatos tolerate no competition. Their sicarios are watching. The information phase just ended.'},
      {tier:'suppliers', enemyCrew:140, reqCrew:66, name:'Vatos Plaza Bosses',      scene:'rf_venz_2', power:11000, def:9500,  reward:{cash:72000,  xp:24000, inf:100}, story:'Plaza bosses control every gram through Maracaibo. Informants are inside your crew.'},
      {tier:'boss', enemyCrew:280, reqCrew:175,      name:'El Comandante',           scene:'rf_venz_3', power:42000, def:34000, reward:{cash:7000000,xp:750000,inf:540}, story:'Founded by ex-special forces, Los Vatos answer to El Comandante. His death squad has never lost.'}
    ]}
};

var JOBS = [
  // ── HONEST ──
  {id:'j0',  name:'Garbage Truck Shift',    desc:'Honest work. No crew needed, no risk, no glory. Pay grows with your level. Good for laying low \u2014 just don\u2019t make a habit of it.',          reqCrew:0,  reqItems:{},                   reward:{cash:100,    xp:0},    risk:0,    lvl:1, honest:true, fallback:true},
  // ── ALWAYS OPEN ── No crew, no gear, any level. Pay is per level (see balance.js), cash only, so nobody can get stuck.
  {id:'j50', name:'Corner Lookout', desc:'Stand on the corner, whistle when you see a uniform. No crew, no gear. Anyone can do it, even you, even now.', reqCrew:0, reqItems:{}, reward:{cash:300, xp:0}, risk:0.05, lvl:1, fallback:true, perLvl:300, bustType:'law'},
  {id:'j51', name:'Package Run', desc:'An old contact needs a bag moved across town and does not want to know your troubles. No crew, no gear, no questions.', reqCrew:0, reqItems:{}, reward:{cash:800, xp:0}, risk:0.12, lvl:1, fallback:true, perLvl:800, bustType:'law'},
  // ── SOLO HUSTLES ── No crew, only an early-game item. Same overreach cooldown
  // as other jobs. Rewards alternate so the three complement each other:
  //   j100 = cash + xp focus, almost no influence
  //   j101 = influence focus, tiny cash, no xp
  //   j102 = balanced cash + xp + small influence
  {id:'j100',name:'Solo Mugging',           desc:'Catch a tourist alone in a back alley. Just you and a bat — no crew, no glory.',                                       reqCrew:0,  reqItems:{bat:1},              reward:{cash:1800,   xp:350,   inf:1},   risk:0.22, lvl:1, bustType:'biz'},
  {id:'j101',name:'Pickpocket Hustle',      desc:'Work the bus station crowd. Quick hands, brass knuckles for when one gets brave. Builds your name on the block.',          reqCrew:0,  reqItems:{brass_knuckles:1},   reward:{cash:600,    xp:0,     inf:7},   risk:0.16, lvl:1, bustType:'biz'},
  {id:'j102',name:'Liquor Store Stickup',   desc:'Walk in with a knife, walk out with the till. Solo work — sloppy if you spook.',                                      reqCrew:0,  reqItems:{knife:1},            reward:{cash:2400,   xp:450,   inf:3},   risk:0.25, lvl:1, bustType:'biz'},
  // ── STREET LEVEL ──
  {id:'j1',  name:'Corner Store Robbery',   desc:'Smash the register and run. 2 crew.',                                                                                     reqCrew:2,  reqItems:{},                   reward:{cash:4500,   xp:900,   inf:6},   risk:0.15, lvl:1, bustType:'biz'},
  {id:'j11', name:'Car Theft',              desc:'Boost a parked vehicle. Need 1 crew and a bat.',                                                                          reqCrew:1,  reqItems:{bat:1},              reward:{cash:3000,   xp:500,   inf:3},   risk:0.18, lvl:1, bustType:'biz'},
  {id:'j12', name:'Street Mugging',         desc:'Catch someone alone at night. Need 3 crew.',                                                                              reqCrew:3,  reqItems:{},                   reward:{cash:7000,   xp:1100,  inf:9},   risk:0.2,  lvl:2, bustType:'biz'},
  {id:'j13', name:'Pickpocket Ring',         desc:'Run a crew of dippers through a crowded market. Need 4 crew.',                                                           reqCrew:4,  reqItems:{},                   reward:{cash:9000,   xp:1400,  inf:12},  risk:0.15, lvl:2, bustType:'biz'},
  // ── MID TIER ──
  {id:'j2',  name:'Drug Warehouse Heist',   desc:'Knock over a stash house. 5 crew and a pistol.',                                                                         reqCrew:5,  reqItems:{pistol:1},           reward:{cash:14000,  xp:1800, inf:14, drug:{id:'weed',qty:10}},  risk:0.25, lvl:3, bustType:'biz'},
  {id:'j14', name:'Drive-By Hit',           desc:'Spray a rival corner. Need 6 crew and a shotgun.',                                                                        reqCrew:6,  reqItems:{shotgun:1},          reward:{cash:22000,  xp:3200,  inf:28},  risk:0.28, lvl:4, bustType:'biz'},
  {id:'j15', name:'Armoured Car Robbery',   desc:'Ram and grab. Need 10 crew, 3 pistols, an SUV.',                                                                         reqCrew:10, reqItems:{pistol:3,suv:1},     reward:{cash:45000,  xp:6000,  inf:50},  risk:0.32, lvl:5, bustType:'law'},
  {id:'j16', name:'Corrupt the Docks',      desc:'Bribe customs, smuggle a container. Need 6 crew.',                                                                       reqCrew:6,  reqItems:{},                   reward:{cash:15000,  xp:2000, inf:12, drug:{id:'cocaine',qty:5}}, risk:0.25, lvl:5, bustType:'law'},
  {id:'j17', name:'Gang Extortion Run',     desc:'Lean on local shops for protection money. Need 12 crew and an Uzi.',                                                     reqCrew:12, reqItems:{uzi:1},              reward:{cash:40000,  xp:5500,  inf:45},  risk:0.32, lvl:6, bustType:'biz'},
  // ── HIGH TIER ──
  {id:'j3',  name:'Bank Robbery',           desc:'Full crew job. 10 crew, 10 pistols, 5 vests.',                                                                           reqCrew:10, reqItems:{pistol:10,vest:5},   reward:{cash:90000,  xp:9000,  inf:55},  risk:0.35, lvl:8, bustType:'law'},
  {id:'j18', name:'Tear Apart a Local Gang',desc:'Wipe a rival operation off the map. Need 15 crew, 5 shotguns, 5 vests.',                                                reqCrew:15, reqItems:{shotgun:5,vest:5},   reward:{cash:110000, xp:13000, inf:75},  risk:0.38, lvl:10, bustType:'biz'},
  {id:'j19', name:'Grand Theft Auto Ring',  desc:'Run a professional chop shop network. Need 14 crew, 2 uzis, a Boat.',                                                   reqCrew:14, reqItems:{uzi:2,boat:1},       reward:{cash:150000, xp:18000, inf:120}, risk:0.38, lvl:10, bustType:'biz'},
  {id:'j20', name:'Casino Heist',           desc:'Ocean\'s eleven style. 25 crew, 5 AK-47s, a Chopper.',                                                                  reqCrew:25, reqItems:{ak47:5,chopper:1},   reward:{cash:800000, xp:100000, inf:450}, risk:0.47, lvl:13, bustType:'law'},
  // ── ELITE ──
  {id:'j4',  name:'Cartel Warehouse Raid',  desc:'Hit their main stash. 23 crew, 5 AK-47s.',                                                                              reqCrew:23, reqItems:{ak47:5},             reward:{cash:600000, xp:75000, inf:380, drug:{id:'cocaine',qty:20}}, risk:0.45, lvl:15, bustType:'biz'},
  {id:'j21', name:'Government Depository Heist',desc:'Underground vault, federal-grade security. Need 35 crew, 8 AK-47s, 5 kevlar, a Submarine.',                        reqCrew:35, reqItems:{ak47:8,kevlar:5,sub:1},reward:{cash:2200000,xp:230000, inf:720, item:'stolen_badge'}, risk:0.55, lvl:20},
  {id:'j22', name:'Steal RPGs from the Military',desc:'Raid a military convoy. Suicidal without the right gear. 55 crew, 10 AK-47s, an exosuit.',                        reqCrew:55, reqItems:{ak47:10,exosuit:1},  reward:{cash:5000000, xp:480000, inf:1100, drug:{id:'opium',qty:30}, item:'military_dog_tag'}, risk:0.60, lvl:20},
  // ── LEGENDARY ──
  {id:'j5',  name:'Government Armory Heist',desc:'Strip a federal armory clean. 30 crew, 10 AK-47s, 5 RPGs.',                                                             reqCrew:30, reqItems:{ak47:10,rpg:5},      reward:{cash:1500000, xp:185000, inf:700}, risk:0.50, lvl:25, bustType:'law'},
  {id:'j23', name:'Rob the Federal Reserve', desc:'The biggest score in history. Need 65 crew, 5 RPGs, 3 M2 Brownings, a Stealth Bomber.',                               reqCrew:65, reqItems:{rpg:5,m2b:3,stealth:1},reward:{cash:9000000,xp:800000, inf:1700, item:'blood_diamond'}, risk:0.60, lvl:30},
  {id:'j24', name:'Destroy a Rival Empire',  desc:'Total elimination. 90 crew, a War Jet, 10 RPGs.',                                                                      reqCrew:90, reqItems:{warjet:1,rpg:10},    reward:{cash:17000000,xp:1500000,inf:2900,item:'prison_shiv'}, risk:0.65, lvl:35},
  // ── UNIQUE INFLUENCE HEISTS (new) — early→late jobs that drop one-of-a-kind
  //    rare trophies carrying small→medium INFLUENCE. Once-only (auto-lock via
  //    jobsDone): no cooldown/overreach needed since they can't be repeated.
  //    Scaled to neighbouring jobs at each level; influence rises 40→280. ──
  {id:'j25', name:'Knock Over a Jeweller',    desc:'Smash-and-grab a high-end jeweller. Need 3 crew and a bat. One-time score — drops a rare trophy.',                     reqCrew:3,  reqItems:{bat:1},              reward:{cash:6500,   xp:900,   inf:6, item:'jewellers_loupe'},    risk:0.2,  lvl:2,  bustType:'biz'},
  {id:'j26', name:'Hijack a Liquor Truck',    desc:'Run a loaded truck off the interstate. Need 6 crew and 2 knives. One-time — drops a rare trophy.',                    reqCrew:6,  reqItems:{knife:2},            reward:{cash:16000,  xp:2200,  inf:10, item:'bootleggers_flask'}, risk:0.27, lvl:5,  bustType:'biz'},
  {id:'j27', name:'Rob a Record Label Vault', desc:'Crack a label\'s private vault. Need 10 crew, 2 pistols, 2 vests. One-time — drops a rare trophy.',                    reqCrew:10, reqItems:{pistol:2,vest:2},    reward:{cash:42000,  xp:5000,  inf:25, item:'platinum_record'},    risk:0.33, lvl:8,  bustType:'law'},
  {id:'j28', name:'Raid an Auction House',    desc:'Hit a black-tie auction mid-sale. Need 14 crew, an Uzi, an SUV. One-time — drops a rare trophy.',                     reqCrew:14, reqItems:{uzi:1,suv:1},        reward:{cash:95000,  xp:10000, inf:50, item:'antique_pocketwatch'},risk:0.37, lvl:12, bustType:'law'},
  {id:'j29', name:'Heist a Diamond Exchange', desc:'Storm a guarded diamond exchange. Need 22 crew, 3 AK-47s, 3 kevlar. One-time — drops a rare trophy.',                  reqCrew:22, reqItems:{ak47:3,kevlar:3},    reward:{cash:500000, xp:62000, inf:320, item:'black_opal_signet'}, risk:0.45, lvl:18, bustType:'law'},

  // ═══════════════════════════════════════════════════════════════════
  // EXPANSION JOBS (j30-j49)  —  20 added in this pass:
  //   • 50% early-to-mid game (j30-j39)  —  5 repeatable + 5 one-time trophy
  //   • 30% mid-to-late      (j40-j45)  —  3 repeatable + 3 one-time trophy
  //   • 20% late game        (j46-j49)  —  2 repeatable + 2 one-time trophy
  // Trophy jobs auto-lock once won (via jobsDone); reward.item drops a
  // one-of-a-kind SPECIAL_ITEM. Themes span robberies, smuggling, brawls,
  // assassinations, exchange deals and grand criminal adventures.
  // ═══════════════════════════════════════════════════════════════════

  // ── EARLY-TO-MID GAME : repeatable (5) ──
  {id:'j30', name:'Counterfeit Hustle',          desc:'Print fake $20s in a back room and push them through street dealers. 2 crew, no gear.',                                  reqCrew:2,  reqItems:{},                   reward:{cash:5000,   xp:800,   inf:10},  risk:0.16, lvl:1,  bustType:'law'},
  {id:'j31', name:'Burner Phone Empire',         desc:'Move untraceable cells to gangs across the city. 3 crew.',                                                                reqCrew:3,  reqItems:{},                   reward:{cash:6500,   xp:900,   inf:11},  risk:0.19, lvl:2,  bustType:'biz'},
  {id:'j32', name:'Stash House Watch',           desc:'Sit on a friend’s stash overnight while the heat blows over. 4 crew and a knife.',                                  reqCrew:4,  reqItems:{knife:1},            reward:{cash:9000,   xp:1300,  inf:14},  risk:0.22, lvl:3,  bustType:'biz'},
  {id:'j33', name:'Run a Speakeasy',             desc:'Operate an off-the-books bar, skim the take, keep the cops away. 6 crew and a pistol.',                                  reqCrew:6,  reqItems:{pistol:1},           reward:{cash:17000,  xp:2300,  inf:20},  risk:0.26, lvl:5,  bustType:'law'},
  {id:'j34', name:'Cigarette Smuggling Route',   desc:'Move tax-free cigs across state lines. 8 crew and a shotgun.',                                                            reqCrew:8,  reqItems:{shotgun:1},          reward:{cash:28000,  xp:3500,  inf:30},  risk:0.30, lvl:7,  bustType:'biz'},

  // ── EARLY-TO-MID GAME : one-time trophy (5) ──
  {id:'j35', name:'Rig a Boxing Match',          desc:'Lean on the favourite at an underground fight. He throws it; you collect. One-time — drops a rare trophy.',          reqCrew:3,  reqItems:{bat:1},              reward:{cash:8000,   xp:1100,  inf:6,  item:'bloody_mouthguard'},  risk:0.21, lvl:3,  bustType:'biz'},
  {id:'j36', name:'Steal an Irezumi Ledger',     desc:'Break into a Kazuya tattoo den and lift the master’s ink-record book. One-time — drops a rare trophy.',          reqCrew:4,  reqItems:{knife:1},            reward:{cash:14000,  xp:1900,  inf:10, item:'inkwell_ledger'},     risk:0.25, lvl:5,  bustType:'biz'},
  {id:'j37', name:'Empty the Strip Club Safe',   desc:'A laundering strip-club owner is about to flee the country. Crack the safe before he goes. One-time — drops a rare trophy.', reqCrew:6,  reqItems:{pistol:2,suv:1},     reward:{cash:30000,  xp:3800,  inf:22, item:'gold_pole'},          risk:0.32, lvl:7,  bustType:'law'},
  {id:'j38', name:'Knock Over a Pawn Shop King', desc:'A pawn-shop owner has been buying stolen goods for decades. His back office hides a city legend. One-time — drops a rare trophy.', reqCrew:8,  reqItems:{shotgun:1,vest:2},   reward:{cash:48000,  xp:5500,  inf:32, item:'crystal_vial'},       risk:0.36, lvl:9,  bustType:'biz'},
  {id:'j39', name:'Hijack an Embassy Diplomat',  desc:'A “diplomat” smuggles cartel money in his pouch. Force the stop, take everything. One-time — drops a rare trophy.', reqCrew:10, reqItems:{uzi:1,suv:1},        reward:{cash:85000,  xp:9000,  inf:55, item:'emerald_spider'},     risk:0.40, lvl:12, bustType:'law'},

  // ── MID-TO-LATE GAME : repeatable (3) ──
  {id:'j40', name:'Assassinate a Rival Boss',    desc:'Take out a mid-tier rival before he grows. Pure death contract. 20 crew and a sniper rifle.',                            reqCrew:20, reqItems:{sniper:1},           reward:{cash:1650000, xp:200000, inf:700}, risk:0.50, lvl:13, bustType:'biz'},
  {id:'j41', name:'Submarine Drug Run',          desc:'Move a multi-kilo shipment across the Atlantic in your sub. 35 crew and the boat.',                                      reqCrew:35, reqItems:{sub:1},              reward:{cash:2700000, xp:290000, inf:900}, risk:0.55, lvl:15, bustType:'law'},
  {id:'j42', name:'Broker a Black Market Arms Deal', desc:'Sit between two factions trading hardware. Take a cut and walk. 22 crew, 3 AKs, a chopper.',                         reqCrew:22, reqItems:{ak47:3,chopper:1},   reward:{cash:800000, xp:100000, inf:450}, risk:0.47, lvl:17, bustType:'biz'},

  // ── MID-TO-LATE GAME : one-time trophy (3) ──
  {id:'j43', name:'Cartel Initiation Brawl',     desc:'A Mexican cartel wants you to prove yourself. Mass brawl in a desert compound. Survive and you keep the prize. One-time — drops a rare trophy.', reqCrew:12, reqItems:{uzi:2},              reward:{cash:180000, xp:18000, inf:80,  item:'narco_grill'},       risk:0.43, lvl:14, bustType:'biz'},
  {id:'j44', name:'Storm an Oligarch’s Yacht',  desc:'A private superyacht is auctioning a stolen Tsarist relic. Hit it mid-sale. One-time — drops a rare trophy.',                  reqCrew:20, reqItems:{ak47:2,boat:1},      reward:{cash:400000, xp:50000, inf:260, item:'faberge_egg'},       risk:0.46, lvl:16, bustType:'law'},
  {id:'j45', name:'Lift a Senator’s Black Book',desc:'Break into a senator’s private vault and walk out with his little black book. Names, dates, sins. One-time — drops a rare trophy.',     reqCrew:55, reqItems:{exosuit:1,ak47:3},   reward:{cash:4800000, xp:460000, inf:1120, item:'senators_blackbook'}, risk:0.60, lvl:19, bustType:'law'},

  // ── LATE GAME : repeatable (2) ──
  {id:'j46', name:'Mercenary Coup Contract',     desc:'A small country’s regime needs toppling. Lead the coup. 85 crew, a War Jet, 6 RPGs.',                                reqCrew:85, reqItems:{warjet:1,rpg:6},     reward:{cash:19000000, xp:1700000, inf:3200}, risk:0.65, lvl:28, bustType:'law'},
  {id:'j47', name:'Empty the World Bank Reserve',desc:'Hit the World Bank’s secret bullion stash. The biggest legal heist ever attempted. 65 crew, 5 M2 Brownings, a Stealth Bomber.', reqCrew:65, reqItems:{m2b:5,stealth:1},   reward:{cash:10000000, xp:900000, inf:1900}, risk:0.62, lvl:32, bustType:'law'},

  // ── LATE GAME : one-time trophy (2) ──
  {id:'j48', name:'Slay a Drug Lord on his Island', desc:'Storm a private island compound and put down the kingpin himself. One-time — drops a rare trophy.',                reqCrew:85, reqItems:{warjet:1,rpg:5,exosuit:1}, reward:{cash:15000000, xp:1360000, inf:2560, item:'ivory_revolver'}, risk:0.65, lvl:30, bustType:'biz'},
  {id:'j49', name:'Topple an Old World Crime Dynasty', desc:'A multi-generational crime family hidden in old Europe. Storm the estate, claim their family regalia. One-time — drops a rare trophy.', reqCrew:70, reqItems:{stealth:1,m2b:3,exosuit:2}, reward:{cash:8000000, xp:720000, inf:1520, item:'crown_of_vice'}, risk:0.62, lvl:38, bustType:'law'}
];

// ═══════════════════════════════════════════════════════════════════
// FACILITIES — passive production
// ═══════════════════════════════════════════════════════════════════
//   One facility per drug. Each facility has 13 levels (level 1 = freshly
//   built; 12 upgrades to reach level 13 = max). Higher levels produce more
//   units per hour. Facilities are unlocked sequentially: the next one
//   becomes available once the previous one is maxed AND the player has
//   reached the required character level.
//
//   Visual progression: 4 named stages per facility (each spans ~3 levels).
//   Stage transitions happen at level 4, 7, and 10. Stage 4 covers L10–L13.
//
//   The base production curve is shared by all facilities. Each facility
//   has an `outputMult` that scales the curve — higher-tier drugs produce
//   more units AND each unit sells for more, so cross-tier efficiency
//   compounds the way Vehicles compound across the inventory.
//
//   Upgrade costs share a single per-facility multiplier curve too; each
//   facility's `costBase` sets the absolute scale. Higher-tier facilities
//   cost more to build/upgrade — they pay back faster but require deeper
//   pockets to start.

// Base production at each level (units/hour, before per-facility multiplier)
var FAC_BASE_OUTPUT = [1, 1.7, 3.8, 7.2, 12, 18, 26, 35, 45, 57, 70, 84, 100];

// Cost of the upgrade FROM level L TO level L+1 (index 0 = L1→L2, etc.).
// Multiplied by each facility's costBase. Last index (11) is L12→L13.
var FAC_COST_MULT = [1.0, 1.6, 2.56, 4.10, 6.55, 10.49, 16.78, 26.84, 42.95, 68.72, 109.95, 175.92];

var FACILITIES = [
  {
    id:'fac_weed', drug:'weed', name:'Weed Grow-Op',
    unlockLvl:1, build:2000, costBase:5000, outputMult:1.0,
    // Crew is CONSUMED on each action (not locked) and must be paid in full.
    // buildCrew = required at construction; upgradeCrew[i] = required for the
    // L(i+1) -> L(i+2) upgrade (so upgradeCrew[0] is L1->L2, upgradeCrew[11]
    // is L12->L13).
    buildCrew:    {thug: 1},
    upgradeCrew: [
      {thug: 1}, {thug: 1}, {thug: 2},          // L1-3, stage 1 (Closet)
      {thug: 2}, {thug: 2}, {thug: 3},          // L4-6, stage 2 (Backyard)
      {dealer: 1}, {dealer: 2}, {dealer: 3},    // L7-9, stage 3 (Apartment)
      {dealer: 2}, {dealer: 3}, {dealer: 5}     // L10-12, stage 4 (Field)
    ],
    stages:[
      {name:'Closet Potplant',   art:'fac_weed_1', desc:'A single grow-light, a fan, and a closet you can lock. Smells like a problem.'},
      {name:'Backyard Patch',    art:'fac_weed_2', desc:'A discreet plot behind the shed. Drip-lines, camo netting, a snarling dog.'},
      {name:'Dummy Apartment',   art:'fac_weed_3', desc:'A rented unit, foil-sealed windows, a hydro-rig humming behind the false wall.'},
      {name:'Concealed Field',   art:'fac_weed_4', desc:'A few acres tucked behind tree-lines. Diesel pumps, armed walkers, no questions.'}
    ]
  },
  {
    id:'fac_acid', drug:'acid', name:'Acid Cookhouse',
    unlockLvl:5, build:20000, costBase:13000, outputMult:1.1,
    buildCrew:    {thug: 1},
    upgradeCrew: [
      {thug: 1}, {thug: 2}, {dealer: 1},        // L1-3, stage 1 (Bathtub)
      {dealer: 2}, {dealer: 3}, {dealer: 2},    // L4-6, stage 2 (Garage)
      {dealer: 3}, {dealer: 3}, {dealer: 4},    // L7-9, stage 3 (Warehouse)
      {soldier: 2}, {soldier: 3}, {soldier: 4}  // L10-12, stage 4 (Underground)
    ],
    stages:[
      {name:'Bathtub Brew',      art:'fac_acid_1', desc:'A tub, a fume hood made from a fan, and a chemistry book a friend "borrowed".'},
      {name:'Garage Lab',        art:'fac_acid_2', desc:'A sealed garage. Glassware, blacked-out windows, a couple of jittery cooks.'},
      {name:'Warehouse Cookhouse', art:'fac_acid_3', desc:'Industrial vents, stainless reactors, two chemists who never see daylight.'},
      {name:'Underground Lab',   art:'fac_acid_4', desc:'A buried bunker, climate controlled, on its own power grid. Off the map.'}
    ]
  },
  {
    id:'fac_speed', drug:'speed', name:'Speed Lab',
    unlockLvl:10, build:80000, costBase:25000, outputMult:1.2,
    buildCrew:    {dealer: 2},
    upgradeCrew: [
      {dealer: 1}, {dealer: 2}, {dealer: 2},      // L1-3, stage 1 (Motel)
      {dealer: 3}, {dealer: 3}, {dealer: 4},      // L4-6, stage 2 (Trailer)
      {soldier: 2}, {soldier: 2}, {soldier: 3},   // L7-9, stage 3 (Industrial Park)
      {soldier: 3}, {soldier: 4}, {soldier: 5}    // L10-12, stage 4 (Mountain)
    ],
    stages:[
      {name:'Motel Room Cook',   art:'fac_speed_1', desc:'A rented room, hot plates, a window AC dripping onto the carpet. Dangerous.'},
      {name:'Trailer Lab',       art:'fac_speed_2', desc:'A double-wide off a back road. Tarp-wrapped windows. Hidden gennie out back.'},
      {name:'Industrial Park Lab', art:'fac_speed_3', desc:'A "screen-printing" shopfront in a forgotten industrial park. Real cooks behind the door.'},
      {name:'Mountain Compound', art:'fac_speed_4', desc:'A whole hillside, ringed in razor wire. Pure product, armed guards, satellite-grade silence.'}
    ]
  },
  {
    id:'fac_x', drug:'x', name:'E / X Pill Mill',
    unlockLvl:16, build:250000, costBase:50000, outputMult:1.3,
    buildCrew:    {dealer: 2},
    upgradeCrew: [
      {dealer: 2}, {dealer: 3}, {soldier: 1},     // L1-3, stage 1 (Basement)
      {soldier: 2}, {soldier: 3}, {soldier: 2},   // L4-6, stage 2 (Club)
      {soldier: 3}, {soldier: 3}, {soldier: 4},   // L7-9, stage 3 (Boutique)
      {hitman: 1}, {hitman: 2}, {hitman: 3}       // L10-12, stage 4 (Pharma)
    ],
    stages:[
      {name:'Basement Press',    art:'fac_x_1', desc:'A second-hand pill press in a soundproofed cellar. One color, one stamp.'},
      {name:'Club Backroom',     art:'fac_x_2', desc:'A dance club\'s storage room. The bass covers the press. Door pays for itself.'},
      {name:'Boutique Pill Mill', art:'fac_x_3', desc:'A dozen presses, a dozen designs. Branded pills going out the back at dawn.'},
      {name:'Pharma-Grade Plant', art:'fac_x_4', desc:'A real pharmaceutical line in a shell facility. Clean rooms, lab coats, blister packs.'}
    ]
  },
  {
    id:'fac_opium', drug:'opium', name:'Opium Refinery',
    unlockLvl:24, build:600000, costBase:95000, outputMult:1.4,
    buildCrew:    {soldier: 3},
    upgradeCrew: [
      {soldier: 1}, {soldier: 2}, {soldier: 2},   // L1-3, stage 1 (Backwoods)
      {soldier: 3}, {soldier: 3}, {soldier: 4},   // L4-6, stage 2 (Hill Tribe)
      {hitman: 2}, {hitman: 2}, {hitman: 3},      // L7-9, stage 3 (Hidden Valley)
      {hitman: 3}, {hitman: 4}, {hitman: 5}       // L10-12, stage 4 (Cartel Refinery)
    ],
    stages:[
      {name:'Backwoods Boil',    art:'fac_opium_1', desc:'A wood-fire pot, raw poppy, a tarp. Smells like a forest fire of regret.'},
      {name:'Hill Tribe Field',  art:'fac_opium_2', desc:'A poppy plot at altitude, harvested by hand, every villager paid to forget.'},
      {name:'Hidden Valley Plantation', art:'fac_opium_3', desc:'Acres of poppy in a closed valley. Refining shed at the mouth, helipad in the meadow.'},
      {name:'Cartel Refinery',   art:'fac_opium_4', desc:'A pharma-scale refinery hidden in a "fertilizer plant". Pure base out the loading dock.'}
    ]
  },
  {
    id:'fac_cocaine', drug:'cocaine', name:'Coca Refinery',
    unlockLvl:32, build:1500000, costBase:190000, outputMult:1.5,
    buildCrew:    {soldier: 3},
    upgradeCrew: [
      {soldier: 2}, {soldier: 3}, {hitman: 2},    // L1-3, stage 1 (Jungle Hut)
      {hitman: 3}, {hitman: 4}, {captain: 1},     // L4-6, stage 2 (Riverbank)
      {captain: 1}, {captain: 2}, {captain: 3},   // L7-9, stage 3 (Coastal)
      {underboss: 1}, {underboss: 1}, {underboss: 2} // L10-12, stage 4 (Mega-Lab) — prestige tier
    ],
    stages:[
      {name:'Jungle Hut',        art:'fac_cocaine_1', desc:'A thatched shack and a kerosene burner deep in the green. Mosquito-bitten chemists.'},
      {name:'Riverbank Camp',    art:'fac_cocaine_2', desc:'Drying racks under tin roofs along a slow river. Boats in, boats out, never the same crew.'},
      {name:'Coastal Lab',       art:'fac_cocaine_3', desc:'A "fish processing" plant on the coast. Speedboats at the dock, runways inland.'},
      {name:'Cartel Mega-Lab',   art:'fac_cocaine_4', desc:'A full industrial complex. Air-conditioned labs, private army, paved airstrip, no extradition.'}
    ]
  }
];

// ═══════════════════════════════════════════════════════════════════
// PROJECTS — empire-building, perk-bearing macro-upgrades
// ═══════════════════════════════════════════════════════════════════
// Five thematic projects, each with three tiers. Unlike Facilities (which
// produce units per hour), each tier of a Project grants a permanent perk
// that stacks with the previous tier. The Convoy (P3) is the connective
// tissue: when paired with the storage projects (Vault P1, Books P2) it
// activates synergies — automation, bank-routed transactions, header merge.
//
// GATING — strict order across all projects, breadth-first:
//   P1T1 → P2T1 → P3T1 → P4T1 → P5T1 → P1T2 → P2T2 → ... → P5T3
// You cannot build any tier until every project before it (in this exact
// order) has been built. See projectUnlocked() / projectNextSlot().
//
// COST RULE — full-payment-on-build. You must accumulate every required
// dollar, item, crew member and dope unit BEFORE pressing build. No tricks,
// no installments. Everything is consumed at once.
//
// ART — every tier has an `art` slot. ICON_PNGS look-up rendered as a banner;
// if missing, a dashed placeholder shows the key for artwork outsourcing.
// ═══════════════════════════════════════════════════════════════════
var PROJECTS = [
  // ── P1: THE VAULT ── dope storage. Vaulted dope is immune to bust/raid/escape.
  {
    id:'p1', name:'The Vault', short:'Vault',
    desc:'A protected stash. Whatever you put inside is untouchable — but you can\'t sell from it. Withdraw to move product back to your pocket for deals.',
    tiers:[
      { name:'Grandma\'s Basement', art:'p1_t1',
        flavor:'A grease-stained crate behind grandma\'s washing machine. Nobody who knows her would search this house. Nobody who doesn\'t can find it.',
        perk:'Stores up to 200 units of dope. Immune to any seizure.',
        unlockLvl:10, vaultCap:200,
        cost:{ cash:50000, items:{stash:1, pistol:1, helmet:1}, crew:{thug:1, dealer:1}, dope:{} } },
      { name:'Private Stash House', art:'p1_t2',
        flavor:'A row house off the books, owned through a cousin nobody\'s tracked. Reinforced cellar. False wall. Three exits.',
        perk:'Capacity raised to 1,500 units of dope.',
        unlockLvl:18, vaultCap:1500,
        cost:{ cash:400000, items:{stash:3, containers:1, shotgun:3, vest:3}, crew:{dealer:5, soldier:2}, dope:{} } },
      { name:'Mountain Bunker', art:'p1_t3',
        flavor:'A buried fortress hand-dug into a mountainside. Solar, satellite, climate-controlled vaults. Buyers come to YOU now — auto-sells dope on tap, fed by your crew on staff.',
        perk:'Capacity 15,000 units. Auto-sells from the vault at current city prices — load crew into the bunker to keep it running.',
        unlockLvl:35, vaultCap:15000,
        cost:{ cash:5000000, items:{port:1, warehouse:2, ak47:5, kevlar:5, chopper:1}, crew:{soldier:8, hitman:4, captain:1}, dope:{} } }
    ]
  },
  // ── P2: THE BOOKS ── cash storage. Banked cash is immune to IRS/bust/escape.
  {
    id:'p2', name:'The Books', short:'Books',
    desc:'A safe place to park money. Banked cash is invisible to police, the IRS and your enemies — but you can\'t spend it until you withdraw.',
    tiers:[
      { name:'Safe in the Attic', art:'p2_t1',
        flavor:'A bolted floor-safe under attic insulation. Cash only, no questions, nobody knows it\'s there but you.',
        perk:'Stores up to $50,000. Untouchable by IRS, busts and escape penalties.',
        unlockLvl:12, bankCap:50000,
        cost:{ cash:75000, items:{stash:1, pistol:1, helmet:2}, crew:{thug:2, dealer:1}, dope:{} } },
      { name:'Offshore LLC', art:'p2_t2',
        flavor:'A shell company in a Caribbean tax haven. Numbered accounts, sympathetic bankers, paper trails that lead nowhere.',
        perk:'Capacity raised to $5,000,000. With Convoy T2, transactions can route straight through the bank.',
        unlockLvl:22, bankCap:5000000,
        cost:{ cash:700000, items:{nightclub:1, painting:1, vest:5, pistol:5}, crew:{dealer:4, soldier:4, hitman:1}, dope:{} } },
      { name:'Private-Island Vault', art:'p2_t3',
        flavor:'A bunker carved beneath your own private island. Biometric locks, anti-tampering charges, satellite uplinks to ledgers nobody can read.',
        perk:'Capacity $500,000,000. With Convoy T3, your bank merges seamlessly with your wallet — all of it spendable, all of it safe.',
        unlockLvl:40, bankCap:500000000,
        cost:{ cash:12000000, items:{island:1, yacht:1, sub:1, ak47:10, kevlar:10}, crew:{hitman:10, captain:3, underboss:1}, dope:{} } }
    ]
  },
  // ── P3: THE CONVOY ── automation/integration. The connective tissue.
  {
    id:'p3', name:'The Convoy', short:'Convoy',
    desc:'Logistics. Drivers, trucks, planes — the apparatus that makes the rest of your empire move on its own.',
    tiers:[
      { name:'Trusted Driver Network', art:'p3_t1',
        flavor:'A handful of drivers, on payroll, who never ask. Facility crates ride straight to the Vault without you lifting a finger.',
        perk:'Facility output auto-flows into your Vault as it produces. (Requires Vault built.)',
        unlockLvl:14,
        cost:{ cash:200000, items:{car:1, van:1, pistol:1, vest:1}, crew:{dealer:3}, dope:{} } },
      { name:'Armored Transport Fleet', art:'p3_t2',
        flavor:'A fleet of bulletproof vans, GPS-tracked, armed escorts. Money moves with the same care now.',
        perk:'Deal Dope transactions can be routed through the Bank — sell straight to bank, buy straight from bank. (Toggle on the Deal page.)',
        unlockLvl:24,
        cost:{ cash:1500000, items:{suv:1, van:1, muscle_car:1, ak47:5, kevlar:5}, crew:{soldier:5, hitman:3}, dope:{} } },
      { name:'Logistics Empire', art:'p3_t3',
        flavor:'An aerial-and-maritime web. Drones, submarines, stealth jets. Anything you have moves anywhere you want. Nobody can stop it.',
        perk:'Fully integrates the empire — Vault auto-sells become seamless, Bank merges with your wallet display, every transaction touches the safe pool first.',
        unlockLvl:38,
        cost:{ cash:20000000, items:{stealth:1, destroyer:1, sub:2, boat:5, rpg:10}, crew:{hitman:10, captain:5, underboss:2}, dope:{} } }
    ]
  },
  // ── P4: THE FAMILY ── influence and crew. T1 = big inf chunk, T2 = casualty cut, T3 = inf trickle.
  {
    id:'p4', name:'The Family', short:'Family',
    desc:'The block. The neighborhood. The men who would die for you. The Family is built one tier at a time — first respect, then loyalty, then legend.',
    tiers:[
      { name:'Neighborhood Loyalty', art:'p4_t1',
        flavor:'Free turkeys at Thanksgiving. Cash to grandma when rent comes due. Product for the corner kids learning to slang. The block remembers — and the block has eyes.',
        perk:'+500 protected Influence. This bonus never erodes and is never lost.',
        unlockLvl:16, bonusInfluence:500,
        cost:{ cash:300000, items:{brass_knuckles:5, helmet:5}, crew:{thug:10, dealer:3}, dope:{weed:50, acid:50} } },
      { name:'Mafia Academy', art:'p4_t2',
        flavor:'A back-room training pipeline. Boxing in the basement, knife work in the alley, comms drills in the warehouse. Your people don\'t die easy anymore.',
        perk:'Reduces crew casualties on jobs and fights by 30%.',
        unlockLvl:26, casualtyReduction:0.30,
        cost:{ cash:2000000, items:{katana:5, ballistic_mask:5}, crew:{dealer:10, soldier:5, hitman:3}, dope:{cocaine:100, opium:50} } },
      { name:'Private Army Compound', art:'p4_t3',
        flavor:'A walled estate where soldiers train year-round. Helipad, motor pool, armory, infirmary. Veterans you raised. They are yours — and you are theirs.',
        perk:'Slow trickle of protected Influence (~+5 per hour). Combined with Family T1, the floor only grows.',
        unlockLvl:42, infTrickleRate:5,
        cost:{ cash:30000000, items:{sniper:5, exosuit:5, aircraft_carrier:1}, crew:{soldier:20, hitman:10, captain:5, underboss:3}, dope:{opium:100, cocaine:100} } }
    ]
  },
  // ── P5: THE COUNSEL ── legal/safety. Subtle rate reductions across the board.
  {
    id:'p5', name:'The Counsel', short:'Counsel',
    desc:'Lawyers, lobbyists, politicians on the take. The Counsel doesn\'t stop trouble — it just makes it cheaper, slower, and survivable.',
    tiers:[
      { name:'Crooked Notary', art:'p5_t1',
        flavor:'A nervous lawyer in a strip-mall office. He stamps what you tell him to stamp. He never asks. He never sleeps well, either.',
        perk:'Reduces police bust chance by 10%.',
        unlockLvl:18, bustMult:0.90,
        cost:{ cash:400000, items:{gallery:1, sculpture:1, painting:2, pistol:1, vest:1}, crew:{dealer:3, soldier:2}, dope:{} } },
      { name:'Defense Firm on Retainer', art:'p5_t2',
        flavor:'A real firm now. Partners in tailored suits. Subpoenas vanish, audits drag for years, charges get pled down. Whatever it costs, it costs less than the alternative.',
        perk:'Bust chance reduced 18% total. IRS audit chance −20%. Bail costs halved. Heat decays ~20% faster.',
        unlockLvl:28, bustMult:0.82, irsMult:0.80, bailMult:0.50, heatDecayMult:1.20,
        cost:{ cash:3000000, items:{hotel:1, restaurant:1, gallery:2, ballistic_mask:5}, crew:{soldier:5, hitman:5}, dope:{} } },
      { name:'Federal Connections', art:'p5_t3',
        flavor:'Senators take your calls. Judges golf with your accountants. Federal agents look at your file and pick someone else. You are no longer prosecutable in any meaningful sense.',
        perk:'Bust chance reduced 25% total. IRS audit chance halved. Bail nominal. Escape penalties softened ~40%. Heat decays ~35% faster.',
        unlockLvl:45, bustMult:0.75, irsMult:0.50, bailMult:0.20, escapeMult:0.60, heatDecayMult:1.35,
        cost:{ cash:50000000, items:{skyscraper:1, casino:1, mansion:1, private_archipelago:1, destroyer:1, stealth:1, politician:1}, crew:{captain:10, underboss:5}, dope:{} } }
    ]
  }
];

// ═══════════════════════════════════════════════════════════════════
