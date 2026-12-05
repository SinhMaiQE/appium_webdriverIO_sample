/**
 * Declares the locators of one screen for every platform:
 *
 *   export default defineLocators('LoginScreen', {
 *     loginBtn: { android: by.id('...'), ios: by.accessibilityId('Login') },
 *   });
 *
 * `resolveLocators(defs, platform)` returns an object whose properties are the
 * locators of that platform. Accessing one that is not defined for the platform
 * throws a clear error instead of failing later with an empty selector.
 */
export function defineLocators(screenName, definitions) {
  return Object.freeze({ screenName, definitions: Object.freeze(definitions) });
}

export function resolveLocators({ screenName, definitions }, platform) {
  const resolved = {};
  for (const [name, perPlatform] of Object.entries(definitions)) {
    Object.defineProperty(resolved, name, {
      enumerable: true,
      get() {
        const locator = perPlatform[platform];
        if (!locator) {
          throw new Error(`Locator "${screenName}.${name}" is not defined for platform "${platform}"`);
        }
        return locator;
      },
    });
  }
  return Object.freeze(resolved);
}
