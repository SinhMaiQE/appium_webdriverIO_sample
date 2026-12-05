import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

/** Absolute path of the project root (independent of process.cwd()). */
export const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// ENV_FILE lets one machine/CI job keep several profiles: .env.pixel7, .env.staging, ...
const envFile = path.resolve(ROOT_DIR, process.env.ENV_FILE ?? '.env');
if (fs.existsSync(envFile)) {
  dotenv.config({ path: envFile });
} else if (process.env.ENV_FILE) {
  throw new Error(`ENV_FILE "${process.env.ENV_FILE}" not found at ${envFile}`);
}

// Appium runs locally: never route localhost traffic through a corporate proxy.
process.env.NO_PROXY ||= '127.0.0.1,localhost';

export function str(name, fallback = undefined) {
  const v = process.env[name];
  return v === undefined || v.trim() === '' ? fallback : v.trim();
}

export function int(name, fallback) {
  const raw = str(name);
  if (raw === undefined) return fallback;
  const v = Number(raw);
  if (!Number.isInteger(v)) throw new Error(`Env ${name} must be an integer, got "${raw}"`);
  return v;
}

export function bool(name, fallback = false) {
  const raw = str(name);
  if (raw === undefined) return fallback;
  return ['true', '1', 'yes'].includes(raw.toLowerCase());
}

export function oneOf(name, allowed, fallback) {
  const v = (str(name) ?? fallback).toLowerCase();
  if (!allowed.includes(v)) throw new Error(`Env ${name} must be one of [${allowed.join(', ')}], got "${v}"`);
  return v;
}

/** Resolves a path relative to the project root; undefined when not set. */
export function filePath(name) {
  const v = str(name);
  return v === undefined ? undefined : path.resolve(ROOT_DIR, v);
}
