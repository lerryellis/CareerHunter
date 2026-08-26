"use client";

import { useEffect, useState, cloneElement, type ReactElement } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  ScanSearch,
  FileText,
  GitMerge,
  BarChart3,
  BookOpen,
  Settings,
  ShieldCheck,
  Plus,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface NavItemConfig {
  href: string;
  label: string;
  icon: ReactElement<{ className?: string }>;
  badge?: string;
  count?: number;
}

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const [isAdmin, setIsAdmin] = useState(false);
  const [applicationCount, setApplicationCount] = useState<number | null>(null);
  const [displayName, setDisplayName] = useState<string>("");
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    fetch("/api/admin/check")
      .then((res) => res.json())
      .then((data) => setIsAdmin(!!data.isAdmin))
      .catch(() => setIsAdmin(false));

    fetch("/api/applications")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setApplicationCount(Array.isArray(data) ? data.length : null))
      .catch(() => setApplicationCount(null));

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      const user = data.user;
      if (!user) return;
      setEmail(user.email ?? "");
      const fullName = (user.user_metadata?.full_name as string | undefined)?.trim();
      setDisplayName(fullName || user.email?.split("@")[0] || "");
    });
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const platformItems: NavItemConfig[] = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard /> },
    { href: "/applications", label: "Applications", icon: <Briefcase />, count: applicationCount ?? undefined },
    { href: "/scanner", label: "Job Scanner", icon: <ScanSearch />, badge: "AI" },
    { href: "/cv", label: "My CV", icon: <FileText /> },
    { href: "/pipeline", label: "Pipeline", icon: <GitMerge /> },
    { href: "/analytics", label: "Analytics", icon: <BarChart3 /> },
  ];

  const systemItems: NavItemConfig[] = [
    { href: "/guide", label: "Guide", icon: <BookOpen /> },
    { href: "/settings", label: "Settings", icon: <Settings /> },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: <ShieldCheck /> }] : []),
  ];

  const initials = (displayName || email || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

  return (
    <aside className="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between p-3.5">
      <div className="space-y-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-xs shadow-xs">
              CH
            </div>
            <span className="font-semibold text-sm tracking-tight text-slate-900">
              CareerHunter
            </span>
          </div>
          <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200">
            v1.0
          </span>
        </div>

        {/* Primary Action */}
        <Link
          href="/applications/new"
          className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg px-3 py-2 text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Application</span>
        </Link>

        {/* Navigation */}
        <div className="space-y-4">
          <div>
            <div className="px-2 mb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Platform
            </div>
            <nav className="space-y-0.5">
              {platformItems.map((item) => (
                <NavItem key={item.href} item={item} pathname={pathname} />
              ))}
            </nav>
          </div>

          <div>
            <div className="px-2 mb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              System
            </div>
            <nav className="space-y-0.5">
              {systemItems.map((item) => (
                <NavItem key={item.href} item={item} pathname={pathname} />
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* User Footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-7 h-7 rounded-full bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
            {initials}
          </div>
          <div className="flex flex-col truncate">
            <span className="text-xs font-semibold text-slate-800 truncate">
              {displayName || " "}
            </span>
            <span className="text-[10px] text-slate-400 truncate">{email}</span>
          </div>
        </div>
        <button
          title="Log out"
          onClick={handleLogout}
          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}

function NavItem({ item, pathname }: { item: NavItemConfig; pathname: string }) {
  const active = pathname === item.href || pathname.startsWith(item.href + "/");
  return (
    <Link
      href={item.href}
      className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
        active
          ? "bg-blue-50 text-blue-700 font-semibold"
          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {cloneElement(item.icon, {
          className: `w-4 h-4 ${active ? "text-blue-600" : "text-slate-400"}`,
        })}
        <span>{item.label}</span>
      </div>
      {typeof item.count === "number" && (
        <span className="text-[11px] font-semibold text-slate-400">{item.count}</span>
      )}
      {item.badge && (
        <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-blue-600 text-white">
          {item.badge}
        </span>
      )}
    </Link>
  );
}
