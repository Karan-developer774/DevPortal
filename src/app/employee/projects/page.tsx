import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import { ProjectStatusBadge } from '@/components/shared/Badges';
import { formatDate } from '@/lib/utils';
import UpdateProjectStatusButton from '@/components/shared/UpdateProjectStatusButton';

export default async function EmployeeProjectsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: assignments } = await supabase
    .from('project_assignments')
    .select(`
      *,
      project:projects(
        *,
        client:profiles!client_id(full_name, email),
        assignments:project_assignments(*, employee:profiles!employee_id(full_name))
      )
    `)
    .eq('employee_id', user.id);

  const projects = assignments?.map((a: any) => a.project).filter(Boolean) || [];

  return (
    <div>
      <PageHeader title="My Projects" description={`${projects.length} projects assigned to you`} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {!projects.length ? (
          <div className="col-span-2 bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400 text-sm">
            No projects assigned to you yet. Your admin will assign projects soon.
          </div>
        ) : (
          projects.map((proj: any) => (
            <div key={proj.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-display font-semibold text-gray-900">{proj.title}</h3>
                <ProjectStatusBadge status={proj.status} pendingStatus={proj.pending_status} />
              </div>

              <p className="text-sm text-gray-500 mb-4">{proj.description || 'No description provided.'}</p>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-400">Client</span>
                  <span className="text-gray-700 font-medium">{proj.client?.full_name}</span>
                </div>
                {proj.start_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Start Date</span>
                    <span className="text-gray-700">{formatDate(proj.start_date)}</span>
                  </div>
                )}
                {proj.end_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">End Date</span>
                    <span className="text-gray-700">{formatDate(proj.end_date)}</span>
                  </div>
                )}
              </div>

              <div className="mb-4">
                <p className="text-xs text-gray-400 mb-2">Team Members</p>
                <div className="flex flex-wrap gap-1.5">
                  {proj.assignments?.map((a: any) => (
                    <span key={a.id} className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">{a.employee?.full_name}</span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <span className="text-xs text-gray-400">Created {formatDate(proj.created_at)}</span>
                <UpdateProjectStatusButton 
                  projectId={proj.id} 
                  currentStatus={proj.status} 
                  pendingStatus={proj.pending_status} 
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
