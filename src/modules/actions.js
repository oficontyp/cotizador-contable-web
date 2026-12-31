// Delegación para controles estáticos y los renglones generados dinámicamente.
import { addServiceToQuote, setArea } from './catalog.js';
import { updateItemField, removeQuoteItem, clearQuoteItems } from './quote.js';
import { loadDefaultParafiscales, toggleParafiscal, updateParafiscal } from './parafiscales.js';
import { openClientWhatsApp, copyQuoteWhatsApp, exportQuoteCSV } from './exports.js';
import { exportTariffsJSON, resetTariffsToDefault } from './tariffs.js';
import { openHistoryModal, saveQuoteToHistory, acceptProposal, loadHistory, deleteHistory, startNewQuote } from './history.js';
import { openFirmModal, switchMode, handleUnlockClick, clearPendingSignature } from './firm.js';
import { openTariffsModal, openNewServiceModal, openModal, closeModal } from './ui.js';

const clicks = {
    setArea: el => setArea(el.dataset.arg0),
    addServiceToQuote: el => addServiceToQuote(el.dataset.arg0),
    removeQuoteItem: el => removeQuoteItem(Number(el.dataset.arg0)),
    clearQuoteItems,
    loadDefaultParafiscales,
    openClientWhatsApp,
    copyQuoteWhatsApp,
    exportQuoteCSV,
    exportTariffsJSON,
    resetTariffsToDefault,
    openHistoryModal,
    saveQuoteToHistory: el => saveQuoteToHistory(el.dataset.arg0),
    acceptProposal,
    loadHistory: el => loadHistory(Number(el.dataset.arg0), el.dataset.arg1 === 'true'),
    deleteHistory: el => deleteHistory(Number(el.dataset.arg0)),
    startNewQuote,
    openFirmModal,
    switchMode: el => switchMode(el.dataset.arg0 === 'true'),
    handleUnlockClick,
    clearPendingSignature,
    openTariffsModal,
    openNewServiceModal,
    openModal: el => openModal(el.dataset.arg0),
    closeModal: el => closeModal(el.dataset.arg0),
    printQuote: () => window.print()
};

const changes = {
    updateItemField: el => updateItemField(Number(el.dataset.arg0), el.dataset.arg1, el.value),
    toggleParafiscal: el => toggleParafiscal(Number(el.dataset.arg0), el.checked),
    updateParafiscal: el => updateParafiscal(Number(el.dataset.arg0), el.dataset.arg1, el.value)
};

export function bindActions() {
    document.addEventListener('click', event => {
        const el = event.target.closest('[data-click-action]');
        const outputMenu = el?.closest('.output-menu');
        if (outputMenu) {
            outputMenu.open = false;
            outputMenu.querySelector('summary')?.focus({ preventScroll: true });
        }
        if (el && Object.hasOwn(clicks, el.dataset.clickAction)) clicks[el.dataset.clickAction](el);
        document.querySelectorAll('.output-menu[open]').forEach(menu => {
            if (!menu.contains(event.target)) menu.open = false;
        });
    });
    document.addEventListener('change', event => {
        const el = event.target.closest('[data-change-action]');
        if (el && Object.hasOwn(changes, el.dataset.changeAction)) changes[el.dataset.changeAction](el);
    });
}
