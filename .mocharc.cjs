// E2E config (needs Appium + device). Unit tests use .mocharc.unit.cjs.
module.exports = {
  require: ['src/support/mocha/rootHooks.js'],
  spec: ['tests/specs/**/*.spec.js'],
  timeout: 180000,
  retries: Number(process.env.MOCHA_RETRIES || 0),
  reporter: 'mochawesome',
  'reporter-option': [
    'reportDir=reports/mochawesome',
    'reportFilename=[status]_[datetime]-report',
    'timestamp=yyyy-mm-dd_HH-MM-ss',
    'json=true',
    'html=true',
  ],
};
