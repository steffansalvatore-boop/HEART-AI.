// Veřejný stav výhradně TESTOVACÍHO Stripe checkoutu. Nevrací tajné údaje.
import {ready} from './premium-checkout.js';
export default function handler(req,res) {
  res.setHeader('Access-Control-Allow-Origin','https://steffansalvatore-boop.github.io');
  res.setHeader('Vary','Origin');
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET')return res.status(405).json({error:'Použij GET.'});
  return res.status(200).json({testMode:true,checkoutReady:ready(),livePayments:false,premiumAccessActive:false});
}
