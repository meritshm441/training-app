export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/dashboard - Get dashboard data based on user role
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

    // Get user profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      )
    }

    const isAdmin = profile.role === "admin" || profile.role === "instructor"

    if (isAdmin) {
      // Return admin dashboard data
      return await getAdminDashboardData(supabase)
    } else {
      // Return student dashboard data
      return await getStudentDashboardData(supabase, user.id)
    }
  } catch (error) {
    console.error("Get dashboard error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

async function getAdminDashboardData(supabase: any) {
  // Get admin stats
  const [
    { count: totalCourses },
    { count: totalStudents },
    { count: totalEnrollments },
    { count: totalModules }
  ] = await Promise.all([
    supabase.from("courses").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("enrollments").select("*", { count: "exact", head: true }),
    supabase.from("modules").select("*", { count: "exact", head: true })
  ])

  // Get recent enrollments
  const { data: recentEnrollments } = await supabase
    .from("enrollments")
    .select(`
      *,
      courses (
        id,
        title
      ),
      profiles (
        id,
        full_name,
        email
      )
    `)
    .order("enrolled_at", { ascending: false })
    .limit(5)

  // Get recent progress
  const { data: recentProgress } = await supabase
    .from("progress")
    .select(`
      *,
      modules (
        id,
        title,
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
    .eq("completed", true)
    .order("completed_at", { ascending: false })
    .limit(5)

  return NextResponse.json({
    type: "admin",
    stats: {
      totalCourses,
      totalStudents,
      totalEnrollments,
      totalModules
    },
    recentEnrollments: recentEnrollments || [],
    recentProgress: recentProgress || []
  })
}

async function getStudentDashboardData(supabase: any, userId: string) {
  // Get enrolled courses with progress
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select(`
      *,
      courses (
        id,
        title,
        description,
        thumbnail_url,
        modules (
          id,
          title,
          progress (
            completed
          )
        )
      )
    `)
    .eq("user_id", userId)

  // Calculate overall progress
  const totalModules = enrollments?.reduce((acc, enrollment) => 
    acc + (enrollment.courses?.modules?.length || 0), 0) || 0

  const completedModules = enrollments?.reduce(
    (acc, enrollment) =>
      acc +
      (enrollment.courses?.modules?.filter((module: any) => 
        module.progress?.some((p: any) => p.completed)).length || 0),
    0,
  ) || 0

  const overallProgress = totalModules > 0 ? (completedModules / totalModules) * 100 : 0

  // Get recent progress
  const { data: recentProgress } = await supabase
    .from("progress")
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
    .eq("user_id", userId)
    .eq("completed", true)
    .order("completed_at", { ascending: false })
    .limit(5)

  // Get recent test results
  const { data: recentTestResults } = await supabase
    .from("test_results")
    .select(`
      *,
      tests (
        id,
        title,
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
    .eq("user_id", userId)
    .order("completed_at", { ascending: false })
    .limit(5)

  return NextResponse.json({
    type: "student",
    stats: {
      enrolledCourses: enrollments?.length || 0,
      completedModules,
      totalModules,
      overallProgress: Math.round(overallProgress)
    },
    enrollments: enrollments || [],
    recentProgress: recentProgress || [],
    recentTestResults: recentTestResults || []
  })
}




