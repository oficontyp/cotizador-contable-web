

export function openTariffsModal() { openModal('modal-tariffs'); }

export function openNewServiceModal() { openModal('modal-new-service'); }

// Solo gestiona la presentación y el foco de los diálogos; no cambia formularios ni acciones.
const modalTrigger = new WeakMap();

function focusableElements(modal) {
    return [...modal.querySelectorAll('button, a[href], input, select, textarea, [tabindex]')]
        .filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length > 0);
}

export function openModal(id) {
    const modal = document.getElementById(id);
    if (modal.classList.contains('hidden')) {
        modalTrigger.set(modal, document.activeElement);
        modal.classList.remove('hidden');
    }
    document.body.classList.add('dialog-open');
    if (!modal.contains(document.activeElement)) {
        const field = [...modal.querySelectorAll('form input:not([type="file"]), form textarea, form select')]
            .find(el => !el.disabled && !el.readOnly && el.getClientRects().length);
        (field || focusableElements(modal)[0])?.focus();
    }
}

export function closeModal(id) {
    const modal = document.getElementById(id);
    modal.classList.add('hidden');
    if (!document.querySelector('[role="dialog"]:not(.hidden)')) {
        document.body.classList.remove('dialog-open');
    }
    const trigger = modalTrigger.get(modal);
    if (trigger?.isConnected && trigger.getClientRects().length) trigger.focus({ preventScroll: true });
    modalTrigger.delete(modal);
}

export function bindModalKeyboard() {
    document.addEventListener('keydown', event => {
        const modal = document.querySelector('[role="dialog"]:not(.hidden)');
        if (!modal) {
            const menu = document.querySelector('.output-menu[open]');
            if (menu && event.key === 'Escape') {
                event.preventDefault();
                menu.open = false;
                menu.querySelector('summary')?.focus({ preventScroll: true });
            }
            return;
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal(modal.id);
        } else if (event.key === 'Tab') {
            const controls = focusableElements(modal);
            if (!controls.length) return;
            const first = controls[0], last = controls[controls.length - 1];
            if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        }
    });
}

// Los parámetros se muestran completos en escritorio y pueden plegarse en móvil.
export function bindResponsiveLayout() {
    const details = document.getElementById('settings-details');
    const compact = window.matchMedia('(max-width: 640px)');
    const sync = () => { details.open = !compact.matches; };
    sync();
    compact.addEventListener('change', sync);
    document.querySelector('.mobile-jump a[href="#pro-rate-bar"]').addEventListener('click', () => {
        details.open = true;
    });
    if (window.location.hash === '#pro-rate-bar') details.open = true;
}

export function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

export function toast(msg, type = 'success') {
    const stack = document.getElementById('toast-stack');
    const el = document.createElement('div');
    const colors = { success: 'border-emerald-500', error: 'border-rose-500', info: 'border-sky-500' };
    el.className = `bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg border-l-4 ${colors[type] || colors.success}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3000);
}
