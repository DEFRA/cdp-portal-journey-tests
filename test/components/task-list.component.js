import { $ } from '@wdio/globals'

/**
 * govukTaskList helper component
 */
class TaskListComponent {
  linkInItem(itemContent, linkText) {
    return $(`.govuk-task-list__item*=${itemContent}`).$(`a*=${linkText}`)
  }
}

export default new TaskListComponent()
