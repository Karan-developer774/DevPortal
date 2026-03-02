const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Basic .env.local parser
const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) env[key.trim()] = value.trim();
});

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
    console.error('URL or Key missing in .env.local');
    process.exit(1);
}

const supabase = createClient(url, key);

async function diagnose() {
    console.log('--- DIAGNOSIS START ---');

    const { data: profiles, error: pErr } = await supabase.from('profiles').select('*');
    if (pErr) console.error('Profile Error:', pErr);
    else {
        console.log('--- PROFILES ---');
        console.table(profiles?.map(p => ({ id: p.id, email: p.email, role: p.role, name: p.full_name })));
    }

    const { data: projects, error: projErr } = await supabase.from('projects').select('*');
    if (projErr) console.error('Project Error:', projErr);
    else {
        console.log('\n--- PROJECTS ---');
        console.table(projects);
    }
}

diagnose();
