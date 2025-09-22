"use client"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { CheckCircle, Clock } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface ModuleActionsProps {
  moduleId: string
  isCompleted: boolean
  hasPostTest: boolean
  postTestPassed: boolean
}

export function ModuleActions({ moduleId, isCompleted, hasPostTest, postTestPassed }: ModuleActionsProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const markAsComplete = async () => {
    setIsLoading(true)
    const supabase = createClient()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { error } = await supabase.from("progress").upsert({
        user_id: user.id,
        module_id: moduleId,
        completed: true,
        completed_at: new Date().toISOString(),
      })

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("Error marking module as complete:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const canComplete = !hasPostTest || postTestPassed

  return (
    <div className="space-y-4">
      {isCompleted ? (
        <div className="flex items-center space-x-2 text-accent">
          <CheckCircle className="h-4 w-4" />
          <span className="text-sm font-medium">Module Completed</span>
        </div>
      ) : (
        <>
          {hasPostTest && !postTestPassed && (
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-sm">Complete post-test to finish</span>
            </div>
          )}

          <Button onClick={markAsComplete} disabled={!canComplete || isLoading} className="w-full">
            {isLoading ? "Marking Complete..." : "Mark as Complete"}
          </Button>

          {!canComplete && (
            <p className="text-xs text-muted-foreground">You must pass the post-test to complete this module.</p>
          )}
        </>
      )}
    </div>
  )
}
