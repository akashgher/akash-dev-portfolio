import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized access. Admin login required." }, { status: 401 });
    }

    const { course, modules } = await req.json();
    if (!course || !course.slug) {
      return NextResponse.json({ success: false, error: "Missing course metadata." }, { status: 400 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ success: false, error: "Database connection failed." }, { status: 500 });
    }

    // Upsert into Supabase courses table directly using the server client with custom header
    const { error } = await supabase.from("courses").upsert({
      id: course.id || course.slug,
      slug: course.slug,
      title: course.title,
      description: course.description || "",
      instructor: course.instructor || "",
      duration: course.duration || "",
      level: course.level || "Beginner",
      category: course.category || "",
      image: course.image || "",
      url: course.url || "",
      is_free: typeof course.is_free === "boolean" ? course.is_free : true,
      tags: Array.isArray(course.tags) 
        ? course.tags 
        : String(course.tags || "").split(",").map(t => t.trim()).filter(Boolean),
      modules_content: modules || [],
      updated_at: new Date().toISOString(),
    });

    if (error) {
      console.error("Failed to save course:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error saving course:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized access. Admin login required." }, { status: 401 });
    }

    const { slug } = await req.json();
    if (!slug) {
      return NextResponse.json({ success: false, error: "Missing course slug." }, { status: 400 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ success: false, error: "Database connection failed." }, { status: 500 });
    }

    // Delete course directly from courses table, RLS bypassed via custom header
    const { error } = await supabase
      .from("courses")
      .delete()
      .eq("slug", slug);

    if (error) {
      console.error("Failed to delete course:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting course:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
