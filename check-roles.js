require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function checkRoles() {
  try {
    console.log('🔍 Checking user roles in profiles table...\n');
    
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('email, full_name, role, id')
      .order('email');

    if (error) {
      console.error('❌ Error fetching profiles:', error.message);
      return;
    }

    console.log('Current Profiles:');
    console.log('─────────────────────────────────────────');
    profiles.forEach(profile => {
      console.log(`${profile.email.padEnd(30)} | ${profile.full_name.padEnd(15)} | ${profile.role.padEnd(10)} | ${profile.id.substring(0, 8)}...`);
    });
    console.log('─────────────────────────────────────────');

    console.log('\n🔍 Checking auth users...');
    const { data: users } = await supabase.auth.admin.listUsers();
    
    if (users?.users) {
      console.log('Auth Users:');
      console.log('─────────────────────────────────────────');
      users.users.forEach(user => {
        console.log(`${user.email.padEnd(30)} | ${user.user_metadata?.full_name || 'N/A'.padEnd(15)} | ${user.id.substring(0, 8)}... | ${user.confirmed_at ? 'Confirmed' : 'Not Confirmed'}`);
      });
      console.log('─────────────────────────────────────────');
    }

  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

checkRoles();
