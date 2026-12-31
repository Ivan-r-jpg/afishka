import { requireElement } from './dom.js';
import { formatAdmission, formatDate } from './format.js';
function createEventRow(item, template) {
    const fragment = document.importNode(template.content, true);
    const row = requireElement('.event-table__row', HTMLTableRowElement, fragment);
    requireElement('.event-table__title', HTMLTableCellElement, row).textContent =
        item.title;
    requireElement('.event-table__date', HTMLTableCellElement, row).textContent =
        formatDate(item.eventDate);
    requireElement('.event-table__location', HTMLTableCellElement, row).textContent = item.location;
    requireElement('.event-table__price', HTMLTableCellElement, row).textContent =
        formatAdmission(item.admission);
    const editLink = requireElement('.event-table__edit-link', HTMLAnchorElement, row);
    const editUrl = new URL('admin-edit.html', window.location.href);
    editUrl.searchParams.set('id', String(item.eventId));
    editLink.href = editUrl.href;
    editLink.title = `Редагувати подію: ${item.title}`;
    editLink.textContent = `Редагувати: ${item.title}`;
    return row;
}
export function renderAdminTable(items, tbody, template) {
    const rows = items.map((item) => createEventRow(item, template));
    tbody.replaceChildren(...rows);
}
//# sourceMappingURL=admin-table.js.map