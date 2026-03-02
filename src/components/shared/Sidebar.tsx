"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn, getInitials } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types";
import toast from "react-hot-toast";
import { useModal } from "@/contexts/ModalContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  profile: Profile;
  navItems: NavItem[];
}

export default function Sidebar({ profile, navItems }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const { isModalOpen } = useModal();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [pendingProjectsCount, setPendingProjectsCount] = useState<number>(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      const { count, error } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("receiver_id", profile.id)
        .eq("is_read", false);

      if (!error && count !== null) {
        setUnreadCount(count);
      }
    };

    const fetchPendingProjects = async () => {
      if (profile.role !== 'admin') {
        return;
      }
      
      // Use a more robust check: select count(*) where pending_status IS NOT NULL
      const { count, error } = await supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .not("pending_status", "is", null);

      if (error) {
        console.error('Sidebar: Error fetching pending projects:', error.message);
      } else {
        console.log('Sidebar: Pending projects count:', count);
        setPendingProjectsCount(count || 0);
      }
    };

    fetchUnreadCount();
    fetchPendingProjects();

    // Subscribe to any changes in messages for this user
    const messageChannel = supabase
      .channel("sidebar_message_notifications")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
          filter: `receiver_id=eq.${profile.id}`,
        },
        () => {
          // Add small delay to ensure DB transaction is completed
          setTimeout(fetchUnreadCount, 500);
        },
      )
      .subscribe();

    // Subscribe to any changes in projects for admin notifications
    let projectChannel: any = null;
    if (profile.role === 'admin') {
      projectChannel = supabase
        .channel("sidebar_project_notifications")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "projects",
          },
          () => {
            console.log('Sidebar: Realtime project update detected!');
            // Small delay to ensure DB transaction is completed
            setTimeout(fetchPendingProjects, 500);
          },
        )
        .subscribe();
    }

    return () => {
      supabase.removeChannel(messageChannel);
      if (projectChannel) supabase.removeChannel(projectChannel);
    };
  }, [profile.id, profile.role, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
    router.push("/auth/login");
    router.refresh();
  };

  const roleColors: Record<string, string> = {
    admin: "bg-purple-100 text-purple-700",
    employee: "bg-blue-100 text-blue-700",
    client: "bg-green-100 text-green-700",
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-full bg-white border-r border-gray-100 flex flex-col z-30 transition-all duration-300",
        isModalOpen && "blur-sm opacity-80",
      )}
      style={{ width: "var(--sidebar-width)" }}>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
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
          <div className="min-w-0">
            <div className="font-display font-bold text-gray-900 text-sm leading-tight truncate">
              Karan Software
            </div>
            <div className="text-xs text-gray-400">Solutions</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const isMessages = item.label === "Messages";
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 relative",
                    isActive
                      ? "bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-200"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                  )}>
                  <span
                    className={cn(
                      "flex-shrink-0",
                      isActive ? "text-white" : "text-gray-400",
                    )}>
                    {item.icon}
                  </span>
                  <span className="truncate flex-1">{item.label}</span>
                  {isMessages && unreadCount > 0 && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                  )}
                  {item.label === "Projects" && pendingProjectsCount > 0 && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User + logout */}
      <div className="border-t border-gray-100 p-3">
        <Link
          href={`/${profile.role}/profile`}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-indigo-600">
              {getInitials(profile.full_name)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">
              {profile.full_name}
            </div>
            <div
              className={cn(
                "text-xs px-1.5 py-0.5 rounded-full inline-block font-medium capitalize",
                roleColors[profile.role],
              )}>
              {profile.role}
            </div>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full mt-1 flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2">
            <path
              d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="16 17 21 12 16 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="21" y1="12" x2="9" y2="12" strokeLinecap="round" />
          </svg>
          Sign out
        </button>
      </div>
    </aside>
  );
}