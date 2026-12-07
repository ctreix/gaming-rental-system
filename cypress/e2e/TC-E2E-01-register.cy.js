/// <reference types="cypress" />
import { PASSWORD, uniqueEmail } from '../support/commands'

// =============================================================
// TC-E2E-01 - Register (A1)
// Traceability: TC-EP-01 (valid), TC-EP-07 (duplicate email), TC-EP-13 (email case)
// =============================================================
describe('TC-E2E-01 - Register', () => {
  beforeEach(() => {
    cy.clearCookies()
  })

  it('01a. A visitor registers with valid data and lands on the catalog', () => {
    const email = uniqueEmail('reg')
    cy.visit('/auth/register')
    cy.get('#register-name').type('E2E Tester')
    cy.get('#register-email').type(email)
    cy.get('#register-phone').type('081234567890')
    cy.get('#register-password').type(PASSWORD)
    cy.contains('button', 'Create Account').click()

    // Success has no message or toast; the observable result is the redirect plus the greeting.
    cy.location('pathname').should('eq', '/customer')
    cy.contains('Gaming Stations').should('be.visible')
    cy.contains(`Welcome back, ${email.split('@')[0]}`).should('be.visible')
  })

  it('01b. A visitor cannot register with an email that already exists', () => {
    const email = uniqueEmail('dup')
    cy.registerViaApi(email) // setup: first account
    cy.clearCookies() // back to a logged-out browser

    cy.visit('/auth/register')
    cy.get('#register-name').type('Second Account')
    cy.get('#register-email').type(email)
    cy.get('#register-password').type(PASSWORD)
    cy.contains('button', 'Create Account').click()

    cy.contains('An account with this email already exists').should('be.visible')
    cy.location('pathname').should('eq', '/auth/register')
  })

  // Expected result comes from the earlier black-box finding TC-EP-13: the same email in a
  // different letter case must be treated as a duplicate. If that incident is still open this
  // test FAILS on purpose; the failure is evidence of a SUT defect, not a script defect.
  it('01c. A visitor cannot register the same email written in another letter case', () => {
    const email = uniqueEmail('case')
    cy.registerViaApi(email)
    cy.clearCookies()

    cy.visit('/auth/register')
    cy.get('#register-name').type('Case Variant')
    cy.get('#register-email').type(email.toUpperCase())
    cy.get('#register-password').type(PASSWORD)
    cy.contains('button', 'Create Account').click()

    cy.contains('An account with this email already exists').should('be.visible')
  })
})
