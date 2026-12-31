import test from 'node:test';
import assert from 'node:assert/strict';
import { state } from '../src/state.js';
import { getTotals } from '../src/modules/pricing.js';
import { getQuotePresentation } from '../src/modules/quote-presentation.js';
import { buildQuoteCSV, buildWhatsAppText } from '../src/modules/exports.js';

const customer = { name: 'Empresa de prueba', rif: 'J-12345678-9', phone: '', email: '' };
function configure(mode = 'annex', adjustment = -10) {
    Object.assign(state, {
        quoteItems: [{ name: 'Contabilidad', qty: 2, unitEur: 100 }],
        parafiscales: [
            { label: 'IVSS', qty: 2, unitEur: 30, enabled: true },
            { label: 'Rubros inactivos', qty: 1, unitEur: 99, enabled: false }
        ],
        parafiscalMode: mode,
        rateEur: 100,
        adjEur: adjustment,
        adjReason: 'Acuerdo comercial'
    });
    state.meta.number = 'COT-2026-123';
    state.meta.issue = '1/12/2026';
    state.meta.expiry = '6/12/2026';
}

test('anexo separado: WhatsApp y CSV identifican principal, ajuste y total referencial', () => {
    configure();
    const summary = getQuotePresentation();
    assert.equal(summary.hasAnnex, true);
    assert.equal(summary.totalEur, getTotals().totalEur);
    assert.equal(summary.grandEur, 250);
    const wa = buildWhatsAppText(customer);
    assert.match(wa, /Descuento · Acuerdo comercial: −10,00 €/);
    assert.match(wa, /Total principal \(sin anexo\): 190,00 €/);
    assert.match(wa, /Total referencial con anexo: 250,00 €/);
    assert.match(wa, /\n\n\*Servicios\*/);
    assert.doesNotMatch(wa, /Rubros inactivos/);
    const csv = buildQuoteCSV(customer);
    assert.equal(csv.charCodeAt(0), 0xfeff);
    assert.match(csv, /"\[Anexo\] IVSS";"2";"30.00";"60.00";"6000.00"/);
    assert.match(csv, /"Descuento · Acuerdo comercial";"";"";"-10.00";"-1000.00"/);
    assert.match(csv, /"Total principal \(sin anexo\)";"";"";"190.00";"19000.00"/);
    assert.match(csv, /"Total referencial con anexo";"";"";"250.00";"25000.00"/);
    assert.doesNotMatch(csv, /Rubros inactivos/);
});

test('parafiscales incluidos: un único total y recargo explícito', () => {
    configure('include', 5);
    const wa = buildWhatsAppText(customer);
    const csv = buildQuoteCSV(customer);
    assert.match(wa, /Recargo · Acuerdo comercial: \+5,00 €/);
    assert.match(wa, /Total general: 265,00 €/);
    assert.doesNotMatch(wa, /Total referencial con anexo/);
    assert.match(csv, /"Total general";"";"";"265.00";"26500.00"/);
    assert.doesNotMatch(csv, /Total referencial con anexo/);
});

test('descuento superior al subtotal conserva el límite en cero y lo explica', () => {
    configure('annex', -300);
    assert.equal(getQuotePresentation().limitedAtZero, true);
    assert.equal(getTotals().totalEur, 0);
    assert.match(buildWhatsAppText(customer), /total mínimo aplicable es 0,00 €/);
    const csv = buildQuoteCSV(customer);
    assert.match(csv, /total mínimo aplicable es 0,00 €/);
    assert.match(csv, /"Total principal \(sin anexo\)";"";"";"0.00";"0.00"/);
});

test('CSV: celdas editables son texto seguro y los importes negativos siguen siendo números CSV', () => {
    configure();
    state.quoteItems[0].name = '=SUM(1;2)';
    const csv = buildQuoteCSV({ ...customer, name: '  +42', email: 'x@y.test' });
    assert.match(csv, /"'=SUM\(1;2\)"/);
    assert.match(csv, /"'  \+42"/);
    assert.match(csv, /"x@y.test"/);
    assert.match(csv, /"-10.00"/);
    assert.doesNotMatch(csv, /"'\-10.00"/);
});

test('cotización sin parafiscales ni ajustes: no se repiten importes', () => {
    configure('annex', 0);
    state.parafiscales.forEach(p => { p.enabled = false; });
    const wa = buildWhatsAppText(customer);
    const csv = buildQuoteCSV(customer);
    assert.match(wa, /Total general: 200,00 €/);
    assert.doesNotMatch(wa, /Subtotal servicios|Parafiscales|Total referencial con anexo/);
    assert.match(csv, /"Total general";"";"";"200.00";"20000.00"/);
    assert.doesNotMatch(csv, /Subtotal servicios|Total referencial con anexo/);
});
