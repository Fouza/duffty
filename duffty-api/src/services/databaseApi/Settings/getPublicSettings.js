// Settings the shop needs. Never includes secrets.
import getSettings from './getSettings.js';

export default async function getPublicSettings() {
  const s = await getSettings();
  const { payments = {}, ...rest } = s;
  return {
    ...rest,
    payments: {
      stripeEnabled: !!payments.stripeEnabled && !!process.env.STRIPE_SECRET_KEY,
      bankTransferEnabled: !!payments.bankTransferEnabled,
    },
  };
}
