import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import PageHeader from '@/components/shared/PageHeader';
import { RequestStatusBadge } from '@/components/shared/Badges';
import { formatDate } from '@/lib/utils';
import RequestServiceButton from '@/components/client/RequestServiceButton';

export default async function ClientServicesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  const [{ data: services }, { data: myRequests }] = await Promise.all([
    supabase.from('services').select('*').eq('is_active', true).order('name'),
    supabase.from('service_requests').select(`*, service:services(name)`).eq('client_id', user.id).order('created_at', { ascending: false }),
  ]);

  return (
    <div>
      <PageHeader title="Services" description="Browse our services and submit a request" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-10">
        {!services?.length ? (
          <div className="col-span-3 bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400 text-sm">
            No services available at the moment.
          </div>
        ) : (
          services.map((service) => (
            <div key={service.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow flex flex-col">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center mb-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round"/>
                </svg>
              </div>

              <h3 className="font-display font-semibold text-gray-900 mb-2">{service.name}</h3>
              <p className="text-sm text-gray-500 mb-4 flex-1">{service.description || 'No description'}</p>

              <div className="flex items-center gap-4 text-sm mb-4">
                {service.price && <span className="font-semibold text-gray-800">${service.price.toLocaleString()}</span>}
                {service.duration_days && <span className="text-gray-400">{service.duration_days} days</span>}
              </div>

              <RequestServiceButton serviceId={service.id} serviceName={service.name} clientId={user.id} />
            </div>
          ))
        )}
      </div>

      <div>
        <h2 className="font-display font-semibold text-gray-900 mb-4">My Requests</h2>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Service</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Message</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {!myRequests?.length ? (
                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-400 text-sm">No requests yet</td></tr>
              ) : (
                myRequests.map((req: any) => (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{req.service?.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{req.message || '—'}</td>
                    <td className="px-6 py-4"><RequestStatusBadge status={req.status} /></td>
                    <td className="px-6 py-4 text-sm text-gray-400">{formatDate(req.created_at)}</td>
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
