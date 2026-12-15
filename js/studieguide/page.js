// Studieguidens sida (studieguide-algebra.html): guiden väljs med <body data-guide="…"> (guides.js) och ritas av
// guideHtml i guide.js. Dagens datum avgör vilken vecka som markeras.

import { GUIDES } from './guides.js';
import { guideHtml } from './guide.js';

const guide = GUIDES[document.body.dataset.guide];
const now = new Date();
const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));

document.title = guide.title;
document.getElementById('sgTitle').textContent = guide.title;
document.getElementById('sgSubtitle').textContent = guide.subtitle ?? '';
document.getElementById('sgContent').innerHTML = guideHtml(guide, today);
