"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import Link from "next/link"
import { BookOpen, Clock, Trophy, User, Play, CheckCircle, Star, Award, Target } from "lucide-react"
import { useRouter } from "next/navigation"

interface Enrollment {
  id: string
  course_id: string
  enrolled_at: string
  completed_at?: string
  courses: {
    id: string
    title: string
    description: string
    thumbnail_url: string
    modules: Array<{
      id: string
      title: string
      progress: Array<{
        completed: boolean
      }>
    }>
  }
}

interface StudentDashboardProps {
  user: any
  profile: any
  enrollments: Enrollment[]
  overallProgress: number
  completedModules: number
  totalModules: number
}

export function StudentDashboard({ 
  user, 
  profile, 
  enrollments, 
  overallProgress, 
  completedModules, 
  totalModules 
}: StudentDashboardProps) {
  const [selectedCourse, setSelectedCourse] = useState<Enrollment | null>(null)
  const router = useRouter()

  const getAchievementBadge = (progress: number) => {
    if (progress >= 100) return { icon: Trophy, text: "Course Master", color: "text-yellow-500" }
    if (progress >= 75) return { icon: Star, text: "Almost There", color: "text-blue-500" }
    if (progress >= 50) return { icon: Target, text: "Halfway Hero", color: "text-green-500" }
    if (progress >= 25) return { icon: Award, text: "Getting Started", color: "text-purple-500" }
    return { icon: Play, text: "Just Started", color: "text-gray-500" }
  }

  const getMotivationalMessage = (progress: number) => {
    if (progress >= 100) return "🎉 Congratulations! You've completed all your courses!"
    if (progress >= 75) return "🔥 You're almost there! Keep up the great work!"
    if (progress >= 50) return "💪 You're halfway through! Don't stop now!"
    if (progress >= 25) return "🚀 Great start! You're making excellent progress!"
    return "🌟 Welcome! Let's start your learning journey!"
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section with Achievement */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <h2 className="text-3xl font-bold">Welcome back, {profile?.full_name || "Student"}!</h2>
          {(() => {
            const achievement = getAchievementBadge(overallProgress)
            const IconComponent = achievement.icon
            return (
              <IconComponent className={`h-8 w-8 ${achievement.color}`} />
            )
          })()}
        </div>
        <p className="text-muted-foreground text-lg">{getMotivationalMessage(overallProgress)}</p>
        <Badge variant="secondary" className="text-sm">
          {(() => {
            const achievement = getAchievementBadge(overallProgress)
            return achievement.text
          })()}
        </Badge>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enrolled Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enrollments?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {enrollments?.filter(e => e.completed_at).length || 0} completed
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Modules</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedModules}</div>
            <p className="text-xs text-muted-foreground">of {totalModules} total modules</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(overallProgress)}%</div>
            <Progress value={overallProgress} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Course Cards with Enhanced Features */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold">Your Courses</h3>
          <Button variant="outline" size="sm">
            <BookOpen className="h-4 w-4 mr-2" />
            Browse All Courses
          </Button>
        </div>
        
        {enrollments && enrollments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((enrollment) => {
              const course = enrollment.courses
              const moduleCount = course?.modules?.length || 0
              const completedCount = course?.modules?.filter(module => 
                module.progress?.some(p => p.completed)
              ).length || 0
              const courseProgress = moduleCount > 0 ? (completedCount / moduleCount) * 100 : 0
              const isCompleted = courseProgress >= 100
              const achievement = getAchievementBadge(courseProgress)

              return (
                <Card key={enrollment.id} className="hover:shadow-lg transition-shadow group">
                  <div className="aspect-video bg-muted rounded-t-lg overflow-hidden relative">
                    <img
                      src={course?.thumbnail_url || "/placeholder.svg"}
                      alt={course?.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isCompleted && (
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-green-500 text-white">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Completed
                        </Badge>
                      </div>
                    )}
                    <div className="absolute bottom-2 left-2 right-2">
                      <Progress value={courseProgress} className="h-2" />
                    </div>
                  </div>
                  
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg line-clamp-1">{course?.title}</CardTitle>
                        <CardDescription className="line-clamp-2">{course?.description}</CardDescription>
                      </div>
                      <div className="flex items-center space-x-1 ml-2">
                        {(() => {
                          const IconComponent = achievement.icon
                          return <IconComponent className={`h-4 w-4 ${achievement.color}`} />
                        })()}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{Math.round(courseProgress)}%</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          {completedCount} of {moduleCount} modules
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {achievement.text}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-2 pt-2">
                        <Link href={`/course/${course?.id}`} className="flex-1">
                          <Button size="sm" className="w-full">
                            {courseProgress > 0 ? "Continue" : "Start Course"}
                          </Button>
                        </Link>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setSelectedCourse(enrollment)}
                            >
                              <Trophy className="h-3 w-3" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Course Progress</DialogTitle>
                              <DialogDescription>
                                Detailed progress for {course?.title}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="text-center">
                                <div className="text-3xl font-bold text-primary">
                                  {Math.round(courseProgress)}%
                                </div>
                                <p className="text-sm text-muted-foreground">Overall Progress</p>
                              </div>
                              <div className="space-y-2">
                                {course?.modules?.map((module, index) => {
                                  const isModuleCompleted = module.progress?.some(p => p.completed)
                                  return (
                                    <div key={module.id} className="flex items-center space-x-2">
                                      {isModuleCompleted ? (
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                      ) : (
                                        <div className="h-4 w-4 rounded-full border-2 border-muted" />
                                      )}
                                      <span className="text-sm">{index + 1}. {module.title}</span>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No courses assigned yet</h3>
              <p className="text-muted-foreground mb-4">
                Contact your administrator to get enrolled in training courses.
              </p>
              <Button>
                <BookOpen className="h-4 w-4 mr-2" />
                Browse Available Courses
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex-col">
              <BookOpen className="h-6 w-6 mb-2" />
              <span className="text-sm">Browse Courses</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Trophy className="h-6 w-6 mb-2" />
              <span className="text-sm">View Achievements</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Clock className="h-6 w-6 mb-2" />
              <span className="text-sm">Study History</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <User className="h-6 w-6 mb-2" />
              <span className="text-sm">Profile Settings</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
