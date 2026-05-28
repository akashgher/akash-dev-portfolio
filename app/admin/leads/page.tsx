import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LeadsAdmin() {
  const supabase = await createClient();
  let leads: any[] = [];

  if (supabase) {
    const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
    if (data) {
      leads = data.map((l: any) => ({
        id: l.id,
        name: l.name,
        email: l.email,
        company: l.company || "-",
        budget: l.budget || "-",
        status: l.status || "NEW",
        createdAt: l.created_at,
      }));
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-black">Leads</h1>
      <p className="mt-2 text-zinc-400">Studio inquiries are stored securely in the Supabase database.</p>
      <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900 text-zinc-400">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Company</th>
              <th className="p-3">Budget</th>
              <th className="p-3">Status</th>
              <th className="p-3">Created</th>
            </tr>
          </thead>
          <tbody>
            {leads.length > 0 ? (
              leads.map((lead) => (
                <tr key={lead.id} className="border-t border-zinc-800">
                  <td className="p-3">{lead.name}</td>
                  <td className="p-3">{lead.email}</td>
                  <td className="p-3">{lead.company}</td>
                  <td className="p-3">{lead.budget}</td>
                  <td className="p-3">{lead.status}</td>
                  <td className="p-3 text-zinc-500">{new Date(lead.createdAt).toLocaleString()}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-6 text-center text-zinc-500">
                  No leads found in database.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
