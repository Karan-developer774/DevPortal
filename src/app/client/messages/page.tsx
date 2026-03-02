import { createClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import MessagingUI from '@/components/shared/MessagingUI';
import { redirect } from 'next/navigation';

export default async function ClientMessagesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const [{ data: profile }, { data: admins }, { data: assignments }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('profiles').select('*').eq('role', 'admin'),
    supabase.from('project_assignments').select(`
      employee:profiles!employee_id(*)
    `).in(
      'project_id',
      (await supabase.from('projects').select('id').eq('client_id', user.id)).data?.map(p => p.id) || []
    ),
  ]);

  const empSet = new Map();
  assignments?.forEach((a: any) => {
    if (a.employee) empSet.set(a.employee.id, a.employee);
  });

  const contacts = [...(admins || []), ...Array.from(empSet.values())];

  return (
    <div>
      <PageHeader title="Messages" description="Communicate with admin and your project team" />
      <MessagingUI currentUser={profile!} contacts={contacts} />
    </div>
  );
}
