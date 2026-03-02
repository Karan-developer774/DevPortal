'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const STATUSES = [
  { value: 'planning', label: 'Planning' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'In Review' },
  { value: 'completed', label: 'Completed' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function UpdateProjectStatusButton({ 
  projectId, 
  currentStatus, 
  pendingStatus, 
  isAdmin = false 
}: {
  projectId: string;
  currentStatus: string;
  pendingStatus?: string | null;
  isAdmin?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const updateStatus = async (status: string) => {
    setLoading(true);
    
    const payload = isAdmin 
      ? { status, pending_status: null } 
      : { pending_status: status };

    const { error } = await supabase
      .from('projects')
      .update(payload)
      .eq('id', projectId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(isAdmin ? 'Status updated successfully!' : 'Proposal sent to admin!');
      router.refresh();
    }
    setOpen(false);
    setLoading(false);
  };

  const isPending = !!pendingStatus;

  return (
    <div className="relative">
      <button 
        onClick={() => setOpen(!open)} 
        disabled={loading || (isPending && !isAdmin)} 
        className={cn(
          "px-3 py-1.5 border rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5",
          isPending && !isAdmin 
            ? "bg-yellow-50 border-yellow-200 text-yellow-700 cursor-not-allowed" 
            : "border-gray-200 text-gray-600 hover:bg-gray-50 bg-white"
        )}
      >
        <span>{isPending && !isAdmin ? 'Proposal Pending' : 'Update Status'}</span>
        <svg 
          width="10" 
          height="10" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="3"
          className={cn("transition-transform", open ? "rotate-180" : "")}
        >
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-1.5 animate-fadeSlideUp overflow-hidden">
            <div className="px-3 py-1 mb-1 border-b border-gray-50">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                {isAdmin ? 'Set Final Status' : 'Propose New Status'}
              </span>
            </div>
            {STATUSES.map(s => (
              <button
                key={s.value}
                onClick={() => updateStatus(s.value)}
                disabled={s.value === currentStatus || (s.value === pendingStatus && !isAdmin)}
                className={cn(
                  "w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between",
                  (s.value === currentStatus || (s.value === pendingStatus && !isAdmin))
                    ? 'text-gray-300 cursor-not-allowed bg-gray-50/30'
                    : 'text-gray-700 hover:bg-indigo-50 hover:text-indigo-600'
                )}
              >
                <span>{s.label}</span>
                {s.value === currentStatus && (
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-sm" />
                )}
                {s.value === pendingStatus && !isAdmin && (
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 shadow-sm animate-pulse" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
