/* ============================================================
   DOPE WARS — ARTWORK  (assets/art.js)
   ============================================================ */

/* Provides the two art helpers the rest of the game relies on:

     getSprite(id)      -> a small inline HTML string (an emoji glyph in a
                           styled <span>) that is concatenated directly into
                           markup next to a name. Used for drugs, countries,
                           crew, every shop item, and every unique/trophy
                           item (including the new job & boss rewards).

     getFightArt(scene) -> a self-contained HTML banner shown in the modal's
                           #mArt slot for fights, busts, raids, border events,
                           overreach interactions, etc. Known scene ids get a
                           themed banner; anything unknown gets a clean,
                           labelled placeholder so new content never breaks.

   No dependencies. Loaded after config.js, before engine.js. Pure data +
   string builders, safe to edit. Swap the emoji map for real <img>/SVG blobs
   later without touching engine/render — the contract is just "return HTML".  */

/* ---- SPRITE GLYPHS ------------------------------------------------------ */
/* id -> emoji. Covers every id getSprite() is called with. Missing ids fall
   back to a neutral token (see getSprite), so the game stays robust if new
   items are added to config.js before their glyph is chosen here. */
var SPRITES = {
  /* DRUGS */
  weed:'🌿', cocaine:'❄️', shrooms:'🍄', tusi:'🌸', x:'💊', acid:'🧪', speed:'⚡', opium:'🌸',

  /* COUNTRIES */
  usa:'🦅', japan:'🗾', netherlands:'🌷', egypt:'🏜️', india:'🕌', venezuela:'🛢️',

  /* CREW */
  thug:'🧢', dealer:'💼', soldier:'🎖️', hitman:'🕴️', captain:'⭐',

  /* WEAPONS */
  bat:'🏏', knife:'🔪', pistol:'🔫', shotgun:'💥', uzi:'🔫', crossbow:'🏹',
  grenade:'💣', rpg:'🚀', ak47:'🔫', flame:'🔥', sniper:'🎯', m2b:'🛡️',
  tank:'🚜', warjet:'✈️',
  brass_knuckles:'👊', revolver:'🔫', katana:'🗡️', mp5:'🔫', minigun:'💥',

  /* ARMOR */
  helmet:'⛑️', vest:'🦺', bodyarmour:'🛡️', kevlar:'🥼', shield:'🛡️', exosuit:'🤖',
  stab_vest:'🦺', tactical_gloves:'🧤', forearm_guards:'💪', combat_boots:'🥾',
  kevlar_gloves:'🧤', ballistic_mask:'😷', tactical_helmet:'⛑️',
  spider_silk_vest:'🕸️', ceramic_plate:'🛡️', reactive_armor:'🛡️',

  /* VEHICLES */
  car:'🚗', suv:'🚙', boat:'🚤', chopper:'🚁', sub:'🛥️', destroyer:'🚢',
  stealth:'🛩️',
  motorbike:'🏍️', van:'🚐', muscle_car:'🚘', sports_car:'🏎️', drone:'🛸', aircraft_carrier:'🚢',

  /* ASSETS (influence) */
  sculpture:'🗿', painting:'🖼️', gallery:'🏛️', yacht:'🛳️', casino:'🎰',
  mansion:'🏰', island:'🏝️',
  restaurant:'🍽️', nightclub:'🪩', hotel:'🏨', skyscraper:'🏢', private_archipelago:'🏞️',

  /* STORAGE */
  stash:'🏚️', containers:'📦', warehouse:'🏭', distcenter:'🏢', hub:'🚏',
  terminal:'🚉', port:'⚓',

  /* SPECIAL (consumables) */
  fixer:'🤝', judge:'⚖️', politician:'🏛️',

  /* SPECIAL ITEMS — MISSION REWARDS */
  golden_knuckles:'🥊', war_medallion:'🎖️', cartel_signet:'💍', ghost_blade:'🗡️',

  /* SPECIAL ITEMS — JOB REWARDS (existing) */
  prison_shiv:'🔧', military_dog_tag:'🪖', blood_diamond:'💎', stolen_badge:'👮',

  /* SPECIAL ITEMS — NEW EARLY/MID JOB REWARDS (the newly added unique loot) */
  jewellers_loupe:'🔍', bootleggers_flask:'🥃', platinum_record:'💿',
  antique_pocketwatch:'⏱️', black_opal_signet:'⚫',

  /* SPECIAL ITEMS — BOSS FIGHT TROPHIES (one per country) */
  commission_ring:'💍', yakuza_tanto:'🗡️', mocro_crown:'👑',
  brotherhood_scarab:'🪲', dcompany_ledger:'📓', zetas_skull:'💀'
};

