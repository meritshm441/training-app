import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowLeft, Play, FileText, CheckCircle } from "lucide-react"
import { ModuleActions } from "@/components/module-actions"

interface ModulePageProps {
  params: Promise<{ id: string }>
}

export default async function ModulePage({ params }: ModulePageProps) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get module details with course info and tests
  const { data: module } = await supabase
    .from("modules")
    .select(`
      *,
      courses (
        id,
        title
      ),
      progress (
        completed,
        completed_at
      ),
      tests (
        id,
        title,
        type,
        questions,
        passing_score,
        test_results (
          score,
          completed_at
        )
      )
    `)
    .eq("id", id)
    .single()

  if (!module) {
    redirect("/dashboard")
  }

  // Check if user is enrolled in the course
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("*")
    .eq("user_id", user.id)
    .eq("course_id", module.courses.id)
    .single()

  if (!enrollment) {
    redirect("/dashboard")
  }

  const isCompleted = module.progress?.some((p: any) => p.completed)
  const preTest = module.tests?.find((t: any) => t.type === "pre")
  const postTest = module.tests?.find((t: any) => t.type === "post")
  const preTestResult = preTest?.test_results?.[0]
  const postTestResult = postTest?.test_results?.[0]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center space-x-4">
            <Link href={`/course/${module.courses.id}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Course
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-semibold">{module.title}</h1>
              <p className="text-sm text-muted-foreground">{module.courses.title}</p>
            </div>
            {isCompleted && (
              <Badge variant="secondary" className="bg-accent/10 text-accent">
                <CheckCircle className="h-3 w-3 mr-1" />
                Completed
              </Badge>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pre-test Section */}
            {preTest && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Pre-Assessment</span>
                  </CardTitle>
                  <CardDescription>Test your knowledge before starting the module</CardDescription>
                </CardHeader>
                <CardContent>
                  {preTestResult ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Score: {preTestResult.score}%</p>
                        <p className="text-sm text-muted-foreground">
                          Completed on {new Date(preTestResult.completed_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Link href={`/test/${preTest.id}/results`}>
                        <Button variant="outline" size="sm">
                          View Results
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-muted-foreground">Take the pre-test to assess your current knowledge</p>
                      <Link href={`/test/${preTest.id}`}>
                        <Button size="sm">Take Pre-Test</Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Video Content */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Play className="h-5 w-5" />
                  <span>Training Content</span>
                </CardTitle>
                <CardDescription>{module.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="aspect-video bg-muted rounded-lg mb-6 overflow-hidden">
                  <img
                    src={module.video_url || "/placeholder.svg"}
                    alt={`${module.title} training video`}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="prose prose-invert max-w-none">
                  <div className="whitespace-pre-wrap text-foreground">{module.content}</div>
                </div>
              </CardContent>
            </Card>

            {/* Post-test Section */}
            {postTest && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Post-Assessment</span>
                  </CardTitle>
                  <CardDescription>Demonstrate your understanding of the module content</CardDescription>
                </CardHeader>
                <CardContent>
                  {postTestResult ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Score: {postTestResult.score}%</p>
                        <p className="text-sm text-muted-foreground">
                          Completed on {new Date(postTestResult.completed_at).toLocaleDateString()}
                        </p>
                        {postTestResult.score >= postTest.passing_score && (
                          <Badge variant="secondary" className="bg-accent/10 text-accent mt-2">
                            Passed
                          </Badge>
                        )}
                      </div>
                      <Link href={`/test/${postTest.id}/results`}>
                        <Button variant="outline" size="sm">
                          View Results
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground">Complete the post-test to finish this module</p>
                        <p className="text-sm text-muted-foreground">Passing score: {postTest.passing_score}%</p>
                      </div>
                      <Link href={`/test/${postTest.id}`}>
                        <Button size="sm">Take Post-Test</Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Module Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <ModuleActions
                  moduleId={module.id}
                  isCompleted={isCompleted}
                  hasPostTest={!!postTest}
                  postTestPassed={postTestResult?.score >= (postTest?.passing_score || 0)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Assessment Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {preTest && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Pre-Test</span>
                    <Badge variant={preTestResult ? "secondary" : "outline"}>
                      {preTestResult ? `${preTestResult.score}%` : "Not taken"}
                    </Badge>
                  </div>
                )}
                {postTest && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Post-Test</span>
                    <Badge variant={postTestResult ? "secondary" : "outline"}>
                      {postTestResult ? `${postTestResult.score}%` : "Not taken"}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
