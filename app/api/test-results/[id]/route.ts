import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/test-results/[id] - Get specific test result
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const { data: testResult, error } = await supabase
      .from("test_results")
      .select(`
        *,
        tests (
          id,
          title,
          type,
          questions,
          passing_score,
          modules (
            id,
            title,
            courses (
              id,
              title
            )
          )
        ),
        profiles (
          id,
          full_name,
          email
        )
      `)
      .eq("id", params.id)
      .single()

    if (error) {
      return NextResponse.json(
        { error: "Test result not found" },
        { status: 404 }
      )
    }

    // Check if user can access this test result
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin" || profile?.role === "instructor"
    const isOwner = testResult.user_id === user.id

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      )
    }

    return NextResponse.json({ testResult })
  } catch (error) {
    console.error("Get test result error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}