/* getSpriteTooltip — builds the hover tooltip text for any known sprite id.
   Looks the id up in the config-side data tables (DRUGS, COUNTRIES, ITEMS,
   SPECIAL_ITEMS, CREW_TYPES) and returns name + stats. Returns '' when the id
   isn't a known game entity (e.g. an emoji-only glyph), in which case
   getSprite skips the title attribute. Used automatically by getSprite() so
   every icon on every page picks up a tooltip for free. */
function getSpriteTooltip(id) {
  if (!id) return '';
  var _fmtN = function(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  // Drugs - name only. Price is contextual (varies per city/demand), shown
  // explicitly in the Deal Dope rows, so the icon tooltip stays simple.
  if (typeof DRUGS !== 'undefined') {
    for (var i = 0; i < DRUGS.length; i++) {
      if (DRUGS[i].id === id) {
        return DRUGS[i].name;
      }
    }
  }

  // Countries - just the name (no city list)
  if (typeof COUNTRIES !== 'undefined') {
    for (var i = 0; i < COUNTRIES.length; i++) {
      if (COUNTRIES[i].id === id) {
        return COUNTRIES[i].name;
      }
    }
  }

  // ITEMS - name + stats + cost only. NO level required, NO note/desc.
  if (typeof ITEMS !== 'undefined') {
    for (var i = 0; i < ITEMS.length; i++) {
      if (ITEMS[i].id === id) {
        var it = ITEMS[i];
        var stats = [];
        if (it.atk)  stats.push('ATK +' + it.atk);
        if (it.def)  stats.push('DEF +' + it.def);
        if (it.inf)  stats.push('INF +' + it.inf);
        if (it.stor) stats.push('CAP +' + _fmtN(it.stor));
        var tip = it.name;
        if (stats.length) tip += '\n' + stats.join('  ');
        if (it.cost) tip += '\nCost: $' + _fmtN(it.cost);
        return tip;
      }
    }
  }

  // SPECIAL_ITEMS - name + stats only. NO description.
  if (typeof SPECIAL_ITEMS !== 'undefined' && SPECIAL_ITEMS[id]) {
    var si = SPECIAL_ITEMS[id];
    var stats = [];
    if (si.atk) stats.push('ATK +' + si.atk);
    if (si.def) stats.push('DEF +' + si.def);
    if (si.inf) stats.push('INF +' + si.inf);
    var tip = si.name;
    if (stats.length) tip += '\n' + stats.join('  ');
    return tip;
  }

  // CREW_TYPES - name + power + cost. NO level required.
  if (typeof CREW_TYPES !== 'undefined') {
    for (var i = 0; i < CREW_TYPES.length; i++) {
      if (CREW_TYPES[i].id === id) {
        var ct = CREW_TYPES[i];
        return ct.name + '\nPower: ' + ct.power + '\nCost: $' + _fmtN(ct.cost);
      }
    }
  }

  return '';
}

/* getSprite — returns a styled inline span containing the glyph. Designed to
   sit flush before a label inside existing markup (callers do
   getSprite(id)+name), so it ends with a hair of right margin. */
function getSprite(id, px) {
  // Optional `px`: render at an exact pixel size (used by fixed icon boxes like
  // reward tiles and inventory slots). When omitted, sprites size in em so they
  // sit flush with surrounding text.
  //
  // Real raster icons take priority over emoji. Two sources, both rendered as
  // <img>: ICON_DATA holds the 76 core commissioned icons (drugs, weapons,
  // armour, vehicles, crew, faction trophies, assets, currencies); ICON_PNGS
  // holds the 5 unique job-reward trophies (j25-j29). If an id is in either map
  // it becomes an image; otherwise we fall back to an emoji glyph.
  // Auto-tooltip: any sprite for a known game entity (drug, country, item,
  // special item, crew) hovers with its name + stats. Newlines are written
  // as &#10; in the attribute value so the browser reliably renders the
  // tooltip across multiple lines (literal \n in attribute parsing is
  // unreliable in some browsers - they collapse it to a space).
  var _tipText = getSpriteTooltip(id);
  var _titleAttr = _tipText
    ? ' data-tip="' + _tipText.replace(/"/g, '&quot;').replace(/\n/g, '&#10;') + '"'
    : '';

  var src = null;
  if (typeof ICON_DATA !== 'undefined' && ICON_DATA[id]) src = ICON_DATA[id];
  else if (typeof ICON_PNGS !== 'undefined' && ICON_PNGS[id]) src = ICON_PNGS[id];
  if (src) {
    var imgSize = px ? (px + 'px') : '1.45em';
    // <img> is a replaced element so CSS ::before/::after pseudo-tooltips
    // won't render on it directly. Wrap it in a <span> that carries the
    // data-tip attribute so the styled tooltip works on raster icons too.
    var imgHtml = '<img class="sprite spx" src="' + src + '" alt="" '
         + 'style="display:block;width:' + imgSize + ';height:' + imgSize + ';'
         + 'object-fit:contain;'
         + 'border-radius:2px;'
         + 'filter:drop-shadow(0 0 4px rgba(74,222,128,0.55)) drop-shadow(0 0 9px rgba(74,222,128,0.25))"/>';
    return '<span class="sprite-wrap"' + _titleAttr
         + ' style="display:inline-block;vertical-align:middle;margin-right:' + (px ? '0' : '5px') + ';line-height:0">'
         + imgHtml + '</span>';
  }
  var glyph = SPRITES[id];
  if (!glyph) {
    // Graceful fallback for any id without art or an assigned glyph (e.g.
    // mission ids m0..m25, job ids j0..j29). A neutral diamond keeps layout
    // intact and never throws.
    glyph = '◆';
  }
  // Emoji glyphs scale with font-size; when an exact px is requested we set the
  // font-size so the glyph fills the box, matching the raster icons.
  var glyphFont = px ? ('font-size:' + Math.round(px * 0.8) + 'px;') : '';
  var glyphW = px ? (px + 'px') : '1.15em';
  return '<span class="sprite"' + _titleAttr + ' style="display:inline-block;width:' + glyphW + ';'
       + glyphFont
       + 'text-align:center;margin-right:' + (px ? '0' : '3px') + ';line-height:1;'
       + 'filter:drop-shadow(0 0 4px rgba(74,222,128,0.55)) drop-shadow(0 0 9px rgba(74,222,128,0.25))">' + glyph + '</span>';
}

/* ---- FIGHT PAGE COUNTRY BANNER ------------------------------------------ */
/* Returns an absolutely-positioned skyline backdrop for a Fights country card,
   layered identically to the Deal Dope country backgrounds: a dark #030a03
   tint, the skyline JPEG at low opacity with screen blend, and a left->right
   gradient fade so the card text stays readable. The card must be
   position:relative;overflow:hidden with its content at z-index>=2. Returns ''
   when no banner exists for the id (graceful no-op). */
function getFightBanner(cid, tier) {
  // Tier-specific cinematic banner. Skyline fallback was removed - if a tier
  // banner doesn't exist for (cid, tier), the row gets no background art.
  // Display rules: image at full opacity (NO global dim layer), fit by height
  // (background-size: auto 100%), anchor to the right edge so the banner's
  // green frame on the right sits flush with the row's right border. The left
  // side of the row falls short of the image - filled by the dark background
  // and then the left-side gradient that fades into the dark, creating the
  // vignette where the row text overlays.
  if (!tier || typeof RIVAL_TIER_BANNERS === 'undefined' || !RIVAL_TIER_BANNERS[cid + '_' + tier]) return '';
  var img = RIVAL_TIER_BANNERS[cid + '_' + tier];

  return '<div style="position:absolute;inset:0;pointer-events:none;overflow:hidden;background:#030a03">'
       +   '<div style="position:absolute;inset:0;background-image:url(' + img + ');background-size:auto 100%;background-position:right center;background-repeat:no-repeat"></div>'
       +   '<div style="position:absolute;inset:0;background:linear-gradient(to right,'
       +     '#030a03 0%,#030a03 18%,rgba(3,10,3,0.85) 28%,rgba(3,10,3,0.4) 36%,rgba(3,10,3,0) 48%)"></div>'
       + '</div>';
}

/* ---- FIGHT / EVENT SCENE ART -------------------------------------------- */
/* Each scene renders a compact banner: an emoji "poster", a faction/scene
   label, and a tier strip. Known ids get bespoke styling; unknown ids get a
   clean labelled placeholder (per the config note that scenes show a labelled
   placeholder until real artwork is dropped in). */

/* Per-country fight theming for the rf_<country>_<stage> scene ids. */
var FIGHT_THEME = {
  usa:        {glyph:'🗽', faction:'The Commission', col:'#4a6fff'},
  japan:      {glyph:'🎌', faction:'Yakuza',          col:'#ff4a6f'},
  neth:       {glyph:'🌷', faction:'Mocro Maffia',    col:'#ff9a3c'},
  egypt:      {glyph:'🏜️', faction:'The Brotherhood', col:'#e0c040'},
  india:      {glyph:'🕌', faction:'D-Company',       col:'#3cd6a0'},
  venz:       {glyph:'💀', faction:'Los Zetas',       col:'#ff3333'}
};
var FIGHT_TIER = ['STREET CREW', 'SUPPLIERS', 'BOSS'];

/* Local-gang ambush tier labels + escalating glyphs (placeholder fallback only;
   real reused rival-fight art is preferred). Tier 1 = lowest muscle the turf
   sends fresh meat, tier 3 = the heaviest street muscle short of the boss. */
var GANG_TIER = ['STREET MUSCLE', 'GANG SOLDIER', 'TOP ENFORCER'];
var GANG_TIER_GLYPH = ['🔪', '🔫', '💀'];

/* Non-fight event scenes (busts, raids, audits, overreach, street events). */
var SCENE_ART = {
  police_bust:    {glyph:'🚔', label:'POLICE BUST',        col:'#4a6fff'},
  irs_audit:      {glyph:'🧾', label:'IRS INVESTIGATION',  col:'#e0c040'},
  swat_raid:      {glyph:'🚨', label:'SWAT RAID',          col:'#ff3333'},
  fed_bust:       {glyph:'🏛️', label:'FEDERAL BUST',       col:'#4a6fff'},
  street_crew:    {glyph:'🔪', label:'STREET AMBUSH',      col:'#ff9a3c'},
  hitman_evt:     {glyph:'🕴️', label:'HITMAN CONTRACT',    col:'#ff3333'},
  overreach_law:  {glyph:'⛓️', label:'YOU OVERREACHED',    col:'#ff3333'},
  overreach_biz:  {glyph:'💥', label:'THE STREETS PUSH BACK', col:'#ff9a3c'}
};

function fightArtBanner(glyph, title, subtitle, col) {
  return ''
    + '<div style="position:relative;height:120px;border-radius:4px;overflow:hidden;'
    +   'background:linear-gradient(135deg,#050f05 0%,#0a180a 55%,#0f200f 100%);'
    +   'border:1px solid ' + col + ';box-shadow:inset 0 0 26px rgba(0,0,0,.7),0 0 12px ' + col + '55;'
    +   'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">'
    +   '<div style="position:absolute;inset:0;opacity:.10;background-image:'
    +     'repeating-linear-gradient(90deg,' + col + ' 0 1px,transparent 1px 22px),'
    +     'repeating-linear-gradient(0deg,' + col + ' 0 1px,transparent 1px 22px)"></div>'
    +   '<div style="font-size:46px;line-height:1;filter:drop-shadow(0 0 8px ' + col + ')">' + glyph + '</div>'
    +   '<div style="font-family:var(--fh,sans-serif);font-size:15px;font-weight:600;letter-spacing:3px;'
    +     'color:#fff;text-shadow:0 0 8px ' + col + ',0 0 16px ' + col + '">' + title + '</div>'
    +   (subtitle
        ? '<div style="font-size:9px;letter-spacing:2px;color:' + col + ';text-transform:uppercase">' + subtitle + '</div>'
        : '')
    + '</div>';
}

/* Map every game scene id to its cinematic SCENE_IMAGE. Nearly every scene now
   has dedicated commissioned art (1:1). The only shared images are the four
   storage-raid scenes (all law-enforcement entries → the police-bust photo) and
   the four heat scenes that lack a dedicated image (→ that faction's boss art).
   Borders fall back to the country skyline if their image is ever missing. */
var SCENE_IMAGE_MAP = {
  // ── Ambush events: dedicated 1:1 art ───────────────────────────────
  street_crew:   'street_crew',
  turf_enforcer: 'turf_enforcer',
  hitman_evt:    'hitman_evt',
  cartel_squad:  'cartel_squad',
  sting_op:      'sting_op',
  gang_war:      'gang_war',
  snitch_setup:  'snitch_setup',

  // ── Storage raids: armed law-enforcement entry → police-bust photo ──
  swat_raid: 'police_bust', fed_bust: 'police_bust', dea_tip: 'police_bust',
  interpol_facility: 'police_bust',

  // ── Caught mid-deal / federal heat / job overreach: dedicated art ──
  police_bust:   'police_bust',
  irs_audit:     'irs_audit',
  overreach_law: 'overreach_law',
  overreach_biz: 'overreach_biz',

  // ── Territory heat: USA/Japan have dedicated heat art; the rest reuse
  //    that country's boss art (the faction pressuring your turf). ──────
  heat_usa: 'heat_usa',
  heat_japan: 'heat_japan',
  heat_netherlands: 'rf_neth_3',
  heat_egypt: 'rf_egypt_3',
  heat_india: 'rf_india_3',
  heat_venezuela: 'rf_venz_3',

  // ── Rival-fight stages: dedicated 1:1 art for all 18 ───────────────
  rf_usa_1: 'rf_usa_1',   rf_usa_2: 'rf_usa_2',   rf_usa_3: 'rf_usa_3',
  rf_japan_1: 'rf_japan_1', rf_japan_2: 'rf_japan_2', rf_japan_3: 'rf_japan_3',
  rf_neth_1: 'rf_neth_1', rf_neth_2: 'rf_neth_2', rf_neth_3: 'rf_neth_3',
  rf_egypt_1: 'rf_egypt_1', rf_egypt_2: 'rf_egypt_2', rf_egypt_3: 'rf_egypt_3',
  rf_india_1: 'rf_india_1', rf_india_2: 'rf_india_2', rf_india_3: 'rf_india_3',
  rf_venz_1: 'rf_venz_1', rf_venz_2: 'rf_venz_2', rf_venz_3: 'rf_venz_3',

  // ── Local-gang ambushes (18 = 6 countries × 3 escalating street-muscle tiers).
  //    These are STREET fights — the gang's muscle jumping you on their turf —
  //    NOT the Fights-tab rival stages. So they NO LONGER reuse the rf_* boss/
  //    supplier art (each rf_* image stays unique to its rival stage — "use each
  //    picture once"). Instead, the handful of unattached street-level scenes
  //    that genuinely depict a street jumping are each assigned to the ONE ambush
  //    they fit best (used once), and every other tier points at a dedicated
  //    ga_* art slot that has no image yet, so getFightArt() renders a clean
  //    faction+tier "ART PENDING" placeholder. Drop a real JPEG into SCENE_IMAGES
  //    under the matching ga_* key later and it appears automatically — no code
  //    change. Each scene id below is mapped exactly once.
  //
  //    REUSED REAL ART (each used once, best thematic fit):
  //      ga_usa_1   → street_crew  (back-alley fistfight, bats — fresh-meat brawl)
  //      ga_neth_1  → gang_war     (hooded street crew, drawn piece — runners)
  //      ga_usa_2   → turf_enforcer(suited heavy stepping out of a black sedan)
  //      ga_venz_2  → cartel_squad (armed masked squad — a real sicario crew)
  //      ga_neth_3  → hitman_evt   (lone cold professional with a long gun)
  //    ALL OTHER ga_* tiers → own (empty) art slot ⇒ labelled placeholder.
  ga_usa_1: 'street_crew', ga_usa_2: 'turf_enforcer', ga_usa_3: 'ga_usa_3',
  ga_japan_1: 'ga_japan_1', ga_japan_2: 'ga_japan_2', ga_japan_3: 'ga_japan_3',
  ga_neth_1: 'gang_war',   ga_neth_2: 'ga_neth_2',   ga_neth_3: 'hitman_evt',
  ga_egypt_1: 'ga_egypt_1', ga_egypt_2: 'ga_egypt_2', ga_egypt_3: 'ga_egypt_3',
  ga_india_1: 'ga_india_1', ga_india_2: 'ga_india_2', ga_india_3: 'ga_india_3',
  ga_venz_1: 'ga_venz_1',  ga_venz_2: 'cartel_squad', ga_venz_3: 'ga_venz_3',

  // ── Border crossings: dedicated 1:1 art for all six ────────────────
  border_usa: 'border_usa', border_japan: 'border_japan',
  border_netherlands: 'border_netherlands', border_egypt: 'border_egypt',
  border_india: 'border_india', border_venezuela: 'border_venezuela'
};

/* Returns a real <img> banner for a scene id if a mapped image exists, with an
   optional caption overlay; otherwise returns '' so the caller can fall back. */
function sceneImage(scene, caption, subtitle, col) {
  if (typeof SCENE_IMAGES === 'undefined') return '';
  var key = SCENE_IMAGE_MAP[scene];
  if (!key || !SCENE_IMAGES[key]) return '';
  col = col || '#00ffcc';
  var cap = '';
  if (caption) {
    cap = '<div style="position:absolute;left:0;right:0;bottom:0;padding:8px 10px;'
        + 'background:linear-gradient(to top,rgba(3,10,3,.92),rgba(3,10,3,.4) 70%,transparent);'
        + 'display:flex;flex-direction:column;gap:1px">'
        + '<div style="font-family:var(--fh,sans-serif);font-size:15px;font-weight:600;letter-spacing:3px;'
        +   'color:#fff;text-shadow:0 0 8px ' + col + ',0 0 16px ' + col + '">' + caption + '</div>'
        + (subtitle ? '<div style="font-size:9px;letter-spacing:2px;color:' + col + ';text-transform:uppercase">' + subtitle + '</div>' : '')
        + '</div>';
  }
  // Container aspect ratio matches the 480x200 source images (12:5 = 2.4:1) so
  // the full scene displays without object-fit cropping out heads/tops/bottoms.
  return '<div style="position:relative;width:100%;aspect-ratio:12/5;border-radius:4px;overflow:hidden;'
       +   'border:1px solid ' + col + ';box-shadow:0 0 12px ' + col + '55">'
       +   '<img src="' + SCENE_IMAGES[key] + '" alt="' + (caption || scene) + '" '
       +     'style="width:100%;height:100%;object-fit:cover;display:block"/>'
       +   cap
       + '</div>';
}

/* Country-skyline scene backdrop, used where no cinematic photo fits (border
   crossings). Renders the destination country's skyline silhouette (the same
   art used on the Fights page) as a real banner with a caption, so the modal
   shows place-appropriate artwork instead of a bare emoji. Returns '' if no
   banner exists for the country. */
function skylineScene(countryId, caption, subtitle, col) {
  if (typeof FIGHT_BANNERS === 'undefined' || !FIGHT_BANNERS[countryId]) return '';
  col = col || '#e0c040';
  return '<div style="position:relative;width:100%;aspect-ratio:12/5;border-radius:4px;overflow:hidden;'
       +   'border:1px solid ' + col + ';box-shadow:0 0 12px ' + col + '55">'
       +   '<div style="position:absolute;inset:0;background:#030a03"></div>'
       +   '<div style="position:absolute;inset:0;background-image:url(' + FIGHT_BANNERS[countryId] + ');'
       +     'background-size:cover;background-position:center bottom;opacity:.7;mix-blend-mode:screen"></div>'
       +   '<div style="position:absolute;left:0;right:0;bottom:0;padding:8px 10px;'
       +     'background:linear-gradient(to top,rgba(3,10,3,.92),rgba(3,10,3,.4) 70%,transparent);'
       +     'display:flex;flex-direction:column;gap:1px">'
       +     '<div style="font-family:var(--fh,sans-serif);font-size:15px;font-weight:600;letter-spacing:3px;'
       +       'color:#fff;text-shadow:0 0 8px ' + col + ',0 0 16px ' + col + '">' + caption + '</div>'
       +     (subtitle ? '<div style="font-size:9px;letter-spacing:2px;color:' + col + ';text-transform:uppercase">' + subtitle + '</div>' : '')
       +   '</div>'
       + '</div>';
}

function getFightArt(scene) {
  scene = scene || '';

  // Rival-fight stages: rf_<country>_<stage>
  var m = /^rf_([a-z]+)_([123])$/.exec(scene);
  if (m) {
    var th = FIGHT_THEME[m[1]] || {glyph:'⚔️', faction:'Rival Syndicate', col:'#00ffcc'};
    var tier = FIGHT_TIER[parseInt(m[2], 10) - 1] || 'RIVAL';
    return sceneImage(scene, th.faction, tier, th.col)
        || fightArtBanner(th.glyph, th.faction, tier, th.col);
  }

  // Local-gang street ambushes: ga_<country>_<tier>. Each of the 18 (6 countries
  // × 3 escalating tiers) has its own art slot. A few tiers reuse an unattached
  // street-level scene that fits them (see SCENE_IMAGE_MAP, each used once); the
  // rest have NO image yet and fall through to a labelled "ART PENDING"
  // placeholder showing the faction + muscle tier. Drop a dedicated JPEG into
  // SCENE_IMAGES under the matching ga_* key (already wired in SCENE_IMAGE_MAP)
  // to light it up — no code change needed. Art is outsourced; placeholders mark
  // exactly which beats still need a commission.
  var gm = /^ga_([a-z]+)_([123])$/.exec(scene);
  if (gm) {
    var gth = FIGHT_THEME[gm[1]] || {glyph:'⚔️', faction:'Local Gang', col:'#ff9a3c'};
    var gtier = GANG_TIER[parseInt(gm[2], 10) - 1] || 'STREET MUSCLE';
    var gglyph = GANG_TIER_GLYPH[parseInt(gm[2], 10) - 1] || gth.glyph;
    return sceneImage(scene, gth.faction, gtier, gth.col)
        || fightArtBanner(gglyph, gth.faction, gtier + ' · ART PENDING', gth.col);
  }

  // Country-keyed heat / border events: heat_<country> / border_<country>
  var hm = /^(heat|border)_([a-z]+)$/.exec(scene);
  if (hm) {
    var ct = (typeof COUNTRIES !== 'undefined')
      ? COUNTRIES.filter(function(c){ return c.id === hm[2]; })[0] : null;
    var glyph = (ct && SPRITES[ct.id]) ? SPRITES[ct.id] : (hm[1] === 'border' ? '🛂' : '🔥');
    var label = (hm[1] === 'border' ? 'BORDER CROSSING' : 'TERRITORY HEAT');
    var name  = ct ? ct.name : '';
    var hcol  = hm[1] === 'border' ? '#e0c040' : '#ff3333';
    // Prefer a cinematic photo; for borders (no photo) use the destination
    // country's skyline silhouette; only then fall back to the emoji banner.
    return sceneImage(scene, label, name, hcol)
        || (hm[1] === 'border' ? skylineScene(hm[2], label, name, hcol) : '')
        || fightArtBanner(glyph, label, name, hcol);
  }

  // Named non-fight scenes
  var s = SCENE_ART[scene];
  if (s) return sceneImage(scene, s.label, '', s.col)
            || fightArtBanner(s.glyph, s.label, '', s.col);

  // Real image for any other mapped scene id (e.g. raid ids, street events).
  var img = sceneImage(scene, scene.replace(/_/g, ' ').toUpperCase(), '', '#00ffcc');
  if (img) return img;

  // Graceful labelled placeholder for anything not yet themed.
  var pretty = scene.replace(/_/g, ' ').toUpperCase() || 'ENCOUNTER';
  return fightArtBanner('⚔️', pretty, 'scene', '#00ffcc');
}
