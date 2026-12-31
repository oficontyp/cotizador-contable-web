import { DEFAULT_PARAFISCALES } from '../data/catalog.js';
import { renderServices } from './catalog.js';
import { switchMode } from './firm.js';
import { renderParafiscales } from './parafiscales.js';
import { fmtEur, fmtBs, getTotals } from './pricing.js';
import { renderQuote } from './quote.js';
import { saveHistoryStorage } from './storage.js';
import { openModal, closeModal, escapeHtml, toast } from './ui.js';
import { state } from '../state.js';

export function initDates() {
    const now = new Date();
    const days = Math.max(1, parseInt(document.getElementById('cli-validity').value, 10) || 5);
    const exp = new Date(now.getTime() + days * 86400000);
    state.meta.issue = now.toLocaleDateString('es-VE');
    state.meta.expiry = exp.toLocaleDateString('es-VE');
    const prefix = `COT-${now.getFullYear()}-`;
    const lastNumber = Math.max(0, ...state.history.filter(h => h.number.startsWith(prefix)).map(h => Number(h.number.slice(prefix.length)) || 0));
    state.meta.number = prefix + String(lastNumber + 1).padStart(3, '0');
    document.getElementById('q-number').textContent = state.meta.number;
    document.getElementById('q-issue').textContent = state.meta.issue;
    document.getElementById('q-expiry').textContent = state.meta.expiry;
}

export function saveQuoteToHistory(statusOverride = null, silent = false) {
    if (statusOverride) state.meta.status = statusOverride;
    document.getElementById('quote-status-badge').textContent = state.meta.status;
    const { totalEur, totalBs } = getTotals();
    const rec = {
        number: state.meta.number,
        issue: state.meta.issue,
        expiry: state.meta.expiry,
        status: state.meta.status,
        clientNote: state.meta.clientNote,
        client: {
            name: document.getElementById('cli-name').value.trim() || 'Cliente sin nombre',
            rif: document.getElementById('cli-rif').value.trim().toUpperCase() || 'Sin RIF',
            phone: document.getElementById('cli-phone').value.trim(),
            email: document.getElementById('cli-email').value.trim(),
            validity: parseInt(document.getElementById('cli-validity').value, 10) || 5
        },
        rateEur: state.rateEur,
        adjEur: state.adjEur,
        adjReason: state.adjReason,
        parafiscalMode: state.parafiscalMode,
        parafiscales: JSON.parse(JSON.stringify(state.parafiscales)),
        items: JSON.parse(JSON.stringify(state.quoteItems)),
        totalEur,
        totalBs
    };
    const idx = state.history.findIndex(h => h.number === rec.number);
    if (idx >= 0) state.history[idx] = rec;
    else state.history.unshift(rec);
    saveHistoryStorage();
    if (!silent) toast(`Guardado en historial (${rec.number}).`, 'success');
}

export function acceptProposal() {
    state.meta.status = 'Aceptado';
    saveQuoteToHistory('Aceptado', true);
    toast('Propuesta marcada como Aceptada.', 'success');
}

export function updateHistoryBadge() { document.getElementById('history-badge').textContent = state.history.length; }

export function openHistoryModal() {
    const box = document.getElementById('history-list');
    if (!state.history.length) {
        box.innerHTML = '<div class="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">Aún no hay cotizaciones guardadas.</div>';
    } else {
        box.innerHTML = state.history.map((h, i) => `
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <div class="text-xs font-extrabold text-slate-900">${escapeHtml(h.number)} • <span class="text-blue-700">${escapeHtml(h.status)}</span></div>
                    <div class="text-xs text-slate-700">${escapeHtml(h.client.name)} (${escapeHtml(h.client.rif)})</div>
                    <div class="text-[11px] font-bold text-emerald-700">${fmtEur(h.totalEur)} • ${fmtBs(h.totalBs)}</div>
                </div>
                <div class="flex gap-1.5">
                    <button type="button" data-click-action="loadHistory" data-arg0="${i}" data-arg1="false" class="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold">Editar</button>
                    <button type="button" data-click-action="loadHistory" data-arg0="${i}" data-arg1="true" class="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold">Vista Cliente</button>
                    <button type="button" data-click-action="deleteHistory" data-arg0="${i}" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">Borrar</button>
                </div>
            </div>
        `).join('');
    }
    openModal('modal-history');
}

export function loadHistory(idx, asClient) {
    if (state.clientView) return;
    const h = state.history[idx];
    if (!h) return;
    state.meta = { number: h.number, issue: h.issue, expiry: h.expiry, status: h.status, clientNote: h.clientNote || '' };
    state.rateEur = h.rateEur || state.rateEur;
    state.adjEur = h.adjEur || 0;
    state.adjReason = h.adjReason || '';
    state.parafiscalMode = h.parafiscalMode || 'annex';
    state.parafiscales = JSON.parse(JSON.stringify(h.parafiscales || DEFAULT_PARAFISCALES));
    state.quoteItems = JSON.parse(JSON.stringify(h.items || []));
    state.customPrices = Object.fromEntries(state.quoteItems.map(it => [it.id, it.unitEur]));

    document.getElementById('cli-name').value = h.client.name || '';
    document.getElementById('cli-rif').value = h.client.rif || '';
    document.getElementById('cli-phone').value = h.client.phone || '';
    document.getElementById('cli-email').value = h.client.email || '';
    document.getElementById('cli-validity').value = h.client.validity || 5;
    document.getElementById('input-rate-eur').value = state.rateEur;
    document.getElementById('input-adj-eur').value = state.adjEur;
    document.getElementById('input-adj-reason').value = state.adjReason;
    document.getElementById('sel-parafiscal-mode').value = state.parafiscalMode;
    document.getElementById('q-number').textContent = state.meta.number;
    document.getElementById('q-issue').textContent = state.meta.issue;
    document.getElementById('q-expiry').textContent = state.meta.expiry;
    document.getElementById('quote-status-badge').textContent = state.meta.status;

    closeModal('modal-history');
    renderServices();
    renderParafiscales();
    renderQuote();
    switchMode(asClient);
}

export function deleteHistory(idx) {
    if (state.clientView) return;
    state.history.splice(idx, 1);
    saveHistoryStorage();
    openHistoryModal();
}

export function startNewQuote() {
    if (state.clientView) return;
    state.quoteItems = [];
    state.customPrices = {};
    state.parafiscales = JSON.parse(JSON.stringify(DEFAULT_PARAFISCALES));
    state.parafiscalMode = 'annex';
    state.adjEur = 0;
    state.adjReason = '';
    state.meta.status = 'Borrador';
    state.meta.clientNote = '';
    document.getElementById('cli-name').value = '';
    document.getElementById('cli-rif').value = '';
    document.getElementById('cli-phone').value = '';
    document.getElementById('cli-email').value = '';
    document.getElementById('cli-validity').value = 5;
    document.getElementById('input-adj-eur').value = 0;
    document.getElementById('input-adj-reason').value = '';
    document.getElementById('sel-parafiscal-mode').value = 'annex';
    document.getElementById('quote-status-badge').textContent = 'Borrador';
    initDates();
    renderServices();
    renderParafiscales();
    renderQuote();
    toast('Nueva cotización lista.', 'info');
}
