import { state } from '../state.js';

export function computePriceEur(svc) {
    if (state.customPrices[svc.id] !== undefined) return state.customPrices[svc.id];
    const ratio = { low: 0, mid: 0.45, high: 1 }[state.complexity] ?? 0.45;
    let p = svc.minEur + (svc.maxEur - svc.minEur) * ratio;
    if (state.profile === 'especial') p *= 1.15;
    if (state.profile === 'natural' && svc.area === 'contabilidad') p *= 0.8;
    if (svc.vol && state.invoices > 150) p += Math.ceil((state.invoices - 150) / 100) * 15;
    if (svc.staff && state.workers > 5) p += (state.workers - 5) * 4;
    if (state.urgent) p *= 1.2;
    return Math.round(p);
}

export function fmtEur(v) { return v.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; }

export function fmtBs(v) { return 'Bs. ' + v.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

export function getTotals() {
    const subtotalEur = state.quoteItems.reduce((acc, it) => acc + it.unitEur * it.qty, 0);
    const paraEur = state.parafiscales.reduce((acc, p) => acc + (p.enabled ? p.unitEur * p.qty : 0), 0);
    const includePara = state.parafiscalMode === 'include';
    const baseSum = subtotalEur + (includePara ? paraEur : 0);
    const totalEur = Math.max(0, baseSum + (state.adjEur || 0));
    const totalBs = totalEur * state.rateEur;
    const grandEur = includePara ? totalEur : (totalEur + paraEur);
    return { subtotalEur, paraEur, includePara, totalEur, totalBs, grandEur };
}
