import { renderAdminTable } from './admin-table.js';
import { EVENTS } from './data.js';
import { requireElement } from './dom.js';

const eventsBody = requireElement('#admin-events-body');
const rowTemplate = requireElement('#admin-event-row-template');

renderAdminTable(EVENTS, eventsBody, rowTemplate);