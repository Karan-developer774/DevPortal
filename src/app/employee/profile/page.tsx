import { createClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import ProfileEditor from '@/components/shared/ProfileEditor';
import { redirect } from 'next/navigation';

export default async function EmployeeProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  return (
    <div>
      <PageHeader title="My Profile" description="Manage your account information" />
      <ProfileEditor profile={profile!} />
    </div>
  );
}
