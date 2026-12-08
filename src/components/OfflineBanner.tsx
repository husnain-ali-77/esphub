"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

/** Shows a banner while the device has no internet connection. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  if (!offline) return null;
  return (
    <div role="alert" className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-2 bg-danger px-4 py-2 text-sm font-medium text-bg">
      <WifiOff className="size-4 shrink-0" aria-hidden />
      You're offline. Check your connection — changes can't be saved until you're back online.
    </div>
  );
}
