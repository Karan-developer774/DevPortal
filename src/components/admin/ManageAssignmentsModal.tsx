'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';

interface Props {
  project: any;
  employees: { id: string; full_name: string }[];
}

export default function ManageAssignmentsModal({ project, employees }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string[]>(
    project.assignments?.map((a: any) => a.employee_id) || []
  );
  const router = useRouter();
  const supabase = createClient();

  const save = async () => {
    setLoading(true);

    // Delete all existing assignments for this project
    await supabase.from('project_assignments').delete().eq('project_id', project.id);

    // Insert new assignments
    if (selected.length > 0) {
      const { error } = await supabase.from('project_assignments').insert(
        selected.map(empId => ({ project_id: project.id, employee_id: empId }))
      );
      if (error) { toast.error(error.message); setLoading(false); return; }
    }

    toast.success('Assignments updated!');
    setOpen(false);
    router.refresh();
    setLoading(false);
  };

  const toggle = (id: string) => setSelected(prev =>
    prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
  );

  return (
    <>
      <button onClick={() => setOpen(true)} className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-medium transition-colors">
        Assign
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-fadeSlideUp">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="font-display font-semibold text-gray-900">Manage Team</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{project.name}</p>
                </div>
                <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round"/></svg>
                </button>
              </div>

              <div className="p-6">
                <p className="text-sm text-gray-500 mb-4">Select employees to assign to this project.</p>
                <div className="space-y-2.5 max-h-48 overflow-y-auto">
                  {employees.length === 0 ? (
                    <p className="text-sm text-gray-400">No employees available</p>
                  ) : employees.map(emp => (
                    <label key={emp.id} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors">
                      <input
                        type="checkbox"
                        checked={selected.includes(emp.id)}
                        onChange={() => toggle(emp.id)}
                        className="w-4 h-4 rounded accent-indigo-600"
                      />
                      <span className="text-sm text-gray-700">{emp.full_name}</span>
                    </label>
                  ))}
                </div>

                <div className="flex gap-3 mt-6">
                  <button onClick={() => setOpen(false)} className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
                  <button onClick={save} disabled={loading} className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-sm font-medium">
                    {loading ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
