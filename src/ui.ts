import {
  getState,
  addNegativeKeyword,
  removeNegativeKeyword,
  setHideCommercial,
  setOnlyReducedPrice,
  setPresetMode,
  addPresetKeyword,
  removePresetKeyword,
  createPreset,
  deletePreset,
} from './storage';
import { processExistingAds } from './filter';
import { resolveActivePreset } from './presets';
import { PresetKeywordList } from './types';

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
    <div class="ka-filter-section-label">Hide everywhere</div>
    <div class="ka-filter-input-group">
      <input type="text" id="ka-neg-keyword-input" placeholder="Add negative keyword (e.g. defekt, suche, tausch)" />
      <button id="ka-add-btn" class="ka-btn-primary">Add</button>
    </div>
    <div class="ka-filter-chips" id="ka-neg-chips"></div>

    <div class="ka-preset-bar">
      <label class="ka-preset-select-label">
        Preset
        <select id="ka-preset-select"></select>
      </label>
      <span class="ka-filter-badge" id="ka-preset-status"></span>
      <button type="button" id="ka-preset-new" class="ka-btn-secondary">+ New</button>
      <button type="button" id="ka-preset-delete" class="ka-btn-secondary">Delete</button>
    </div>
    <div id="ka-preset-body">
      ${presetSection('negativeKeywords', 'Hide if contains', 'e.g. defekt, ersatzteile')}
      ${presetSection('positiveKeywords', 'Show only if contains one of', 'e.g. ovp, garantie')}
      ${presetSection('urlTerms', 'Auto-activate on searches containing', 'e.g. fahrrad, ebike')}
    </div>
  `;

  container.parentNode?.insertBefore(uiWrapper, container);

  bindUIEvents();
  renderAll();
  updateFilteredCount();

  // Listen for state changes from other components
  window.addEventListener('filter-state-changed', () => {
    renderAll();
    const count = processExistingAds();
    updateFilteredCount(count);
  });
}

function presetSection(list: PresetKeywordList, label: string, placeholder: string): string {
  return `
    <div class="ka-filter-section-label">${label}</div>
    <div class="ka-filter-input-group">
      <input type="text" data-preset-input="${list}" placeholder="${placeholder}" />
      <button type="button" data-preset-add="${list}" class="ka-btn-primary">Add</button>
    </div>
    <div class="ka-filter-chips${list === 'positiveKeywords' ? ' ka-filter-chips--positive' : ''}" data-preset-chips="${list}"></div>
  `;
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

  bindPresetEvents();
}

function bindPresetEvents(): void {
  const select = document.getElementById('ka-preset-select') as HTMLSelectElement | null;
  select?.addEventListener('change', () => setPresetMode(select.value));

  document.getElementById('ka-preset-new')?.addEventListener('click', () => {
    const name = window.prompt('Preset name');
    if (!name?.trim()) return;
    const terms = window.prompt('Auto-activate on searches containing (comma-separated, optional)') || '';
    createPreset(name, terms.split(','));
  });

  document.getElementById('ka-preset-delete')?.addEventListener('click', () => {
    const preset = resolveActivePreset(getState());
    if (preset && window.confirm(`Delete preset "${preset.name}"?`)) {
      deletePreset(preset.id);
    }
  });

  document.querySelectorAll<HTMLInputElement>('[data-preset-input]').forEach(presetInput => {
    const list = presetInput.dataset.presetInput as PresetKeywordList;
    const handleAdd = () => {
      const preset = resolveActivePreset(getState());
      const val = presetInput.value.trim();
      if (preset && val) {
        addPresetKeyword(preset.id, list, val);
        presetInput.value = '';
      }
    };
    presetInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleAdd();
    });
    document.querySelector(`[data-preset-add="${list}"]`)?.addEventListener('click', handleAdd);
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

function renderAll(): void {
  renderChipList(document.getElementById('ka-neg-chips'), getState().negativeKeywords, removeNegativeKeyword);
  renderPresets();
}

function renderPresets(): void {
  const state = getState();
  const active = resolveActivePreset(state);

  const select = document.getElementById('ka-preset-select') as HTMLSelectElement | null;
  if (select) {
    const options = [
      { value: 'auto', label: 'Auto (by search)' },
      { value: 'off', label: 'Off' },
      ...state.presets.map(p => ({ value: p.id, label: p.name })),
    ];
    select.innerHTML = options
      .map(o => `<option value="${escapeHTML(o.value)}">${escapeHTML(o.label)}</option>`)
      .join('');
    select.value = state.presetMode;
  }

  const status = document.getElementById('ka-preset-status');
  if (status) {
    status.textContent = active ? `Active: ${active.name}` : 'No preset active';
  }

  const deleteBtn = document.getElementById('ka-preset-delete') as HTMLButtonElement | null;
  if (deleteBtn) deleteBtn.disabled = !active;

  const body = document.getElementById('ka-preset-body');
  if (body) body.style.display = active ? '' : 'none';
  if (!active) return;

  (['negativeKeywords', 'positiveKeywords', 'urlTerms'] as PresetKeywordList[]).forEach(list => {
    renderChipList(
      document.querySelector<HTMLElement>(`[data-preset-chips="${list}"]`),
      active[list],
      kw => removePresetKeyword(active.id, list, kw)
    );
  });
}

function renderChipList(chipsContainer: HTMLElement | null, keywords: string[], onRemove: (keyword: string) => void): void {
  if (!chipsContainer) return;

  chipsContainer.innerHTML = '';

  keywords.forEach(keyword => {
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
      if (kw) onRemove(kw);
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
