import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowLeft, UserPlus, Users, TrendingUp, BookOpen } from "lucide-react"
import { logout } from "@/lib/auth-actions"
import { StudentManagement } from "@/components/student-management"

export default async function AdminStudentsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "admin" && profile?.role !== "instructor") {
    redirect("/dashboard")
  }

  // Get all students with their enrollment and progress data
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

  // Get all courses for enrollment
  const { data: courses } = await supabase
    .from("courses")
    .select("id, title")
    .order("title")

  // Calculate stats
  const totalStudents = students?.length || 0
  const activeStudents = students?.filter(student => 
    student.enrollments && student.enrollments.length > 0
  ).length || 0
  const completedModules = students?.reduce((acc, student) => 
    acc + (student.progress?.filter((p: { completed: any }) => p.completed).length || 0), 0
  ) || 0
  const avgTestScore = students?.length ? 
    Math.round(students.reduce((acc, student) => 
      acc + (student.test_results?.reduce((testAcc: any, result: { score: any }) => testAcc + result.score, 0) || 0) / 
      (student.test_results?.length || 1), 0
    ) / students.length) : 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/admin">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Admin
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-primary">Student Management</h1>
                <p className="text-sm text-muted-foreground">Manage student enrollments and track progress</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Student
              </Button>
              <form action={logout}>
                <Button variant="outline" size="sm" type="submit">
                  Logout
                </Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStudents}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Students</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeStudents}</div>
              <p className="text-xs text-muted-foreground">
                {totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0}% of total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Modules</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedModules}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Test Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgTestScore}%</div>
            </CardContent>
          </Card>
        </div>

        {/* Student Management Component */}
        <StudentManagement students={students || []} courses={courses || []} />
      </div>
    </div>
  )
}
