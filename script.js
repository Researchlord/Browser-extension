// top-level quick marker
console.log('script.js parsed');
window.addEventListener('error', (ev) => console.error('Global error', ev.error || ev.message || ev));


function setDebug(text) {
  try { const dbg = document.getElementById('ext-debug-badge'); if (dbg) dbg.textContent = text; } catch(e){}
}

console.log('script.js loaded (assets/js)');

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOMContentLoaded fired');

  try {
    const dbgExisting = document.getElementById('ext-debug-badge');
    let dbg = dbgExisting;
    if (!dbg) {
      dbg = document.createElement('div');
      dbg.id = 'ext-debug-badge';
      dbg.style.position = 'fixed';
      dbg.style.right = '12px';
      dbg.style.bottom = '12px';
      dbg.style.background = 'rgba(0,0,0,0.6)';
      dbg.style.color = '#fff';
      dbg.style.padding = '6px 10px';
      dbg.style.borderRadius = '8px';
      dbg.style.fontSize = '12px';
      dbg.style.zIndex = '9999';
      document.body.appendChild(dbg);
    }
    dbg.textContent = 'JS loaded — initializing...';
  } catch (err) { console.warn('Debug badge failed to append', err); }

  
  const getBoxes = () => Array.from(document.querySelectorAll('.box-one'));
  const pills = Array.from(document.querySelectorAll('.hero-links .pill'));
  let currentFilter = 'all';

  console.log('Initial DOM counts — boxes:', getBoxes().length, 'pills:', pills.length);
  try { setDebug && setDebug(`Found ${getBoxes().length} boxes, ${pills.length} pills`); } catch(e) {}

  
  function updateCardStates() {
    getBoxes().forEach(box => {
      const input = box.querySelector('.switch-input');
      if (input) box.classList.toggle('inactive', !input.checked);
    });
  }

  updateCardStates();

  // Re-attach switch listeners (safe to call multiple times)
  function attachSwitchListeners() {
    document.querySelectorAll('.switch-input').forEach(input => {
      if (input.__hasListener) return;
      input.__hasListener = true;
      input.addEventListener('change', (e) => {
        const box = e.target.closest('.box-one');
        if (!box) return;
        console.log('Switch change:', box.querySelector('b')?.textContent, 'checked=', e.target.checked);
        box.classList.toggle('inactive', !e.target.checked);
        try { setDebug(`Switch: ${box.querySelector('b')?.textContent} -> ${e.target.checked ? 'active' : 'inactive'}`); } catch(e) {}
        // re-apply current filter to keep visibility consistent
        applyFilter(currentFilter);
      });
    });
  }

  attachSwitchListeners();

  // Remove card when "Remove" is clicked
  function attachRemoveListeners() {
    document.querySelectorAll('.inner-box-two a').forEach(removeBtn => {
      if (removeBtn.__hasListener) return;
      removeBtn.__hasListener = true;
      removeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const box = removeBtn.closest('.box-one');
        if (!box) return;
        console.log('Remove clicked for:', box.querySelector('b')?.textContent);
        box.remove();
        // re-run state updates after removal
        updateCardStates();
        applyFilter(currentFilter);
      });
    });
  }

  attachRemoveListeners();

  setDebug('JS loaded — listeners attached');

  // Apply filter mode to current boxes
  function applyFilter(mode) {
    const boxes = getBoxes();
    console.log('applyFilter start -> mode:', mode, 'total boxes:', boxes.length);
    boxes.forEach(box => box.classList.remove('hidden'));

    if (mode === 'active') {
      boxes.forEach(box => { if (box.classList.contains('inactive')) box.classList.add('hidden'); });
    } else if (mode === 'inactive') {
      boxes.forEach(box => { if (!box.classList.contains('inactive')) box.classList.add('hidden'); });
    }

    const hidden = boxes.filter(b => b.classList.contains('hidden')).length;
    const visible = boxes.length - hidden;
    console.log(`applyFilter done -> visible: ${visible}, hidden: ${hidden}`);
    try { setDebug(`Filter: ${mode} — visible:${visible} hidden:${hidden}`); } catch(e) {}
  }

  // Filter pills (All / Active / Inactive)
  pills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      // set aria and active state
      pills.forEach(p => { p.classList.remove('active'); p.setAttribute('aria-pressed', 'false'); });
      pill.classList.add('active');
      pill.setAttribute('aria-pressed', 'true');

      const mode = pill.textContent.trim().toLowerCase();
      console.log('Pill clicked:', mode);
      try { setDebug(`Pill: ${mode}`); } catch(e) {}
      currentFilter = mode === 'all' ? 'all' : mode;
      applyFilter(currentFilter);
    });
  });

  // Theme toggle
  const themeToggle = document.querySelector('.theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isLight = document.body.classList.toggle('light');
      themeToggle.setAttribute('aria-pressed', String(isLight));
      const img = themeToggle.querySelector('img');
      if (img) img.src = isLight ? 'icon-moon.svg' : 'images/icon-sun.svg';
      console.log('Theme toggled. isLight:', isLight);
      try { setDebug(`Theme: ${isLight ? 'light' : 'dark'}`); } catch(e) {}
    });

    // support keyboard activation
    themeToggle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        themeToggle.click();
      }
    });
  }

  // Expose a tiny public API for debugging (optional)
  window.__extUI = {
    updateCardStates,
    applyFilter
  };
});