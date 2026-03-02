import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, createClient } from '@/lib/supabase/server';

export async function DELETE(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (!profile || profile.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const { userId } = await request.json();
  const adminClient = await createAdminClient();

  try {
    // 1. Explicitly cleanup messages involving this user (since cascade might not be active yet)
    await adminClient.from('messages').delete().or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);

    // 2. Try to delete the profile
    const { error: profileError } = await adminClient.from('profiles').delete().eq('id', userId);

    if (profileError) {
      return NextResponse.json({ error: `Profile deletion failed: ${profileError.message}` }, { status: 400 });
    }

    // 3. Delete the auth user
    const { error: authError } = await adminClient.auth.admin.deleteUser(userId);

    if (authError) {
      if (authError.message.includes('User not found')) {
        return NextResponse.json({ success: true }); // User already gone from Auth, count as success
      }
      return NextResponse.json({ error: `Auth deletion failed: ${authError.message}` }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
