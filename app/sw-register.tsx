"use client";

import { useEffect } from "react";

// Service worker'ı yalnızca canlı derlemede kaydeder (geliştirmede önbellek karışmasın).
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);
  return null;
}
