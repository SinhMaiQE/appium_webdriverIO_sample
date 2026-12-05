import { settings } from '../config/settings.js';
import { by } from '../core/locators/by.js';

/** Android resource-id of the app under test: rid('btnLogin') -> by.id('<appPackage>:id/btnLogin'). */
export const rid = (name) => by.id(`${settings.android.appPackage}:id/${name}`);
