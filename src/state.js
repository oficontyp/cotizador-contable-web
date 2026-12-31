import { DEFAULT_PARAFISCALES } from './data/catalog.js';

export const STORAGE_KEYS = {
    firm: 'vzla_cotizador_firm_v3',
    customServices: 'vzla_cotizador_custom_services_v3',
    tariffOverrides: 'vzla_cotizador_tariff_overrides_v3',
    history: 'vzla_cotizador_history_v3'
};

export const state = {
    firm: {
        name: 'OficonTyp — Consultoría Contable y Jurídica',
        rif: 'J-40123456-7',
        phone: 'Socopó, Barinas • 0414-0000000',
        titular: 'Lic. / Abg. Titular',
        reg: 'CPC / Inpreabogado',
        signatureDataUrl: '',
        pinEnabled: false,
        pin: '1234',
        clause: 'Honorarios pactados en Euros (€) como unidad de cuenta; liquidables en Bolívares a la tasa oficial del Euro BCV vigente al momento del pago.'
    },
    services: [],
    tariffOverrides: {},
    parafiscales: JSON.parse(JSON.stringify(DEFAULT_PARAFISCALES)),
    parafiscalMode: 'annex',
    activeArea: 'all',
    search: '',
    clientView: false,
    rateEur: 1009.72,
    profile: 'ordinario',
    complexity: 'mid',
    invoices: 80,
    workers: 5,
    urgent: false,
    adjEur: 0,
    adjReason: '',
    customPrices: {},
    quoteItems: [],
    meta: {
        number: 'COT-2026-001',
        issue: '',
        expiry: '',
        status: 'Borrador',
        clientNote: ''
    },
    history: [],
    pendingSignatureUrl: ''
};
