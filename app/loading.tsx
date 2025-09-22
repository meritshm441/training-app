import { BookOpen, Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-100/20 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center">
      <div className="text-center animate-fade-in">
        {/* Animated Logo */}
        <div className="relative mb-8">
          <div className="w-20 h-20 rounded-3xl gradient-primary flex items-center justify-center shadow-glow mx-auto animate-pulse-slow">
            <BookOpen className="h-10 w-10 text-white" />
          </div>
          {/* Pulsing rings */}
          <div className="absolute inset-0 w-20 h-20 rounded-3xl border-2 border-primary/30 animate-ping mx-auto"></div>
          <div className="absolute inset-0 w-20 h-20 rounded-3xl border-2 border-primary/20 animate-ping mx-auto" style={{animationDelay: '0.5s'}}></div>
        </div>

        {/* Loading Text */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-gradient">TrainingHub</h1>
          <p className="text-muted-foreground text-lg">Loading your learning experience...</p>
          
          {/* Loading Spinner */}
          <div className="flex justify-center mt-8">
            <div className="relative">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <div className="absolute inset-0 h-8 w-8 border-2 border-primary/20 rounded-full animate-pulse"></div>
            </div>
          </div>

          {/* Loading Dots */}
          <div className="flex justify-center space-x-2 mt-6">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-12 w-64 mx-auto">
          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary to-blue-600 rounded-full animate-pulse-slow"></div>
          </div>
          <p className="text-sm text-muted-foreground mt-2">Preparing your dashboard...</p>
        </div>
      </div>
    </div>
  )
}
