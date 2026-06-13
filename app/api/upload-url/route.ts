import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getUploadUrl } from "@/lib/supabase-storage";

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { key, contentType } = await req.json();
  return NextResponse.json({ url: await getUploadUrl(key, contentType) });
}
