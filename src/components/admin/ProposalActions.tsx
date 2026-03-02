'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function ProposalActions({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();

  const handleAction = async (action: 'approve' | 'reject') => {
    setLoading(action);
    try {
      const res = await fetch('/api/admin/handle-status-proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, action }),
      });

      if (res.ok) {
        toast.success(action === 'approve' ? 'Status approved!' : 'Proposal rejected');
        router.refresh();
      } else {
        const data = await res.json();
        throw new Error(data.error || 'Failed to process proposal');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex items-center gap-1.5 p-1 bg-yellow-50/50 rounded-lg border border-yellow-100/50">
      <button
        onClick={() => handleAction('approve')}
        disabled={!!loading}
        className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-[10px] font-bold rounded shadow-sm disabled:bg-gray-400 transition-colors"
      >
        {loading === 'approve' ? '...' : 'Approve'}
      </button>
      <button
        onClick={() => handleAction('reject')}
        disabled={!!loading}
        className="px-2 py-1 bg-white hover:bg-red-50 text-red-600 border border-red-100 text-[10px] font-bold rounded shadow-sm disabled:bg-gray-400 transition-colors"
      >
        {loading === 'reject' ? '...' : 'Reject'}
      </button>
    </div>
  );
}
