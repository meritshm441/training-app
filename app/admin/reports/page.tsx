import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Link from "next/link"
import { 
  ArrowLeft, 
  Download, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  BookOpen, 
  Target, 
  Calendar, 
  FileText, 
  BarChart3,
  PieChart,
  Activity,
  Award,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  RefreshCw,
  Eye,
  Star,
  Zap
} from "lucide-react"
import { logout } from "@/lib/auth-actions"

export default async function AdminReportsPage() {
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

  // Get comprehensive analytics data
  const { data: courses } = await supabase.from("courses").select(`
    *,
    modules (
      id,
      title,
      order_index,
      progress (
        id,
        completed,
        completed_at,
        user_id
      )
    ),
    enrollments (
      id,
      user_id,
      enrolled_at,
      completed_at
    )
  `)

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
          type,
          modules (
            id,
            title,
            courses (
              id,
              title
            )
          )
        )
      )
    `)
    .eq("role", "student")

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
        full_name,
        email
      )
    `)
    .order("completed_at", { ascending: false })

  const { data: allProgress } = await supabase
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

  // Calculate comprehensive analytics
  const totalCourses = courses?.length || 0
  const totalStudents = students?.length || 0
  const totalEnrollments = courses?.reduce((acc, course) => acc + (course.enrollments?.length || 0), 0) || 0
  const totalModules = courses?.reduce((acc, course) => acc + (course.modules?.length || 0), 0) || 0
  const totalTests = testResults?.length || 0
  const completedModules = allProgress?.filter(p => p.completed).length || 0
  const completionRate = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0
  const avgTestScore = testResults?.length ? 
    Math.round(testResults.reduce((acc, result) => acc + result.score, 0) / testResults.length) : 0

  // Course completion rates with detailed stats
  const courseStats = courses?.map(course => {
    const enrolled = course.enrollments?.length || 0
    const completed = course.enrollments?.filter((e: { completed_at: any }) => e.completed_at).length || 0
    const totalCourseModules = course.modules?.length || 0
    const completedCourseModules = course.modules?.reduce((acc: number, module: any) => 
      acc + (module.progress?.filter((p: any) => p.completed).length || 0), 0) || 0
    const courseCompletionRate = enrolled > 0 ? Math.round((completed / enrolled) * 100) : 0
    const moduleCompletionRate = totalCourseModules > 0 ? Math.round((completedCourseModules / totalCourseModules) * 100) : 0
    
    return {
      ...course,
      enrolled,
      completed,
      totalCourseModules,
      completedCourseModules,
      completionRate: courseCompletionRate,
      moduleCompletionRate
    }
  }) || []

  // Student performance analytics
  const studentStats = students?.map(student => {
    const totalEnrollments = student.enrollments?.length || 0
    const completedEnrollments = student.enrollments?.filter((e: { completed_at: any }) => e.completed_at).length || 0
    const totalProgress = student.progress?.length || 0
    const completedProgress = student.progress?.filter((p: { completed: any }) => p.completed).length || 0
    const totalTests = student.test_results?.length || 0
    const avgScore = totalTests > 0 ? 
      Math.round(student.test_results.reduce((acc: number, result: any) => acc + result.score, 0) / totalTests) : 0
    const passingTests = student.test_results?.filter((result: any) => result.score >= 70).length || 0
    const passRate = totalTests > 0 ? Math.round((passingTests / totalTests) * 100) : 0

    return {
      ...student,
      totalEnrollments,
      completedEnrollments,
      totalProgress,
      completedProgress,
      totalTests,
      avgScore,
      passingTests,
      passRate,
      progressPercentage: totalProgress > 0 ? Math.round((completedProgress / totalProgress) * 100) : 0
    }
  }) || []

  // Time-based analytics (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  
  const recentEnrollments = students?.filter(student => 
    student.enrollments?.some((enrollment: { enrolled_at: string | number | Date }) => 
      new Date(enrollment.enrolled_at) > thirtyDaysAgo
    )
  ).length || 0

  const recentCompletions = allProgress?.filter((progress: { completed: boolean; completed_at: string | number | Date }) => 
    progress.completed && new Date(progress.completed_at) > thirtyDaysAgo
  ).length || 0

  const recentTestResults = testResults?.filter((result: { completed_at: string | number | Date }) => 
    new Date(result.completed_at) > thirtyDaysAgo
  ).length || 0

  // Performance insights
  const topPerformers = studentStats
    .filter(s => s.totalTests > 0)
    .sort((a, b) => b.avgScore - a.avgScore)
    .slice(0, 5)

  const strugglingStudents = studentStats
    .filter(s => s.totalTests > 0 && s.avgScore < 70)
    .sort((a, b) => a.avgScore - b.avgScore)
    .slice(0, 5)

  const mostPopularCourses = courseStats
    .sort((a, b) => b.enrolled - a.enrolled)
    .slice(0, 5)

  const bestPerformingCourses = courseStats
    .filter(c => c.enrolled > 0)
    .sort((a, b) => b.completionRate - a.completionRate)
    .slice(0, 5)

  // Test performance by type
  const preTestResults = testResults?.filter(r => r.tests?.type === 'pre') || []
  const postTestResults = testResults?.filter(r => r.tests?.type === 'post') || []
  const avgPreTestScore = preTestResults.length ? 
    Math.round(preTestResults.reduce((acc, result) => acc + result.score, 0) / preTestResults.length) : 0
  const avgPostTestScore = postTestResults.length ? 
    Math.round(postTestResults.reduce((acc, result) => acc + result.score, 0) / postTestResults.length) : 0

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
                <h1 className="text-3xl font-bold text-primary">Reports & Analytics</h1>
                <p className="text-sm text-muted-foreground">Comprehensive training progress and performance insights</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Data
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Data
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <a href="/api/reports/export?type=students" download>
                      <Users className="h-4 w-4 mr-2" />
                      Export Student Data
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/api/reports/export?type=courses" download>
                      <BookOpen className="h-4 w-4 mr-2" />
                      Export Course Data
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/api/reports/export?type=progress" download>
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Export Progress Report
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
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
        {/* Key Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStudents}</div>
              <p className="text-xs text-muted-foreground">
                +{recentEnrollments} new this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCourses}</div>
              <p className="text-xs text-muted-foreground">
                {totalEnrollments} enrollments
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Modules</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalModules}</div>
              <p className="text-xs text-muted-foreground">
                {completedModules} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completionRate}%</div>
              <Progress value={completionRate} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Test Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgTestScore}%</div>
              <p className="text-xs text-muted-foreground">
                {totalTests} tests taken
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{recentCompletions}</div>
              <p className="text-xs text-muted-foreground">
                modules completed (30d)
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Analytics Dashboard */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="tests">Tests</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Course Performance Overview</CardTitle>
                  <CardDescription>Completion rates across all training courses</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {courseStats.slice(0, 5).map((course) => (
                      <div key={course.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{course.title}</span>
                          <span className="text-sm text-muted-foreground">
                            {course.completionRate}%
                          </span>
                        </div>
                        <Progress value={course.completionRate} className="h-2" />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{course.completed} completed</span>
                          <span>{course.enrolled} enrolled</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity (30 Days)</CardTitle>
                  <CardDescription>Key performance indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Users className="h-4 w-4 text-green-600" />
                        <span className="text-sm">New Enrollments</span>
                      </div>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        +{recentEnrollments}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Target className="h-4 w-4 text-blue-600" />
                        <span className="text-sm">Module Completions</span>
                      </div>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        +{recentCompletions}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4 text-purple-600" />
                        <span className="text-sm">Test Submissions</span>
                      </div>
                      <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                        +{recentTestResults}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Activity className="h-4 w-4 text-orange-600" />
                        <span className="text-sm">Active Students</span>
                      </div>
                      <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                        {totalStudents}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top Performers</CardTitle>
                  <CardDescription>Students with highest test scores</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {topPerformers.map((student, index) => (
                      <div key={student.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge variant={index === 0 ? "default" : "secondary"} className="w-6 h-6 p-0 flex items-center justify-center">
                            {index + 1}
                          </Badge>
                          <div>
                            <p className="text-sm font-medium">{student.full_name || "Unknown"}</p>
                            <p className="text-xs text-muted-foreground">{student.totalTests} tests</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{student.avgScore}%</p>
                          <p className="text-xs text-muted-foreground">{student.passRate}% pass rate</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Most Popular Courses</CardTitle>
                  <CardDescription>Courses with highest enrollment</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {mostPopularCourses.map((course, index) => (
                      <div key={course.id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center">
                            {index + 1}
                          </Badge>
                          <div>
                            <p className="text-sm font-medium">{course.title}</p>
                            <p className="text-xs text-muted-foreground">{course.totalCourseModules} modules</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{course.enrolled}</p>
                          <p className="text-xs text-muted-foreground">enrolled</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Test Performance</CardTitle>
                  <CardDescription>Pre vs Post test comparison</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-blue-600" />
                        <span className="text-sm">Pre-Test Average</span>
                      </div>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        {avgPreTestScore}%
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-sm">Post-Test Average</span>
                      </div>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {avgPostTestScore}%
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4 text-purple-600" />
                        <span className="text-sm">Improvement</span>
                      </div>
                      <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                        +{avgPostTestScore - avgPreTestScore}%
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Student Performance Analysis</CardTitle>
                    <CardDescription>Detailed student progress and performance metrics</CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Input placeholder="Search students..." className="w-64" />
                    <Select>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="Filter" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Students</SelectItem>
                        <SelectItem value="top">Top Performers</SelectItem>
                        <SelectItem value="struggling">Struggling</SelectItem>
                        <SelectItem value="recent">Recent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Test Score</TableHead>
                      <TableHead>Pass Rate</TableHead>
                      <TableHead>Enrollments</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentStats.slice(0, 10).map((student) => (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{student.full_name || "Unknown"}</p>
                            <p className="text-sm text-muted-foreground">{student.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span>{student.completedProgress}/{student.totalProgress}</span>
                              <span>{student.progressPercentage}%</span>
                            </div>
                            <Progress value={student.progressPercentage} className="h-2" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{student.avgScore}%</span>
                            {student.avgScore >= 80 && <Star className="h-4 w-4 text-yellow-500" />}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={student.passRate >= 70 ? "default" : "destructive"}>
                            {student.passRate}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{student.totalEnrollments}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={student.progressPercentage >= 80 ? "default" : student.progressPercentage >= 50 ? "secondary" : "destructive"}>
                            {student.progressPercentage >= 80 ? "Excellent" : student.progressPercentage >= 50 ? "Good" : "Needs Attention"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Course Performance Metrics</CardTitle>
                  <CardDescription>Detailed course analytics and completion rates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {courseStats.map((course) => (
                      <div key={course.id} className="space-y-3 p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{course.title}</h4>
                          <Badge variant={course.completionRate >= 70 ? "default" : "secondary"}>
                            {course.completionRate}% completion
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Enrollments</p>
                            <p className="font-medium">{course.enrolled}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Completed</p>
                            <p className="font-medium">{course.completed}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Modules</p>
                            <p className="font-medium">{course.totalCourseModules}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Module Completion</p>
                            <p className="font-medium">{course.moduleCompletionRate}%</p>
                          </div>
                        </div>
                        <Progress value={course.completionRate} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Best Performing Courses</CardTitle>
                  <CardDescription>Courses with highest completion rates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {bestPerformingCourses.map((course, index) => (
                      <div key={course.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Badge variant="outline" className="w-8 h-8 p-0 flex items-center justify-center">
                            {index + 1}
                          </Badge>
                          <div>
                            <p className="font-medium">{course.title}</p>
                            <p className="text-sm text-muted-foreground">{course.enrolled} students</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-green-600">{course.completionRate}%</p>
                          <p className="text-sm text-muted-foreground">completion rate</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top Performers</CardTitle>
                  <CardDescription>Students with exceptional performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {topPerformers.map((student, index) => (
                      <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center text-white font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{student.full_name || "Unknown"}</p>
                            <p className="text-sm text-muted-foreground">{student.email}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-green-600">{student.avgScore}%</p>
                          <p className="text-sm text-muted-foreground">{student.totalTests} tests</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Students Needing Attention</CardTitle>
                  <CardDescription>Students who may need additional support</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {strugglingStudents.map((student, index) => (
                      <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-400 to-pink-500 flex items-center justify-center text-white font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{student.full_name || "Unknown"}</p>
                            <p className="text-sm text-muted-foreground">{student.email}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-red-600">{student.avgScore}%</p>
                          <p className="text-sm text-muted-foreground">{student.passRate}% pass rate</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tests Tab */}
          <TabsContent value="tests" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Test Performance Analysis</CardTitle>
                <CardDescription>Comprehensive test results and performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{avgPreTestScore}%</div>
                    <p className="text-sm text-muted-foreground">Pre-Test Average</p>
                    <p className="text-xs text-muted-foreground">{preTestResults.length} tests</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{avgPostTestScore}%</div>
                    <p className="text-sm text-muted-foreground">Post-Test Average</p>
                    <p className="text-xs text-muted-foreground">{postTestResults.length} tests</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">+{avgPostTestScore - avgPreTestScore}%</div>
                    <p className="text-sm text-muted-foreground">Improvement</p>
                    <p className="text-xs text-muted-foreground">Learning gain</p>
                  </div>
                </div>
                
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Test</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {testResults?.slice(0, 15).map((result) => (
                      <TableRow key={result.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{result.profiles?.full_name || "Unknown"}</p>
                            <p className="text-sm text-muted-foreground">{result.profiles?.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{result.tests?.title || "Unknown Test"}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{result.tests?.modules?.courses?.title || "Unknown Course"}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant={result.score >= 70 ? "default" : "destructive"}>
                            {result.score}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={result.tests?.type === 'pre' ? "secondary" : "default"}>
                            {result.tests?.type === 'pre' ? 'Pre-Test' : 'Post-Test'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{new Date(result.completed_at).toLocaleDateString()}</p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Key Insights</CardTitle>
                  <CardDescription>AI-powered insights and recommendations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border-l-4 border-blue-500 bg-blue-50 rounded-r-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <TrendingUp className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-blue-800">Performance Trend</span>
                      </div>
                      <p className="text-sm text-blue-700">
                        Students show {avgPostTestScore - avgPreTestScore}% improvement from pre to post tests, indicating effective learning outcomes.
                      </p>
                    </div>
                    
                    <div className="p-4 border-l-4 border-green-500 bg-green-50 rounded-r-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="font-medium text-green-800">Completion Success</span>
                      </div>
                      <p className="text-sm text-green-700">
                        {completionRate}% overall completion rate suggests good engagement with the training program.
                      </p>
                    </div>
                    
                    <div className="p-4 border-l-4 border-orange-500 bg-orange-50 rounded-r-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <AlertCircle className="h-4 w-4 text-orange-600" />
                        <span className="font-medium text-orange-800">Attention Needed</span>
                      </div>
                      <p className="text-sm text-orange-700">
                        {strugglingStudents.length} students are scoring below 70% and may need additional support.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common administrative tasks and exports</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <a href="/api/reports/export?type=students" download>
                      <Button variant="outline" className="w-full justify-start">
                        <Download className="h-4 w-4 mr-2" />
                        Export Student Data
                      </Button>
                    </a>
                    <a href="/api/reports/export?type=progress" download>
                      <Button variant="outline" className="w-full justify-start">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Generate Progress Report
                      </Button>
                    </a>
                    <a href="/api/reports/export?type=courses" download>
                      <Button variant="outline" className="w-full justify-start">
                        <BookOpen className="h-4 w-4 mr-2" />
                        Course Performance Report
                      </Button>
                    </a>
                    <Button variant="outline" className="w-full justify-start">
                      <FileText className="h-4 w-4 mr-2" />
                      Generate Summary Report
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Eye className="h-4 w-4 mr-2" />
                      View Detailed Analytics
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
