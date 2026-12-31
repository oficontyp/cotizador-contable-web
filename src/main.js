import './styles/main.css';
import { renderTabs, renderServices } from './modules/catalog.js';
import { bindEvents } from './modules/events.js';
import { syncFirmUI } from './modules/firm.js';
import { initDates, updateHistoryBadge } from './modules/history.js';
import { renderParafiscales } from './modules/parafiscales.js';
import { renderQuote } from './modules/quote.js';
import { loadFromStorage } from './modules/storage.js';
import { bindActions } from './modules/actions.js';
import { bindModalKeyboard, bindResponsiveLayout } from './modules/ui.js';

export function init() {
    loadFromStorage();
    initDates();
    bindEvents();
    bindActions();
    bindModalKeyboard();
    bindResponsiveLayout();
    syncFirmUI();
    renderTabs();
    renderServices();
    renderParafiscales();
    renderQuote();
    updateHistoryBadge();
}

init();
