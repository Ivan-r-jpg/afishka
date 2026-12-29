import './checks.js';
import { createCatalogClickHandler } from './actions.js';
import { renderCatalog } from './catalog.js';
import { EVENTS } from './data.js';
import { requireElement } from './dom.js';

const eventsList = requireElement('.events-list');
const cardTemplate = requireElement('#event-card-template');
const favoritesCounter = requireElement('.favorites-counter');

renderCatalog(EVENTS, eventsList, cardTemplate);
eventsList.addEventListener(
  'click',
  createCatalogClickHandler(favoritesCounter),
);