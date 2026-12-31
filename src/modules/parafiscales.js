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

export function renderParafiscales() {
    const box = document.getElementById('parafiscales-list');
    const rows = state.clientView ? state.parafiscales.filter(p => p.enabled) : state.parafiscales;

    if (!rows.length) {
        box.innerHTML = '<div class="text-[11px] text-indigo-800 italic">Sin rubros de parafiscales activos en esta propuesta.</div>';
        return;
    }

    box.innerHTML = rows.map(p => {
        const realIdx = state.parafiscales.findIndex(x => x.id === p.id);
        const subEur = p.enabled ? p.unitEur * p.qty : 0;
        return `
            <div class="bg-white border ${p.enabled ? 'border-indigo-300' : 'border-slate-200 opacity-75'} rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <label class="flex items-center gap-2 font-bold text-slate-900 cursor-pointer min-w-[180px]">
                    <input type="checkbox" ${p.enabled ? 'checked' : ''} ${state.clientView ? 'disabled' : ''} data-change-action="toggleParafiscal" data-arg0="${realIdx}">
                    <span>${escapeHtml(p.label)}</span>
                    <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${escapeHtml(p.freq)}</span>
                </label>
                <div class="flex flex-wrap items-center gap-2 ml-auto">
                    ${!state.clientView ? `
                        <label class="no-print flex items-center gap-1 text-[11px] text-slate-600">
                            Cant.
                            <input type="number" min="1" value="${p.qty}" data-change-action="updateParafiscal" data-arg0="${realIdx}" data-arg1="qty" class="w-12 px-1.5 py-0.5 rounded border border-slate-300 text-center font-bold">
                        </label>
                        <label class="no-print flex items-center gap-1 text-[11px] text-slate-600">
                            €
                            <input type="number" min="0" step="1" value="${p.unitEur}" data-change-action="updateParafiscal" data-arg0="${realIdx}" data-arg1="unitEur" class="w-16 px-1.5 py-0.5 rounded border border-slate-300 text-right font-bold">
                        </label>
                    ` : `
                        <span class="text-[11px] text-slate-600">${p.qty}x ${fmtEur(p.unitEur)}</span>
                    `}
                    <strong class="text-indigo-950 min-w-[78px] text-right">${fmtEur(subEur)}</strong>
                </div>
            </div>
        `;
    }).join('');
}

export function toggleParafiscal(idx, enabled) {
    if (state.clientView) return;
    if (!state.parafiscales[idx]) return;
    state.parafiscales[idx].enabled = enabled;
    renderParafiscales();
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
