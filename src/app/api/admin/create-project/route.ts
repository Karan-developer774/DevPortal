import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (!profile || profile.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { title, description, client_id, service_id, status, start_date, end_date, employee_id } = await request.json();

    const adminClient = await createAdminClient();

    const { data: project, error: projectError } = await adminClient.from('projects').insert({
        title,
        description: description || null,
        client_id,
        service_id: service_id || null,
        status: status || 'pending',
        start_date: start_date || null,
        end_date: end_date || null,
    }).select().single();

    if (projectError) {
        return NextResponse.json({ error: projectError.message }, { status: 400 });
    }

    // Handle employee assignment
    if (employee_id) {
        const { error: assignmentError } = await adminClient.from('project_assignments').insert({
            project_id: project.id,
            employee_id: employee_id
        });

        if (assignmentError) {
            console.error('Failed to create project assignment:', assignmentError);
            // We don't fail the whole request, but log it
        }
    }

    return NextResponse.json({ success: true, project });
}
