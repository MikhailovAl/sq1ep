// What the build needs to write the pages: every part of them that does not depend on the visitor
import { CASES, LISTS } from '../math/cases.js';
import { caseName, defsHtml } from './pictures.js';
import { listHtml, mapHtml, tenHtml } from './list.js';
import { languagesHtml } from './text.js';

export const PARTS = { CASES, LISTS, caseName, defsHtml, listHtml, mapHtml, tenHtml, languagesHtml };
