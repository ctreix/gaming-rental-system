// Cypress configuration - Gaming Rental Reservation System (SUT)
// The suite runs against a production build served locally (next start) on an isolated SQLite file.
const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1440, // fixed size so the layout does not shift between machines
    viewportHeight: 900,
    defaultCommandTimeout: 8000,
    video: true,
    screenshotOnRunFailure: true,
    retries: { runMode: 0, openMode: 0 }, // no retries: a flaky test must be fixed, not rerun
  },
})
