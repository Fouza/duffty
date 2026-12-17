// Sends an email through SMTP. Without SMTP settings, the email is printed in the console (dev).
import nodemailer from 'nodemailer';
import config from '../../config.js';

let transport;
function getTransport() {
  if (!config.mail.host) return null;
  transport ??= nodemailer.createTransport({
    host: config.mail.host, port: config.mail.port, secure: config.mail.port === 465,
    auth: config.mail.user ? { user: config.mail.user, pass: config.mail.pass } : undefined,
  });
  return transport;
}

export default async function sendMail({ to, subject, html, replyTo }) {
  const t = getTransport();
  if (!t) {
    if (process.env.NODE_ENV !== 'test') console.log(`[mail:dev] to=${to} subject="${subject}"`);
    return { skipped: true };
  }
  try {
    return await t.sendMail({ from: config.mail.from, to, subject, html, replyTo });
  } catch (err) {
    console.error('[mail] failed', err.message);
    return { error: err.message };
  }
}
