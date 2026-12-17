// Defaults used when the settings document doesn't exist yet
export default {
  _id: 'main',
  shipping: {
    freeShippingThreshold: 49,
    zones: [
      { name: 'Deutschland (DHL)', countries: ['DE'], price: 4.9, deliveryDays: '1-3' },
      { name: 'EU (DHL)', countries: ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'], price: 9.9, deliveryDays: '3-6' },
      { name: 'Schweiz (DHL)', countries: ['CH', 'LI'], price: 14.9, deliveryDays: '4-7', freeAbove: 99 },
    ],
  },
  tax: { rate: 19 },
  payments: { stripeEnabled: true, bankTransferEnabled: true, bankDetails: {} },
};
