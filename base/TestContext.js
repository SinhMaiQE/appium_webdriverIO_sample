import baseTest from "./BaseTest.js";
import loginPage from "../pages/loginPage.js";

// Page registry: maps property name → constructor
const PAGE_REGISTRY = {
    loginPage: loginPage,
};

export default class TestContext {
    constructor(driver, base) {
        this.base = base;
        this.driver = driver;
        this._pages = {};
    }

    _getPage(name) {
        if (!this._pages[name]) {
            const PageClass = PAGE_REGISTRY[name];
            this._pages[name] = new PageClass(this.driver);
        }
        return this._pages[name];
    }

    // Lazy getters — pages are created on first access
    get loginPage() { return this._getPage('loginPage'); }

    static get Builder() {
        class Builder {
            constructor() {
                this.base = new baseTest();
                this.driver = null;
            }

            async setup() {
                await this.base.setup();
                this.driver = this.base.driver;
                return this;
            }

            build() {
                return new TestContext(this.driver, this.base);
            }
        }
        return Builder;
    }

    async teardown() {
        await this.base.teardown();
    }
}
