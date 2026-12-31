import { renderParafiscales } from './parafiscales.js';
import { renderQuote } from './quote.js';
import { openModal } from './ui.js';
import { state } from '../state.js';

export function syncFirmUI() {
    document.getElementById('hdr-firm-name').textContent = state.firm.name;
    document.getElementById('hdr-firm-rif').textContent = state.firm.rif;
    document.getElementById('q-firm-name').textContent = state.firm.name;
    document.getElementById('q-firm-meta').textContent = `RIF: ${state.firm.rif} • ${state.firm.phone}`;
    document.getElementById('q-firm-titular').textContent = `Titular: ${state.firm.titular} • ${state.firm.reg}`;
    document.getElementById('q-clause').textContent = state.firm.clause;
    document.getElementById('q-sig-titular').textContent = state.firm.titular;
    document.getElementById('q-sig-reg').textContent = `${state.firm.reg} • RIF ${state.firm.rif}`;

    const img = document.getElementById('q-sig-img');
    const status = document.getElementById('q-sig-status');
    if (state.firm.signatureDataUrl) {
        img.src = state.firm.signatureDataUrl;
        img.classList.remove('hidden');
        status.textContent = 'Firma y sello activos en el presupuesto y PDF.';
        status.className = 'text-[11px] font-semibold text-emerald-700';
    } else {
        img.src = '';
        img.classList.add('hidden');
        status.textContent = 'Sin imagen cargada (se mostrará firma escrita).';
        status.className = 'text-[11px] text-slate-600';
    }
}

export function switchMode(toClient, pinVerified = false) {
    if (!toClient && state.clientView && state.firm.pinEnabled && !pinVerified) {
        document.getElementById('input-pin-check').value = '';
        openModal('modal-pin');
        return;
    }
    state.clientView = toClient;
    document.body.classList.toggle('client-view', toClient);
    document.getElementById('catalog-panel').classList.toggle('hidden', toClient);
    document.getElementById('btn-mode-pro').className = toClient
        ? 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:text-white'
        : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white shadow';
    document.getElementById('btn-mode-client').className = toClient
        ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white shadow'
        : 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:text-white';

    document.getElementById('client-banner').classList.toggle('hidden', !toClient);
    document.getElementById('pro-rate-bar').classList.toggle('hidden', toClient);
    document.getElementById('pro-actions').classList.toggle('hidden', toClient);
    document.getElementById('client-actions').classList.toggle('hidden', !toClient);
    document.getElementById('adjustment-box').classList.toggle('hidden', toClient);
    document.getElementById('sel-parafiscal-mode').disabled = toClient;

    ['cli-name', 'cli-rif', 'cli-phone', 'cli-email', 'cli-validity'].forEach(id => {
        document.getElementById(id).readOnly = toClient;
    });

    renderParafiscales();
    renderQuote();
}

export function handleUnlockClick() {
    if (state.firm.pinEnabled) {
        document.getElementById('input-pin-check').value = '';
        openModal('modal-pin');
    } else {
        switchMode(false);
    }
}

export function openFirmModal() {
    document.getElementById('cfg-firm-name').value = state.firm.name;
    document.getElementById('cfg-firm-rif').value = state.firm.rif;
    document.getElementById('cfg-firm-phone').value = state.firm.phone;
    document.getElementById('cfg-firm-titular').value = state.firm.titular;
    document.getElementById('cfg-firm-reg').value = state.firm.reg;
    document.getElementById('cfg-firm-clause').value = state.firm.clause;
    document.getElementById('cfg-pin-enabled').checked = !!state.firm.pinEnabled;
    document.getElementById('cfg-pin-value').value = state.firm.pin || '1234';
    document.getElementById('cfg-sig-file').value = '';
    state.pendingSignatureUrl = state.firm.signatureDataUrl || '';

    const wrap = document.getElementById('cfg-sig-preview-wrap');
    const img = document.getElementById('cfg-sig-preview');
    if (state.pendingSignatureUrl) {
        img.src = state.pendingSignatureUrl;
        wrap.classList.remove('hidden');
    } else {
        img.src = '';
        wrap.classList.add('hidden');
    }
    openModal('modal-firm');
}

export function clearPendingSignature() {
    state.pendingSignatureUrl = '';
    document.getElementById('cfg-sig-file').value = '';
    document.getElementById('cfg-sig-preview').src = '';
    document.getElementById('cfg-sig-preview-wrap').classList.add('hidden');
}
