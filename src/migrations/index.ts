import * as migration_20261218_104522_initial from './20261218_104522_initial';

export const migrations = [
  {
    up: migration_20261218_104522_initial.up,
    down: migration_20261218_104522_initial.down,
    name: '20261218_104522_initial'
  },
];
