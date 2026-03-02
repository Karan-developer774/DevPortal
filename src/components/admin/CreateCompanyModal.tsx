'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { useModal } from '@/contexts/ModalContext';

export default function CreateCompanyModal() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', website: '' });
  const router = useRouter();
  const supabase = createClient();
  const { setModalOpen } = useModal();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('client_companies').insert({
      name: form.name,
      email: form.email || null,
      phone: form.phone || null,
      address: form.address || null,
      website: form.website || null,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Company created!');
      setOpen(false);
      setModalOpen(false);
      setForm({ name: '', email: '', phone: '', address: '', website: '' });
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          setModalOpen(true);
        }}
        className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl text-sm font-medium transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="12" y1="5" x2="12" y2="19" strokeLinecap="round"/>
          <line x1="5" y1="12" x2="19" y2="12" strokeLinecap="round"/>
        </svg>
        Add Company
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fadeSlideUp">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-display font-semibold text-gray-900">Create Client Company</h2>
                <button onClick={() => {
                  setOpen(false);
                  setModalOpen(false);
                }} className="text-gray-400 hover:text-gray-600">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" strokeLinecap="round"/>
                    <line x1="6" y1="6" x2="18" y2="18" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {[
                  { key: 'name', label: 'Company Name *', required: true, placeholder: 'Acme Corp' },
                  { key: 'email', label: 'Email', required: false, placeholder: 'contact@acme.com' },
                  { key: 'phone', label: 'Phone', required: false, placeholder: '+1 234 567 8900' },
                  { key: 'website', label: 'Website', required: false, placeholder: 'https://acme.com' },
                  { key: 'address', label: 'Address', required: false, placeholder: '123 Main St, City' },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{field.label}</label>
                    <input
                      required={field.required}
                      value={(form as any)[field.key]}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                      placeholder={field.placeholder}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                ))}

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => {
                    setOpen(false);
                    setModalOpen(false);
                  }} className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">Cancel</button>
                  <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-sm font-medium transition-colors">
                    {loading ? 'Creating...' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
