// HEART AI — kontrola dostupnosti serverového AI modelu
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', 'https://steffansalvatore-boop.github.io');
  res.setHeader('Vary', 'Origin');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const ai = Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN);
  return res.status(200).json({
    ai,
    model: ai ? (process.env.AI_MODEL || 'nvidia/nemotron-3.5-lightning-free') : null,
    note: ai ? 'Model je nakonfigurovan, je treba otestovat odpoved.' : 'Na serveru zatim neni povolene AI Gateway prihlaseni.'
  });
}
