import { createClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import MessagingUI from '@/components/shared/MessagingUI';
import { redirect } from 'next/navigation';

export default async function EmployeeMessagesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const [{ data: profile }, { data: admins }, { data: assignments }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('profiles').select('*').eq('role', 'admin'),
    supabase.from('project_assignments').select('project:projects(client:profiles!client_id(*))').eq('employee_id', user.id),
  ]);

  // Get unique clients from assigned projects
  const clientSet = new Map();
  assignments?.forEach((a: any) => {
    const client = a.project?.client;
    if (client) clientSet.set(client.id, client);
  });

  const contacts = [...(admins || []), ...Array.from(clientSet.values())];

  return (
    <div>
      <PageHeader title="Messages" description="Communicate with admin and clients" />
      <MessagingUI currentUser={profile!} contacts={contacts} />
    </div>
  );
}
