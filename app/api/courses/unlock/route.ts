import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { courseSlug, courseTitle, purchaseKey } = await req.json();

    if (!courseSlug || !courseTitle || !purchaseKey) {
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
        { success: false, error: "Authentication required to unlock premium courses." },
        { status: 401 }
      );
    }

    // Validate Purchase Key
    const configuredKey = process.env.COURSE_PURCHASE_KEY;
    if (!configuredKey) {
      console.error("COURSE_PURCHASE_KEY is not configured in environment variables.");
      return NextResponse.json(
        { success: false, error: "Course verification is currently unavailable." },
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

    // 1. Fetch current enrollment data to maintain userName and certificate ID
    const { data: enrollData } = await supabase
      .from("user_workspace_data")
      .select("data")
      .eq("user_id", userId)
      .eq("store_name", "course_enrollments")
      .eq("item_id", courseSlug)
      .maybeSingle();

    const currentEnrollment = enrollData?.data || {};
    const updatedEnrollment = {
      ...currentEnrollment,
      courseSlug,
      unlocked: true,
      unlockedAt: Date.now(),
      // Ensure basic keys are set in case it's a fallback
      userName: currentEnrollment.userName || "Student",
      certificateId: currentEnrollment.certificateId || `SKY-CERT-${courseSlug.substring(0, 4).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      enrolledAt: currentEnrollment.enrolledAt || Date.now(),
    };

    // 2. Insert registration log details into the course_registrations table
    const { error: regError } = await supabase.from("course_registrations").insert({
      user_id: userId,
      email: userEmail,
      name: updatedEnrollment.userName,
      course_slug: courseSlug,
      course_title: courseTitle,
      purchase_key: purchaseKey.trim(),
    });

    if (regError) {
      console.error("Failed to log registration in course_registrations table:", regError);
    }

    // 3. Update the enrollment record in the standard workspace database to set unlocked to true
    const { error: enrollError } = await supabase.from("user_workspace_data").upsert({
      user_id: userId,
      store_name: "course_enrollments",
      item_id: courseSlug,
      data: updatedEnrollment,
      updated_at: new Date().toISOString()
    });

    if (enrollError) {
      console.error("Failed to update enrollment in user_workspace_data:", enrollError);
      return NextResponse.json(
        { success: false, error: "Failed to unlock course. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      enrollment: updatedEnrollment,
    });
  } catch (error) {
    console.error("Unexpected error during course unlock:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
