import { renderServices } from './catalog.js';
import { fmtEur, fmtBs, getTotals } from './pricing.js';
import { escapeHtml } from './ui.js';
import { state } from '../state.js';

export function updateItemField(idx, field, value) {
    if (state.clientView) return;
    const it = state.quoteItems[idx];
    if (!it) return;
    if (field === 'unitEur') {
        it.unitEur = Math.max(0, parseFloat(value) || 0);
        state.customPrices[it.id] = it.unitEur;
        renderServices();
        renderQuote();
    } else if (field === 'qty') {
        it.qty = Math.max(1, parseInt(value, 10) || 1);
        renderServices();
        renderQuote();
    } else {
        it[field] = value;
    }
}

export function removeQuoteItem(idx) {
    if (state.clientView) return;
    state.quoteItems.splice(idx, 1);
    renderServices();
    renderQuote();
}

export function clearQuoteItems() {
    if (state.clientView) return;
    state.quoteItems = [];
    renderServices();
    renderQuote();
}

export function renderQuote() {
    const box = document.getElementById('quote-items-list');
    document.getElementById('tot-rate-display').textContent = `${fmtBs(state.rateEur)} / €`;

    const noteBox = document.getElementById('client-note-box');
    if (state.meta.clientNote) {
        noteBox.classList.remove('hidden');
        document.getElementById('client-note-text').textContent = state.meta.clientNote;
    } else {
        noteBox.classList.add('hidden');
    }

    if (!state.quoteItems.length) {
        box.innerHTML = '<div class="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center text-xs text-slate-500">Agregue servicios desde el catálogo izquierdo con <strong>+ Agregar</strong>.</div>';
    } else {
        box.innerHTML = state.quoteItems.map((it, idx) => {
            const subEur = it.unitEur * it.qty;
            const subBs = subEur * state.rateEur;
            return `
                <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                    <div class="flex items-start justify-between gap-2">
                        <div class="flex-1 space-y-1.5">
                            ${!state.clientView ? `
                                <input type="text" value="${escapeHtml(it.name)}" data-change-action="updateItemField" data-arg0="${idx}" data-arg1="name" class="w-full px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-900">
                                <textarea rows="2" data-change-action="updateItemField" data-arg0="${idx}" data-arg1="scope" class="w-full px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-[11px] text-slate-700">${escapeHtml(it.scope)}</textarea>
                            ` : `
                                <div class="text-xs font-bold text-slate-900">${escapeHtml(it.name)}</div>
                                <div class="text-[11px] text-slate-600">${escapeHtml(it.scope)}</div>
                            `}
                        </div>
                        ${!state.clientView ? `<button type="button" data-click-action="removeQuoteItem" data-arg0="${idx}" class="no-print w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-extrabold text-sm flex items-center justify-center shrink-0">×</button>` : ''}
                    </div>
                    <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                        <div class="flex flex-wrap items-center gap-2 text-[11px]">
                            <span class="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold">${escapeHtml(it.freq)}</span>
                            ${!state.clientView ? `
                                <label class="no-print flex items-center gap-1 text-slate-600 font-semibold">Cant. <input type="number" min="1" value="${it.qty}" data-change-action="updateItemField" data-arg0="${idx}" data-arg1="qty" class="w-14 px-1.5 py-0.5 rounded border border-slate-300 bg-white font-bold text-center"></label>
                                <label class="no-print flex items-center gap-1 text-slate-600 font-semibold">Unit. € <input type="number" min="0" step="1" value="${it.unitEur}" data-change-action="updateItemField" data-arg0="${idx}" data-arg1="unitEur" class="w-20 px-1.5 py-0.5 rounded border border-slate-300 bg-white font-bold text-right"></label>
                            ` : `<span class="text-slate-600">Cant.: <strong>${it.qty}</strong> × ${fmtEur(it.unitEur)}</span>`}
                        </div>
                        <div class="text-right">
                            <span class="text-xs font-extrabold text-slate-900">${fmtEur(subEur)}</span>
                            <span class="text-[11px] font-bold text-emerald-700 ml-1.5">(${fmtBs(subBs)})</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    const { subtotalEur, paraEur, includePara, totalEur, totalBs, grandEur } = getTotals();
    document.getElementById('tot-subtotal-eur').textContent = fmtEur(subtotalEur);
    document.getElementById('lbl-para-subtotal').textContent = includePara
        ? 'Subtotal Parafiscales / Gestiones (Incluido):'
        : 'Subtotal Parafiscales / Gestiones (Anexo):';
    document.getElementById('tot-para-eur').textContent = fmtEur(paraEur);

    const adjRow = document.getElementById('row-adj-summary');
    if (state.adjEur !== 0) {
        adjRow.classList.remove('hidden');
        document.getElementById('lbl-adj-reason').textContent = state.adjReason || (state.adjEur < 0 ? 'Descuento global' : 'Recargo global');
        const adjEl = document.getElementById('tot-adj-eur');
        adjEl.textContent = (state.adjEur > 0 ? '+ ' : '- ') + fmtEur(Math.abs(state.adjEur));
        adjEl.className = state.adjEur < 0 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold';
    } else {
        adjRow.classList.add('hidden');
    }

    document.getElementById('tot-general-eur').textContent = fmtEur(totalEur);
    document.getElementById('tot-general-bs').textContent = fmtBs(totalBs);

    const grandRow = document.getElementById('annex-grand-row');
    if (!includePara && paraEur > 0) {
        grandRow.classList.remove('hidden');
        document.getElementById('tot-grand-eur').textContent = `${fmtEur(grandEur)} (${fmtBs(grandEur * state.rateEur)})`;
    } else {
        grandRow.classList.add('hidden');
    }
}
