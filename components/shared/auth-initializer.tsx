"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/stores/auth-store";

/**
 * AuthInitializer — sahifa yuklanganda joriy sessiyani serverdan tiklaydi.
 * Bu navbar va boshqa komponentlarda login holatining to'g'ri ko'rsatilishini ta'minlaydi.
 * Faqat bir marta fetch qiladi (deduplicate), hech narsa render qilmaydi.
 */
export function AuthInitializer() {
  const fetchSession = useAuthStore((s) => s.fetchSession);
  const fetched = useRef(false);

  useEffect(() => {
    if (!fetched.current) {
      fetched.current = true;
      fetchSession();
    }
  }, [fetchSession]);

  return null;
}
