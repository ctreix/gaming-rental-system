/// <reference types="cypress" />
import { uniqueEmail, UNIT_NAME } from '../support/commands'

// =============================================================
// TC-E2E-04 - Select slots, lock the unit and confirm a reservation (F2, F3, F4)
// A fresh account is used, so the history starts empty.
// Run from a clean database: a PENDING reservation blocks its slots for later runs.
// =============================================================
describe('TC-E2E-04 - Booking', () => {
  beforeEach(() => {
    cy.registerViaApi(uniqueEmail('book'))
  })

  it('04a. A customer books two consecutive hours and sees a PENDING reservation in the history', () => {
    cy.selectTwoSlotsAndContinue()

    // The summary shows the price before the customer commits: 2 h x Rp 25.000 = Rp 50.000.
    cy.contains(/50\.000/).should('be.visible')
    cy.contains('button', 'Confirm Booking').click()

    cy.location('pathname').should('eq', '/customer/reservations')
    cy.contains('Booking confirmed!').should('be.visible')
    cy.contains(UNIT_NAME).should('be.visible')
    cy.contains(/^pending$/i).should('be.visible') // DOM text is lower-case, CSS capitalises it
    cy.get('[data-testid="cancel-reservation"]').should('have.length', 1)
  })
})
