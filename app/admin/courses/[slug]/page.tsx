import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CourseCmsClient } from "@/components/admin/course-cms-client";

export const dynamic = "force-dynamic";

interface CourseEditPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CourseEditPage({ params }: CourseEditPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  if (!supabase) {
    notFound();
  }

  // Fetch all details of the selected course
  const { data: course, error } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !course) {
    notFound();
  }

  return (
    <div>
      <CourseCmsClient initialCourse={course} />
    </div>
  );
}
