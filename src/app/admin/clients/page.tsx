import { createAdminClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import { formatDate, getInitials } from '@/lib/utils';
import CreateUserModal from '@/components/admin/CreateUserModal';
import CreateCompanyModal from '@/components/admin/CreateCompanyModal';
import EditUserModal from '@/components/admin/EditUserModal';
import DeleteUserButton from '@/components/admin/DeleteUserButton';

export default async function ClientsPage() {
  const supabase = await createAdminClient();

  const { data: clients } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'client')
    .order('created_at', { ascending: false });

  return (
    <div>
      <PageHeader
        title="Clients"
        description={`${clients?.length || 0} clients`}
        action={
          <div className="flex gap-3">

            <CreateUserModal defaultRole="client" />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6">
        {/* Clients table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-display font-semibold text-gray-900">Client Contacts</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Name</th>

                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {!clients?.length ? (
                  <tr><td colSpan={2} className="px-5 py-8 text-center text-gray-400 text-sm">No clients yet</td></tr>
                ) : (
                  clients.map((c: any) => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-xs font-bold text-green-600">
                            {getInitials(c.full_name)}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{c.full_name}</div>
                            <div className="text-xs text-gray-400">{c.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3 text-right flex items-center justify-end gap-2">
                        <EditUserModal user={c} />
                        <DeleteUserButton userId={c.id} userName={c.full_name} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
