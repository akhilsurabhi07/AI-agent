"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Skip admin routes — no need to track admin activity
    if (pathname.startsWith("/admin")) return;

    const track = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        await fetch("/api/track", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
          },
          body: JSON.stringify({ path: pathname }),
        });
      } catch (_) {}
    };

    track();
  }, [pathname]);

  return null;
}
