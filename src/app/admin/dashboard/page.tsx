import { createAdminClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import StatsCard from '@/components/shared/StatsCard';
import { ProjectStatusBadge } from '@/components/shared/Badges';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

export default async function AdminDashboard() {
  const supabase = await createAdminClient();

  const [
    { count: totalEmployees },
    { count: totalClients },
    { data: projects },
    { data: recentProjects },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'employee'),
    supabase.from('projects').select('*', { count: 'exact', head: true }).eq('role', 'client'),
    supabase.from('projects').select('status'),
    supabase.from('projects').select(`*, client:profiles(full_name)`).order('created_at', { ascending: false }).limit(5),
  ]);

  const totalProjects = projects?.length || 0;
  const activeProjects = projects?.filter(p => p.status === 'in_progress').length || 0;
  const completedProjects = projects?.filter(p => p.status === 'completed').length || 0;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Welcome back! Here's what's happening."
      />

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Total Projects"
          value={totalProjects}
          color="indigo"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="2 17 12 22 22 17" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="2 12 12 17 22 12" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          }
        />
        <StatsCard
          title="Active Projects"
          value={activeProjects}
          color="blue"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="12 6 12 12 16 14" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          }
        />
        <StatsCard
          title="Total Employees"
          value={totalEmployees || 0}
          color="purple"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 00-3-3.87" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 3.13a4 4 0 010 7.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          }
        />
        <StatsCard
          title="Total Clients"
          value={totalClients || 0}
          color="green"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6">


        {/* Recent Projects */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-display font-semibold text-gray-900">Recent Projects</h2>
            <Link href="/admin/projects" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {!recentProjects?.length ? (
              <div className="p-8 text-center text-gray-400 text-sm">No projects yet</div>
            ) : (
              recentProjects.map((proj: any) => (
                <div key={proj.id} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{proj.title}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{proj.client?.full_name} · {formatDate(proj.created_at)}</div>
                  </div>
                  <ProjectStatusBadge status={proj.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Project status summary */}
      <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-display font-semibold text-gray-900 mb-4">Project Overview</h2>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Planning', status: 'planning', count: projects?.filter(p => p.status === 'planning').length || 0, color: 'bg-gray-100' },
            { label: 'In Progress', status: 'in_progress', count: activeProjects, color: 'bg-blue-100' },
            { label: 'In Review', status: 'review', count: projects?.filter(p => p.status === 'review').length || 0, color: 'bg-yellow-100' },
            { label: 'Completed', status: 'completed', count: completedProjects, color: 'bg-green-100' },
            { label: 'On Hold', status: 'on_hold', count: projects?.filter(p => p.status === 'on_hold').length || 0, color: 'bg-red-100' },
          ].map((item) => (
            <div key={item.status} className={`${item.color} rounded-xl p-4 text-center`}>
              <div className="font-display text-2xl font-bold text-gray-800">{item.count}</div>
              <div className="text-xs text-gray-600 mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
