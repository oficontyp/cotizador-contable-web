import { BASE_SERVICES } from '../data/catalog.js';
import { updateHistoryBadge } from './history.js';
import { toast } from './ui.js';
import { STORAGE_KEYS, state } from '../state.js';

export function loadFromStorage() {
    try {
        const f = localStorage.getItem(STORAGE_KEYS.firm);
        if (f) state.firm = { ...state.firm, ...JSON.parse(f) };

        const to = localStorage.getItem(STORAGE_KEYS.tariffOverrides);
        if (to) state.tariffOverrides = JSON.parse(to);

        const cs = localStorage.getItem(STORAGE_KEYS.customServices);
        const customList = cs ? JSON.parse(cs) : [];
        state.services = [...BASE_SERVICES, ...customList].map(applyTariffOverride);

        const h = localStorage.getItem(STORAGE_KEYS.history);
        if (h) state.history = JSON.parse(h);
    } catch (err) {
        state.services = [...BASE_SERVICES];
        state.history = [];
        toast('No se pudo leer el almacenamiento local; se usaron valores base.', 'error');
    }
}

export function applyTariffOverride(svc) {
    const ov = state.tariffOverrides[svc.id];
    if (!ov) return { ...svc };
    return {
        ...svc,
        minEur: Number(ov.minEur ?? svc.minEur),
        maxEur: Number(ov.maxEur ?? svc.maxEur)
    };
}

export function saveFirmStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.firm, JSON.stringify(state.firm));
    } catch (err) {
        toast('Aviso: la imagen de firma excede el límite de localStorage.', 'error');
    }
}

export function saveHistoryStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
        updateHistoryBadge();
    } catch (err) {
        toast('No se pudo guardar el historial.', 'error');
    }
}
