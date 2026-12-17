// One settings document for the whole shop, edited in the back office.
import mongoose from 'mongoose';
import { localized } from './localized.js';

const settingsSchema = new mongoose.Schema({
  _id: { type: String, default: 'main' },
  store: {
    name: { type: String, default: 'Duffty Parfums' },
    email: String,           // public support email
    phone: String,
    whatsapp: String,        // number in international format, shows the WhatsApp button
    orderNotificationEmail: String, // receives "new order" emails
    companyName: String, street: String, zip: String, city: String, country: { type: String, default: 'Deutschland' },
    managingDirector: String, registerCourt: String, registerNumber: String, vatId: String,
  },
  announcements: [localized],          // rotating top bar messages
  hero: [{
    image: String, mobileImage: String,
    eyebrow: localized, title: localized, subtitle: localized, ctaLabel: localized, ctaLink: String,
    _id: false,
  }],
  benefits: [{ icon: String, title: localized, text: localized, _id: false }],  // strip under the hero
  values: [{ icon: String, title: localized, text: localized, _id: false }],    // strip under "Notre univers"
  universe: { image: String, eyebrow: localized, title: localized, text: localized, ctaLabel: localized, ctaLink: String },
  newsletter: {
    title: localized, text: localized, image: String,
    popupEnabled: { type: Boolean, default: true },
    popupDelaySeconds: { type: Number, default: 12 },
    welcomeCouponCode: String,  // sent after confirmation
    welcomeOffer: localized,    // e.g. "10 % auf deine erste Bestellung"
  },
  faq: [{ question: localized, answer: localized, _id: false }],
  shipping: {
    freeShippingThreshold: { type: Number, default: 49 },
    zones: [{
      name: String, countries: [String], price: Number, deliveryDays: String, freeAbove: Number, _id: false,
    }],
  },
  tax: { rate: { type: Number, default: 19 } }, // prices include VAT
  payments: {
    stripeEnabled: { type: Boolean, default: true },
    bankTransferEnabled: { type: Boolean, default: true },
    bankDetails: { accountHolder: String, iban: String, bic: String, bankName: String },
  },
  marketing: {
    facebookPixelId: String,
    metaConversionsApiToken: { type: String, select: false }, // server-side Purchase events (secret)
    metaTestEventCode: String,
    facebookDomainVerification: String,
    ga4MeasurementId: String,     // G-XXXX
    gtmContainerId: String,       // GTM-XXXX
    googleAdsId: String,          // AW-XXXX
    googleAdsConversionLabel: String,
    googleSiteVerification: String,
    tiktokPixelId: String,
    pinterestTagId: String,
    snapPixelId: String,
    microsoftClarityId: String,
    customHeadHtml: String,       // anything else (loaded only after marketing consent)
  },
  social: { instagram: String, facebook: String, tiktok: String, youtube: String, pinterest: String, x: String },
  seo: { defaultTitle: localized, defaultDescription: localized, ogImage: String },
  trustpilotUrl: String,
}, { timestamps: true, minimize: false });
export default settingsSchema;
