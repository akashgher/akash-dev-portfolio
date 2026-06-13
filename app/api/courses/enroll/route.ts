import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { courseSlug, courseTitle, userName, purchaseKey } = await req.json();

    if (!courseSlug || !courseTitle || !userName || !purchaseKey) {
      return NextResponse.json(
        { success: false, error: "Missing required fields." },
        { status: 400 }
      );
    }

    // Get Auth Context (NextAuth session)
    const session = await auth();
    const supabase = await createClient();

    let userId = session?.user?.id || null;
    let userEmail = session?.user?.email || null;

    // Fallback/verify with Supabase Auth
    if ((!userId || !userEmail) && supabase) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        userId = userId || user.id;
        userEmail = userEmail || user.email;
      }
    }

    if (!userId || !userEmail) {
      return NextResponse.json(
        { success: false, error: "Authentication required to enroll in paid courses." },
        { status: 401 }
      );
    }

    // Validate Purchase Key
    const configuredKey = process.env.COURSE_PURCHASE_KEY;
    if (!configuredKey) {
      console.error("COURSE_PURCHASE_KEY is not configured in environment variables.");
      return NextResponse.json(
        { success: false, error: "Course purchase verification is currently unavailable." },
        { status: 500 }
      );
    }

    if (purchaseKey.trim() !== configuredKey.trim()) {
      return NextResponse.json(
        { success: false, error: "Invalid purchase key. Please check your key and try again." },
        { status: 400 }
      );
    }

    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Supabase connection is not available." },
        { status: 500 }
      );
    }

    // 1. Insert course registration tracking details into the admin table
    const { error: regError } = await supabase.from("course_registrations").insert({
      user_id: userId,
      email: userEmail,
      name: userName,
      course_slug: courseSlug,
      course_title: courseTitle,
      purchase_key: purchaseKey.trim(),
    });

    if (regError) {
      console.error("Failed to log registration in course_registrations table:", regError);
      // We can continue with the enrollment process even if logging fails,
      // but let's notify or keep track of the error logs.
    }

    // 2. Generate certificate ID and user enrollment record
    const certId = `SKY-CERT-${courseSlug.substring(0, 4).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const newEnrollment = {
      courseSlug,
      enrolledAt: Date.now(),
      userName,
      certificateId: certId,
    };

    // 3. Save the enrollment record in the standard workspace database so user can access it
    const { error: enrollError } = await supabase.from("user_workspace_data").upsert({
      user_id: userId,
      store_name: "course_enrollments",
      item_id: courseSlug,
      data: newEnrollment,
      updated_at: new Date().toISOString()
    });

    if (enrollError) {
      console.error("Failed to save enrollment to user_workspace_data:", enrollError);
      return NextResponse.json(
        { success: false, error: "Failed to save course enrollment. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      enrollment: newEnrollment,
    });
  } catch (error) {
    console.error("Unexpected error during course enrollment:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
