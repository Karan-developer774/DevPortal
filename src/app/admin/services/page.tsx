import { createAdminClient } from '@/lib/supabase/server';
import PageHeader from '@/components/shared/PageHeader';
import { formatDate } from '@/lib/utils';
import CreateServiceModal from '@/components/admin/CreateServiceModal';
import EditServiceModal from '@/components/admin/EditServiceModal';
import ToggleServiceButton from '@/components/admin/ToggleServiceButton';
import DeleteServiceButton from '@/components/admin/DeleteServiceButton';

export default async function ServicesPage() {
  const supabase = await createAdminClient();

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div>
      <PageHeader
        title="Services"
        description={`${services?.length || 0} services offered`}
        action={<CreateServiceModal />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {!services?.length ? (
          <div className="col-span-3 bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400 text-sm">
            No services yet. Create your first service offering.
          </div>
        ) : (
          services.map((service) => (
            <div key={service.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${service.is_active ? 'bg-indigo-100' : 'bg-gray-100'}`}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={service.is_active ? '#4f46e5' : '#9ca3af'} strokeWidth="2">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round"/>
                  </svg>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${service.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {service.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <h3 className="font-display font-semibold text-gray-900 mb-1">{service.name}</h3>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">{service.description || 'No description'}</p>

              <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                {service.price && (
                  <span className="font-semibold text-gray-700">${service.price.toLocaleString()}</span>
                )}
                {service.duration_days && (
                  <span>{service.duration_days} days</span>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <span className="text-xs text-gray-400">{formatDate(service.created_at)}</span>
                <div className="flex items-center gap-2">
                  <EditServiceModal service={service} />
                  <ToggleServiceButton serviceId={service.id} isActive={service.is_active} />
                  <DeleteServiceButton serviceId={service.id} serviceName={service.name} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
