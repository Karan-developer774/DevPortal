require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('Testing authentication...');
console.log('URL:', supabaseUrl);
console.log('Anon Key length:', anonKey?.length);

const supabase = createClient(supabaseUrl, anonKey);

async function testAuth() {
  try {
    console.log('\n🔐 Testing login with admin@Karansoftware.com...');
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'admin@Karansoftware.com',
      password: 'Password@123',
    });

    if (error) {
      console.error('❌ Login failed:', error.message);
      console.error('Error code:', error.status);
      console.error('Full error:', error);
    } else {
      console.log('✅ Login successful!');
      console.log('User ID:', data.user?.id);
      console.log('Email:', data.user?.email);
    }
  } catch (err) {
    console.error('❌ Exception:', err.message);
  }
}

testAuth();
