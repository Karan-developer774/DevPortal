require('dotenv').config({ path: '.env.local' });

console.log('Testing basic connectivity...');
const https = require('https');

const options = {
  hostname: 'wixxuubimcazzlzsxbfl.supabase.co',
  port: 443,
  path: '/rest/v1/',
  method: 'GET',
  timeout: 5000
};

const req = https.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  console.log('✅ Connection successful');
});

req.on('error', (e) => {
  console.error('❌ Connection failed:', e.message);
});

req.on('timeout', () => {
  console.error('❌ Connection timeout');
  req.destroy();
});

req.end();
