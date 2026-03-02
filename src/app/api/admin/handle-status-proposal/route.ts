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

    const { projectId, action } = await request.json();

    if (!projectId) {
        return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    const adminClient = await createAdminClient();

    // Fetch the project to get the pending_status
    const { data: project, error: fetchError } = await adminClient
        .from('projects')
        .select('pending_status')
        .eq('id', projectId)
        .single();

    if (fetchError || !project) {
        return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    if (!project.pending_status) {
        return NextResponse.json({ error: 'No pending status to approve' }, { status: 400 });
    }

    let updatePayload: any = { pending_status: null };
    if (action === 'approve') {
        updatePayload.status = project.pending_status;
    }

    const { error: updateError } = await adminClient
        .from('projects')
        .update(updatePayload)
        .eq('id', projectId);

    if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({
        success: true,
        message: action === 'approve' ? 'Status approved' : 'Proposal rejected'
    });
}
