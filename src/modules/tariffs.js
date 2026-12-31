import { BASE_SERVICES } from '../data/catalog.js';
import { renderServices, recalcItems } from './catalog.js';
import { closeModal, toast } from './ui.js';
import { STORAGE_KEYS, state } from '../state.js';

export function exportTariffsJSON() {
    const payload = {};
    state.services.forEach(s => { payload[s.id] = { minEur: s.minEur, maxEur: s.maxEur }; });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tarifas_cotizador_${new Date().getFullYear()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('Tarifas exportadas en JSON.', 'success');
}

export function resetTariffsToDefault() {
    state.tariffOverrides = {};
    state.customPrices = {};
    localStorage.removeItem(STORAGE_KEYS.tariffOverrides);
    const customOnly = JSON.parse(localStorage.getItem(STORAGE_KEYS.customServices) || '[]');
    state.services = [...BASE_SERVICES, ...customOnly];
    recalcItems();
    renderServices();
    closeModal('modal-tariffs');
    toast('Tarifas restablecidas a valores base.', 'info');
}

export function validateTariffs(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Tarifas inválidas');
    const result = Object.create(null);
    for (const [id, tariff] of Object.entries(value)) {
        if (!/^[a-zA-Z0-9_-]+$/.test(id) || ['__proto__', 'constructor', 'prototype'].includes(id) ||
            !tariff || typeof tariff !== 'object' ||
            !Number.isFinite(tariff.minEur) || !Number.isFinite(tariff.maxEur) ||
            tariff.minEur < 0 || tariff.maxEur < tariff.minEur) {
            throw new Error('Rango de tarifas inválido');
        }
        result[id] = { minEur: tariff.minEur, maxEur: tariff.maxEur };
    }
    return result;
}
