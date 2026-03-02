import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Sidebar from '@/components/shared/Sidebar';
import { ModalProvider } from '@/contexts/ModalContext';

const clientNavItems = [
  {
    label: 'Dashboard',
    href: '/client/dashboard',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" strokeLinecap="round" strokeLinejoin="round"/><rect x="14" y="3" width="7" height="7" strokeLinecap="round" strokeLinejoin="round"/><rect x="14" y="14" width="7" height="7" strokeLinecap="round" strokeLinejoin="round"/><rect x="3" y="14" width="7" height="7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  },
  {
    label: 'My Projects',
    href: '/client/projects',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="2 17 12 22 22 17" strokeLinecap="round" strokeLinejoin="round"/><polyline points="2 12 12 17 22 12" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  },
  {
    label: 'Request Service',
    href: '/client/services',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round"/></svg>,
  },
  {
    label: 'Messages',
    href: '/client/messages',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  },
  {
    label: 'Profile',
    href: '/client/profile',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="7" r="4"/></svg>,
  },
];

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();

  if (!profile || profile.role !== 'client') redirect('/auth/login');

  return (
    <ModalProvider>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar profile={profile} navItems={clientNavItems} />
        <main className="flex-1 min-h-screen overflow-auto" style={{ marginLeft: 'var(--sidebar-width)' }}>
          <div className="p-8 animate-fadeIn">{children}</div>
        </main>
      </div>
    </ModalProvider>
  );
}
