import { fmtEur, fmtBs, getTotals } from './pricing.js';
import { toast } from './ui.js';
import { state } from '../state.js';

export function normalizePhoneVE(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0') && digits.length === 11) return '58' + digits.slice(1);
    if (digits.length === 10 && digits.startsWith('4')) return '58' + digits;
    return digits;
}

export function buildWhatsAppText() {
    const name = document.getElementById('cli-name').value.trim() || 'Estimado Cliente';
    const rif = document.getElementById('cli-rif').value.trim().toUpperCase();
    const { totalEur, totalBs, paraEur, includePara, grandEur } = getTotals();
    const lines = state.quoteItems.map(it => `• *${it.name}* (${it.qty}x): *${fmtEur(it.unitEur * it.qty)}*`);
    const activePara = state.parafiscales.filter(p => p.enabled);
    const paraLines = activePara.length
        ? ['', `📌 *Parafiscales/Gestiones (${includePara ? 'Incluidos' : 'Anexo'}):*`, ...activePara.map(p => `  - ${p.label}: ${fmtEur(p.unitEur * p.qty)}`)]
        : [];
    return [
        `*${state.firm.name.toUpperCase()}* (${state.firm.rif})`,
        `📋 *Cotización ${state.meta.number}* • Vence: ${state.meta.expiry}`,
        `👤 Cliente: *${name}*${rif ? ` (${rif})` : ''}`,
        '',
        ...lines,
        ...paraLines,
        '',
        `💶 *Total Cotización:* *${fmtEur(totalEur)}*`,
        `🇻🇪 *Equivalente BCV:* *${fmtBs(totalBs)}*`,
        (!includePara && paraEur > 0) ? `📊 *Total Referencial con Anexo:* *${fmtEur(grandEur)}*` : '',
        `_(Tasa: ${fmtBs(state.rateEur)}/€ • Honorarios excluyen pagos directos a entes)_`
    ].filter(Boolean).join('\n');
}

export function openClientWhatsApp() {
    if (!state.quoteItems.length && !state.parafiscales.some(p => p.enabled)) {
        toast('Agregue servicios o rubros primero.', 'error');
        return;
    }
    const phone = normalizePhoneVE(document.getElementById('cli-phone').value);
    const text = encodeURIComponent(buildWhatsAppText());
    const url = phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    toast('Abriendo WhatsApp... Recuerde adjuntar el PDF guardado.', 'info');
}

export function copyQuoteWhatsApp() {
    const ta = document.createElement('textarea');
    ta.value = buildWhatsAppText();
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('Resumen copiado para WhatsApp.', 'success');
}

export function exportQuoteCSV() {
    const { subtotalEur, paraEur, totalEur, totalBs } = getTotals();
    const rows = [
        ['Cotización', state.meta.number, 'Cliente', document.getElementById('cli-name').value || 'N/A'],
        ['Concepto', 'Cantidad', 'Unitario (€)', 'Subtotal (€)', 'Equivalente Bs.']
    ];
    state.quoteItems.forEach(it => rows.push([it.name, it.qty, it.unitEur.toFixed(2), (it.unitEur * it.qty).toFixed(2), (it.unitEur * it.qty * state.rateEur).toFixed(2)]));
    state.parafiscales.filter(p => p.enabled).forEach(p => rows.push([`[Parafiscal] ${p.label}`, p.qty, p.unitEur.toFixed(2), (p.unitEur * p.qty).toFixed(2), (p.unitEur * p.qty * state.rateEur).toFixed(2)]));
    rows.push(['Subtotal Principal', '', '', subtotalEur.toFixed(2), (subtotalEur * state.rateEur).toFixed(2)]);
    rows.push(['Subtotal Parafiscales', '', '', paraEur.toFixed(2), (paraEur * state.rateEur).toFixed(2)]);
    rows.push(['TOTAL', '', '', totalEur.toFixed(2), totalBs.toFixed(2)]);
    const csv = '\uFEFF' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.meta.number}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('CSV descargado.', 'success');
}
