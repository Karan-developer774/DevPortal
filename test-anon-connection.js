require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('Testing with anon key...');
console.log('URL:', supabaseUrl);

const supabase = createClient(supabaseUrl, anonKey);

async function testAnonConnection() {
  try {
    // Test basic connection
    const { data, error } = await supabase.from('profiles').select('count').limit(1);
    
    if (error) {
      console.error('Anon connection failed:', error.message);
      return false;
    }
    
    console.log('✅ Anon connection successful!');
    console.log('Data:', data);
    return true;
  } catch (err) {
    console.error('❌ Anon connection error:', err.message);
    return false;
  }
}

testAnonConnection();
