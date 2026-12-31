import test from 'node:test';
import assert from 'node:assert/strict';
import { computePriceEur, getTotals } from '../src/modules/pricing.js';
import { validateTariffs } from '../src/modules/tariffs.js';
import { state } from '../src/state.js';
import { BASE_SERVICES, DEFAULT_PARAFISCALES } from '../src/data/catalog.js';

test('catálogo: identificadores únicos y rangos válidos', () => {
    assert.equal(new Set(BASE_SERVICES.map(s => s.id)).size, BASE_SERVICES.length);
    assert.ok(BASE_SERVICES.every(s => s.minEur <= s.maxEur));
    assert.equal(new Set(DEFAULT_PARAFISCALES.map(p => p.id)).size, DEFAULT_PARAFISCALES.length);
});

test('servicios laborales: prestaciones por trabajador y nóminas por período', () => {
    const labor = BASE_SERVICES.filter(s => s.area === 'juridico-laboral');
    const prestaciones = labor.find(s => s.id === 'jur-3');
    const quincenal = labor.find(s => s.id === 'jur-4');
    const mensual = labor.find(s => s.id === 'jur-5');
    assert.equal(prestaciones.freq, 'Por trabajador');
    assert.equal(prestaciones.staff, undefined);
    assert.equal(quincenal.freq, 'Quincenal');
    assert.equal(mensual.freq, 'Mensual');
    assert.equal(quincenal.staff, true);
    assert.equal(mensual.staff, true);
    Object.assign(state, { complexity: 'low', profile: 'ordinario', workers: 5, urgent: false, customPrices: {} });
    assert.equal(computePriceEur(prestaciones), 25);
    assert.equal(computePriceEur(quincenal), 25);
    assert.equal(computePriceEur(mensual), 40);
    state.workers = 8;
    assert.equal(computePriceEur(prestaciones), 25);
    assert.equal(computePriceEur(quincenal), 37);
    assert.equal(computePriceEur(mensual), 52);
});

test('complejidad, perfil, volumen, urgencia y precio manual mantienen las reglas originales', () => {
    const service = BASE_SERVICES[0];
    Object.assign(state, { complexity: 'mid', profile: 'ordinario', invoices: 80, workers: 5, urgent: false, customPrices: {} });
    assert.equal(computePriceEur(service), 97);
    state.complexity = 'low';
    assert.equal(computePriceEur(service), 70);
    state.complexity = 'high';
    state.profile = 'especial';
    state.invoices = 151;
    state.urgent = true;
    assert.equal(computePriceEur(service), 197);
    state.customPrices[service.id] = 88;
    assert.equal(computePriceEur(service), 88);
});

test('totales: parafiscales anexos, incluidos, ajuste y conversión', () => {
    Object.assign(state, {
        quoteItems: [{ unitEur: 100, qty: 2 }],
        parafiscales: [{ enabled: true, unitEur: 30, qty: 2 }, { enabled: false, unitEur: 99, qty: 1 }],
        rateEur: 100, adjEur: -10, parafiscalMode: 'annex'
    });
    assert.deepEqual(getTotals(), { subtotalEur: 200, paraEur: 60, includePara: false, totalEur: 190, totalBs: 19000, grandEur: 250 });
    state.parafiscalMode = 'include';
    assert.deepEqual(getTotals(), { subtotalEur: 200, paraEur: 60, includePara: true, totalEur: 250, totalBs: 25000, grandEur: 250 });
    state.adjEur = -300;
    assert.equal(getTotals().totalEur, 0);
});

test('respaldo de tarifas: acepta rangos numéricos consistentes y rechaza datos inválidos', () => {
    assert.deepEqual(validateTariffs({ 'cnt-1': { minEur: 10, maxEur: 20 } })['cnt-1'], { minEur: 10, maxEur: 20 });
    for (const invalid of [null, [], { x: { minEur: 8, maxEur: 3 } }, { x: { minEur: -1, maxEur: 3 } }, { x: { minEur: '10', maxEur: 20 } }, JSON.parse('{"__proto__":{"minEur":0,"maxEur":1}}')]) {
        assert.throws(() => validateTariffs(invalid));
    }
});
