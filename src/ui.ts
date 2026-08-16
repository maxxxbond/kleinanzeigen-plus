import { getState, addNegativeKeyword, removeNegativeKeyword, setHideCommercial, setOnlyReducedPrice } from './storage';
import { processExistingAds } from './filter';

export function initUI(): void {
  const container = document.querySelector('#srchrslt-adtable') || document.querySelector('.browse-main-content');
  if (!container) return;

  const uiWrapper = document.createElement('div');
  uiWrapper.id = 'ka-filter-ui';
  uiWrapper.className = 'ka-filter-container';
  uiWrapper.innerHTML = `
    <div class="ka-filter-header">
      <div class="ka-filter-title-group">
        <h3 class="ka-filter-title">⚡ Kleinanzeigen Plus</h3>
        <span class="ka-filter-badge" id="ka-filtered-count-badge">0 filtered</span>
      </div>
      <label class="ka-filter-toggle">
        <input type="checkbox" id="ka-hide-commercial" />
        <span class="ka-filter-toggle-slider"></span>
        <span class="ka-filter-toggle-label">Hide Pro/Top Ads</span>
      </label>
      <label class="ka-filter-toggle" style="margin-left: 12px;">
        <input type="checkbox" id="ka-only-reduced" />
        <span class="ka-filter-toggle-slider"></span>
        <span class="ka-filter-toggle-label">Only Reduced Price</span>
      </label>
    </div>
    <div class="ka-filter-input-group">
      <input type="text" id="ka-neg-keyword-input" placeholder="Add negative keyword (e.g. defekt, suche, tausch)" />
      <button id="ka-add-btn" class="ka-btn-primary">Add</button>
    </div>
    <div class="ka-filter-chips" id="ka-neg-chips"></div>
  `;

  container.parentNode?.insertBefore(uiWrapper, container);

  bindUIEvents();
  renderChips();
  updateFilteredCount();

  // Listen for state changes from other components
  window.addEventListener('filter-state-changed', () => {
    renderChips();
    const count = processExistingAds();
    updateFilteredCount(count);
  });
}

function bindUIEvents(): void {
  const input = document.getElementById('ka-neg-keyword-input') as HTMLInputElement;
  const btn = document.getElementById('ka-add-btn') as HTMLButtonElement;
  const hideToggle = document.getElementById('ka-hide-commercial') as HTMLInputElement;
  const reducedToggle = document.getElementById('ka-only-reduced') as HTMLInputElement;

  if (hideToggle) {
    hideToggle.checked = getState().hideCommercial;
    hideToggle.addEventListener('change', (e) => {
      setHideCommercial((e.target as HTMLInputElement).checked);
    });
  }

  if (reducedToggle) {
    reducedToggle.checked = getState().onlyReducedPrice;
    reducedToggle.addEventListener('change', (e) => {
      setOnlyReducedPrice((e.target as HTMLInputElement).checked);
    });
  }

  const handleAdd = () => {
    const val = input.value.trim();
    if (val) {
      addNegativeKeyword(val);
      input.value = '';
    }
  };

  btn?.addEventListener('click', handleAdd);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdd();
  });
}

export function updateFilteredCount(count?: number): void {
  const badge = document.getElementById('ka-filtered-count-badge');
  if (!badge) return;

  if (typeof count === 'number') {
    badge.textContent = `${count} filtered`;
  } else {
    const hidden = document.querySelectorAll('.ka-filtered-out').length;
    badge.textContent = `${hidden} filtered`;
  }
}

function renderChips(): void {
  const chipsContainer = document.getElementById('ka-neg-chips');
  if (!chipsContainer) return;

  const state = getState();
  chipsContainer.innerHTML = '';

  state.negativeKeywords.forEach(keyword => {
    const chip = document.createElement('div');
    chip.className = 'ka-filter-chip';
    chip.innerHTML = `
      <span>${escapeHTML(keyword)}</span>
      <button type="button" aria-label="Remove keyword" data-keyword="${escapeHTML(keyword)}">&times;</button>
    `;
    chipsContainer.appendChild(chip);
  });

  // Bind remove events
  chipsContainer.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget as HTMLButtonElement;
      const kw = target.getAttribute('data-keyword');
      if (kw) removeNegativeKeyword(kw);
    });
  });
}

function escapeHTML(str: string): string {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
