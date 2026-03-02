import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import StatsCard from '@/components/shared/StatsCard';
import { ProjectStatusBadge, RequestStatusBadge } from '@/components/shared/Badges';
import { formatDate } from '@/lib/utils';

export default async function ClientDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const [{ data: projects }, { data: requests }] = await Promise.all([
    supabase.from('projects').select('*').eq('client_id', user.id).order('created_at', { ascending: false }),
    supabase.from('service_requests').select('*, service:services(name)').eq('client_id', user.id).order('created_at', { ascending: false }).limit(5),
  ]);

  const activeProjects = projects?.filter(p => p.status === 'in_progress').length || 0;
  const pendingRequests = requests?.filter(r => r.status === 'pending').length || 0;

  return (
    <div>
      <PageHeader title="Client Dashboard" description="Track your projects and requests" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Total Projects" value={projects?.length || 0} color="indigo" icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        } />
        <StatsCard title="Active Projects" value={activeProjects} color="blue" icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14" strokeLinecap="round"/></svg>
        } />
        <StatsCard title="Pending Requests" value={pendingRequests} color="orange" icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12" strokeLinecap="round"/><line x1="12" y1="16" x2="12.01" y2="16" strokeLinecap="round"/></svg>
        } />
        <StatsCard title="Completed" value={projects?.filter(p => p.status === 'completed').length || 0} color="green" icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12" strokeLinecap="round" strokeLinejoin="round"/></svg>
        } />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="p-6 border-b border-gray-100">
            <h2 className="font-display font-semibold text-gray-900">Recent Projects</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {!projects?.length ? (
              <div className="p-8 text-center text-gray-400 text-sm">No projects yet</div>
            ) : (
              projects.slice(0, 5).map((proj) => (
                <div key={proj.id} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{proj.title}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{formatDate(proj.created_at)}</div>
                  </div>
                  <ProjectStatusBadge status={proj.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="p-6 border-b border-gray-100">
            <h2 className="font-display font-semibold text-gray-900">My Service Requests</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {!requests?.length ? (
              <div className="p-8 text-center text-gray-400 text-sm">No requests yet</div>
            ) : (
              requests.map((req: any) => (
                <div key={req.id} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{req.service?.name}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{formatDate(req.created_at)}</div>
                  </div>
                  <RequestStatusBadge status={req.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
