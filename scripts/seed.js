/**
 * Run this script to seed test users in your Supabase project.
 * Usage: node scripts/seed.js
 * 
 * Requires environment variables:
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

require('dotenv').config({ path: '.env.local' });

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const USERS = [
  { email: 'admin@Karansoftware.com', full_name: 'Karan Admin', role: 'admin' },
  { email: 'employee@Karansoftware.com', full_name: 'Sam Employee', role: 'employee' },
  { email: 'client@Karansoftware.com', full_name: 'Alex Client', role: 'client' },
];

const PASSWORD = 'Password@123';

async function seed() {
  console.log('🌱 Seeding users...\n');

  for (const user of USERS) {
    // Check if user already exists
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', user.email)
      .single();

    if (existing) {
      console.log(`⏭️  ${user.role}: ${user.email} already exists`);
      continue;
    }

    // Create auth user
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: user.email,
      password: PASSWORD,
      email_confirm: true,
    });

    if (authError) {
      console.error(`❌ Failed to create ${user.role}: ${authError.message}`);
      continue;
    }

    // Create profile
    const { error: profileError } = await supabase.from('profiles').insert({
      id: authUser.user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    });

    if (profileError) {
      console.error(`❌ Failed to create profile for ${user.email}: ${profileError.message}`);
    } else {
      console.log(`✅ Created ${user.role}: ${user.email}`);
    }
  }

  // Seed sample services
  const services = [
    { name: 'Web Development', description: 'Full-stack web application development', price: 5000, duration_days: 30 },
    { name: 'Mobile App', description: 'iOS and Android mobile application development', price: 8000, duration_days: 60 },
    { name: 'UI/UX Design', description: 'User interface and experience design', price: 2500, duration_days: 14 },
    { name: 'SEO Optimization', description: 'Search engine optimization and marketing', price: 1200, duration_days: 30 },
    { name: 'Cloud DevOps', description: 'Cloud infrastructure setup and CI/CD pipelines', price: 3000, duration_days: 20 },
  ];

  const { data: existingServices } = await supabase.from('services').select('name');
  const existingNames = new Set(existingServices?.map(s => s.name));

  for (const service of services) {
    if (!existingNames.has(service.name)) {
      const { error } = await supabase.from('services').insert(service);
      if (error) console.error(`❌ Failed to create service ${service.name}: ${error.message}`);
      else console.log(`✅ Created service: ${service.name}`);
    } else {
      console.log(`⏭️  Service: ${service.name} already exists`);
    }
  }

  console.log('\n✨ Seeding complete!');
  console.log('\nTest Credentials:');
  console.log('─────────────────────────────────────────');
  USERS.forEach(u => console.log(`${u.role.padEnd(10)} │ ${u.email.padEnd(35)} │ ${PASSWORD}`));
  console.log('─────────────────────────────────────────');
}

seed().catch(console.error);