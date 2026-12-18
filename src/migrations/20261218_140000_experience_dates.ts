import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { applyExperienceDateUpdates } from '../scripts/experience-dates-update'

/** Content update: experience dates and employers checked against the reference letters. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await applyExperienceDateUpdates(payload, req)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content changes are not rolled back automatically; edit them in the admin if needed.
}
