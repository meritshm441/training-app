"use server"

import { createClient } from "@/lib/supabase/server"

export async function exportStudentData() {
  const supabase = await createClient()
  
  // Check if user is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "instructor") {
    throw new Error("Unauthorized")
  }

  // Get comprehensive student data
  const { data: students } = await supabase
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
    .eq("role", "student")
    .order("created_at", { ascending: false })

  if (!students) {
    throw new Error("No student data found")
  }

  // Format data for CSV export
  const csvData = students.map(student => {
    const enrolledCourses = student.enrollments?.length || 0
    const completedCourses = student.enrollments?.filter((e: { completed_at: any }) => e.completed_at).length || 0
    const completedModules = student.progress?.filter((p: { completed: any }) => p.completed).length || 0
    const totalModules = student.progress?.length || 0
    const avgTestScore = student.test_results?.length ? 
      Math.round(student.test_results.reduce((acc: any, result: { score: any }) => acc + result.score, 0) / student.test_results.length) : 0

    return {
      "Student Name": student.full_name || "Unknown",
      "Email": student.email,
      "Join Date": new Date(student.created_at).toLocaleDateString(),
      "Enrolled Courses": enrolledCourses,
      "Completed Courses": completedCourses,
      "Completed Modules": completedModules,
      "Total Modules": totalModules,
      "Progress %": totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0,
      "Average Test Score": avgTestScore,
      "Total Tests Taken": student.test_results?.length || 0
    }
  })

  // Convert to CSV
  const headers = Object.keys(csvData[0])
  const csvContent = [
    headers.join(","),
    ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(","))
  ].join("\n")

  return {
    filename: `student-data-${new Date().toISOString().split('T')[0]}.csv`,
    content: csvContent,
    mimeType: "text/csv"
  }
}

export async function exportCourseData() {
  const supabase = await createClient()
  
  // Check if user is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "instructor") {
    throw new Error("Unauthorized")
  }

  // Get comprehensive course data
  const { data: courses } = await supabase.from("courses").select(`
    *,
    modules (
      id,
      title,
      progress (
        id,
        completed,
        completed_at
      )
    ),
    enrollments (
      id,
      user_id,
      enrolled_at,
      completed_at
    )
  `)

  if (!courses) {
    throw new Error("No course data found")
  }

  // Format data for CSV export
  const csvData = courses.map(course => {
    const enrolled = course.enrollments?.length || 0
    const completed = course.enrollments?.filter((e: { completed_at: any }) => e.completed_at).length || 0
    const totalModules = course.modules?.length || 0
    const completedModules = course.modules?.reduce((acc: any, module: { progress: { filter: (arg0: (p: any) => any) => { (): any; new(): any; length: any } } }) => 
      acc + (module.progress?.filter(p => p.completed).length || 0), 0) || 0
    const completionRate = enrolled > 0 ? Math.round((completed / enrolled) * 100) : 0

    return {
      "Course Title": course.title,
      "Description": course.description,
      "Created Date": new Date(course.created_at).toLocaleDateString(),
      "Total Modules": totalModules,
      "Completed Modules": completedModules,
      "Total Enrollments": enrolled,
      "Completed Enrollments": completed,
      "Completion Rate %": completionRate
    }
  })

  // Convert to CSV
  const headers = Object.keys(csvData[0])
  const csvContent = [
    headers.join(","),
    ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(","))
  ].join("\n")

  return {
    filename: `course-data-${new Date().toISOString().split('T')[0]}.csv`,
    content: csvContent,
    mimeType: "text/csv"
  }
}

export async function generateProgressReport() {
  const supabase = await createClient()
  
  // Check if user is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "instructor") {
    throw new Error("Unauthorized")
  }

  // Get detailed progress data
  const { data: progressData } = await supabase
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
    .order("completed_at", { ascending: false })

  if (!progressData) {
    throw new Error("No progress data found")
  }

  // Format data for CSV export
  const csvData = progressData.map(progress => ({
    "Student Name": progress.profiles?.full_name || "Unknown",
    "Student Email": progress.profiles?.email || "Unknown",
    "Course": progress.modules?.courses?.title || "Unknown",
    "Module": progress.modules?.title || "Unknown",
    "Completed": progress.completed ? "Yes" : "No",
    "Completed Date": progress.completed_at ? new Date(progress.completed_at).toLocaleDateString() : "Not completed"
  }))

  // Convert to CSV
  const headers = Object.keys(csvData[0])
  const csvContent = [
    headers.join(","),
    ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(","))
  ].join("\n")

  return {
    filename: `progress-report-${new Date().toISOString().split('T')[0]}.csv`,
    content: csvContent,
    mimeType: "text/csv"
  }
}
