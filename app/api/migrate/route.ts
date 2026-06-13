import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import fs from "node:fs/promises";
import path from "node:path";
import { parseCourseMarkdown } from "@/lib/content";

export async function GET() {
  try {
    const supabase = await createClient();

    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Supabase server client not initialized." },
        { status: 500 }
      );
    }
    const coursesRoot = path.join(process.cwd(), "content", "courses");

    const scanDir = async (dir: string): Promise<string[]> => {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      const files: string[] = [];
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          const subFiles = await scanDir(fullPath);
          files.push(...subFiles);
        } else if (entry.isFile() && (entry.name.endsWith(".md") || entry.name.endsWith(".mdx"))) {
          files.push(fullPath);
        }
      }
      return files;
    };

    const filePaths = await scanDir(coursesRoot);
    const results = [];

    for (const filePath of filePaths) {
      const file = path.basename(filePath);
      
      let parsedCourse;
      try {
        const fileContent = await fs.readFile(filePath, "utf8");
        parsedCourse = parseCourseMarkdown(fileContent);
      } catch (err: any) {
        console.warn(`[Migration] Skipping file "${file}" due to parsing error:`, err);
        continue;
      }

      // Only migrate paid courses to the database - free courses are local-only
      const isFree = typeof parsedCourse.isFree === "boolean" ? parsedCourse.isFree : true;
      if (isFree) {
        console.log(`[Migration] Skipping free course "${file}" - local only.`);
        continue;
      }

      const slug = parsedCourse.slug || file.replace(/\.mdx?$/, "");
      const id = parsedCourse.id || slug;
      
      // Build modules content
      const modulesContent = (parsedCourse.chapters || []).map((chapter: any) => ({
        title: chapter.title,
        description: chapter.description || "",
        lessons: (chapter.lessons || []).map((lesson: any) => ({
          title: lesson.title,
          type: lesson.type || "theory",
          estimatedMinutes: lesson.estimatedMinutes || 10,
          content: lesson.content || ""
        }))
      }));

      // Upsert into Supabase courses table directly using the server client with custom header
      const { error } = await supabase.from("courses").upsert({
        id,
        slug,
        title: parsedCourse.title || slug,
        description: parsedCourse.description || "",
        instructor: parsedCourse.instructor || "",
        duration: parsedCourse.duration || "",
        level: parsedCourse.level || "Beginner",
        category: parsedCourse.category || "",
        image: parsedCourse.image || "",
        url: parsedCourse.url || "",
        is_free: typeof parsedCourse.isFree === "boolean" ? parsedCourse.isFree : true,
        tags: parsedCourse.tags || [],
        modules_content: modulesContent,
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error(`Error migrating course ${slug}:`, error);
        results.push({ slug, success: false, error });
      } else {
        results.push({ slug, success: true });
      }
    }

    return NextResponse.json({
      message: "Migration completed successfully.",
      results,
    });
  } catch (error: any) {
    console.error("Migration failed:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
