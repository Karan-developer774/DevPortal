'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ToggleServiceButton({ serviceId, isActive }: { serviceId: string; isActive: boolean }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const toggle = async () => {
    setLoading(true);
    const { error } = await supabase.from('services').update({ is_active: !isActive }).eq('id', serviceId);
    if (error) toast.error(error.message);
    else { toast.success(isActive ? 'Service deactivated' : 'Service activated'); router.refresh(); }
    setLoading(false);
  };

  return (
    <button onClick={toggle} disabled={loading} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
      {loading ? '...' : isActive ? 'Deactivate' : 'Activate'}
    </button>
  );
}
