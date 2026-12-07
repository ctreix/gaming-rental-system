/// <reference types="cypress" />
import { PASSWORD, uniqueEmail } from '../support/commands'

// =============================================================
// TC-E2E-02 - Login (A2): one positive path, two negative paths
// =============================================================
describe('TC-E2E-02 - Login', () => {
  let email

  before(() => {
    email = uniqueEmail('login')
    cy.registerViaApi(email) // controlled account used by the tests below
  })

  beforeEach(() => {
    cy.clearCookies() // every test starts logged out
  })

  it('02a. A registered customer signs in with valid credentials and lands on the catalog', () => {
    cy.visit('/auth/login')
    cy.get('#login-email').type(email)
    cy.get('#login-password').type(PASSWORD)
    cy.contains('button', 'Sign In').click()

    cy.location('pathname').should('eq', '/customer')
    cy.contains('Gaming Stations').should('be.visible')
    cy.contains('button', 'Logout').should('be.visible')
  })

  it('02b. A registered customer signs in with a wrong password and sees an error', () => {
    cy.visit('/auth/login')
    cy.get('#login-email').type(email)
    cy.get('#login-password').type('WrongPass99')
    cy.contains('button', 'Sign In').click()

    // The API uses one message for unknown email and wrong password on purpose.
    cy.contains('Invalid email or password').should('be.visible')
    cy.location('pathname').should('eq', '/auth/login')
  })

  it('02c. A visitor without a session who opens the catalog is sent to the login page', () => {
    cy.visit('/customer') // middleware redirects before any React page renders
    cy.location('pathname').should('eq', '/auth/login')
  })
})
