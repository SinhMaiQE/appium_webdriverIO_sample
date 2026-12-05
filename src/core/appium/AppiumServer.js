import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { settings } from '../../config/settings.js';
import { createLogger } from '../logger/logger.js';

const log = createLogger('AppiumServer');

/**
 * Manages a local Appium process for the whole test run.
 * - Reuses a server that is already listening (e.g. started manually or by CI).
 * - Waits on /status instead of a fixed sleep.
 * - Writes server output to reports/logs/appium-<port>.log.
 */
export class AppiumServer {
  constructor({ host, port, basePath, startTimeout } = settings.appium) {
    this.host = host;
    this.port = port;
    this.basePath = basePath.endsWith('/') ? basePath : `${basePath}/`;
    this.startTimeout = startTimeout;
    this.process = null;
  }

  get statusUrl() {
    return `http://${this.host}:${this.port}${this.basePath}status`;
  }

  async isRunning() {
    try {
      const res = await fetch(this.statusUrl, { signal: AbortSignal.timeout(2_000) });
      return res.ok;
    } catch {
      return false;
    }
  }

  async start() {
    if (await this.isRunning()) {
      log.info(`Reusing Appium already running at ${this.statusUrl}`);
      return;
    }

    fs.mkdirSync(settings.paths.logs, { recursive: true });
    const logFile = path.join(settings.paths.logs, `appium-${this.port}.log`);
    const out = fs.openSync(logFile, 'w');

    const args = ['--address', this.host, '--port', String(this.port), '--base-path', this.basePath];
    log.info(`Starting Appium on ${this.host}:${this.port} (log: ${path.relative(settings.rootDir, logFile)})`);

    // Run the locally installed Appium CLI through a shell so it works on Windows (npx.cmd) and Unix.
    this.process = spawn('npx', ['appium', ...args], {
      cwd: settings.rootDir,
      stdio: ['ignore', out, out],
      shell: true,
      detached: process.platform !== 'win32',
    });
    fs.closeSync(out);

    let exitCode = null;
    this.process.once('exit', (code) => { exitCode = code ?? -1; });

    const deadline = Date.now() + this.startTimeout;
    while (Date.now() < deadline) {
      if (exitCode !== null) {
        this.process = null;
        throw new Error(`Appium exited with code ${exitCode} during startup. See ${logFile}`);
      }
      if (await this.isRunning()) {
        log.info('Appium is ready');
        return;
      }
      await sleep(500);
    }
    await this.stop();
    throw new Error(`Appium did not become ready within ${this.startTimeout} ms. See ${logFile}`);
  }

  async stop() {
    const child = this.process;
    if (!child) return;
    this.process = null;
    try {
      if (process.platform === 'win32') {
        spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
      } else {
        process.kill(-child.pid, 'SIGTERM'); // whole process group (shell + appium)
      }
      log.info('Appium stopped');
    } catch (err) {
      log.warn(`Failed to stop Appium cleanly: ${err.message}`);
    }
  }
}

export const appiumServer = new AppiumServer();
