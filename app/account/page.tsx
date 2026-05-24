import { SiteShell } from "@/components/site-shell";
import { AccountClient } from "@/components/account-client";
import { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "My Dashboard | Command Center",
  description: "Manage your notes, favorites, and saved content securely.",
};

import { getSiteConfig } from "@/lib/content";

export default async function AccountPage() {
  const config = await getSiteConfig();
  const supabase = await createClient();
  
  let user = null;
  let profile = null;

  if (supabase) {
    const { data } = await supabase.auth.getUser();
    user = data?.user || null;

    if (user) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      profile = profileData;
    }
  }

  return (
    <SiteShell theme="amethyst" mainClassName="pt-0 pb-0" hideFooter={true}>
      <div className="w-full">
        <AccountClient 
          user={user}
          profile={profile}
          footerData={{ 
            siteName: config.siteName, 
            footerText: config.footerText, 
            footerLinks: config.footerLinks 
          }} 
        />
      </div>
    </SiteShell>
  );
}
