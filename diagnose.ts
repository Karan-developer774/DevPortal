import { createAdminClient } from './src/lib/supabase/server';

async function diagnose() {
    const supabase = await createAdminClient();

    const { data: profiles } = await supabase.from('profiles').select('*');
    console.log('--- PROFILES ---');
    console.table(profiles?.map(p => ({ id: p.id, email: p.email, role: p.role, name: p.full_name })));

    const { data: projects } = await supabase.from('projects').select('*');
    console.log('\n--- PROJECTS ---');
    console.table(projects);

    const { data: services } = await supabase.from('services').select('*');
    console.log('\n--- SERVICES ---');
    console.table(services);
}

diagnose();
