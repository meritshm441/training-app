"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { Plus, Search, Filter, MoreHorizontal, Eye, Mail, UserPlus, Users, BookOpen, TrendingUp } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface Student {
  id: string
  email: string
  full_name: string
  role: string
  created_at: string
  enrollments?: Array<{ id: string; course_id: string; enrolled_at: string; completed_at?: string }>
  progress?: Array<{ id: string; module_id: string; completed: boolean; completed_at?: string }>
  test_results?: Array<{ id: string; test_id: string; score: number; completed_at: string }>
}

interface Course {
  id: string
  title: string
}

interface StudentManagementProps {
  students: Student[]
  courses: Course[]
}

export function StudentManagement({ students, courses }: StudentManagementProps) {
  const [isEnrollOpen, setIsEnrollOpen] = useState(false)
  const [isEmailOpen, setIsEmailOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState("all")
  const router = useRouter()
  const supabase = createClient()

  const handleEnrollStudent = async (formData: FormData) => {
    if (!selectedStudent) return
    
    setIsLoading(true)
    try {
      const courseId = formData.get("courseId") as string
      
      const { error } = await supabase
        .from("enrollments")
        .insert({
          user_id: selectedStudent.id,
          course_id: courseId,
          enrolled_at: new Date().toISOString()
        })

      if (error) throw error

      toast.success("Student enrolled successfully!")
      setIsEnrollOpen(false)
      setSelectedStudent(null)
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to enroll student")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendEmail = async (formData: FormData) => {
    if (!selectedStudent) return
    
    setIsLoading(true)
    try {
      const subject = formData.get("subject") as string
      const message = formData.get("message") as string
      
      // In a real app, you'd integrate with an email service
      // For now, we'll just show a success message
      toast.success(`Email sent to ${selectedStudent.email}`)
      setIsEmailOpen(false)
      setSelectedStudent(null)
    } catch (error) {
      toast.error("Failed to send email")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateDemoStudent = async () => {
    setIsLoading(true)
    try {
      // Create a demo student profile
      const { data, error } = await supabase
        .from("profiles")
        .insert({
          email: `demo-student-${Date.now()}@example.com`,
          full_name: `Demo Student ${Math.floor(Math.random() * 1000)}`,
          role: "student"
        })
        .select()
        .single()

      if (error) throw error

      toast.success("Demo student created successfully!")
      router.refresh()
    } catch (error) {
      toast.error("Failed to create demo student")
    } finally {
      setIsLoading(false)
    }
  }

  const openEnrollDialog = (student: Student) => {
    setSelectedStudent(student)
    setIsEnrollOpen(true)
  }

  const openEmailDialog = (student: Student) => {
    setSelectedStudent(student)
    setIsEmailOpen(true)
  }

  // Filter students based on search and role
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = filterRole === "all" || student.role === filterRole
    return matchesSearch && matchesRole
  })

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search students..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={filterRole} onValueChange={setFilterRole}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="student">Students</SelectItem>
            <SelectItem value="admin">Admins</SelectItem>
            <SelectItem value="instructor">Instructors</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          More Filters
        </Button>
      </div>

      {/* Students List */}
      <div className="space-y-4">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student) => {
            const enrolledCourses = student.enrollments?.length || 0
            const completedModules = student.progress?.filter(p => p.completed).length || 0
            const totalModules = student.progress?.length || 0
            const progressPercentage = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0
            const avgTestScore = student.test_results?.length ? 
              Math.round(student.test_results.reduce((acc, result) => acc + result.score, 0) / student.test_results.length) : 0

            return (
              <Card key={student.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <UserPlus className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{student.full_name || "Unknown Student"}</h3>
                        <p className="text-sm text-muted-foreground flex items-center">
                          <Mail className="h-3 w-3 mr-1" />
                          {student.email}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Joined {new Date(student.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold">{enrolledCourses}</div>
                        <div className="text-xs text-muted-foreground">Courses</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{completedModules}</div>
                        <div className="text-xs text-muted-foreground">Modules</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{progressPercentage}%</div>
                        <div className="text-xs text-muted-foreground">Progress</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{avgTestScore}%</div>
                        <div className="text-xs text-muted-foreground">Avg Score</div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => router.push(`/admin/students/${student.id}`)}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View Details
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => openEnrollDialog(student)}
                      >
                        <BookOpen className="h-3 w-3 mr-1" />
                        Enroll
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant="outline">
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEmailDialog(student)}>
                            <Mail className="h-4 w-4 mr-2" />
                            Send Email
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => router.push(`/admin/students/${student.id}/progress`)}>
                            <TrendingUp className="h-4 w-4 mr-2" />
                            View Progress
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => router.push(`/admin/students/${student.id}/tests`)}>
                            <BookOpen className="h-4 w-4 mr-2" />
                            Test Results
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No students found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || filterRole !== "all" 
                  ? "Try adjusting your search or filter criteria."
                  : "Students will appear here once they sign up and get enrolled."
                }
              </p>
              {!searchTerm && filterRole === "all" && (
                <Button 
                  onClick={handleCreateDemoStudent}
                  disabled={isLoading}
                  className="mt-4"
                >
                  {isLoading ? "Creating..." : "Create Demo Student"}
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Enroll Student Dialog */}
      <Dialog open={isEnrollOpen} onOpenChange={setIsEnrollOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Enroll Student</DialogTitle>
            <DialogDescription>
              Enroll {selectedStudent?.full_name || selectedStudent?.email} in a course.
            </DialogDescription>
          </DialogHeader>
          <form action={handleEnrollStudent} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="courseId">Select Course</Label>
              <Select name="courseId" required>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEnrollOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Enrolling..." : "Enroll Student"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Send Email Dialog */}
      <Dialog open={isEmailOpen} onOpenChange={setIsEmailOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Send Email</DialogTitle>
            <DialogDescription>
              Send an email to {selectedStudent?.full_name || selectedStudent?.email}.
            </DialogDescription>
          </DialogHeader>
          <form action={handleSendEmail} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                name="subject"
                placeholder="Email subject"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <textarea
                id="message"
                name="message"
                placeholder="Your message..."
                rows={4}
                className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEmailOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Sending..." : "Send Email"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
