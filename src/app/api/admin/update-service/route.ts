import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, createClient } from '@/lib/supabase/server';

export async function PUT(request: NextRequest) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (!profile || profile.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { serviceId, name, description, price, duration_days } = await request.json();

    const adminClient = await createAdminClient();

    const { data, error } = await adminClient.from('services').update({
        name,
        description: description || null,
        price: price ? parseFloat(price) : null,
        duration_days: duration_days ? parseInt(duration_days) : null,
    }).eq('id', serviceId).select().single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, service: data });
}
