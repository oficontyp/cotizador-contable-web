// Datos de presentación compartidos por la interfaz y las exportaciones.
// El cálculo permanece exclusivamente en pricing.js.
import { getTotals } from './pricing.js';
import { state } from '../state.js';

export function readQuoteCustomer() {
    const value = id => document.getElementById(id).value.trim();
    return {
        name: value('cli-name'),
        rif: value('cli-rif').toUpperCase(),
        phone: value('cli-phone'),
        email: value('cli-email')
    };
}

export function getQuotePresentation() {
    const totals = getTotals();
    const activePara = state.parafiscales.filter(p => p.enabled);
    const hasAnnex = !totals.includePara && totals.paraEur > 0;
    const adjEur = state.adjEur || 0;
    const adjustmentLabel = adjEur < 0 ? 'Descuento' : 'Recargo';
    const adjustmentReason = String(state.adjReason || '').trim();
    return {
        ...totals,
        activePara,
        hasAnnex,
        adjEur,
        adjustmentLabel: adjustmentReason ? `${adjustmentLabel} · ${adjustmentReason}` : adjustmentLabel,
        totalLabel: hasAnnex ? 'Total principal (sin anexo)' : 'Total general',
        limitedAtZero: totals.subtotalEur + (totals.includePara ? totals.paraEur : 0) + adjEur < 0
    };
}
