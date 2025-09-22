import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowLeft, Play, CheckCircle } from "lucide-react"

interface CoursePageProps {
  params: Promise<{ id: string }>
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get course details with modules and user progress
  const { data: course } = await supabase
    .from("courses")
    .select(`
      *,
      modules (
        id,
        title,
        description,
        video_url,
        content,
        order_index,
        progress (
          completed,
          completed_at
        ),
        tests (
          id,
          title,
          type,
          test_results (
            score
          )
        )
      )
    `)
    .eq("id", id)
    .single()

  if (!course) {
    redirect("/dashboard")
  }

  // Check if user is enrolled
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("*")
    .eq("user_id", user.id)
    .eq("course_id", id)
    .single()

  if (!enrollment) {
    redirect("/dashboard")
  }

  // Sort modules by order
  const sortedModules = course.modules?.sort((a: any, b: any) => a.order_index - b.order_index) || []

  // Calculate progress
  const completedModules = sortedModules.filter((module: any) => module.progress?.some((p: any) => p.completed)).length
  const totalModules = sortedModules.length
  const courseProgress = totalModules > 0 ? (completedModules / totalModules) * 100 : 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-semibold">{course.title}</h1>
              <p className="text-sm text-muted-foreground">
                {completedModules} of {totalModules} modules completed
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Course Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Course Overview</CardTitle>
                <CardDescription>{course.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Overall Progress</span>
                      <span>{Math.round(courseProgress)}%</span>
                    </div>
                    <Progress value={courseProgress} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Modules List */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Course Modules</h2>
              {sortedModules.map((module: any, index: number) => {
                const isCompleted = module.progress?.some((p: any) => p.completed)
                const preTest = module.tests?.find((t: any) => t.type === "pre")
                const postTest = module.tests?.find((t: any) => t.type === "post")
                const preTestScore = preTest?.test_results?.[0]?.score
                const postTestScore = postTest?.test_results?.[0]?.score

                return (
                  <Card key={module.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                              {index + 1}
                            </div>
                            <h3 className="text-lg font-semibold">{module.title}</h3>
                            {isCompleted && <CheckCircle className="h-5 w-5 text-accent" />}
                          </div>
                          <p className="text-muted-foreground mb-4 ml-11">{module.description}</p>

                          {/* Test Scores */}
                          <div className="flex space-x-4 ml-11">
                            {preTestScore !== undefined && <Badge variant="outline">Pre-test: {preTestScore}%</Badge>}
                            {postTestScore !== undefined && (
                              <Badge variant="outline">Post-test: {postTestScore}%</Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col space-y-2">
                          <Link href={`/module/${module.id}`}>
                            <Button size="sm" variant={isCompleted ? "outline" : "default"}>
                              {isCompleted ? (
                                <>
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Review
                                </>
                              ) : (
                                <>
                                  <Play className="h-4 w-4 mr-2" />
                                  Start
                                </>
                              )}
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Course Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Total Modules</span>
                  <Badge variant="secondary">{totalModules}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Completed</span>
                  <Badge variant="secondary">{completedModules}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Remaining</span>
                  <Badge variant="secondary">{totalModules - completedModules}</Badge>
                </div>
              </CardContent>
            </Card>

            {courseProgress === 100 && (
              <Card className="border-accent">
                <CardContent className="p-6 text-center">
                  <CheckCircle className="h-12 w-12 text-accent mx-auto mb-4" />
                  <h3 className="font-semibold text-accent mb-2">Course Completed!</h3>
                  <p className="text-sm text-muted-foreground">Congratulations on completing this course.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
