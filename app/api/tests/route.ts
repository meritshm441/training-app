import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/tests - Get tests (for a specific module or all)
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
    const moduleId = searchParams.get("moduleId")

    let query = supabase
      .from("tests")
      .select(`
        *,
        modules (
          id,
          title,
          courses (
            id,
            title
          )
        )
      `)

    if (moduleId) {
      query = query.eq("module_id", moduleId)
    }

    const { data: tests, error } = await query.order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ tests })
  } catch (error) {
    console.error("Get tests error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/tests - Create a new test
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

    const { moduleId, title, type, questions, passingScore } = await request.json()

    if (!moduleId || !title || !questions) {
      return NextResponse.json(
        { error: "Module ID, title, and questions are required" },
        { status: 400 }
      )
    }

    if (!["pre", "post"].includes(type)) {
      return NextResponse.json(
        { error: "Type must be 'pre' or 'post'" },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from("tests")
      .insert({
        module_id: moduleId,
        title,
        type,
        questions,
        passing_score: passingScore || 70,
      })
      .select(`
        *,
        modules (
          id,
          title,
          courses (
            id,
            title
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

    return NextResponse.json({ test: data }, { status: 201 })
  } catch (error) {
    console.error("Create test error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}




