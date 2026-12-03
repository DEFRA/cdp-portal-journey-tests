import { browser, expect } from '@wdio/globals'

import BannerComponent from 'components/banner.component'
import PageHeadingComponent from 'components/page-heading.component'
import AdminPage from 'page-objects/admin.page'
import UsersPage from 'page-objects/users.page'
import FormComponent from 'components/form.component'
import LinkComponent from 'components/link.component'
import EntityTableComponent from 'components/entity-table.component'
import LoginStubPage from 'page-objects/login-stub.page'
import AdminTeamPage from 'page-objects/admin-team.page'
import SplitPaneComponent from 'components/split-pane.component.js'
import TabsComponent from 'components/tabs.component.js'

const mockUserName = 'A Stub'

async function onTheAdminUsersPage() {
  await expect(browser).toHaveTitle('Users | Core Delivery Platform - Portal')
  await expect(await AdminPage.navIsActive()).toBe(true)
  await expect(await UsersPage.subNavIsActive()).toBe(true)
  await expect(await PageHeadingComponent.title('Users')).toExist()
}

async function onTheAdminPlatformTeamPage() {
  await expect(browser).toHaveTitle(
    'Platform Team | Core Delivery Platform - Portal'
  )
  await expect(await AdminPage.navIsActive()).toBe(true)
  await expect(await AdminTeamPage.subNavIsActive()).toBe(true)
  await expect(await PageHeadingComponent.title('Platform')).toExist()
  await expect(await PageHeadingComponent.caption('Team')).toExist()
}

async function onTheCreateUsersPage() {
  await expect(browser).toHaveTitle(
    'Create users | Core Delivery Platform - Portal'
  )
  await expect(await AdminPage.navIsActive()).toBe(true)
  await expect(await UsersPage.subNavIsActive()).toBe(true)
  await expect(await PageHeadingComponent.title('Create users')).toExist()
}

async function onTheUsersPage(userName = mockUserName) {
  await expect(browser).toHaveTitle(
    `${userName} | Core Delivery Platform - Portal`
  )
  await expect(await AdminPage.navIsActive()).toBe(true)
  await expect(await UsersPage.subNavIsActive()).toBe(true)
  await expect(await PageHeadingComponent.caption('User')).toExist()
  await expect(await PageHeadingComponent.title(userName)).toExist()
}

