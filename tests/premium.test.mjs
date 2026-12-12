import test from 'node:test';
import assert from 'node:assert/strict';
import checkout, {ready} from '../api/premium-checkout.js';
import config from '../api/premium-config.js';
import session from '../api/premium-session.js';

const FRONTEND='https://steffansalvatore-boop.github.io';
function res(){
  return {
    code:200, headers:{}, body:null,
    setHeader(k,v){this.headers[k]=v;return this;},
    status(c){this.code=c;return this;},
    json(x){this.body=x;return this;},
    end(){return this;}
  };
}
function req(method='POST',origin=FRONTEND,extra={}){
  return {method,headers:{origin,'x-forwarded-for':'10.0.0.250'},...extra};
}
function unset(){
  delete process.env.STRIPE_TEST_CHECKOUT_ENABLED;
  delete process.env.STRIPE_TEST_SECRET_KEY;
  delete process.env.STRIPE_TEST_PRICE_ID;
}
function sandbox(){
  process.env.STRIPE_TEST_CHECKOUT_ENABLED='true';
  process.env.STRIPE_TEST_SECRET_KEY='sk_test_mock1234';
  process.env.STRIPE_TEST_PRICE_ID='price_mock1234';
}
test('Real payments cannot be enabled by mistake',async()=>{
  unset();assert.equal(ready(),false);
  let r=res();await checkout(req(),r);assert.equal(r.code,503);
  assert.match(r.body.error,/testovací/i);
  process.env.STRIPE_TEST_CHECKOUT_ENABLED='true';
  process.env.STRIPE_TEST_SECRET_KEY='sk_live_notallowed';
  process.env.STRIPE_TEST_PRICE_ID='price_fake1234';
  assert.equal(ready(),false);
  unset();
});
test('CORS rejects unrelated websites before payment creation',async()=>{
  sandbox();
  const r=res();await checkout(req('POST','https://evil.example'),r);
  assert.equal(r.code,403);assert.equal(r.body.error,'Nepovolený původ.');
  unset();
});
test('Stripe sandbox session uses fixed test price and safe return URLs',async()=>{
  sandbox();
  const prev=globalThis.fetch;
  globalThis.fetch=async (url,options)=>{
    assert.equal(url,'https://api.stripe.com/v1/checkout/sessions');
    assert.equal(options.headers.Authorization,'Bearer sk_test_mock1234');
    const p=new URLSearchParams(options.body);
    assert.equal(p.get('mode'),'subscription');
    assert.equal(p.get('line_items[0][price]'),'price_mock1234');
    assert.match(p.get('success_url'),/^https:\/\/steffansalvatore-boop\.github\.io\/HEART-AI\.\//);
    return {ok:true,status:200,json:async()=>({url:'https://checkout.stripe.com/c/pay/cs_test_123456789012'})};
  };
  try{const r=res();await checkout(req(),r);assert.equal(r.code,200);assert.equal(r.body.test,true);assert.match(r.body.url,/^https:\/\/checkout\.stripe\.com\//);}finally{globalThis.fetch=prev;unset()}
});
test('Public config never claims premium or live payments are active',()=>{
  unset();const r=res();config(req('GET'),r);
  assert.equal(r.code,200);
  assert.deepEqual(r.body,{testMode:true,checkoutReady:false,livePayments:false,premiumAccessActive:false});
});
test('Stripe test checkout status is read-only and never unlocks premium',async()=>{
  sandbox();const prior=globalThis.fetch;
  globalThis.fetch=async (url,opts)=>{
    assert.match(url,/^https:\/\/api\.stripe\.com\/v1\/checkout\/sessions\/cs_test_/);
    assert.equal(opts.headers.Authorization,'Bearer sk_test_mock1234');
    return {ok:true,json:async()=>({livemode:false,status:'complete',payment_status:'paid',customer_email:'PRIVATE',subscription:'sub_test'})};
  };
  try{
    const r=res();await session(req('GET',FRONTEND,{query:{id:'cs_test_123456789012345'}}),r);
    assert.equal(r.code,200);assert.equal(r.body.test,true);assert.equal(r.body.completed,true);
    assert.equal(r.body.premiumEnabled,false);
    assert.equal(JSON.stringify(r.body).includes('PRIVATE'),false);
  }finally{globalThis.fetch=prior;unset()}
});
test('Invalid session id is denied',async()=>{
  sandbox();const r=res();
  await session(req('GET',FRONTEND,{query:{id:'cs_live_hacked'}}),r);
  assert.equal(r.code,400);unset();
});
