import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import { ProjectStatusBadge } from '@/components/shared/Badges';
import { formatDate } from '@/lib/utils';

export default async function ClientProjectsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const { data: projects } = await supabase
    .from('projects')
    .select(`*, assignments:project_assignments(*, employee:profiles!employee_id(full_name, email)), service:services(name)`)
    .eq('client_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <div>
      <PageHeader title="My Projects" description={`${projects?.length || 0} projects`} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {!projects?.length ? (
          <div className="col-span-2 bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400 text-sm">
            No projects yet. Request a service and admin will create a project for you.
          </div>
        ) : (
          projects.map((proj: any) => (
            <div key={proj.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-display font-semibold text-gray-900">{proj.title}</h3>
                <ProjectStatusBadge status={proj.status} />
              </div>

              <p className="text-sm text-gray-500 mb-4">{proj.description || 'No description'}</p>

              <div className="space-y-2 text-sm mb-4">
                {proj.service && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Service</span>
                    <span className="text-gray-700">{proj.service.name}</span>
                  </div>
                )}
                {proj.start_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Start</span>
                    <span className="text-gray-700">{formatDate(proj.start_date)}</span>
                  </div>
                )}
                {proj.end_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Deadline</span>
                    <span className="text-gray-700">{formatDate(proj.end_date)}</span>
                  </div>
                )}
              </div>

              {proj.assignments?.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-gray-400 mb-2">Assigned Team</p>
                  <div className="flex flex-wrap gap-1.5">
                    {proj.assignments.map((a: any) => (
                      <span key={a.id} className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">{a.employee?.full_name}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-xs text-gray-400 pt-3 border-t border-gray-50">
                Created {formatDate(proj.created_at)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
