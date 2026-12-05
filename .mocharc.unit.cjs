// Fast tests of the framework itself: no Appium, no device. Safe for every CI run.
module.exports = {
  spec: ['tests/unit/**/*.test.js'],
  timeout: 10000,
  reporter: 'spec',
};
