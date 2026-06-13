import { NextResponse } from "next/server";
import { getCourses } from "@/lib/content";

export async function GET() {
  try {
    const courses = await getCourses();
    return NextResponse.json(courses);
  } catch (error) {
    console.error("Failed to fetch courses in API route:", error);
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}
