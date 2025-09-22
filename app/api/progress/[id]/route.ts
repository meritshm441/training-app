import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/progress/[id] - Get specific progress record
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

    const { data: progress, error } = await supabase
      .from("progress")
      .select(`
        *,
        modules (
          id,
          title,
          description,
          content,
          video_url,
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
      .eq("id", params.id)
      .single()

    if (error) {
      return NextResponse.json(
        { error: "Progress record not found" },
        { status: 404 }
      )
    }

    // Check if user can access this progress record
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin" || profile?.role === "instructor"
    const isOwner = progress.user_id === user.id

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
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

// PUT /api/progress/[id] - Update progress record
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

    // Get the progress record to check ownership
    const { data: existingProgress } = await supabase
      .from("progress")
      .select("user_id")
      .eq("id", params.id)
      .single()

    if (!existingProgress) {
      return NextResponse.json(
        { error: "Progress record not found" },
        { status: 404 }
      )
    }

    // Check if user is admin or instructor, or owns the progress record
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin" || profile?.role === "instructor"
    const isOwner = existingProgress.user_id === user.id

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      )
    }

    const { completed } = await request.json()

    const updateData: any = {}
    if (completed !== undefined) {
      updateData.completed = completed
      updateData.completed_at = completed ? new Date().toISOString() : null
    }

    const { data, error } = await supabase
      .from("progress")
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

    return NextResponse.json({ progress: data })
  } catch (error) {
    console.error("Update progress error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/progress/[id] - Delete progress record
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

    // Get the progress record to check ownership
    const { data: existingProgress } = await supabase
      .from("progress")
      .select("user_id")
      .eq("id", params.id)
      .single()

    if (!existingProgress) {
      return NextResponse.json(
        { error: "Progress record not found" },
        { status: 404 }
      )
    }

    // Check if user is admin or instructor, or owns the progress record
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin" || profile?.role === "instructor"
    const isOwner = existingProgress.user_id === user.id

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      )
    }

    const { error } = await supabase
      .from("progress")
      .delete()
      .eq("id", params.id)

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ message: "Progress record deleted successfully" })
  } catch (error) {
    console.error("Delete progress error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}




