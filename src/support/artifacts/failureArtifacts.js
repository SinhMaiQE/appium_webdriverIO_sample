import fs from 'node:fs/promises';
import path from 'node:path';
import addContext from 'mochawesome/addContext.js';
import { settings } from '../../config/settings.js';
import { createLogger } from '../../core/logger/logger.js';

const log = createLogger('Artifacts');

const safeName = (s) => s.replace(/[^a-z0-9-_]+/gi, '_').slice(0, 120);

/**
 * Saves screenshot + UI hierarchy of a failed test and attaches the screenshot
 * to the mochawesome report.
 * @param {WebdriverIO.Browser | null | undefined} driver
 * @param {Mocha.Context} mochaCtx `this` of an afterEach hook
 */
export async function captureFailureArtifacts(driver, mochaCtx) {
  const test = mochaCtx.currentTest;
  if (!driver || test?.state !== 'failed') return;

  const relDir = path.join('artifacts', safeName(test.parent?.fullTitle() || 'root'));
  const dir = path.join(settings.paths.mochawesome, relDir);
  const base = `${safeName(test.title)}_${Date.now()}`;

  try {
    await fs.mkdir(dir, { recursive: true });
    await driver.saveScreenshot(path.join(dir, `${base}.png`));
    addContext(mochaCtx, { title: 'Screenshot', value: path.join(relDir, `${base}.png`).replaceAll('\\', '/') });

    await fs.writeFile(path.join(dir, `${base}.xml`), await driver.getPageSource());
    addContext(mochaCtx, { title: 'UI hierarchy', value: path.join(relDir, `${base}.xml`).replaceAll('\\', '/') });
  } catch (err) {
    log.warn(`Could not capture failure artifacts: ${err.message}`);
  }
}
