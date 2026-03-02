"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import toast from "react-hot-toast";

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  // Show error message if redirected with access_denied
  useEffect(() => {
    const error = searchParams.get("error");
    if (error === "access_denied") {
      toast.error(
        "Access denied. You do not have permission to access that page.",
      );
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profile) {
        toast.success("Welcome back!");
        router.push(`/${profile.role}/dashboard`);
        router.refresh();
      }
    }

    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex"
      style={{
        background:
          "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e1b4b 100%)",
      }}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-16 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12 2L2 7L12 12L22 7L12 2Z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 17L12 22L22 17"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 12L12 17L22 12"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="font-display text-white font-bold text-xl tracking-tight">
              Karan Software Solutions
            </span>
          </div>

          <h1 className="font-display text-5xl font-bold text-white mb-6 leading-tight">
            Your projects,
            <br />
            <span className="text-indigo-300">managed perfectly.</span>
          </h1>

          <p className="text-indigo-200 text-lg leading-relaxed max-w-md">
            A unified portal for admins, employees, and clients to collaborate,
            track projects, and communicate seamlessly.
          </p>

          <div className="mt-12 grid grid-cols-3 gap-6">
            {[
              { label: "Admin Portal", desc: "Full control" },
              { label: "Employee Portal", desc: "Task management" },
              { label: "Client Portal", desc: "Project tracking" },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                <div className="font-display text-white font-semibold text-sm">
                  {item.label}
                </div>
                <div className="text-indigo-300 text-xs mt-1">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - Login form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L2 7L12 12L22 7L12 2Z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 17L12 22L22 17"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 12L12 17L22 12"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="font-display text-white font-bold text-lg">
              Karan Software Solutions
            </span>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-gray-900 mb-2">
              Sign in
            </h2>
            <p className="text-gray-500 text-sm mb-8">
              Enter your credentials to access your portal
            </p>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-sm"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-sm"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-xl transition-all duration-200 text-sm shadow-lg shadow-indigo-200">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none">
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        className="opacity-25"
                      />
                      <path
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        className="opacity-75"
                      />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100">
              <p className="text-xs text-gray-400 text-center mb-4 font-medium uppercase tracking-wide">
                Test Credentials
              </p>
              <div className="space-y-2">
                {[
                  {
                    role: "Admin",
                    email: "admin@Karansoftware.com",
                    color: "bg-purple-50 border-purple-200",
                  },
                  {
                    role: "Employee",
                    email: "employee@Karansoftware.com",
                    color: "bg-blue-50 border-blue-200",
                  },
                  {
                    role: "Client",
                    email: "client@Karansoftware.com",
                    color: "bg-green-50 border-green-200",
                  },
                ].map((c) => (
                  <button
                    key={c.role}
                    type="button"
                    onClick={() => {
                      setEmail(c.email);
                      setPassword("Password@123");
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-lg border ${c.color} hover:opacity-80 transition-opacity`}>
                    <span className="text-xs font-semibold text-gray-600">
                      {c.role}:{" "}
                    </span>
                    <span className="text-xs text-gray-500">{c.email}</span>
                  </button>
                ))}
                <p className="text-xs text-gray-400 text-center mt-1">
                  Password: Password@123
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#1e1b4b]">
          <div className="animate-spin h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
        </div>
      }>
      <LoginContent />
    </Suspense>
  );
}
