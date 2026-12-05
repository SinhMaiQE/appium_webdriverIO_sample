/**
 * Locator = { strategy, value }. Build them with `by.*` instead of writing raw objects.
 * Priority: accessibilityId > id > uiautomator / iosPredicate / iosClassChain > xpath.
 */
export const by = Object.freeze({
  id: (value) => ({ strategy: 'id', value }),
  accessibilityId: (value) => ({ strategy: 'accessibilityId', value }),
  xpath: (value) => ({ strategy: 'xpath', value }),
  uiautomator: (value) => ({ strategy: 'uiautomator', value }),
  iosPredicate: (value) => ({ strategy: 'iosPredicate', value }),
  iosClassChain: (value) => ({ strategy: 'iosClassChain', value }),
  className: (value) => ({ strategy: 'className', value }),
});

const toSelectorByStrategy = {
  id: (v) => `id=${v}`,
  accessibilityId: (v) => `~${v}`,
  xpath: (v) => v,
  uiautomator: (v) => `android=${v}`,
  iosPredicate: (v) => `-ios predicate string:${v}`,
  iosClassChain: (v) => `-ios class chain:${v}`,
  className: (v) => `class name:${v}`,
};

/** Converts a locator to a WebdriverIO selector string. */
export function toSelector(locator) {
  const convert = toSelectorByStrategy[locator?.strategy];
  if (!convert || !locator.value) {
    throw new Error(`Invalid locator: ${JSON.stringify(locator)}`);
  }
  return convert(locator.value);
}

export function describeLocator(locator) {
  return `${locator.strategy}=${locator.value}`;
}
