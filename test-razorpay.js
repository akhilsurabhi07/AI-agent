// Quick Razorpay key test
const Razorpay = require('razorpay');
require('dotenv').config({ path: '.env.local' });

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

console.log('Key ID prefix:', keyId ? keyId.slice(0, 12) : 'MISSING');
console.log('Key Secret set:', keySecret ? 'YES (' + keySecret.length + ' chars)' : 'NO');
console.log('Is test key:', keyId && keyId.startsWith('rzp_test_') ? 'YES (test mode)' : 'NO (live mode or missing)');

const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });

rzp.orders.create({
  amount: 7900,
  currency: 'INR',
  receipt: 'test_' + Date.now(),
  notes: { userId: 'test-user', plan: 'pro' }
}).then(function(order) {
  console.log('\n✅ SUCCESS! Order created:');
  console.log('  orderId:', order.id);
  console.log('  amount:', order.amount, 'paise');
  console.log('  status:', order.status);
}).catch(function(err) {
  console.log('\n❌ FAILED:');
  console.log('  type:', typeof err);
  try {
    console.log('  full error:', JSON.stringify(err, null, 2));
  } catch(e) {
    console.log('  raw error:', err);
  }
});
