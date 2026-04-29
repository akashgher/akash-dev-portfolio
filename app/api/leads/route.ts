import { NextResponse } from "next/server";
import { appendLead } from "@/lib/content";

export async function POST(req: Request) {
  const form = await req.formData();

  await appendLead({
    name: String(form.get("name") || ""),
    email: String(form.get("email") || ""),
    company: String(form.get("company") || ""),
    budget: String(form.get("budget") || ""),
    message: String(form.get("message") || ""),
    source: "studio.sky.in",
  });

  return NextResponse.redirect(new URL("/studio?sent=1", req.url));
}
