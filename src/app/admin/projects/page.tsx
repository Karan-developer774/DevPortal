import { createAdminClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import { ProjectStatusBadge } from '@/components/shared/Badges';
import { formatDate } from '@/lib/utils';
import CreateProjectModal from '@/components/admin/CreateProjectModal';
import EditProjectModal from '@/components/admin/EditProjectModal';
import UpdateProjectStatusButton from '@/components/shared/UpdateProjectStatusButton';
import ProposalActions from '@/components/admin/ProposalActions';
import DeleteProjectButton from '@/components/admin/DeleteProjectButton';

export default async function ProjectsPage() {
  const supabase = await createAdminClient();

  const [{ data: projects }, { data: services }, { data: clients }, { data: employees }] = await Promise.all([
    supabase.from('projects').select(`
      *,
      client:profiles!client_id(full_name, email),
      assignments:project_assignments(employee_id, employee:profiles(full_name))
    `).order('created_at', { ascending: false }),
    supabase.from('services').select('id, name'),
    supabase.from('profiles').select('id, full_name').eq('role', 'client'),
    supabase.from('profiles').select('id, full_name').eq('role', 'employee'),
  ]);

  return (
    <div>
      <PageHeader
        title="Projects"
        description={`${projects?.length || 0} projects total`}
        action={<CreateProjectModal clients={clients || []} services={services || []} employees={employees || []} />}
      />

      {/* Projects section */}
      <div>
        <h2 className="font-display font-semibold text-gray-900 mb-4">All Projects</h2>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Project</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Client / Employee</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Created</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {!projects?.length ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400 text-sm">No projects yet. Create one or approve a service request.</td></tr>
              ) : (
                projects.map((proj: any) => (
                  <tr key={proj.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900 text-sm">{proj.title}</div>
                      <div className="text-xs text-gray-400 mt-0.5 max-w-xs truncate">{proj.description}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div>{proj.client?.full_name || 'Unknown Client'}</div>
                      {proj.assignments?.[0]?.employee && (
                        <div className="text-[10px] text-indigo-500 font-medium mt-0.5">
                          Assigned to: {proj.assignments[0].employee.full_name}
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2">
                        <ProjectStatusBadge status={proj.status} pendingStatus={proj.pending_status} />
                        {proj.pending_status && <ProposalActions projectId={proj.id} />}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">{formatDate(proj.created_at)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <EditProjectModal project={proj} clients={clients || []} services={services || []} employees={employees || []} />
                        <UpdateProjectStatusButton projectId={proj.id} currentStatus={proj.status} pendingStatus={proj.pending_status} isAdmin />
                        <DeleteProjectButton projectId={proj.id} projectTitle={proj.title} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
