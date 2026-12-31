import { BASE_SERVICES } from '../data/catalog.js';
import { renderTabs, renderServices, recalcItems } from './catalog.js';
import { syncFirmUI, switchMode } from './firm.js';
import { saveQuoteToHistory } from './history.js';
import { renderQuote } from './quote.js';
import { applyTariffOverride, saveFirmStorage } from './storage.js';
import { validateTariffs } from './tariffs.js';
import { closeModal, toast } from './ui.js';
import { STORAGE_KEYS, state } from '../state.js';

export function bindEvents() {
    document.getElementById('input-rate-eur').addEventListener('input', (e) => {
        state.rateEur = Math.max(0.01, parseFloat(e.target.value) || 0.01);
        renderServices();
        renderQuote();
    });
    document.getElementById('sel-profile').addEventListener('change', (e) => {
        state.profile = e.target.value;
        const map = { natural: 'Persona Natural', firma: 'Firma Personal', ordinario: 'Contribuyente Ordinario', especial: 'Contrib. Especial' };
        document.getElementById('q-profile-label').textContent = map[state.profile] || 'Contribuyente Ordinario';
        recalcItems();
        renderServices();
    });
    document.getElementById('sel-complexity').addEventListener('change', (e) => {
        state.complexity = e.target.value;
        const map = { low: 'Nivel Bajo', mid: 'Nivel Medio', high: 'Nivel Alto' };
        document.getElementById('scale-badge').textContent = map[state.complexity] + (state.urgent ? ' + Urg.' : '');
        recalcItems();
        renderServices();
    });
    document.getElementById('input-invoices').addEventListener('input', (e) => {
        state.invoices = Math.max(0, parseInt(e.target.value, 10) || 0);
        recalcItems();
        renderServices();
    });
    document.getElementById('input-workers').addEventListener('input', (e) => {
        state.workers = Math.max(0, parseInt(e.target.value, 10) || 0);
        recalcItems();
        renderServices();
    });
    document.getElementById('chk-urgent').addEventListener('change', (e) => {
        state.urgent = e.target.checked;
        recalcItems();
        renderServices();
    });
    document.getElementById('input-search').addEventListener('input', (e) => {
        state.search = e.target.value.trim().toLowerCase();
        renderServices();
    });
    document.getElementById('sel-parafiscal-mode').addEventListener('change', (e) => {
        state.parafiscalMode = e.target.value;
        renderQuote();
    });
    document.getElementById('cli-validity').addEventListener('input', () => {
        const now = new Date();
        const days = Math.max(1, parseInt(document.getElementById('cli-validity').value, 10) || 5);
        state.meta.expiry = new Date(now.getTime() + days * 86400000).toLocaleDateString('es-VE');
        document.getElementById('q-expiry').textContent = state.meta.expiry;
    });
    document.getElementById('input-adj-eur').addEventListener('input', (e) => {
        state.adjEur = parseFloat(e.target.value) || 0;
        renderQuote();
    });
    document.getElementById('input-adj-reason').addEventListener('input', (e) => {
        state.adjReason = e.target.value;
        renderQuote();
    });

    document.getElementById('cfg-sig-file').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            state.pendingSignatureUrl = ev.target.result;
            document.getElementById('cfg-sig-preview').src = state.pendingSignatureUrl;
            document.getElementById('cfg-sig-preview-wrap').classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    });

    document.getElementById('form-firm').addEventListener('submit', (e) => {
        e.preventDefault();
        state.firm.name = document.getElementById('cfg-firm-name').value.trim();
        state.firm.rif = document.getElementById('cfg-firm-rif').value.trim().toUpperCase();
        state.firm.phone = document.getElementById('cfg-firm-phone').value.trim();
        state.firm.titular = document.getElementById('cfg-firm-titular').value.trim();
        state.firm.reg = document.getElementById('cfg-firm-reg').value.trim();
        state.firm.clause = document.getElementById('cfg-firm-clause').value.trim();
        state.firm.pinEnabled = document.getElementById('cfg-pin-enabled').checked;
        state.firm.pin = document.getElementById('cfg-pin-value').value.trim() || '1234';
        state.firm.signatureDataUrl = state.pendingSignatureUrl;
        saveFirmStorage();
        syncFirmUI();
        closeModal('modal-firm');
        toast('Firma, sello y datos guardados.', 'success');
    });

    document.getElementById('form-pin').addEventListener('submit', (e) => {
        e.preventDefault();
        if (document.getElementById('input-pin-check').value.trim() === (state.firm.pin || '1234')) {
            closeModal('modal-pin');
            switchMode(false, true);
            toast('Modo Profesional desbloqueado.', 'success');
        } else {
            toast('PIN incorrecto.', 'error');
        }
    });

    document.getElementById('form-new-service').addEventListener('submit', (e) => {
        e.preventDefault();
        const svc = {
            id: 'custom-' + Date.now(),
            area: document.getElementById('ns-area').value,
            freq: document.getElementById('ns-freq').value,
            name: document.getElementById('ns-name').value.trim(),
            minEur: Math.max(1, parseFloat(document.getElementById('ns-min').value) || 50),
            maxEur: Math.max(1, parseFloat(document.getElementById('ns-max').value) || 100),
            scope: document.getElementById('ns-scope').value.trim()
        };
        if (!svc.name || svc.maxEur < svc.minEur) {
            toast('Revise el nombre y el rango de tarifas.', 'error');
            return;
        }
        state.services.push(svc);
        try {
            const customOnly = state.services.filter(s => s.id.startsWith('custom-'));
            localStorage.setItem(STORAGE_KEYS.customServices, JSON.stringify(customOnly));
        } catch (err) {}
        closeModal('modal-new-service');
        e.target.reset();
        renderTabs();
        renderServices();
        toast('Servicio agregado al catálogo.', 'success');
    });

    document.getElementById('input-import-tariffs').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const parsed = JSON.parse(ev.target.result);
                const validated = validateTariffs(parsed);
                state.tariffOverrides = validated;
                localStorage.setItem(STORAGE_KEYS.tariffOverrides, JSON.stringify(state.tariffOverrides));
                const custom = JSON.parse(localStorage.getItem(STORAGE_KEYS.customServices) || '[]');
                state.services = [...BASE_SERVICES, ...custom].map(applyTariffOverride);
                state.customPrices = {};
                recalcItems();
                renderServices();
                closeModal('modal-tariffs');
                toast('Tarifas importadas correctamente.', 'success');
            } catch (err) {
                toast('Archivo JSON inválido.', 'error');
            }
        };
        reader.readAsText(file);
    });

    document.getElementById('form-revision').addEventListener('submit', (e) => {
        e.preventDefault();
        state.meta.clientNote = document.getElementById('input-revision-text').value.trim();
        state.meta.status = 'En Revisión';
        saveQuoteToHistory('En Revisión', true);
        closeModal('modal-revision');
        e.target.reset();
        renderQuote();
        toast('Observación registrada.', 'info');
    });
}
