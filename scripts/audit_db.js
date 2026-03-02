const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function check() {
    console.log('--- Database Audit ---');

    // 1. Check tables in publication
    const { data: pubTables, error: pubError } = await supabase.rpc('exec_sql', {
        sql: "SELECT tablename FROM pg_publication_tables WHERE pubname = 'supabase_realtime';"
    });
    if (pubError) {
        console.error('Error fetching publication tables:', pubError.message);
    } else {
        console.log('Tables in supabase_realtime:', pubTables ? pubTables.map(t => t.tablename) : 'None');
    }

    // 2. Check RLS policies for messages
    const { data: policies, error: polError } = await supabase.rpc('exec_sql', {
        sql: "SELECT policyname, cmd, qual, with_check FROM pg_policies WHERE tablename = 'messages';"
    });
    if (polError) {
        console.error('Error fetching policies:', polError.message);
    } else {
        console.log('RLS Policies for "messages":', policies);
    }

    // 3. Check columns for messages
    const { data: cols, error: colError } = await supabase.from('messages').select('*').limit(1);
    if (colError) {
        console.error('Error fetching columns:', colError.message);
    } else {
        console.log('Columns in "messages":', cols && cols.length > 0 ? Object.keys(cols[0]) : 'No data, but columns may exist');
    }
}

check();
