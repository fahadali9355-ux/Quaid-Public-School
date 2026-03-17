"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";

/**
 * Hydration-safe auth guard.
 * Waits for zustand to finish loading from localStorage before checking auth.
 */
export function useAuthGuard(requiredRole?: string) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  // Wait for client-side hydration — zustand persist loads from localStorage
  // asynchronously, so we need to wait before checking auth state
  useEffect(() => {
    setHydrated(true);
  }, []);

  // Only redirect AFTER hydration is done
  useEffect(() => {
    if (!hydrated) return;

    // Give zustand a tick to apply persisted state
    const timer = setTimeout(() => {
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
    }, 50);

    return () => clearTimeout(timer);
  }, [hydrated, router, requiredRole]);

  const ready = hydrated && isAuthenticated && (!requiredRole || user?.role === requiredRole);

  return { ready, user, isAuthenticated };
}
