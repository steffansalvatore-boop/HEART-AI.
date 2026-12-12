// Zjištění, zda byla testovací Stripe Checkout Session dokončena.
// NIKDY samo neodemyká Premium (to vyžaduje účty, webhooky a databázi).
import {ready} from './premium-checkout.js';
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','https://steffansalvatore-boop.github.io');
  res.setHeader('Vary','Origin');
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET')return res.status(405).json({error:'Použij GET.'});
  if(!ready())return res.status(503).json({error:'Stripe test není připojen.'});
  const id=typeof req.query?.id==='string'?req.query.id:'';
  if(!/^cs_test_[a-zA-Z0-9]{10,}$/.test(id))return res.status(400).json({error:'Neplatné ID testovací platby.'});
  try{
    const url='https://api.stripe.com/v1/checkout/sessions/'+encodeURIComponent(id);
    const x=await fetch(url,{
      headers:{Authorization:'Bearer '+process.env.STRIPE_TEST_SECRET_KEY},
      signal:AbortSignal.timeout(15000)
    });
    const data=await x.json().catch(()=>({}));
    if(!x.ok||data.livemode!==false)return res.status(404).json({error:'Testovací platba nebyla nalezena.'});
    return res.status(200).json({
      test:true,completed:data.status==='complete',
      paymentStatus:['paid','unpaid','no_payment_required'].includes(data.payment_status)?data.payment_status:'unknown',
      premiumEnabled:false,
      message:'Testovací platba není skutečné předplatné. Premium se neaktivuje.'
    });
  }catch(e){
    console.error('HEART AI test status check failed:',e?.name||'unknown');
    return res.status(502).json({error:'Testovací status nelze ověřit.'});
  }
}
