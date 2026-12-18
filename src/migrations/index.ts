import * as migration_20261218_104522_initial from './20261218_104522_initial';
import * as migration_20261218_114438_blob_storage from './20261218_114438_blob_storage';

export const migrations = [
  {
    up: migration_20261218_104522_initial.up,
    down: migration_20261218_104522_initial.down,
    name: '20261218_104522_initial',
  },
  {
    up: migration_20261218_114438_blob_storage.up,
    down: migration_20261218_114438_blob_storage.down,
    name: '20261218_114438_blob_storage'
  },
];
