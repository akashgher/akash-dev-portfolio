"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function LocalSessionRedirect() {
  const router = useRouter();

  useEffect(() => {
    const isGuest = localStorage.getItem("sky_guest_session") === "true";
    const isLocalUser = localStorage.getItem("sky_local_user") !== null;
    
    if (isGuest || isLocalUser) {
      router.replace("/account");
    }
  }, [router]);

  return null;
}
