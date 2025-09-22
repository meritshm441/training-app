"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function createCourse(formData: FormData) {
  const supabase = await createClient()
  
  // Check if user is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "instructor") {
    throw new Error("Unauthorized")
  }

  const title = formData.get("title") as string
  const description = formData.get("description") as string
  const thumbnail_url = formData.get("thumbnail_url") as string

  if (!title || !description) {
    throw new Error("Title and description are required")
  }

  const { data, error } = await supabase
    .from("courses")
    .insert({
      title,
      description,
      thumbnail_url: thumbnail_url || "/placeholder.svg?height=200&width=300",
      created_by: user.id
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create course: ${error.message}`)
  }

  revalidatePath("/admin/courses")
  return data
}

export async function updateCourse(courseId: string, formData: FormData) {
  const supabase = await createClient()
  
  // Check if user is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "instructor") {
    throw new Error("Unauthorized")
  }

  const title = formData.get("title") as string
  const description = formData.get("description") as string
  const thumbnail_url = formData.get("thumbnail_url") as string

  if (!title || !description) {
    throw new Error("Title and description are required")
  }

  const { data, error } = await supabase
    .from("courses")
    .update({
      title,
      description,
      thumbnail_url: thumbnail_url || "/placeholder.svg?height=200&width=300",
      updated_at: new Date().toISOString()
    })
    .eq("id", courseId)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update course: ${error.message}`)
  }

  revalidatePath("/admin/courses")
  return data
}

export async function deleteCourse(courseId: string) {
  const supabase = await createClient()
  
  // Check if user is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "instructor") {
    throw new Error("Unauthorized")
  }

  // Check if course has enrollments
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("id")
    .eq("course_id", courseId)

  if (enrollments && enrollments.length > 0) {
    throw new Error("Cannot delete course with active enrollments")
  }

  const { error } = await supabase
    .from("courses")
    .delete()
    .eq("id", courseId)

  if (error) {
    throw new Error(`Failed to delete course: ${error.message}`)
  }

  revalidatePath("/admin/courses")
}

export async function createModule(courseId: string, formData: FormData) {
  const supabase = await createClient()
  
  // Check if user is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "instructor") {
    throw new Error("Unauthorized")
  }

  const title = formData.get("title") as string
  const description = formData.get("description") as string
  const content = formData.get("content") as string
  const video_url = formData.get("video_url") as string
  const order_index = parseInt(formData.get("order_index") as string) || 0

  if (!title || !description) {
    throw new Error("Title and description are required")
  }

  const { data, error } = await supabase
    .from("modules")
    .insert({
      course_id: courseId,
      title,
      description,
      content: content || "",
      video_url: video_url || "",
      order_index
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create module: ${error.message}`)
  }

  revalidatePath("/admin/courses")
  return data
}
