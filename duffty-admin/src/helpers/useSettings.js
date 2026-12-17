// Loads the settings document and saves only the sections passed to save()
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchSettings, saveSettings } from '@api/admin.js';
import { notify } from '@store/notificationsSlice.js';

export default function useSettings() {
  const dispatch = useDispatch();
  const [s, setS] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { fetchSettings().then(setS); }, []);
  const save = async (sections) => {
    setSaving(true);
    try {
      const body = Object.fromEntries(sections.map((k) => [k, s[k]]));
      const r = await saveSettings(body);
      setS((cur) => ({ ...cur, ...r, system: cur.system, marketing: { ...r.marketing, metaConversionsApiToken: cur.marketing?.metaConversionsApiToken ? '••••••' : '' } }));
      dispatch(notify.toast('Saved – live in the shop within a minute'));
    } catch (e) { dispatch(notify.toast({ type: 'error', text: e.message })); }
    setSaving(false);
  };
  const set = (section, value) => setS((cur) => ({ ...cur, [section]: value }));
  const setIn = (section, key, value) => setS((cur) => ({ ...cur, [section]: { ...(cur[section] || {}), [key]: value } }));
  return { s, set, setIn, save, saving };
}
