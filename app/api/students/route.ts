export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/students - Get all students (admin only)
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Check if user is admin or instructor
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profile?.role !== "admin" && profile?.role !== "instructor") {
      return NextResponse.json(
        { error: "Forbidden. Admin or instructor role required." },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const role = searchParams.get("role") || "student"

    const { data: students, error } = await supabase
      .from("profiles")
      .select(`
        *,
        enrollments (
          id,
          course_id,
          enrolled_at,
          completed_at,
          courses (
            id,
            title
          )
        ),
        progress (
          id,
          module_id,
          completed,
          completed_at,
          modules (
            id,
            title,
            courses (
              id,
              title
            )
          )
        ),
        test_results (
          id,
          test_id,
          score,
          completed_at,
          tests (
            id,
            title,
            modules (
              id,
              title
            )
          )
        )
      `)
      .eq("role", role)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ students })
  } catch (error) {
    console.error("Get students error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}




