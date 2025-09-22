import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/progress - Get progress for current user or all if admin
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
    const courseId = searchParams.get("courseId")

    // Check if user is admin or instructor
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin" || profile?.role === "instructor"

    let query = supabase
      .from("progress")
      .select(`
        *,
        modules (
          id,
          title,
          order_index,
          courses (
            id,
            title
          )
        ),
        profiles (
          id,
          full_name,
          email
        )
      `)

    // If not admin, only show current user's progress
    if (!isAdmin) {
      query = query.eq("user_id", user.id)
    } else if (userId) {
      // Admin can filter by specific user
      query = query.eq("user_id", userId)
    }

    // Filter by course if specified
    if (courseId) {
      query = query.eq("modules.course_id", courseId)
    }

    const { data: progress, error } = await query.order("completed_at", { ascending: false })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ progress })
  } catch (error) {
    console.error("Get progress error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/progress - Mark module as completed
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

    const { moduleId, completed, userId } = await request.json()

    if (!moduleId) {
      return NextResponse.json(
        { error: "Module ID is required" },
        { status: 400 }
      )
    }

    // Check if user is admin or instructor (can update others' progress)
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin" || profile?.role === "instructor"
    const targetUserId = isAdmin && userId ? userId : user.id

    // Check if progress record exists
    const { data: existingProgress } = await supabase
      .from("progress")
      .select("id")
      .eq("user_id", targetUserId)
      .eq("module_id", moduleId)
      .single()

    let data, error

    if (existingProgress) {
      // Update existing progress
      const updateData: any = { completed }
      if (completed) {
        updateData.completed_at = new Date().toISOString()
      } else {
        updateData.completed_at = null
      }

      const result = await supabase
        .from("progress")
        .update(updateData)
        .eq("id", existingProgress.id)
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

      data = result.data
      error = result.error
    } else {
      // Create new progress record
      const result = await supabase
        .from("progress")
        .insert({
          user_id: targetUserId,
          module_id: moduleId,
          completed,
          completed_at: completed ? new Date().toISOString() : null,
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

      data = result.data
      error = result.error
    }

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ progress: data }, { status: 201 })
  } catch (error) {
    console.error("Create/update progress error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}




