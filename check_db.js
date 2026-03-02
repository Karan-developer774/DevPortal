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

if (!url || !key) {
    console.error('URL or Key missing');
    process.exit(1);
}

const supabase = createClient(url, key);

async function check() {
    console.log('Checking database...');

    const { data: roles } = await supabase.from('profiles').select('role');
    const roleCounts = {};
    roles?.forEach(p => {
        roleCounts[p.role] = (roleCounts[p.role] || 0) + 1;
    });
    console.log('Role counts:', roleCounts);

    const { data: projects } = await supabase.from('projects').select('id, title');
    console.log('Projects found:', projects?.length || 0);
    if (projects && projects.length > 0) {
        console.log('First project sample:', projects[0]);
    }

    const { data: columns } = await supabase.rpc('get_table_columns', { table_name: 'projects' });
    if (columns) console.log('Project columns:', columns);
    else {
        // Fallback: check if 'name' exists by trying a query
        const { error: nameErr } = await supabase.from('projects').select('name').limit(1);
        console.log('Does "name" column exist in projects?', !nameErr);
        const { error: titleErr } = await supabase.from('projects').select('title').limit(1);
        console.log('Does "title" column exist in projects?', !titleErr);
    }
}

check();