describe('Admin Users', () => {
  describe('When logged in as admin', () => {
    before(async () => {
      await LoginStubPage.loginAsAdmin()
      await AdminPage.open('/users')
    })

    after(async () => {
      await LoginStubPage.logOut()
    })

    describe('When creating a new user', () => {
      it('Should be on the Admin Users list page', async () => {
        await onTheAdminUsersPage()
      })

      it('Should be able to go to the Create user flow', async () => {
        await PageHeadingComponent.cta('Create new users').click()

        await expect(browser).toHaveTitle(
          'Add a user | Core Delivery Platform - Portal'
        )
        await expect(await AdminPage.navIsActive()).toBe(true)
        await expect(await UsersPage.subNavIsActive()).toBe(true)
        await expect(await PageHeadingComponent.title('Add a user')).toExist()
      })

      it('Should be able to find DEFRA AAD user and GitHub user', async () => {
        await FormComponent.inputLabel("AAD user's name or email").click()
        await browser.keys('test')

        const aadUserSearchResult = FormComponent.inputLabel(
          'A Stub - a.stub@test.co'
        )

        await expect(aadUserSearchResult).toExist()
        await aadUserSearchResult.click()

        await FormComponent.inputLabel('GitHub username (optional)').click()
        await browser.keys('test')

        const githubSearchResult = FormComponent.inputLabel(
          '@cdp-test-441241 - Test Testing'
        )

        await expect(githubSearchResult).toExist()
        await githubSearchResult.click()

        await FormComponent.submitButton('Add user').click()
      })

      it('Should be on the Create users summary page', async () => {
        await onTheCreateUsersPage()
      })

      it('Should be able to select teams for all users', async () => {
        await LinkComponent.link('add-teams', 'Add teams').click()

        await expect(browser).toHaveTitle(
          'Add teams | Core Delivery Platform - Portal'
        )
        await expect(await PageHeadingComponent.title('Add teams')).toExist()

        await FormComponent.inputLabel('Search teams').click()
        await browser.keys('Platform')

        const platformTeam = FormComponent.inputLabel('Platform')

        await expect(platformTeam).toExist()
        await platformTeam.click()

        await FormComponent.submitButton('Save teams').click()

        await onTheCreateUsersPage()
      })

      it('Should show the selected user and team on the summary page', async () => {
        const summaryTables = await browser.$$('.govuk-table')

        await expect(summaryTables).toBeElementsArrayOfSize(2)

        const usersTableText = await summaryTables[0].getText()
        const teamsTableText = await summaryTables[1].getText()

        expect(usersTableText).toContain(mockUserName)
        expect(usersTableText).toContain('a.stub@test.co')
        expect(usersTableText).toContain('@cdp-test-441241')

        expect(teamsTableText).toContain('Platform')
      })

      it('Should create the user and add them to the selected team', async () => {
        await FormComponent.submitButton('Create').click()
      })

      it('Should be redirected to the Admin Users page', async () => {
        await onTheAdminUsersPage()

        await expect(EntityTableComponent.content('A Stub')).toExist()
        await expect(EntityTableComponent.content('a.stub@test.co')).toExist()
        await expect(EntityTableComponent.content('@cdp-test-441241')).toExist()
      })
    })

    describe('When viewing and removing a user from the Platform team', () => {
      it('Should be able to navigate to the Admin Teams page', async () => {
        await expect(await AdminPage.navIsActive()).toBe(true)
        await LinkComponent.link('app-subnav-link-teams', 'Teams').click()
      })

      it('Should be on the Admin Teams list page', async () => {
        await expect(browser).toHaveTitle(
          'Teams | Core Delivery Platform - Portal'
        )
        await expect(await AdminPage.navIsActive()).toBe(true)
        await expect(await AdminTeamPage.subNavIsActive()).toBe(true)
        await expect(await PageHeadingComponent.title('Teams')).toExist()

        await expect(EntityTableComponent.content('Platform')).toExist()
        await expect(EntityTableComponent.content('@cdp-platform')).toExist()
      })

      it("Should be able to go to the Platform Team's page", async () => {
        await LinkComponent.link('app-entity-link', 'Platform').click()
        await onTheAdminPlatformTeamPage()
      })

      it('Should already contain the user added during user creation', async () => {
        await expect(AdminTeamPage.teamMembers()).toHaveText(
          new RegExp(mockUserName, 'g')
        )
      })

      it('Clicking on the added user should go to the user details page, showing the team', async () => {
        await LinkComponent.link('app-link', mockUserName).click()

        await onTheUsersPage()

        await expect(LinkComponent.link('app-link', 'Platform')).toExist()
      })

      it('Clicking on the team should take you to the Team page', async () => {
        await LinkComponent.link('app-link', 'Platform').click()
        await onTheAdminPlatformTeamPage()
      })

      it('Should be able to remove the user from the team', async () => {
        await expect(AdminTeamPage.teamMembers()).toHaveText(
          new RegExp(mockUserName, 'g')
        )

        await AdminTeamPage.removeButton(mockUserName).click()
      })

      it('Should be on the confirm remove member page', async () => {
        await expect(browser).toHaveTitle(
          'Remove Team Member | Core Delivery Platform - Portal'
        )
        await expect(await AdminPage.navIsActive()).toBe(true)
        await expect(await AdminTeamPage.subNavIsActive()).toBe(true)
        await expect(
          PageHeadingComponent.caption('Remove Member from Team')
        ).toExist()
        await expect(await PageHeadingComponent.title('Platform')).toExist()

        await FormComponent.submitButton('Remove team member').click()
      })

      it('Member should have been removed', async () => {
        await onTheAdminPlatformTeamPage()

        await expect(
          BannerComponent.content('Member removed from team')
        ).toExist()

        await expect(AdminTeamPage.teamMembers()).not.toHaveText(
          new RegExp(mockUserName, 'g')
        )
      })
    })

    describe('When deleting a user', () => {
      it('Should be able to go to the Admin Users page', async () => {
        await LinkComponent.link('app-subnav-link-users', 'Users').click()
        await onTheAdminUsersPage()
      })

      it('Should be able to go to the User page', async () => {
        await LinkComponent.link('app-entity-link', mockUserName).click()
        await onTheUsersPage()
      })

      it('Should be able to go to the Delete user flow', async () => {
        await LinkComponent.link('admin-delete-user', 'Delete user').click()

        await expect(browser).toHaveTitle(
          'Confirm User Deletion | Core Delivery Platform - Portal'
        )
        await expect(await AdminPage.navIsActive()).toBe(true)
        await expect(await UsersPage.subNavIsActive()).toBe(true)
        await expect(
          await PageHeadingComponent.caption('Delete User')
        ).toExist()
        await expect(await PageHeadingComponent.title(mockUserName)).toExist()
      })

      it('Should be able to Delete the user', async () => {
        await FormComponent.submitButton('Delete user').click()
      })

      it('Should be on the Admin Users list page', async () => {
        await onTheAdminUsersPage()
      })

      it('Should not have deleted the user', async () => {
        await expect(EntityTableComponent.content('A Stub')).not.toExist()
        await expect(
          EntityTableComponent.content('a.stub@test.co')
        ).not.toExist()
        await expect(
          EntityTableComponent.content('@cdp-test-441241')
        ).not.toExist()
      })
    })

    describe('When using testAsTenant permission to temporarily drop admin addPermissionToTeam', () => {
      it('Should be able to select the testAsTenant permission and assign to admin user', async () => {
        await LoginStubPage.loginAsAdmin()

        await AdminPage.open()
        await SplitPaneComponent.subNavItem('permissions').click()
        await EntityTableComponent.entityLink('testAsTenant').click()

        // Add permission to team
        await LinkComponent.link(
          'add-permission',
          'Add permission to a user'
        ).click()

        await FormComponent.inputLabel('Search for a User').click()
        await browser.keys('Admin')
        await $('label=Admin User').click()

        await FormComponent.submitButton('Add permission').click()
      })

      it('Should be on the Forbidden 403 page', async () => {
        await expect(PageHeadingComponent.title('403')).toExist()
        await expect(PageHeadingComponent.caption('Error')).toExist()
      })

      it('Should be able to see Exit Test as Tenant Mode link and check tenant service tabs', async () => {
        await expect(
          LinkComponent.link('nav-admin', 'Exit Test as Tenant Mode')
        ).toExist()

        await LinkComponent.link('nav-services', 'Services').click()

        const allServicesTab = await TabsComponent.tab('All Services')
        await expect(allServicesTab).toExist()
        await allServicesTab.click()

        await LinkComponent.link('app-link', 'tenant-backend').click()

        await expect(TabsComponent.activeTab()).toHaveText('About')
        await expect(TabsComponent.tab('Automations')).not.toExist()
        await expect(TabsComponent.tab('Proxy')).toExist()
        await expect(TabsComponent.tab('Resources')).toExist()
        await expect(TabsComponent.tab('Secrets')).not.toExist()
        await expect(TabsComponent.tab('Terminal')).not.toExist()
      })

      it('Should be able to exit Test as Tenant Mode', async () => {
        await LinkComponent.link(
          'nav-admin',
          'Exit Test as Tenant Mode'
        ).click()

        await expect(LinkComponent.link('nav-admin', 'Admin')).toExist()
      })

      it('Remove permission and see it is not listed on users page', async () => {
        await LoginStubPage.loginAsAdmin()
        await AdminPage.open()
        await LinkComponent.link('app-subnav-link-users', 'Users').click()
        await onTheAdminUsersPage()

        await LinkComponent.link('app-entity-link', 'Admin User').click()
        await onTheUsersPage('Admin User')

        await expect(LinkComponent.link('app-link', 'externalTest')).toExist()

        await expect(
          LinkComponent.link('app-link', 'testAsTenant')
        ).not.toExist()
      })
    })
  })
})
