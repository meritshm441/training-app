import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { TestInterface } from "@/components/test-interface"

interface TestPageProps {
  params: Promise<{ id: string }>
}

export default async function TestPage({ params }: TestPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get test details with module and course info
  const { data: test } = await supabase
    .from("tests")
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
    .eq("id", id)
    .single()

  if (!test) {
    redirect("/dashboard")
  }

  // Check if user is enrolled in the course
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("*")
    .eq("user_id", user.id)
    .eq("course_id", test.modules.courses.id)
    .single()

  if (!enrollment) {
    redirect("/dashboard")
  }

  // Check if user has already taken this test
  const { data: existingResult } = await supabase
    .from("test_results")
    .select("*")
    .eq("user_id", user.id)
    .eq("test_id", id)
    .single()

  if (existingResult) {
    redirect(`/test/${id}/results`)
  }

  return (
    <div className="min-h-screen bg-background">
      <TestInterface test={test} />
    </div>
  )
}