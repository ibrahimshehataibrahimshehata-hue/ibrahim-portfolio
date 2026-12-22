import * as migration_20261218_104522_initial from './20261218_104522_initial';
import * as migration_20261218_114438_blob_storage from './20261218_114438_blob_storage';
import * as migration_20261218_130000_credentials from './20261218_130000_credentials';
import * as migration_20261218_140000_experience_dates from './20261218_140000_experience_dates';
import * as migration_20261221_081539_user_api_keys from './20261221_081539_user_api_keys';
import * as migration_20261222_060818_video_files from './20261222_060818_video_files';

export const migrations = [
  {
    up: migration_20261218_104522_initial.up,
    down: migration_20261218_104522_initial.down,
    name: '20261218_104522_initial',
  },
  {
    up: migration_20261218_114438_blob_storage.up,
    down: migration_20261218_114438_blob_storage.down,
    name: '20261218_114438_blob_storage',
  },
  {
    up: migration_20261218_130000_credentials.up,
    down: migration_20261218_130000_credentials.down,
    name: '20261218_130000_credentials',
  },
  {
    up: migration_20261218_140000_experience_dates.up,
    down: migration_20261218_140000_experience_dates.down,
    name: '20261218_140000_experience_dates',
  },
  {
    up: migration_20261221_081539_user_api_keys.up,
    down: migration_20261221_081539_user_api_keys.down,
    name: '20261221_081539_user_api_keys',
  },
  {
    up: migration_20261222_060818_video_files.up,
    down: migration_20261222_060818_video_files.down,
    name: '20261222_060818_video_files'
  },
];
