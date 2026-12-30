import { formatAdmission, formatDate } from './format.js';
function createEventRow(item, template) {
    const fragment = template.content.cloneNode(true);
    const row = fragment.querySelector('.event-table__row');
    row.querySelector('.event-table__title').textContent = item.title;
    row.querySelector('.event-table__date').textContent = formatDate(item.eventDate);
    row.querySelector('.event-table__location').textContent = item.location;
    const priceValue = item.admission.admission === 'free' ? 0 : item.admission.price;
    row.querySelector('.event-table__price').textContent = formatAdmission(item.admission);
    const editLink = row.querySelector('.event-table__edit-link');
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