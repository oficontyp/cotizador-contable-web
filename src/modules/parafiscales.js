import { DEFAULT_PARAFISCALES } from '../data/catalog.js';
import { fmtEur } from './pricing.js';
import { renderQuote } from './quote.js';
import { escapeHtml, toast } from './ui.js';
import { state } from '../state.js';

export function loadDefaultParafiscales() {
    if (state.clientView) return;
    state.parafiscales = JSON.parse(JSON.stringify(DEFAULT_PARAFISCALES));
    renderParafiscales();
    renderQuote();
    toast('Rubros base de parafiscales cargados.', 'info');
}

export function renderParafiscales(openInactive = false) {
    const box = document.getElementById('parafiscales-list');
    const keepOpen = openInactive || box.querySelector('.inactive-parafiscales')?.open || false;
    const active = state.parafiscales.filter(p => p.enabled);
    const inactive = state.clientView ? [] : state.parafiscales.filter(p => !p.enabled);
    document.getElementById('para-section').dataset.hasActive = String(active.length > 0);

    const rowMarkup = p => {
        const realIdx = state.parafiscales.findIndex(x => x.id === p.id);
        const subEur = p.enabled ? p.unitEur * p.qty : 0;
        return `
            <div class="para-row ${p.enabled ? 'is-enabled' : ''}">
                <label class="para-label">
                    <input type="checkbox" ${p.enabled ? 'checked' : ''} ${state.clientView ? 'disabled' : ''} data-change-action="toggleParafiscal" data-arg0="${realIdx}">
                    <span>${escapeHtml(p.label)}<small>${escapeHtml(p.freq)}</small></span>
                </label>
                <div class="para-controls">
                    ${!state.clientView ? `
                        <label class="no-print">Cant.<input type="number" aria-label="Cantidad de ${escapeHtml(p.label)}" min="1" value="${p.qty}" data-change-action="updateParafiscal" data-arg0="${realIdx}" data-arg1="qty"></label>
                        <label class="no-print">€<input type="number" aria-label="Precio de ${escapeHtml(p.label)} en euros" min="0" step="1" value="${p.unitEur}" data-change-action="updateParafiscal" data-arg0="${realIdx}" data-arg1="unitEur"></label>
                        <span class="print-only para-quantity">${p.qty} × ${fmtEur(p.unitEur)}</span>
                    ` : `<span class="para-quantity">${p.qty} × ${fmtEur(p.unitEur)}</span>`}
                    <strong>${fmtEur(subEur)}</strong>
                </div>
            </div>
        `;
    };
    const activeMarkup = active.length ? active.map(rowMarkup).join('') : '<div class="empty-state no-print">Sin rubros activos.</div>';
    const inactiveMarkup = inactive.length ? `<details class="inactive-parafiscales no-print" ${keepOpen ? 'open' : ''}>
        <summary>Otros rubros disponibles (${inactive.length})</summary>
        <div class="inactive-list">${inactive.map(rowMarkup).join('')}</div>
    </details>` : '';
    box.innerHTML = activeMarkup + inactiveMarkup;
}

export function toggleParafiscal(idx, enabled) {
    if (state.clientView) return;
    if (!state.parafiscales[idx]) return;
    state.parafiscales[idx].enabled = enabled;
    renderParafiscales(!enabled);
    renderQuote();
}

export function updateParafiscal(idx, field, val) {
    if (state.clientView) return;
    const p = state.parafiscales[idx];
    if (!p) return;
    if (field === 'qty') p.qty = Math.max(1, parseInt(val, 10) || 1);
    if (field === 'unitEur') p.unitEur = Math.max(0, parseFloat(val) || 0);
    renderParafiscales();
    renderQuote();
}
