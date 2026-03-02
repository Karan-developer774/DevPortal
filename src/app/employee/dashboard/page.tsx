import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import StatsCard from '@/components/shared/StatsCard';
import { ProjectStatusBadge } from '@/components/shared/Badges';
import { formatDate } from '@/lib/utils';

export default async function EmployeeDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: assignments } = await supabase
    .from('project_assignments')
    .select('*, project:projects(*, client:profiles!client_id(full_name))')
    .eq('employee_id', user.id);

  const projects = assignments?.map((a: any) => a.project).filter(Boolean) || [];
  const activeProjects = projects.filter((p: any) => p.status === 'in_progress');
  const completedProjects = projects.filter((p: any) => p.status === 'completed');

  const { data: unreadMessages } = await supabase
    .from('messages')
    .select('id', { count: 'exact' })
    .eq('receiver_id', user.id)
    .eq('is_read', false);

  return (
    <div>
      <PageHeader title="My Dashboard" description="Here's an overview of your work" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Projects" value={projects.length} color="indigo" icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        } />
        <StatsCard title="Active Projects" value={activeProjects.length} color="blue" icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14" strokeLinecap="round"/></svg>
        } />
        <StatsCard title="Completed" value={completedProjects.length} color="green" icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round"/></svg>
        } />
        <StatsCard title="Unread Messages" value={unreadMessages?.length || 0} color="purple" icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeLinecap="round" strokeLinejoin="round"/></svg>
        } />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h2 className="font-display font-semibold text-gray-900">My Projects</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {!projects.length ? (
            <div className="p-8 text-center text-gray-400 text-sm">No projects assigned to you yet.</div>
          ) : (
            projects.map((proj: any) => (
              <div key={proj.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 text-sm">{proj.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">Client: {proj.client?.full_name} · {formatDate(proj.created_at)}</div>
                </div>
                <ProjectStatusBadge status={proj.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
