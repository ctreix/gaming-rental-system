// Shared helpers for the TC-E2E suite. Every spec creates its own data so no test
// depends on another test having run first (isolation principle, Module 5 Table 2.1).

export const PASSWORD = 'Passw0rdOK' // satisfies: 8-72 chars, one letter, one digit
export const UNIT_NAME = 'PS5 Station 01' // seeded unit, Rp 25.000 per hour
export const SLOT_LABEL = /^\d{1,2}:00$/ // slot buttons read "8:00", "9:00", ... (no leading zero)

export const uniqueEmail = (prefix = 'e2e') =>
  `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e4)}@example.com`

// Tomorrow as YYYY-MM-DD in the browser's local time. Today is avoided because the server
// hides slots that have already started, which would make the test depend on the clock.
export const tomorrowYmd = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Test data setup through the API (not part of the scenario under test).
// The register endpoint also sets the session cookie, so the browser is logged in afterwards.
Cypress.Commands.add('registerViaApi', (email, password = PASSWORD) => {
  cy.request({
    method: 'POST',
    url: '/api/auth/register',
    body: { full_name: 'E2E Tester', email, password },
  }).its('status').should('eq', 200)
})

// Drives the booking UI up to the confirm step: catalog -> Book Now -> date -> two slots -> Continue.
Cypress.Commands.add('selectTwoSlotsAndContinue', () => {
  cy.visit('/customer')
  cy.contains('.glow-border', UNIT_NAME).within(() => {
    cy.contains('a', 'Book Now').click()
  })
  cy.location('pathname').should('match', /^\/customer\/book\/.+/)

  // The page keeps showing the previous date's slots until the availability request for the new
  // date returns. Clicking before that mixes slots from two different days, which are not
  // consecutive, so "Continue" stays disabled (seen as a flaky failure in the first run).
  // The wait is registered BEFORE typing so the request cannot be missed.
  const day = tomorrowYmd()
  cy.intercept({
    method: 'GET',
    pathname: '/api/units/*/availability',
    query: { date: day },
  }).as('availabilityForDay')
  cy.get('input[type="date"]').type(day)
  cy.get('input[type="date"]').should('have.value', day)
  cy.wait('@availabilityForDay')
  // Let React commit the new slot list (two animation frames) before the first click.
  cy.window().then(
    (win) =>
      new Cypress.Promise((resolve) =>
        win.requestAnimationFrame(() => win.requestAnimationFrame(resolve))
      )
  )

  // Slot buttons have no id or test id, so they are matched by their "H:00" label.
  // The first two available slots are used: they are always consecutive on a clean database.
  const isSlot = (_, el) => SLOT_LABEL.test(el.textContent.trim())
  cy.get('button').filter(isSlot).should('have.length.gte', 2)
  cy.get('button').filter(isSlot).eq(0).click()
  cy.get('button').filter(isSlot).eq(1).click()
  cy.contains('Available Slots (2 selected)').should('be.visible')

  cy.contains('button', 'Continue').should('not.be.disabled').click()
  cy.contains('Booking Summary').should('be.visible')
})
