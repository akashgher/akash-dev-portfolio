"use client";

import { useRouter } from "next/navigation";

export function GuestLoginLink() {
  const router = useRouter();

  const handleGuestLogin = (e: React.MouseEvent) => {
    e.preventDefault();
    localStorage.setItem("sky_guest_session", "true");
    router.push("/account");
  };

  return (
    <button
      onClick={handleGuestLogin}
      className="text-[11px] font-bold text-slate-500 hover:text-white underline decoration-slate-700 underline-offset-4 transition-all"
    >
      Continue as anonymous guest
    </button>
  );
}
