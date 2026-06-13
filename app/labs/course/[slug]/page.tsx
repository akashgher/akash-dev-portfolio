import { CourseViewerClient } from "@/components/labs/course-viewer-client";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { auth } from "@/auth";
import fs from "node:fs/promises";
import path from "node:path";
import { parseCourseMarkdown } from "@/lib/content";

export const dynamic = "force-dynamic";

async function getLocalCourse(slug: string) {
  try {
    const searchPaths = [
      path.join(/*turbopackIgnore: true*/ process.cwd(), "content", "courses", "free", `${slug}.md`),
      path.join(/*turbopackIgnore: true*/ process.cwd(), "content", "courses", "free", `${slug}.mdx`),
      path.join(/*turbopackIgnore: true*/ process.cwd(), "content", "courses", "paid", `${slug}.md`),
      path.join(/*turbopackIgnore: true*/ process.cwd(), "content", "courses", "paid", `${slug}.mdx`),
      path.join(/*turbopackIgnore: true*/ process.cwd(), "content", "courses", `${slug}.md`),
      path.join(/*turbopackIgnore: true*/ process.cwd(), "content", "courses", `${slug}.mdx`),
    ];

    let fileContent: string | null = null;
    for (const searchPath of searchPaths) {
      try {
        fileContent = await fs.readFile(searchPath, "utf8");
        break;
      } catch {}
    }

    if (!fileContent) {
      throw new Error(`Course file for slug "${slug}" not found.`);
    }

    const parsedData = parseCourseMarkdown(fileContent);
    
    const modulesContent = (parsedData.chapters || []).map((chapter: any) => ({
      title: chapter.title,
      description: chapter.description || "",
      lessons: (chapter.lessons || []).map((lesson: any) => ({
        title: lesson.title,
        type: lesson.type || "theory",
        estimatedMinutes: lesson.estimatedMinutes || 10,
        content: lesson.content || ""
      }))
    }));

    return {
      id: parsedData.id || parsedData.slug || slug,
      slug: parsedData.slug || slug,
      title: parsedData.title || slug,
      description: parsedData.description || "",
      instructor: parsedData.instructor || "",
      duration: parsedData.duration || "",
      level: parsedData.level || "Beginner",
      category: parsedData.category || "",
      image: parsedData.image || "",
      url: parsedData.url || "",
      isFree: typeof parsedData.isFree === "boolean" ? parsedData.isFree : true,
      tags: parsedData.tags || [],
      modules_content: modulesContent,
    };
  } catch (err) {
    console.warn(`[Local Course Load] Failed to load local course "${slug}":`, err);
    return null;
  }
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const localCourse = await getLocalCourse(slug);
  let mappedCourse: any = null;
  let dbError = false;

  if (localCourse && localCourse.isFree) {
    // If course is free, load it directly from the local file system (no database query needed)
    mappedCourse = localCourse;
  } else {
    // If course is paid, load it from Supabase
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("courses")
          .select("*")
          .eq("slug", slug)
          .single();

        if (!error && data) {
          mappedCourse = {
            id: data.id || data.slug,
            slug: data.slug,
            title: data.title,
            description: data.description,
            instructor: data.instructor,
            duration: data.duration,
            level: data.level,
            category: data.category,
            image: data.image,
            url: data.url,
            isFree: data.is_free,
            tags: data.tags || [],
            modules_content: data.modules_content || [],
          };
        } else {
          dbError = true;
        }
      } catch (err) {
        dbError = true;
      }
    } else {
      dbError = true;
    }

    // Fallback to local files if database is offline or missing the paid course
    if (!mappedCourse && localCourse) {
      mappedCourse = localCourse;
    }
  }

  if (!mappedCourse) {
    notFound();
  }

  // 2. Authorization verification for paid course content security
  let isUnlocked = mappedCourse.isFree;

  if (!isUnlocked) {
    const session = await auth();
    if (session?.user?.role === "ADMIN") {
      isUnlocked = true;
    } else {
      let userId = session?.user?.id || null;

      // Fallback/verify with Supabase Auth
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) userId = user.id;
      }

      if (userId) {
        // Check enrollment status in user_workspace_data
        const { data: enrollData } = await supabase
          .from("user_workspace_data")
          .select("data")
          .eq("user_id", userId)
          .eq("store_name", "course_enrollments")
          .eq("item_id", slug)
          .maybeSingle();

        if (enrollData?.data?.unlocked) {
          isUnlocked = true;
        }
      }
    }
  }

  // 3. If course is NOT unlocked, strip the markdown body content from all lessons except the first module (preview)
  if (!isUnlocked && mappedCourse.modules_content) {
    mappedCourse.modules_content = mappedCourse.modules_content.map((mod: any, mIdx: number) => ({
      ...mod,
      lessons: (mod.lessons || []).map((les: any) => ({
        title: les.title,
        type: les.type,
        estimatedMinutes: les.estimatedMinutes,
        content: mIdx === 0 ? les.content : "", // ALLOW PREVIEW FOR UNIT 0
      })),
    }));
  }

  return <CourseViewerClient course={mappedCourse} />;
}

