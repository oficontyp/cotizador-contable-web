import { AREA_TABS } from '../data/catalog.js';
import { computePriceEur, fmtEur, fmtBs } from './pricing.js';
import { renderQuote } from './quote.js';
import { escapeHtml, toast } from './ui.js';
import { state } from '../state.js';

export function renderTabs() {
    const box = document.getElementById('area-tabs');
    box.innerHTML = AREA_TABS.map(t => {
        const count = t.id === 'all' ? state.services.length : state.services.filter(s => s.area === t.id).length;
        const active = state.activeArea === t.id;
        return `<button type="button" data-click-action="setArea" data-arg0="${t.id}" aria-pressed="${active}" class="area-tab">${escapeHtml(t.label)} <span class="area-tab-count">${count}</span></button>`;
    }).join('');
}

export function setArea(area) {
    state.activeArea = area;
    renderTabs();
    renderServices();
}

export function renderServices() {
    const grid = document.getElementById('services-grid');
    const list = state.services.filter(s => {
        const okArea = state.activeArea === 'all' || s.area === state.activeArea;
        const okSearch = !state.search || s.name.toLowerCase().includes(state.search) || s.scope.toLowerCase().includes(state.search);
        return okArea && okSearch;
    });

    grid.classList.toggle('is-filtered', state.activeArea !== 'all');
    document.getElementById('catalog-count').textContent = `${list.length} ${list.length === 1 ? 'servicio' : 'servicios'}`;

    if (!list.length) {
        grid.innerHTML = '<div class="empty-state"><strong>No hay coincidencias</strong>Pruebe otra búsqueda o cambie de categoría.</div>';
        return;
    }

    grid.innerHTML = list.map(svc => {
        const eur = computePriceEur(svc);
        const bs = eur * state.rateEur;
        const inQuote = state.quoteItems.find(i => i.id === svc.id);
        const areaLabel = AREA_TABS.find(t => t.id === svc.area)?.label || svc.area;
        return `
            <article class="service-card ${inQuote ? 'is-selected' : ''}">
                <div class="service-metadata">
                    <span class="service-category">${escapeHtml(areaLabel)}</span>
                    <span>${escapeHtml(svc.freq)}</span>
                </div>
                <h3>${escapeHtml(svc.name)}</h3>
                <p class="service-description">${escapeHtml(svc.scope)}</p>
                <div class="service-card-footer">
                    <div class="service-price">
                        <span class="service-range">Base: ${svc.minEur}–${svc.maxEur} €</span>
                        <strong>${fmtEur(eur)}</strong>
                        <span>${fmtBs(bs)}</span>
                    </div>
                    <button type="button" data-click-action="addServiceToQuote" data-arg0="${escapeHtml(svc.id)}" aria-label="Agregar ${escapeHtml(svc.name)} al presupuesto${inQuote ? `; ${inQuote.qty} en presupuesto` : ''}" class="button button-primary">
                        ${inQuote ? `+ Agregar (${inQuote.qty})` : '+ Agregar'}
                    </button>
                </div>
            </article>
        `;
    }).join('');
}

export function addServiceToQuote(id) {
    if (state.clientView) return;
    const svc = state.services.find(s => s.id === id);
    if (!svc) return;
    const unitEur = computePriceEur(svc);
    const found = state.quoteItems.find(i => i.id === id);
    if (found) {
        found.qty += 1;
        found.unitEur = unitEur;
    } else {
        state.quoteItems.push({ id: svc.id, area: svc.area, freq: svc.freq, name: svc.name, scope: svc.scope, unitEur, qty: 1 });
    }
    renderServices();
    renderQuote();
    toast(`Agregado: ${svc.name}`, 'success');
}

export function recalcItems() {
    state.quoteItems.forEach(it => {
        const svc = state.services.find(s => s.id === it.id);
        if (svc && state.customPrices[it.id] === undefined) it.unitEur = computePriceEur(svc);
    });
    renderQuote();
}
