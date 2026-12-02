"use client";

import { useEffect, useState } from "react";
import { User } from "lucide-react";
import { api } from "@/lib/api";
import type { Profile } from "@/lib/types";
import { ROLE_OPTIONS } from "@/lib/types";
import { useApp } from "@/lib/store";

export function ProfileMini() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const setView = useApp((s) => s.setView);

  useEffect(() => {
    let active = true;
    api.getProfile().then((r) => {
      if (active) setProfile(r.profile);
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const roleLabel =
    ROLE_OPTIONS.find((r) => r.value === profile?.role)?.label ?? profile?.role ?? "—";

  return (
    <button
      onClick={() => setView("profile")}
      className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-sidebar-accent"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-idea text-white">
        {profile?.name?.[0]?.toUpperCase() ?? <User className="h-4 w-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-sidebar-foreground">
          {profile?.name ?? "Memuat..."}
        </div>
        <div className="truncate text-[11px] text-sidebar-foreground/50">{roleLabel}</div>
      </div>
    </button>
  );
}
