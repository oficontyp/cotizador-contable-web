import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { BASE_SERVICES } from '../src/data/catalog.js';

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
let browser;
try {
    browser = await chromium.launch({
        ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
        headless: true,
        args: ['--no-sandbox']
    });
    const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
    const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, acceptDownloads: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(origin);
    await page.locator('#services-grid article').first().waitFor();
    assert.equal(await page.locator('#services-grid article').count(), BASE_SERVICES.length);
    assert.equal(await page.locator('#workspace-grid').evaluate(el => getComputedStyle(el).display), 'grid');
    // Las tarjetas deben contener todo su contenido, incluso con descripciones largas.
    assert.equal(await page.locator('#services-grid article').evaluateAll(cards => cards.every(card => {
        const rect = card.getBoundingClientRect();
        const footer = card.querySelector('.service-card-footer').getBoundingClientRect();
        return footer.bottom <= rect.bottom + 1;
    })), true);
    assert.equal(await page.locator('.quote-scroll').evaluate(el => getComputedStyle(el).overflowY), 'auto');
    assert.equal(await page.locator('#pro-actions').evaluate(el => el.getBoundingClientRect().bottom <= innerHeight), true);
    await page.locator('header [data-click-action="openHistoryModal"]').click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#modal-history').isVisible(), false);
    assert.equal(await page.locator('header [data-click-action="openHistoryModal"]').evaluate(el => el === document.activeElement), true);
    await page.locator('[data-click-action="setArea"][data-arg0="contabilidad"]').click();
    assert.equal(await page.locator('#services-grid article').count(), BASE_SERVICES.filter(x => x.area === 'contabilidad').length);
    await page.locator('#input-search').fill('reconstrucción');
    assert.equal(await page.locator('#services-grid article').count(), 1);
    await page.locator('#input-search').fill('');
    await page.locator('[data-click-action="addServiceToQuote"][data-arg0="cnt-1"]').click();
    await page.locator('#cli-name').fill('Empresa de prueba');
    const getTotal = () => page.locator('#tot-general-eur').textContent();
    assert.match(await getTotal(), /97,00/);
    await page.locator('[data-change-action="updateItemField"][data-arg1="qty"]').fill('2');
    await page.locator('[data-change-action="updateItemField"][data-arg1="qty"]').press('Tab');
    assert.match(await getTotal(), /194,00/);
    assert.equal(await page.locator('#live-total-eur').textContent(), await getTotal());
    assert.match(await page.locator('#quote-item-count').textContent(), /1 servicio/);
    await page.locator('[data-change-action="toggleParafiscal"]').first().check();
    assert.equal(await page.locator('#annex-grand-row').isVisible(), true);
    await page.locator('#sel-parafiscal-mode').selectOption('include');
    assert.equal(await page.locator('#annex-grand-row').isVisible(), false);
    await page.locator('[data-click-action="saveQuoteToHistory"]').click();
    assert.equal(await page.locator('#history-badge').textContent(), '1');
    const number = await page.locator('#q-number').textContent();
    const download = page.waitForEvent('download');
    await page.locator('#pro-actions [data-click-action="exportQuoteCSV"]').click();
    assert.equal((await download).suggestedFilename(), number + '.csv');
    await page.locator('header [data-click-action="openFirmModal"]').click();
    await page.locator('#cfg-pin-enabled').check();
    await page.locator('#cfg-pin-value').fill('6543');
    await page.locator('#form-firm button[type=submit]').click();
    await page.locator('#btn-mode-client').click();
    assert.equal(await page.locator('#catalog-panel').isVisible(), false);
    assert.equal(await page.locator('#btn-mode-client').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('header [data-click-action="openFirmModal"]').isVisible(), false);
    assert.equal(await page.locator('#cli-name').getAttribute('readonly'), '');
    await page.locator('#btn-mode-pro').click();
    await page.locator('#input-pin-check').fill('1111');
    await page.locator('#form-pin button[type=submit]').click();
    assert.equal(await page.locator('#modal-pin').isVisible(), true);
    await page.locator('#input-pin-check').fill('6543');
    await page.locator('#form-pin button[type=submit]').click();
    assert.equal(await page.locator('#modal-pin').isVisible(), false);
    assert.equal(await page.locator('#catalog-panel').isVisible(), true);
    await page.locator('#btn-mode-client').click();
    await page.locator('[data-click-action="openModal"][data-arg0="modal-revision"]').click();
    await page.locator('#input-revision-text').fill('Revisar vigencia');
    await page.locator('#form-revision button[type=submit]').click();
    assert.equal(await page.locator('#client-note-text').textContent(), 'Revisar vigencia');
    await page.locator('[data-click-action="acceptProposal"]').click();
    assert.equal(await page.locator('#quote-status-badge').textContent(), 'Aceptado');
    await page.reload();
    assert.equal(await page.locator('#history-badge').textContent(), '1');
    await page.locator('[data-click-action="openHistoryModal"]').click();
    await page.locator('[data-click-action="loadHistory"][data-arg1="false"]').click();
    assert.equal(await page.locator('#q-number').textContent(), number);
    assert.equal(await page.locator('#cli-name').inputValue(), 'Empresa de prueba');
    await page.locator('[data-click-action="openNewServiceModal"]').click();
    await page.locator('#ns-name').fill('Servicio de prueba');
    await page.locator('#ns-scope').fill('Descripción de prueba');
    await page.locator('#form-new-service button[type=submit]').click();
    await page.locator('#input-search').fill('servicio de prueba');
    assert.equal(await page.locator('#services-grid article').count(), 1);
    await page.locator('#input-search').fill('');
    await page.locator('[data-click-action="openTariffsModal"]').click();
    await page.locator('#input-import-tariffs').setInputFiles({ name: 'tarifas.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({'cnt-1': {minEur: 100, maxEur: 100}})) });
    await page.locator('#modal-tariffs').waitFor({ state: 'hidden' });
    assert.match(await getTotal(), /245,00/); // incluye el rubro seleccionado
    await page.locator('[data-click-action="openTariffsModal"]').click();
    await page.locator('[data-click-action="resetTariffsToDefault"]').click();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.equal(await page.locator('.mobile-jump').isVisible(), true);
    await page.waitForFunction(() => !document.getElementById('settings-details').open);
    await page.locator('.mobile-jump a[href="#pro-rate-bar"]').click();
    assert.equal(await page.locator('#settings-details').evaluate(el => el.open), true);
    assert.equal(await page.locator('#mobile-quote-total').textContent(), await getTotal());
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('header').isVisible(), false);
    assert.equal(await page.locator('#quote-panel').isVisible(), true);
    assert.equal(await page.locator('#pro-actions').isVisible(), false);
    assert.equal(await page.locator('.quote-item-name.print-only').first().isVisible(), true);
    assert.deepEqual(errors, []);
    console.log('OK: catálogo, búsqueda, cantidades, totales, historial, CSV, PIN, revisión/aceptación, servicios, tarifas, móvil, impresión, tarjetas, barra de resumen y teclado.');
} finally {
    await browser?.close();
    await new Promise(resolve => server.httpServer.close(resolve));
}
