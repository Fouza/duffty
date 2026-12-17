import { settingsCollection } from '../../../models/index.js';
import getSettings from './getSettings.js';

// Updates only the given top-level sections ({ marketing: {...}, shipping: {...} })
export default async function updateSettings(patch) {
  await getSettings();
  const $set = {};
  for (const [section, value] of Object.entries(patch)) {
    if (['_id', 'createdAt', 'updatedAt', '__v'].includes(section)) continue;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const [k, v] of Object.entries(value)) $set[`${section}.${k}`] = v;
    } else $set[section] = value;
  }
  // An empty secret field means "keep the current value"
  if ($set['marketing.metaConversionsApiToken'] === '' || $set['marketing.metaConversionsApiToken'] === '••••••') delete $set['marketing.metaConversionsApiToken'];
  await settingsCollection.updateOne({ _id: 'main' }, { $set }, { runValidators: true });
  return getSettings();
}
