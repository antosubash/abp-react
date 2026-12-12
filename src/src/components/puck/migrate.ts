import { migrate, type Data } from '@puckeditor/core'
import { config } from './config'

/**
 * Brings saved page data up to the format the installed Puck version reads, using Puck's own
 * `migrate()`. It converts older payloads, such as content in legacy DropZone `zones`, to
 * slots with the same name, and leaves data that is already current as it is.
 *
 * Pages are stored in the CMS as they were saved, so this runs every time a page is read,
 * both for rendering and for editing. If migration fails, the original data is returned so
 * the page still renders as before.
 */
export function migratePuckData<T>(data: T): T {
  if (!data || typeof data !== 'object') return data
  try {
    return migrate(data as unknown as Data, config) as unknown as T
  } catch (error) {
    console.warn('Puck data migration failed, using the data as saved:', error)
    return data
  }
}
