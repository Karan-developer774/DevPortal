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

    const { projectId, title, description, client_id, service_id, status, start_date, end_date, employee_id } = await request.json();

    const adminClient = await createAdminClient();

    const { data: project, error: projectError } = await adminClient.from('projects').update({
        title,
        description: description || null,
        client_id,
        service_id: service_id || null,
        status: status || 'pending',
        start_date: start_date || null,
        end_date: end_date || null,
    }).eq('id', projectId).select().single();

    if (projectError) {
        return NextResponse.json({ error: projectError.message }, { status: 400 });
    }

    // Handle employee assignment - Simplest way is delete existing and re-insert if needed
    // This handles: update assignment, new assignment, and removing assignment.
    await adminClient.from('project_assignments').delete().eq('project_id', projectId);

    if (employee_id) {
        const { error: assignmentError } = await adminClient.from('project_assignments').insert({
            project_id: projectId,
            employee_id: employee_id
        });

        if (assignmentError) {
            console.error('Failed to update project assignment:', assignmentError);
        }
    }

    return NextResponse.json({ success: true, project });
}
