/// <reference types="cypress" />
import { uniqueEmail } from '../support/commands'

// =============================================================
// TC-E2E-05 - Cancel a PENDING reservation (F5)
// The reservation is created through the UI in the test's own setup, so the test
// does not rely on TC-E2E-04 having run.
// =============================================================
describe('TC-E2E-05 - Cancel reservation', () => {
  beforeEach(() => {
    cy.registerViaApi(uniqueEmail('cancel'))
    cy.selectTwoSlotsAndContinue()
    cy.contains('button', 'Confirm Booking').click()
    cy.location('pathname').should('eq', '/customer/reservations')
    cy.contains(/^pending$/i).should('be.visible')
  })

  it('05a. A customer cancels a PENDING reservation and its status becomes cancelled', () => {
    // The page uses window.confirm; accept it and check the wording of the question.
    cy.on('window:confirm', (text) => {
      expect(text).to.eq('Cancel this reservation?')
      return true
    })

    cy.get('[data-testid="cancel-reservation"]').click()

    cy.contains('Reservation cancelled').should('be.visible')
    cy.contains(/^cancelled$/i).should('be.visible')
    cy.get('[data-testid="cancel-reservation"]').should('not.exist') // button only exists for PENDING
  })
})
