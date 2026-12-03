import { browser } from '@wdio/globals'

import AdminPage from 'page-objects/admin.page'
import FormComponent from 'components/form.component'
import LinkComponent from 'components/link.component'
import LoginStubPage from 'page-objects/login-stub.page'

/**
 * Helper to create a user. Contains no expectations.
 * @param {string} searchTerm
 * @returns {Promise<void>}
 */
export async function createUser(searchTerm) {
  await LoginStubPage.loginAsAdmin()

  await AdminPage.open('/users/create')

  // AAD user
  await FormComponent.inputLabel("AAD user's name or email").click()
  await browser.keys(searchTerm)
  await FormComponent.inputLabel(searchTerm).click()

  // GitHub user
  await FormComponent.inputLabel('GitHub username (optional)').click()
  await browser.keys(searchTerm)
  await FormComponent.inputLabel(searchTerm).click()

  // Add user to the pending list
  await FormComponent.submitButton('Add user').click()

  // Create user from summary
  await FormComponent.submitButton('Create').click()

  await LoginStubPage.logOut()
}

export async function deleteUser(username) {
  await LoginStubPage.loginAsAdmin()

  await AdminPage.open('/users')

  // Go to users page, then delete confirm page, then press delete
  await LinkComponent.link('app-entity-link', username).click()
  await LinkComponent.link('admin-delete-user', 'Delete user').click()
  await FormComponent.submitButton('Delete user').click()

  await LoginStubPage.logOut()
}
