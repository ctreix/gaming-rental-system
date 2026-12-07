/// <reference types="cypress" />
import { uniqueEmail } from '../support/commands'

// =============================================================
// TC-E2E-03 - Catalog filter by type (F1)
// Depends on the seeded units: 3 PC, 3 PS5, 2 VIP.
// =============================================================
describe('TC-E2E-03 - Catalog filter', () => {
  beforeEach(() => {
    cy.registerViaApi(uniqueEmail('cat')) // also logs the browser in
  })

  it('03a. A customer filters the catalog by PS5 and sees only PS5 stations', () => {
    cy.visit('/customer')
    cy.contains('Gaming Stations').should('be.visible')

    cy.contains('[role="tab"]', 'PS5').click()
    cy.contains('[role="tab"]', 'PS5').should('have.attr', 'data-state', 'active')

    cy.contains('PS5 Station 01').should('be.visible')
    cy.contains('PS5 Station 02').should('be.visible')
    cy.contains('PS5 Station 03').should('be.visible')
    cy.get('a[href^="/customer/book/"]').should('have.length', 3)
    cy.contains('Gaming PC 01').should('not.exist')
    cy.contains('VIP Room A').should('not.exist')
  })
})
