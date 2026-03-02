'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface Props {
  requestId: string;
  clientId: string;
  serviceId: string;
  serviceName: string;
  clientName: string;
}

export default function ApproveRequestButton({ requestId, clientId, serviceId, serviceName, clientName }: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const approve = async () => {
    setLoading(true);
    // Update request status
    const { error: reqError } = await supabase.from('service_requests').update({ status: 'approved', reviewed_at: new Date().toISOString() }).eq('id', requestId);
    if (reqError) { toast.error(reqError.message); setLoading(false); return; }

    // Create project
    const { error: projError } = await supabase.from('projects').insert({
      name: `${serviceName} - ${clientName}`,
      description: `Project created from service request for ${serviceName}`,
      client_id: clientId,
      service_id: serviceId,
      service_request_id: requestId,
      status: 'planning',
    });

    if (projError) toast.error(projError.message);
    else { toast.success('Request approved! Project created.'); router.refresh(); }
    setLoading(false);
  };

  const reject = async () => {
    setLoading(true);
    const { error } = await supabase.from('service_requests').update({ status: 'rejected', reviewed_at: new Date().toISOString() }).eq('id', requestId);
    if (error) toast.error(error.message);
    else { toast.success('Request rejected'); router.refresh(); }
    setLoading(false);
  };

  return (
    <div className="flex gap-2">
      <button onClick={approve} disabled={loading} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-medium disabled:opacity-50 transition-colors">
        {loading ? '...' : 'Approve'}
      </button>
      <button onClick={reject} disabled={loading} className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-medium disabled:opacity-50 transition-colors">
        Reject
      </button>
    </div>
  );
}
