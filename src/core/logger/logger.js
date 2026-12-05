import { settings } from '../../config/settings.js';

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };

/** Minimal scoped logger: `createLogger('AppiumServer').info('started')`. */
export function createLogger(scope) {
  const threshold = LEVELS[settings.logLevel];
  const write = (level) => (...args) => {
    if (LEVELS[level] > threshold) return;
    const line = `[${new Date().toISOString()}] ${level.toUpperCase().padEnd(5)} [${scope}]`;
    (level === 'error' ? console.error : console.log)(line, ...args);
  };
  return { error: write('error'), warn: write('warn'), info: write('info'), debug: write('debug') };
}
