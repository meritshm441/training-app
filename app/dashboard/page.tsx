import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { BookOpen, Clock, Trophy, User } from "lucide-react"
import { logout } from "@/lib/auth-actions"
import { StudentDashboard } from "@/components/student-dashboard"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@radix-ui/react-progress"
import Link from "next/link"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Check if user is admin or instructor - redirect to admin portal
  if (profile?.role === "admin" || profile?.role === "instructor") {
    redirect("/admin")
  }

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
    .eq("user_id", user.id)

  // Calculate overall progress
  const totalModules =
    enrollments?.reduce((acc, enrollment) => acc + (enrollment.courses?.modules?.length || 0), 0) || 0

  const completedModules =
    enrollments?.reduce(
      (acc, enrollment) =>
        acc +
        (enrollment.courses?.modules?.filter((module: any) => module.progress?.some((p: any) => p.completed)).length ||
          0),
      0,
    ) || 0

  const overallProgress = totalModules > 0 ? (completedModules / totalModules) * 100 : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-100/20 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center shadow-glow animate-pulse-slow">
                  <BookOpen className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gradient">TrainingHub</h1>
                  <p className="text-sm text-muted-foreground font-medium">Empowering your learning journey</p>
                </div>
              </div>
              <div className="hidden md:flex items-center space-x-2">
                <span className="inline-flex items-center rounded-full bg-gradient-to-r from-primary/10 to-primary/5 px-4 py-2 text-sm font-semibold text-primary border border-primary/20 shadow-sm">
                  <User className="h-4 w-4 mr-2" />
                  Student Portal
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex items-center space-x-3 px-4 py-3 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-border/50 shadow-sm backdrop-blur-sm">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-md">
                  <User className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{profile?.full_name || "Student"}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <form action={logout}>
                <Button variant="outline" size="sm" type="submit" className="hover-lift focus-ring">
                  Logout
                </Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-12 animate-fade-in">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary via-blue-600 to-purple-600 bg-clip-text text-transparent">
              Welcome back, {profile?.full_name || "Student"}! 👋
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Continue your learning journey and track your progress. You're doing amazing!
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <Card className="card-hover animate-slide-up border-0 shadow-lg bg-gradient-to-br from-white to-blue-50/50 dark:from-slate-800 dark:to-slate-700/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Enrolled Courses</CardTitle>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600 mb-2">{enrollments?.length || 0}</div>
              <p className="text-sm text-muted-foreground">Active learning paths</p>
            </CardContent>
          </Card>

          <Card className="card-hover animate-slide-up border-0 shadow-lg bg-gradient-to-br from-white to-green-50/50 dark:from-slate-800 dark:to-slate-700/50" style={{animationDelay: '0.1s'}}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Completed Modules</CardTitle>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-md">
                <Trophy className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600 mb-2">{completedModules}</div>
              <p className="text-sm text-muted-foreground">of {totalModules} total modules</p>
            </CardContent>
          </Card>

          <Card className="card-hover animate-slide-up border-0 shadow-lg bg-gradient-to-br from-white to-purple-50/50 dark:from-slate-800 dark:to-slate-700/50" style={{animationDelay: '0.2s'}}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Overall Progress</CardTitle>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-md">
                <Clock className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600 mb-3">{Math.round(overallProgress)}%</div>
              <Progress value={overallProgress} className="h-3 bg-purple-100 dark:bg-purple-900/20" />
              <p className="text-sm text-muted-foreground mt-2">Keep up the great work!</p>
            </CardContent>
          </Card>
        </div>

        {/* Enrolled Courses */}
        <div className="animate-fade-in">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-gradient">Your Learning Journey</h3>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span>Active Learning</span>
            </div>
          </div>
          {enrollments && enrollments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {enrollments.map((enrollment: any, index: number) => {
                const course = enrollment.courses
                const moduleCount = course?.modules?.length || 0
                const completedCount =
                  course?.modules?.filter((module: any) => module.progress?.some((p: any) => p.completed)).length || 0
                const courseProgress = moduleCount > 0 ? (completedCount / moduleCount) * 100 : 0

                return (
                  <Card key={enrollment.id} className="card-hover border-0 shadow-lg bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-800 dark:to-slate-700/50 overflow-hidden animate-scale-in" style={{animationDelay: `${index * 0.1}s`}}>
                    <div className="aspect-video bg-gradient-to-br from-primary/10 to-primary/5 relative overflow-hidden">
                      <img
                        src={course?.thumbnail_url || "/placeholder.svg"}
                        alt={course?.title}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                      <div className="absolute top-4 right-4">
                        <div className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md">
                          <div className={`w-3 h-3 rounded-full ${courseProgress === 100 ? 'bg-green-500' : courseProgress > 0 ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                        </div>
                      </div>
                    </div>
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg font-bold line-clamp-1">{course?.title}</CardTitle>
                      <CardDescription className="line-clamp-2 text-sm">{course?.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-3">
                            <span className="font-medium">Progress</span>
                            <span className="font-bold text-primary">{Math.round(courseProgress)}%</span>
                          </div>
                          <Progress value={courseProgress} className="h-2 bg-slate-200 dark:bg-slate-700" />
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            {completedCount} of {moduleCount} modules
                          </span>
                          <Link href={`/course/${course?.id}`}>
                            <Button 
                              size="sm" 
                              className={`hover-lift focus-ring ${
                                courseProgress === 100 
                                  ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700' 
                                  : courseProgress > 0 
                                    ? 'bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-blue-700'
                                    : 'bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700'
                              }`}
                            >
                              {courseProgress === 100 ? "Completed" : courseProgress > 0 ? "Continue" : "Start Course"}
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-800 dark:to-slate-700/50">
              <CardContent className="text-center py-16">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mx-auto mb-6">
                  <BookOpen className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">No courses assigned yet</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Contact your administrator to get enrolled in training courses and start your learning journey.
                </p>
                <Button className="mt-6 hover-lift focus-ring">
                  Contact Administrator
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
