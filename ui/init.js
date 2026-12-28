/* ============================================================
   DOPE WARS — BOOT / INIT  (ui/init.js)
   ============================================================ */

/* Loaded last. Wires the start screen and page-load boot to the engine:

     initGame()  — called by the "Run the Streets" button. Starts a brand-new
                   empire (or resumes the existing save if one is present),
                   reveals the tab bar, and renders the Home tab.

     boot()      — runs on page load. If a save exists it resumes straight into
                   the game (after applying any escaped-conflict penalty and
                   passive decay); otherwise it leaves the start screen up and
                   shows a hint if a save is detected.

   Depends on everything before it: config (data), art (sprites), engine
   (state + rules: newGame/loadSave/save/updateBar/render/showTab/
   passiveDecay/checkEscapedConflict), render (tab renderers). */

/* Reveal the in-game chrome (tab bar) and drop into a tab. */
function enterGame(tab) {
  var tabs = document.getElementById('tabs');
  if (tabs) tabs.style.display = '';
  currentTab = tab || 'home';
  // sync the active-tab highlight to currentTab
  document.querySelectorAll('.tab').forEach(function(t) {
    t.classList.toggle('active', t.getAttribute('data-tab') === currentTab);
  });
  updateBar();
  render();
  netSync();
}

/* Apply time-based catch-up (offline decay) once a game state is live. */
function applyStartupTicks() {
  try { if (typeof passiveDecay === 'function') passiveDecay(); } catch (e) {}
  try { if (typeof decayHeat === 'function') decayHeat(); } catch (e) {}
}

/* Start (or resume) the game from the start screen. */
function initGame() {
  // If a valid save already exists, resume it rather than overwriting.
  var existing = loadSave();
  if (existing) {
    G = existing;
  } else {
    var nameEl = document.getElementById('startName');
    var name = (nameEl && nameEl.value ? nameEl.value : '').trim();
    if (!name) name = 'Boss';
    G = newGame(name);
    save();
  }

  // Resolve any conflict the player tried to dodge by closing the tab/app,
  // then run offline decay so the world has moved on while they were away.
  if (typeof checkEscapedConflict === 'function') checkEscapedConflict();
  applyStartupTicks();
  // Trigger any hidden alpha-playtest missions whose conditions are already
  // met on first boot (e.g., firstSpawn fires immediately on a new game).
  if (typeof checkMissions === 'function') checkMissions();
  save();

  enterGame('home');
  showNotice(function(){ if (!existing && window.TUTORIAL !== false) askTut(); });
}

/* Page-load boot. */
function boot() {
  var existing = loadSave();
  if (existing) {
    // Resume immediately into the saved empire.
    G = existing;
    if (typeof checkEscapedConflict === 'function') checkEscapedConflict();
    applyStartupTicks();
    if (typeof checkMissions === 'function') checkMissions();
    save();
    enterGame('home');
  } else {
    // No save: keep the start screen. Surface a small hint and prefill nothing.
    var info = document.getElementById('loadInfo');
    if (info) info.textContent = 'New game — pick a name and hit Run the Streets.';
  }

  // Light passive-decay heartbeat so heat/demand keep cooling during long
  // sessions without requiring an action. Cheap and guarded by passiveDecay's
  // own min-interval check; persists the trickle so it survives reloads.
  setInterval(function () {
    if (!G) return;
    try {
      if (typeof passiveDecay === 'function') passiveDecay();
      save();
      // Only repaint the live header; avoid yanking the user's current view.
      updateBar();
    } catch (e) {}
  }, 30000);
}

/* ── Tooltip handler. A single #__tooltip element on <body> with position:
   fixed escapes every parent stacking context (sticky header, scrollable
   #main, modal overlays — everything). JS positions it relative to the
   hovered element, flips below if there's no room above, and clamps to
   the viewport edges so it can't disappear off-screen. Hides on scroll. */
function initTooltips() {
  if (document.getElementById('__tooltip')) return; // idempotent
  var tip = document.createElement('div');
  tip.id = '__tooltip';
  document.body.appendChild(tip);

  var current = null;
  var lastX = 0, lastY = 0;

  // Position the tooltip from the cursor coords (e.clientX/Y) rather than
  // from the hovered element's getBoundingClientRect(). Reason: the desktop
  // UI uses #app{zoom:1.75}, and WebKit-based browsers (Safari, some Mac
  // Chrome builds) return getBoundingClientRect() in PRE-zoom coordinates
  // while position:fixed tooltips render in POST-zoom space — the mismatch
  // throws the tooltip far from the target. Cursor coordinates are always
  // in the same visual viewport space, regardless of zoom, so this approach
  // works consistently across browsers.
  function show(el, mx, my) {
    var text = el.getAttribute('data-tip');
    if (!text) return;
    current = el;
    tip.textContent = text;
    tip.style.visibility = 'hidden';
    tip.style.display = 'block';
    var tipRect = tip.getBoundingClientRect();
    var gap = 14;
    var pad = 8;

    // Default: above and slightly offset from the cursor, arrow down
    var x = mx - tipRect.width / 2;
    var y = my - tipRect.height - gap;
    var below = false;

    // Flip below cursor if not enough room above
    if (y < pad) {
      y = my + gap + 6;
      below = true;
    }
    // Clamp horizontally to viewport
    var maxX = window.innerWidth - tipRect.width - pad;
    if (x < pad) x = pad;
    if (x > maxX) x = Math.max(pad, maxX);

    // Arrow points back at the cursor's horizontal position
    var arrowX = mx - x;
    arrowX = Math.max(12, Math.min(tipRect.width - 12, arrowX));

    tip.style.left = x + 'px';
    tip.style.top  = y + 'px';
    tip.style.setProperty('--arrow-x', arrowX + 'px');
    tip.classList.toggle('below', below);
    tip.style.visibility = 'visible';
  }

  function hide() {
    current = null;
    tip.style.display = 'none';
  }

  // The screen was redrawn under an open tooltip: close it
  new MutationObserver(function(){if(current&&!document.contains(current))hide();}).observe(document.getElementById('main'),{childList:true,subtree:true});
  // On touch there is no "mouse out", so a tapped tooltip goes away by itself
  var tapT=0;document.addEventListener('touchend',function(){clearTimeout(tapT);tapT=setTimeout(hide,2200);},{passive:true});
  document.addEventListener('mouseover', function(e) {
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (!el || el === current) return;
    lastX = e.clientX; lastY = e.clientY;
    show(el, e.clientX, e.clientY);
  });
  // Track the cursor while the tooltip is visible so it follows the pointer
  // gently — keeps the tooltip "attached" to the cursor even on slow drags.
  document.addEventListener('mousemove', function(e) {
    if (!current) return;
    lastX = e.clientX; lastY = e.clientY;
    show(current, e.clientX, e.clientY);
  });
  document.addEventListener('mouseout', function(e) {
    if (!current) return;
    var goingTo = e.relatedTarget;
    if (goingTo && current.contains(goingTo)) return; // moving within target
    var newTip = goingTo && goingTo.closest ? goingTo.closest('[data-tip]') : null;
    if (newTip && newTip !== current) { show(newTip, lastX, lastY); }
    else { hide(); }
  });
  // Hide on any scroll (tooltip is position:fixed, doesn't follow content)
  window.addEventListener('scroll', hide, true);
  // Hide if window resizes so the position never points to a stale rect
  window.addEventListener('resize', hide);
}

/* Kick off once the DOM is ready (scripts are at end of <body>, so the DOM is
   already parsed, but guard anyway for safety). */
function _start() { initTooltips(); boot(); }
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', _start);
} else {
  _start();
}
