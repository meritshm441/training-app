import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/tests/[id] - Get a specific test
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

    const { data: test, error } = await supabase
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
      .eq("id", params.id)
      .single()

    if (error) {
      return NextResponse.json(
        { error: "Test not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ test })
  } catch (error) {
    console.error("Get test error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT /api/tests/[id] - Update a test
export async function PUT(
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

    const { title, type, questions, passingScore } = await request.json()

    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (type !== undefined) {
      if (!["pre", "post"].includes(type)) {
        return NextResponse.json(
          { error: "Type must be 'pre' or 'post'" },
          { status: 400 }
        )
      }
      updateData.type = type
    }
    if (questions !== undefined) updateData.questions = questions
    if (passingScore !== undefined) updateData.passing_score = passingScore

    const { data, error } = await supabase
      .from("tests")
      .update(updateData)
      .eq("id", params.id)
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

    return NextResponse.json({ test: data })
  } catch (error) {
    console.error("Update test error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/tests/[id] - Delete a test
export async function DELETE(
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

    const { error } = await supabase
      .from("tests")
      .delete()
      .eq("id", params.id)

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: "Test deleted successfully" })
  } catch (error) {
    console.error("Delete test error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}




