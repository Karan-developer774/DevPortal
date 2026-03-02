import { createClient, createAdminClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import { RoleBadge } from '@/components/shared/Badges';
import { formatDate, getInitials } from '@/lib/utils';
import CreateUserModal from '@/components/admin/CreateUserModal';
import EditUserModal from '@/components/admin/EditUserModal';
import DeleteUserButton from '@/components/admin/DeleteUserButton';

export default async function UsersPage() {
  const supabase = await createClient();
  const adminClient = await createAdminClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: users } = await adminClient
    .from('profiles')
    .select('*')
    .neq('id', user?.id)
    .order('role')
    .order('created_at', { ascending: false });

  return (
    <div>
      <PageHeader
        title="Users"
        description={`${users?.length || 0} users total`}
        action={<CreateUserModal defaultRole="employee" />}
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">User</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Role</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Phone</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {!users?.length ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400 text-sm">No users yet.</td></tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600 flex-shrink-0">
                          {getInitials(u.full_name)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 text-sm">{u.full_name}</div>
                          <div className="text-xs text-gray-400">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4"><RoleBadge role={u.role} /></td>
                    <td className="px-6 py-4 text-sm text-gray-500">{u.phone || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-400">{formatDate(u.created_at)}</td>
                    <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                      <EditUserModal user={u} />
                      <DeleteUserButton userId={u.id} userName={u.full_name} />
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
