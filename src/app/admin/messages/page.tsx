import { createClient, createAdminClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import MessagingUI from '@/components/shared/MessagingUI';
import { redirect } from 'next/navigation';

export default async function AdminMessagesPage() {
  const supabase = await createClient();
  const adminClient = await createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const [{ data: profile }, { data: employees }, { data: clients }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    adminClient.from('profiles').select('*').eq('role', 'employee'),
    adminClient.from('profiles').select('*').eq('role', 'client'),
  ]);

  const contacts = [...(employees || []), ...(clients || [])];

  return (
    <div>
      <PageHeader title="Messages" description="Communicate with your team and clients" />
      <MessagingUI currentUser={profile!} contacts={contacts} />
    </div>
  );
}
