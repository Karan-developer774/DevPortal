require('dotenv').config({ path: '.env.local' });

console.log('Environment Variables:');
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY exists:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY length:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.length);
console.log('SUPABASE_SERVICE_ROLE_KEY exists:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);

// Show first 50 chars of keys for verification
if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.log('Anon Key starts with:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 50) + '...');
}
if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.log('Service Key starts with:', process.env.SUPABASE_SERVICE_ROLE_KEY.substring(0, 50) + '...');
}
