"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";

/**
 * Fast & Hydration-safe auth guard.
 * Checks auth state immediately without artificial timeouts.
 */
export function useAuthGuard(requiredRole?: string) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);

    const state = useAuthStore.getState();
    if (!state.isAuthenticated) {
      router.push("/login");
      return;
    }
    if (requiredRole && state.user?.role !== requiredRole) {
      router.push(
        state.user?.role === "ADMIN" ? "/admin" :
        state.user?.role === "TEACHER" ? "/teacher" : "/dashboard"
      );
    }
  }, [router, requiredRole]);

  const ready = hydrated && isAuthenticated && (!requiredRole || user?.role === requiredRole);

  return { ready, user, isAuthenticated };
}

