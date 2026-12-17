import config from '../../config.js';
import { getStripe } from './client.js';
export default (rawBody, signature) => getStripe().webhooks.constructEvent(rawBody, signature, config.stripe.webhookSecret);
