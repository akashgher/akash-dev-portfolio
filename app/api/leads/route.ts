import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const form = await req.formData();

  const data = {
    name: String(form.get("name") || ""),
    email: String(form.get("email") || ""),
    company: String(form.get("company") || ""),
    budget: String(form.get("budget") || ""),
    message: String(form.get("message") || ""),
    source: "studio.sky.in",
  };

  const supabase = await createClient();

  if (supabase) {
    const { error } = await supabase.from('leads').insert(data);
    if (error) {
      console.error("Error inserting lead into Supabase:", error);
    }
  }

  if (req.headers.get("accept")?.includes("application/json")) {
    return NextResponse.json({ success: true });
  }

  return NextResponse.redirect(new URL("/studio?sent=1", req.url));
}
