import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/test-results - Get test results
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

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const testId = searchParams.get("testId")

    // Check if user is admin or instructor
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin" || profile?.role === "instructor"

    let query = supabase
      .from("test_results")
      .select(`
        *,
        tests (
          id,
          title,
          type,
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

    // If not admin, only show current user's results
    if (!isAdmin) {
      query = query.eq("user_id", user.id)
    } else if (userId) {
      // Admin can filter by specific user
      query = query.eq("user_id", userId)
    }

    // Filter by test if specified
    if (testId) {
      query = query.eq("test_id", testId)
    }

    const { data: testResults, error } = await query.order("completed_at", { ascending: false })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ testResults })
  } catch (error) {
    console.error("Get test results error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/test-results - Submit test results
export async function POST(request: NextRequest) {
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

    const { testId, answers, score } = await request.json()

    if (!testId || !answers || score === undefined) {
      return NextResponse.json(
        { error: "Test ID, answers, and score are required" },
        { status: 400 }
      )
    }

    // Check if user already has results for this test
    const { data: existingResult } = await supabase
      .from("test_results")
      .select("id")
      .eq("user_id", user.id)
      .eq("test_id", testId)
      .single()

    if (existingResult) {
      return NextResponse.json(
        { error: "Test already completed" },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from("test_results")
      .insert({
        user_id: user.id,
        test_id: testId,
        score,
        answers,
      })
      .select(`
        *,
        tests (
          id,
          title,
          type,
          passing_score,
          modules (
            id,
            title,
            courses (
              id,
              title
            )
          )
        )
      `)
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ testResult: data }, { status: 201 })
  } catch (error) {
    console.error("Submit test result error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}




