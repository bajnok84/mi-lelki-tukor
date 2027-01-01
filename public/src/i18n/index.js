/**
 * Bilingual i18n helper (hu / en) for MI - a lelki tükör v3.0.
 */

import { hu } from './hu.js';
import { en } from './en.js';

export const SUPPORTED_LANGS = Object.freeze(['hu', 'en']);

const DICTIONARIES = { hu, en };

/**
 * Returns the dictionary for the requested language (defaults to 'hu').
 * @param {string} lang
 * @returns {typeof hu}
 */
export function getDictionary(lang = 'hu') {
  return SUPPORTED_LANGS.includes(lang) ? DICTIONARIES[lang] : hu;
}

function resolvePath(obj, key) {
  if (!obj || typeof key !== 'string') return undefined;
  const parts = key.split('.');
  let cur = obj;
  for (const part of parts) {
    if (cur === null || cur === undefined || typeof cur !== 'object') {
      return undefined;
    }
    cur = cur[part];
  }
  return cur;
}

/**
 * Translates a dot-separated key with optional {{var}} interpolation.
 * Falls back to 'hu' if missing, or returns the key itself.
 * @param {string} lang
 * @param {string} key
 * @param {Record<string, unknown>} [vars]
 * @returns {string}
 */
export function t(lang, key, vars = {}) {
  const dict = getDictionary(lang);
  let value = resolvePath(dict, key);
  if (value === undefined && dict !== hu) {
    value = resolvePath(hu, key);
  }
  if (typeof value !== 'string') {
    return String(key);
  }
  if (!vars || typeof vars !== 'object') {
    return value;
  }
  return value.replace(/\{\{(\w+)\}\}/g, (_, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : ''
  );
}
