import { renderCatalog } from './catalog.js';
import { EVENTS } from './data.js';
import { requireElement } from './dom.js';

const eventsList = requireElement('.events-list');
const cardTemplate = requireElement('#event-card-template');

renderCatalog(EVENTS, eventsList, cardTemplate);