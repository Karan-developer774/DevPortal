const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    const parts = line.split('=');
    if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts.slice(1).join('=').trim();
        env[key] = value;
    }
});

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(url, key);

async function check() {
    try {
        const { data: profiles } = await supabase.from('profiles').select('id, email, role, full_name');
        console.log('--- ALL PROFILES ---');
        console.table(profiles);

        const { data: projects } = await supabase.from('projects').select('*').limit(1);
        console.log('--- PROJECT SAMPLE ---');
        console.log(projects ? projects[0] : 'No projects found');

        if (projects && projects.length > 0) {
            console.log('Keys in project object:', Object.keys(projects[0]));
        }
    } catch (e) {
        console.error(e);
    }
}

check();
