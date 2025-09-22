"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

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

  revalidatePath(`/admin/courses/${courseId}/modules`)
  return data
}

export async function updateModule(moduleId: string, formData: FormData) {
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
    .update({
      title,
      description,
      content: content || "",
      video_url: video_url || "",
      order_index,
      updated_at: new Date().toISOString()
    })
    .eq("id", moduleId)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to update module: ${error.message}`)
  }

  revalidatePath(`/admin/courses/${data.course_id}/modules`)
  return data
}

export async function deleteModule(moduleId: string) {
  const supabase = await createClient()
  
  // Check if user is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "instructor") {
    throw new Error("Unauthorized")
  }

  // Get module to find course_id for revalidation
  const { data: module } = await supabase
    .from("modules")
    .select("course_id")
    .eq("id", moduleId)
    .single()

  const { error } = await supabase
    .from("modules")
    .delete()
    .eq("id", moduleId)

  if (error) {
    throw new Error(`Failed to delete module: ${error.message}`)
  }

  if (module?.course_id) {
    revalidatePath(`/admin/courses/${module.course_id}/modules`)
  }
}
