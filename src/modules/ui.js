

export function openTariffsModal() { openModal('modal-tariffs'); }

export function openNewServiceModal() { openModal('modal-new-service'); }

export function openModal(id) { document.getElementById(id).classList.remove('hidden'); }

export function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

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
