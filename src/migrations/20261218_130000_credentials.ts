import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { applyCredentialUpdates } from '../scripts/credentials-update'

/** Content update: certificate details from the owner's documents (see credentials-update.ts). */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await applyCredentialUpdates(payload, req)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content changes are not rolled back automatically; edit them in the admin if needed.
}
