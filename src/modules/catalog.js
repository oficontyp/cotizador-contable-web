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
        return `<button type="button" data-click-action="setArea" data-arg0="${t.id}" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${active ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'}">${t.label} (${count})</button>`;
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

    if (!list.length) {
        grid.innerHTML = '<div class="col-span-full bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">Sin servicios para este filtro.</div>';
        return;
    }

    grid.innerHTML = list.map(svc => {
        const eur = computePriceEur(svc);
        const bs = eur * state.rateEur;
        const inQuote = state.quoteItems.find(i => i.id === svc.id);
        return `
            <article class="bg-white border ${inQuote ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-slate-200'} rounded-xl p-3.5 shadow-sm flex flex-col justify-between gap-3">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">${escapeHtml(svc.area)}</span>
                        <span class="text-[11px] text-slate-500 font-semibold">${escapeHtml(svc.freq)} • ${svc.minEur}€–${svc.maxEur}€</span>
                    </div>
                    <h3 class="text-xs font-extrabold text-slate-900 leading-snug">${escapeHtml(svc.name)}</h3>
                    <p class="text-[11px] text-slate-600 mt-1 leading-relaxed">${escapeHtml(svc.scope)}</p>
                </div>
                <div class="pt-2.5 border-t border-slate-100 space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <div class="text-xs font-extrabold text-slate-900">${fmtEur(eur)}</div>
                        <div class="text-xs font-bold text-emerald-700">${fmtBs(bs)}</div>
                    </div>
                    <button type="button" data-click-action="addServiceToQuote" data-arg0="${escapeHtml(svc.id)}" class="w-full py-2 rounded-lg text-xs font-bold ${inQuote ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-slate-900 hover:bg-slate-800 text-white'}">
                        ${inQuote ? `En Presupuesto (${inQuote.qty}) • + Agregar` : '+ Agregar'}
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
