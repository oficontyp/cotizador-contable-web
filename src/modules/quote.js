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
        const row = document.getElementById('quote-items-list').children[idx];
        const printable = row?.querySelector(field === 'name' ? '.quote-item-name.print-only' : '.quote-item-scope.print-only');
        if (printable) printable.textContent = value;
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
    const count = state.quoteItems.length;
    document.getElementById('quote-item-count').textContent = `${count} ${count === 1 ? 'servicio' : 'servicios'}`;
    document.getElementById('tot-rate-display').textContent = `${fmtBs(state.rateEur)} / €`;
    document.getElementById('mobile-rate-label').textContent = `${fmtBs(state.rateEur)} / €`;

    const noteBox = document.getElementById('client-note-box');
    if (state.meta.clientNote) {
        noteBox.classList.remove('hidden');
        document.getElementById('client-note-text').textContent = state.meta.clientNote;
    } else {
        noteBox.classList.add('hidden');
    }

    if (!state.quoteItems.length) {
        box.innerHTML = '<div class="empty-state"><strong>Sin servicios aún</strong>Seleccione un servicio del catálogo para agregarlo.</div>';
    } else {
        box.innerHTML = state.quoteItems.map((it, idx) => {
            const subEur = it.unitEur * it.qty;
            const subBs = subEur * state.rateEur;
            return `
                <div class="quote-item">
                    <div class="quote-item-header">
                        <div class="quote-item-fields">
                            ${!state.clientView ? `
                                <input type="text" aria-label="Nombre del servicio ${idx + 1}" value="${escapeHtml(it.name)}" data-change-action="updateItemField" data-arg0="${idx}" data-arg1="name" class="no-print">
                                <textarea rows="2" aria-label="Alcance del servicio ${idx + 1}" data-change-action="updateItemField" data-arg0="${idx}" data-arg1="scope" class="no-print">${escapeHtml(it.scope)}</textarea>
                                <div class="quote-item-name print-only">${escapeHtml(it.name)}</div>
                                <div class="quote-item-scope print-only">${escapeHtml(it.scope)}</div>
                            ` : `
                                <div class="quote-item-name">${escapeHtml(it.name)}</div>
                                <div class="quote-item-scope">${escapeHtml(it.scope)}</div>
                            `}
                        </div>
                        ${!state.clientView ? `<button type="button" data-click-action="removeQuoteItem" data-arg0="${idx}" class="remove-item no-print" aria-label="Quitar servicio ${idx + 1}">×</button>` : ''}
                    </div>
                    <div class="quote-item-footer">
                        <div class="quote-item-controls">
                            <span class="item-frequency">${escapeHtml(it.freq)}</span>
                            ${!state.clientView ? `
                                <label class="no-print">Cantidad<input type="number" min="1" value="${it.qty}" data-change-action="updateItemField" data-arg0="${idx}" data-arg1="qty"></label>
                                <label class="no-print">Unitario €<input type="number" min="0" step="1" value="${it.unitEur}" data-change-action="updateItemField" data-arg0="${idx}" data-arg1="unitEur"></label>
                                <span class="para-quantity print-only">Cant.: ${it.qty} × ${fmtEur(it.unitEur)}</span>
                            ` : `<span class="para-quantity">Cant.: <strong>${it.qty}</strong> × ${fmtEur(it.unitEur)}</span>`}
                        </div>
                        <div class="item-subtotal">
                            <strong>${fmtEur(subEur)}</strong>
                            <span>${fmtBs(subBs)}</span>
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
    document.getElementById('live-total-eur').textContent = fmtEur(totalEur);
    document.getElementById('live-total-bs').textContent = fmtBs(totalBs);
    document.getElementById('mobile-quote-total').textContent = fmtEur(totalEur);

    const grandRow = document.getElementById('annex-grand-row');
    if (!includePara && paraEur > 0) {
        grandRow.classList.remove('hidden');
        document.getElementById('tot-grand-eur').textContent = `${fmtEur(grandEur)} (${fmtBs(grandEur * state.rateEur)})`;
    } else {
        grandRow.classList.add('hidden');
    }
}
