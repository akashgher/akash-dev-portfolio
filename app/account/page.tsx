import { SiteShell } from "@/components/site-shell";
import { AccountClient } from "@/components/account-client";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Dashboard | Local Guest Mode",
  description: "Manage your local notes, favorites, and saved content securely in your browser.",
};

import { getSiteConfig } from "@/lib/content";

export default async function AccountPage() {
  const config = await getSiteConfig();
  return (
    <SiteShell theme="amethyst" mainClassName="pt-0 pb-0" hideFooter={true}>
      <div className="w-full">
        <AccountClient footerData={{ 
          siteName: config.siteName, 
          footerText: config.footerText, 
          footerLinks: config.footerLinks 
        }} />
      </div>
    </SiteShell>
  );
}
