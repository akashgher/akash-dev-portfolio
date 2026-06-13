import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CourseRegistrationsAdmin() {
  const supabase = await createClient();
  let registrations: any[] = [];
  let dbError: any = null;

  if (supabase) {
    const { data, error } = await supabase
      .from("course_registrations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      dbError = error;
    } else if (data) {
      registrations = data;
    }
  } else {
    dbError = { message: "Supabase client could not be initialized. Please check your configuration." };
  }

  return (
    <div>
      <h1 className="text-3xl font-black tracking-tight text-white">Course Registrations</h1>
      <p className="mt-2 text-zinc-450">
        Monitor and track premium course purchase registrations and verification keys used by students.
      </p>

      {dbError ? (
        <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6 text-zinc-300">
          <h3 className="text-lg font-bold text-amber-400">Supabase Table Required</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            It looks like the <code>course_registrations</code> table doesn't exist yet, or there is a database issue:
            <br />
            <span className="text-red-400 text-xs font-mono">{dbError.message || JSON.stringify(dbError)}</span>
          </p>
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-500 mb-2">
              SQL Migration script to execute:
            </p>
            <pre className="overflow-x-auto rounded-xl border border-zinc-800 bg-black/60 p-4 text-[11px] font-mono text-zinc-450 leading-5">
{`create table course_registrations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null,
  email text not null,
  name text not null,
  course_slug text not null,
  course_title text not null,
  purchase_key text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table course_registrations enable row level security;

-- Allow all users to insert new purchase registrations
create policy "Allow insert for all users" on course_registrations
  for insert with check (true);

-- Allow ADMIN users to view all registrations
create policy "Allow select for admin" on course_registrations
  for select using (auth.jwt() ->> 'email' = 'admin@sky.in');`}
            </pre>
            <p className="mt-3 text-xs text-zinc-500">
              Run the above script in your **Supabase Dashboard &gt; SQL Editor** to initialize the registration storage.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/40 backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-zinc-900/80 text-zinc-400 font-bold border-b border-zinc-800 text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Course</th>
                  <th className="p-4 font-mono">Key Used</th>
                  <th className="p-4">Registered Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {registrations.length > 0 ? (
                  registrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-4 font-semibold text-white">{reg.name}</td>
                      <td className="p-4 text-zinc-400">{reg.email}</td>
                      <td className="p-4">
                        <span className="block font-medium text-zinc-200">{reg.course_title}</span>
                        <span className="block text-xs text-zinc-650 font-mono mt-0.5">{reg.course_slug}</span>
                      </td>
                      <td className="p-4 font-mono text-xs text-cyan-400 bg-cyan-950/10 rounded-md inline-block my-3 ml-4">
                        {reg.purchase_key}
                      </td>
                      <td className="p-4 text-zinc-500 text-xs">
                        {new Date(reg.created_at).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-500 font-medium">
                      No course registrations recorded in the database yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
