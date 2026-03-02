"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types";
import { getInitials } from "@/lib/utils";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function ProfileEditor({ profile }: { profile: Profile }) {
  const [form, setForm] = useState({
    full_name: profile.full_name,
    bio: profile.bio || "",
  });
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name,
        bio: form.bio || null,
      })
      .eq("id", profile.id);

    if (error) toast.error(error.message);
    else {
      toast.success("Profile updated!");
      router.refresh();
    }
    setLoading(false);
  };

  const roleColors: Record<string, string> = {
    admin: "bg-purple-100 text-purple-700",
    employee: "bg-blue-100 text-blue-700",
    client: "bg-green-100 text-green-700",
  };

  return (
    <div className="max-w-2xl">
      {/* Profile header card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 mb-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-indigo-100 flex items-center justify-center">
            <span className="font-display text-2xl font-bold text-indigo-600">
              {getInitials(profile.full_name)}
            </span>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-gray-900">
              {profile.full_name}
            </h2>
            <p className="text-gray-500 text-sm">{profile.email}</p>
            <span
              className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${roleColors[profile.role]}`}>
              {profile.role}
            </span>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 mt-8">
        <h3 className="font-display font-semibold text-gray-900 mb-6">
          Edit Profile
        </h3>

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Full Name *
            </label>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email
            </label>
            <input
              value={profile.email}
              disabled
              className="w-full px-4 py-2.5 border border-gray-100 rounded-xl text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">
              Email cannot be changed
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Bio
            </label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={4}
              placeholder="Tell us about yourself..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-sm font-medium transition-colors shadow-lg shadow-indigo-200">
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
