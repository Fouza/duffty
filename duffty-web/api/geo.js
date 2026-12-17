// Vercel function: returns the visitor's country (used to choose the shop language)
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.status(200).json({ country: req.headers['x-vercel-ip-country'] || '' });
}
