import { renderServices } from './catalog.js';
import { fmtEur, fmtBs } from './pricing.js';
import { getQuotePresentation, readQuoteCustomer } from './quote-presentation.js';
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

export function syncQuoteCustomerDocument() {
    const customer = readQuoteCustomer();
    for (const [field, value] of Object.entries(customer)) {
        document.getElementById(`doc-cli-${field}`).textContent = field === 'name' ? value || 'Cliente sin identificar' : value;
        if (field !== 'name') {
            document.querySelector(`[data-client-detail="${field}"]`).classList.toggle('hidden', !value);
        }
    }
}

export function renderQuote() {
    syncQuoteCustomerDocument();
    const box = document.getElementById('quote-items-list');
    const count = state.quoteItems.length;
    document.getElementById('services-section').dataset.hasItems = String(count > 0);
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
                            <span class="line-bs">${fmtBs(subBs)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    const summary = getQuotePresentation();
    const { subtotalEur, paraEur, includePara, totalEur, totalBs, grandEur, hasAnnex, adjEur, activePara } = summary;
    document.getElementById('tot-subtotal-eur').textContent = fmtEur(subtotalEur);
    // Solo se omite una fila si no aporta ninguna información al resumen.
    document.getElementById('subtotal-services-row').classList.toggle('hidden', !activePara.length && adjEur === 0);
    document.getElementById('subtotal-para-row').classList.toggle('hidden', activePara.length === 0);
    document.getElementById('lbl-para-subtotal').textContent = includePara
        ? 'Parafiscales incluidos'
        : 'Parafiscales (anexo separado)';
    document.getElementById('tot-para-eur').textContent = fmtEur(paraEur);

    const adjRow = document.getElementById('row-adj-summary');
    adjRow.classList.toggle('hidden', adjEur === 0);
    if (adjEur !== 0) {
        document.getElementById('lbl-adj-reason').textContent = summary.adjustmentLabel;
        const adjEl = document.getElementById('tot-adj-eur');
        adjEl.textContent = (adjEur > 0 ? '+ ' : '− ') + fmtEur(Math.abs(adjEur));
        adjEl.className = adjEur < 0 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold';
    }
    document.getElementById('minimum-total-note').classList.toggle('hidden', !summary.limitedAtZero);
    document.getElementById('lbl-total-eur').textContent = summary.totalLabel;
    document.getElementById('tot-general-eur').textContent = fmtEur(totalEur);
    document.getElementById('tot-general-bs').textContent = fmtBs(totalBs);
    document.getElementById('live-total-label').textContent = hasAnnex ? 'Total principal' : 'Total general';
    document.getElementById('live-total-eur').textContent = fmtEur(totalEur);
    document.getElementById('live-total-bs').textContent = fmtBs(totalBs);
    const liveAnnex = document.getElementById('live-annex');
    liveAnnex.classList.toggle('hidden', !hasAnnex);
    liveAnnex.textContent = hasAnnex ? `+ Anexo: ${fmtEur(paraEur)}` : '';
    document.getElementById('mobile-quote-label').textContent = hasAnnex ? 'Principal' : 'Presupuesto';
    document.getElementById('mobile-quote-total').textContent = fmtEur(totalEur);

    const grandRow = document.getElementById('annex-grand-row');
    grandRow.classList.toggle('hidden', !hasAnnex);
    if (hasAnnex) {
        document.getElementById('tot-grand-eur').textContent = `${fmtEur(grandEur)} (${fmtBs(grandEur * state.rateEur)})`;
    }

}
