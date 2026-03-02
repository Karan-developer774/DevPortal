import { createAdminClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import { RoleBadge } from '@/components/shared/Badges';
import { formatDate, getInitials } from '@/lib/utils';
import CreateUserModal from '@/components/admin/CreateUserModal';
import EditUserModal from '@/components/admin/EditUserModal';
import DeleteUserButton from '@/components/admin/DeleteUserButton';

export default async function EmployeesPage() {
  const supabase = await createAdminClient();

  const { data: employees } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'employee')
    .order('created_at', { ascending: false });

  return (
    <div>
      <PageHeader
        title="Employees"
        description={`${employees?.length || 0} employees in your company`}
        action={<CreateUserModal defaultRole="employee" />}
      />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Employee</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Email</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Phone</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Joined</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {!employees?.length ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm">
                    No employees yet. Create your first employee.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-600 flex-shrink-0">
                          {getInitials(emp.full_name)}
                        </div>
                        <span className="font-medium text-gray-900 text-sm">{emp.full_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{emp.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{emp.phone || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(emp.created_at)}</td>
                    <td className="px-6 py-4"><RoleBadge role={emp.role} /></td>
                    <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                      <EditUserModal user={emp} />
                      <DeleteUserButton userId={emp.id} userName={emp.full_name} />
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
