import { SiteShell } from "@/components/site-shell";
import { AccountClient } from "@/components/account-client";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Dashboard | Local Guest Mode",
  description: "Manage your local notes, favorites, and saved content securely in your browser.",
};

export default function AccountPage() {
  return (
    <SiteShell theme="amethyst" mainClassName="pt-24 pb-20">
      <div className="site-container px-6">
        <AccountClient />
      </div>
    </SiteShell>
  );
}
