// HEART AI — kontrola dostupnosti serverového AI modelu
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', 'https://steffansalvatore-boop.github.io');
  res.setHeader('Vary', 'Origin');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const ai = Boolean((process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN) && process.env.AI_GATEWAY_READY === 'true');
  return res.status(200).json({
    ai,
    model: ai ? (process.env.AI_MODEL || 'nvidia/nemotron-3.5-lightning-free') : null,
    note: ai ? 'AI model overen skutecnym testem a pripojen k HEART AI.' : 'AI model neni overeny. Vercel vyzaduje aktivaci fakturace i pro free AI kredit.'
  });
}
