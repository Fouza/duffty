import { settingsCollection } from '../../../models/index.js';
import defaultSettings from './defaultSettings.js';

// withSecrets: include server-only fields (Meta CAPI token)
export default async function getSettings({ withSecrets = false } = {}) {
  let q = settingsCollection.findById('main');
  if (withSecrets) q = q.select('+marketing.metaConversionsApiToken');
  let s = await q.lean();
  if (!s) {
    await settingsCollection.create(defaultSettings);
    s = await settingsCollection.findById('main').lean();
  }
  return s;
}
