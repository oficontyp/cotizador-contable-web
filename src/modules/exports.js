import { fmtEur, fmtBs } from './pricing.js';
import { getQuotePresentation, readQuoteCustomer } from './quote-presentation.js';
import { toast } from './ui.js';
import { state } from '../state.js';

export function normalizePhoneVE(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0') && digits.length === 11) return '58' + digits.slice(1);
    if (digits.length === 10 && digits.startsWith('4')) return '58' + digits;
    return digits;
}

// Texto conciso: mantiene el alcance del mensaje original y hace explícitos
// ajustes, anexos, tasa y totales. Nunca altera los importes de pricing.js.
export function buildWhatsAppText(customer = readQuoteCustomer()) {
    const summary = getQuotePresentation();
    const { subtotalEur, paraEur, totalEur, totalBs, grandEur, includePara, hasAnnex, activePara, adjEur } = summary;
    const blocks = [
        `*${state.firm.name}* (${state.firm.rif})\nCotización ${state.meta.number} · Vence: ${state.meta.expiry}\nCliente: ${customer.name || 'Estimado cliente'}${customer.rif ? ` (${customer.rif})` : ''}`
    ];
    const line = (name, qty, unit) => `- ${name}${qty > 1 ? ` (${qty} × ${fmtEur(unit)})` : ''}: ${fmtEur(qty * unit)}`;
    if (state.quoteItems.length) {
        blocks.push(['*Servicios*', ...state.quoteItems.map(it => line(it.name, it.qty, it.unitEur))].join('\n'));
    }
    if (activePara.length) {
        blocks.push([`*Parafiscales y gestiones (${includePara ? 'incluidos' : 'anexo separado'})*`, ...activePara.map(p => line(p.label, p.qty, p.unitEur))].join('\n'));
    }
    const totals = [];
    if (activePara.length || adjEur !== 0) totals.push(`Subtotal servicios: ${fmtEur(subtotalEur)}`);
    if (activePara.length) totals.push(`Parafiscales (${includePara ? 'incluidos' : 'anexo'}): ${fmtEur(paraEur)}`);
    if (adjEur !== 0) totals.push(`${summary.adjustmentLabel}: ${adjEur > 0 ? '+' : '−'}${fmtEur(Math.abs(adjEur))}`);
    if (summary.limitedAtZero) totals.push('El total mínimo aplicable es 0,00 €.');
    totals.push(`*${summary.totalLabel}: ${fmtEur(totalEur)}* · ${fmtBs(totalBs)}`);
    if (hasAnnex) totals.push(`*Total referencial con anexo: ${fmtEur(grandEur)}* · ${fmtBs(grandEur * state.rateEur)}`);
    blocks.push(totals.join('\n'));
    blocks.push(`Tasa Euro BCV aplicada: ${fmtBs(state.rateEur)} / €. Honorarios excluyen pagos directos a entes oficiales.`);
    return blocks.join('\n\n');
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
    toast('Abriendo WhatsApp. Puede adjuntar el PDF guardado.', 'info');
}

export async function copyQuoteWhatsApp() {
    const text = buildWhatsAppText();
    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
            toast('Resumen copiado.', 'success');
            return;
        }
    } catch {
        // Compatibilidad con navegadores sin permisos de portapapeles.
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ta);
    ta.select();
    let copied = false;
    try { copied = document.execCommand('copy'); }
    catch { /* No anunciar éxito si el navegador deniega la copia. */ }
    finally { ta.remove(); }
    toast(copied ? 'Resumen copiado.' : 'No se pudo copiar el resumen. Puede abrir WhatsApp.', copied ? 'success' : 'error');
}

// Los nombres y textos editables no deben ejecutarse como fórmulas al abrir un CSV.
function safeCsvText(value) {
    const text = String(value ?? '');
    return /^[\s\u0000-\u001f]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text) ? "'" + text : text;
}

export function buildQuoteCSV(customer = readQuoteCustomer()) {
    const summary = getQuotePresentation();
    const { subtotalEur, paraEur, totalEur, totalBs, grandEur, includePara, hasAnnex, activePara, adjEur } = summary;
    const amount = v => Number(v).toFixed(2);
    const totalRow = (label, eur, bs = eur * state.rateEur) => [label, '', '', amount(eur), amount(bs)];
    const metaRow = (label, value) => [label, safeCsvText(value), '', '', ''];
    const rows = [
        metaRow('Cotización', state.meta.number),
        metaRow('Firma', state.firm.name),
        metaRow('RIF de la firma', state.firm.rif),
        metaRow('Emisión', state.meta.issue),
        metaRow('Vencimiento', state.meta.expiry),
        metaRow('Cliente', customer.name || 'Sin identificar'),
        ...(customer.rif ? [metaRow('RIF / Cédula', customer.rif)] : []),
        ...(customer.phone ? [metaRow('Teléfono', customer.phone)] : []),
        ...(customer.email ? [metaRow('Correo', customer.email)] : []),
        ['Tasa Euro BCV aplicada (Bs. / €)', amount(state.rateEur), '', '', ''],
        ['', '', '', '', ''],
        ['Concepto', 'Cantidad', 'Unitario (€)', 'Importe (€)', 'Equivalente Bs.']
    ];
    const detailRow = (name, qty, unit) => [safeCsvText(name), qty, amount(unit), amount(unit * qty), amount(unit * qty * state.rateEur)];
    state.quoteItems.forEach(it => rows.push(detailRow(it.name, it.qty, it.unitEur)));
    activePara.forEach(p => rows.push(detailRow(`[${includePara ? 'Incluido' : 'Anexo'}] ${p.label}`, p.qty, p.unitEur)));
    rows.push(['', '', '', '', '']);
    if (activePara.length || adjEur !== 0) rows.push(totalRow('Subtotal servicios', subtotalEur));
    if (activePara.length) rows.push(totalRow(includePara ? 'Parafiscales incluidos' : 'Parafiscales (anexo separado)', paraEur));
    if (adjEur !== 0) rows.push(totalRow(safeCsvText(summary.adjustmentLabel), adjEur));
    if (summary.limitedAtZero) rows.push(metaRow('Nota', 'El total mínimo aplicable es 0,00 €.'));
    rows.push(totalRow(summary.totalLabel, totalEur, totalBs));
    if (hasAnnex) rows.push(totalRow('Total referencial con anexo', grandEur));
    rows.push(['', '', '', '', ''], metaRow('Cláusula cambiaria', state.firm.clause), metaRow('Alcance', 'Honorarios profesionales; no incluye pagos directos a entes oficiales.'));
    return '\uFEFF' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
}

export function exportQuoteCSV() {
    const blob = new Blob([buildQuoteCSV()], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.meta.number}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Dejar que el navegador inicie la descarga antes de revocar la URL.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('CSV descargado.', 'success');
}
