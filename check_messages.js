const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env.local') });

async function checkMessages() {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY // Use service role to bypass RLS
    );

    console.log('Checking messages table with service role...');

    const { count, error: countError } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true });

    if (countError) {
        console.error('Error fetching count:', countError.message);
    } else {
        console.log('Total messages:', count);
    }

    const { data, error: dataError } = await supabase
        .from('messages')
        .select('*')
        .limit(5)
        .order('created_at', { ascending: false });

    if (dataError) {
        console.error('Error fetching data:', dataError.message);
    } else {
        console.log('Last 5 messages:', JSON.stringify(data, null, 2));
    }
}

checkMessages();
