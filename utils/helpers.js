import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import '../config/testConfig.js';

const envPattern = /\$\{([A-Z0-9_]+)\}/g;

function resolveEnvPlaceholders(value) {
    if (typeof value === 'string') {
        return value.replace(envPattern, (_, key) => process.env[key] ?? '');
    }
    if (Array.isArray(value)) {
        return value.map(resolveEnvPlaceholders);
    }
    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value).map(([k, v]) => [k, resolveEnvPlaceholders(v)])
        );
    }
    return value;
}

export default class Helpers {
    constructor(driver) {
        this.driver = driver;
    }

    async readJSON(relativePath) {
        const full = path.resolve(process.cwd(), relativePath);
        const raw = await fsp.readFile(full, 'utf-8');
        return resolveEnvPlaceholders(JSON.parse(raw));
    }

    async captureScreenshotOnFailure(testContext) {
        if (testContext.currentTest.state === 'failed' && this.driver) {
            const dir = path.join('./mochawesome-report', 'failures');
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            const fileName = `${testContext.currentTest.title.replace(/\s+/g, '_')}_failed.png`;
            const filePath = path.join(dir, fileName);
            await this.driver.saveScreenshot(filePath);
            if (testContext.attach) {
                const image = fs.readFileSync(filePath);
                testContext.attach(image, 'image/png');
            }
        }
    }
}
