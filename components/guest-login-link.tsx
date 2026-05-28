"use client";

import { useRouter } from "next/navigation";

export function GuestLoginLink() {
  const router = useRouter();

  const handleGuestLogin = (e: React.MouseEvent) => {
    e.preventDefault();
    localStorage.setItem("sky_guest_session", "true");
    document.cookie = "sky_guest_session=true; path=/";
    window.location.href = "/account";
  };

  return (
    <button
      type="button"
      onClick={handleGuestLogin}
      className="login-guest-btn min-h-[2.75rem] px-4 py-2 rounded-full text-sm font-medium text-[color:var(--shell-accent)] hover:bg-[color:var(--shell-accent)]/10 border border-[color:var(--shell-accent-soft)] transition-all active:scale-[0.98]"
    >
      Continue as guest
    </button>
  );
}
