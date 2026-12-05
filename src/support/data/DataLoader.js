import fs from 'node:fs';
import path from 'node:path';
import { settings } from '../../config/settings.js';

const ENV_PLACEHOLDER = /\$\{([A-Z0-9_]+)\}/g;
const cache = new Map();

function resolvePlaceholders(value, source) {
  if (typeof value === 'string') {
    return value.replace(ENV_PLACEHOLDER, (_, key) => {
      const v = process.env[key];
      if (v === undefined || v === '') {
        throw new Error(`Test data ${source} needs env ${key}, but it is not set (check .env)`);
      }
      return v;
    });
  }
  if (Array.isArray(value)) return value.map((v) => resolvePlaceholders(v, source));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolvePlaceholders(v, source)]));
  }
  return value;
}

function readDataFile(file) {
  const full = path.resolve(settings.paths.data, file);
  if (!cache.has(full)) {
    cache.set(full, JSON.parse(fs.readFileSync(full, 'utf-8')));
  }
  return cache.get(full);
}

/**
 * Reads data/<file> and optionally picks a dot path. `${ENV}` placeholders are
 * resolved only for the part you pick, so unrelated missing secrets do not fail.
 *
 *   loadData('login.json', 'accounts.associate') -> { username, password }
 */
export function loadData(file, dotPath) {
  let node = readDataFile(file);
  if (dotPath) {
    for (const key of dotPath.split('.')) {
      if (node == null || !(key in node)) {
        throw new Error(`Key "${dotPath}" not found in data/${file}`);
      }
      node = node[key];
    }
  }
  return resolvePlaceholders(structuredClone(node), `data/${file}${dotPath ? `#${dotPath}` : ''}`);
}

/** Shortcut for accounts in data/login.json. */
export const getAccount = (role = 'associate') => loadData('login.json', `accounts.${role}`);
