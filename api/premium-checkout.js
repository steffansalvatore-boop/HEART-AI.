// HEART AI Premium: POUZE Stripe TEST mód. Nepřijímá skutečné platby.
const FRONTEND = 'https://steffansalvatore-boop.github.io/HEART-AI.';
const ORIGIN = 'https://steffansalvatore-boop.github.io';
const recent = new Map();

function allowBrowser(req, res) {
  const origin = String(req.headers?.origin || '');
  const own = process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : '';
  if (origin && origin !== ORIGIN && origin !== own) return false;
  res.setHeader('Access-Control-Allow-Origin', origin || ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');
  return true;
}
export function ready() {
  return process.env.STRIPE_TEST_CHECKOUT_ENABLED === 'true'
    && /^sk_test_[A-Za-z0-9]+$/.test(process.env.STRIPE_TEST_SECRET_KEY || '')
    && /^price_[A-Za-z0-9]+$/.test(process.env.STRIPE_TEST_PRICE_ID || '');
}
function limited(req) {
  const ip = String(req.headers?.['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const now = Date.now();
  if (recent.size > 2000) for (const [k,v] of recent) if (now-v.at > 60000) recent.delete(k);
  const old = recent.get(ip);
  if (!old || now-old.at > 60000) {recent.set(ip, {at:now, count:1});return false;}
  old.count++;
  return old.count > 3;
}
export default async function handler(req,res) {
  if (!allowBrowser(req,res)) return res.status(403).json({error:'Nepovolený původ.'});
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({error:'Použij POST.'});
  if (!ready()) return res.status(503).json({error:'Testovací platby zatím nejsou připojené. Nikdo nic neplatí.'});
  if (limited(req)) return res.status(429).json({error:'Příliš mnoho testovacích pokusů. Zkus to později.'});
  try {
    const body = new URLSearchParams({
      mode:'subscription',
      'line_items[0][price]':process.env.STRIPE_TEST_PRICE_ID,
      'line_items[0][quantity]':'1',
      success_url:FRONTEND+'/premium.html?checkout=success&session_id={CHECKOUT_SESSION_ID}',
      cancel_url:FRONTEND+'/premium.html?checkout=cancel',
      'payment_method_types[0]':'card'
    });
    const stripe = await fetch('https://api.stripe.com/v1/checkout/sessions',{
      method:'POST',
      headers:{'Authorization':'Bearer '+process.env.STRIPE_TEST_SECRET_KEY,
        'Content-Type':'application/x-www-form-urlencoded'},
      body,
      signal:AbortSignal.timeout(15000)
    });
    const session = await stripe.json().catch(()=>({}));
    if (!stripe.ok || typeof session.url !== 'string'
      || !session.url.startsWith('https://checkout.stripe.com/')) {
      console.error('HEART AI test checkout failed:',stripe.status,
        String(session.error?.code || session.error?.type || 'unknown').slice(0,80));
      return res.status(502).json({error:'Stripe testovací platbu nyní nelze otevřít.'});
    }
    return res.status(200).json({test:true,url:session.url});
  } catch(e) {
    console.error('HEART AI Stripe test checkout error:',e?.name || 'unknown');
    return res.status(502).json({error:'Testovací platební server neodpovídá.'});
  }
}
