export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// GET /api/analytics - Get analytics data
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
    const type = searchParams.get("type") || "overview"

    let analyticsData

    switch (type) {
      case "overview":
        analyticsData = await getOverviewAnalytics(supabase)
        break
      case "courses":
        analyticsData = await getCourseAnalytics(supabase)
        break
      case "students":
        analyticsData = await getStudentAnalytics(supabase)
        break
      case "progress":
        analyticsData = await getProgressAnalytics(supabase)
        break
      case "tests":
        analyticsData = await getTestAnalytics(supabase)
        break
      default:
        return NextResponse.json(
          { error: "Invalid analytics type" },
          { status: 400 }
        )
    }

    return NextResponse.json({ analytics: analyticsData })
  } catch (error) {
    console.error("Get analytics error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

async function getOverviewAnalytics(supabase: any) {
  // Get basic counts
  const [
    { count: totalCourses },
    { count: totalStudents },
    { count: totalEnrollments },
    { count: totalModules },
    { count: totalProgress },
    { count: totalTestResults }
  ] = await Promise.all([
    supabase.from("courses").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("enrollments").select("*", { count: "exact", head: true }),
    supabase.from("modules").select("*", { count: "exact", head: true }),
    supabase.from("progress").select("*", { count: "exact", head: true }),
    supabase.from("test_results").select("*", { count: "exact", head: true })
  ])

  // Get completed progress count
  const { count: completedProgress } = await supabase
    .from("progress")
    .select("*", { count: "exact", head: true })
    .eq("completed", true)

  // Get completed enrollments count
  const { count: completedEnrollments } = await supabase
    .from("enrollments")
    .select("*", { count: "exact", head: true })
    .not("completed_at", "is", null)

  // Calculate completion rates
  const progressCompletionRate = totalProgress > 0 ? (completedProgress / totalProgress) * 100 : 0
  const enrollmentCompletionRate = totalEnrollments > 0 ? (completedEnrollments / totalEnrollments) * 100 : 0

  return {
    totalCourses,
    totalStudents,
    totalEnrollments,
    totalModules,
    totalProgress,
    totalTestResults,
    completedProgress,
    completedEnrollments,
    progressCompletionRate: Math.round(progressCompletionRate),
    enrollmentCompletionRate: Math.round(enrollmentCompletionRate)
  }
}

async function getCourseAnalytics(supabase: any) {
  const { data: courses } = await supabase
    .from("courses")
    .select(`
      *,
      modules (
        id,
        progress (
          id,
          completed
        )
      ),
      enrollments (
        id,
        completed_at
      )
    `)

  return courses?.map(course => {
    const totalModules = course.modules?.length || 0
    const completedModules = course.modules?.reduce((acc: number, module: any) => 
      acc + (module.progress?.filter((p: any) => p.completed).length || 0), 0) || 0
    const totalEnrollments = course.enrollments?.length || 0
    const completedEnrollments = course.enrollments?.filter((e: any) => e.completed_at).length || 0

    return {
      id: course.id,
      title: course.title,
      totalModules,
      completedModules,
      totalEnrollments,
      completedEnrollments,
      moduleCompletionRate: totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0,
      enrollmentCompletionRate: totalEnrollments > 0 ? Math.round((completedEnrollments / totalEnrollments) * 100) : 0
    }
  }) || []
}

async function getStudentAnalytics(supabase: any) {
  const { data: students } = await supabase
    .from("profiles")
    .select(`
      *,
      enrollments (
        id,
        completed_at
      ),
      progress (
        id,
        completed
      ),
      test_results (
        id,
        score
      )
    `)
    .eq("role", "student")

  return students?.map(student => {
    const totalEnrollments = student.enrollments?.length || 0
    const completedEnrollments = student.enrollments?.filter((e: any) => e.completed_at).length || 0
    const totalProgress = student.progress?.length || 0
    const completedProgress = student.progress?.filter((p: any) => p.completed).length || 0
    const totalTests = student.test_results?.length || 0
    const averageScore = totalTests > 0 ? 
      Math.round(student.test_results.reduce((acc: number, tr: any) => acc + tr.score, 0) / totalTests) : 0

    return {
      id: student.id,
      fullName: student.full_name,
      email: student.email,
      totalEnrollments,
      completedEnrollments,
      totalProgress,
      completedProgress,
      totalTests,
      averageScore,
      enrollmentCompletionRate: totalEnrollments > 0 ? Math.round((completedEnrollments / totalEnrollments) * 100) : 0,
      progressCompletionRate: totalProgress > 0 ? Math.round((completedProgress / totalProgress) * 100) : 0
    }
  }) || []
}

async function getProgressAnalytics(supabase: any) {
  const { data: progress } = await supabase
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
        full_name
      )
    `)
    .order("completed_at", { ascending: false })

  return progress || []
}

async function getTestAnalytics(supabase: any) {
  const { data: testResults } = await supabase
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
        full_name
      )
    `)
    .order("completed_at", { ascending: false })

  return testResults || []
}




