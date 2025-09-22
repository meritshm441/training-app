"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AlertTriangle, RefreshCw, Home, Bug } from "lucide-react"
import Link from "next/link"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application Error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50/30 to-orange-100/20 dark:from-slate-900 dark:via-red-900/20 dark:to-orange-900/20 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl text-center animate-fade-in">
        {/* Error Illustration */}
        <div className="mb-8">
          <div className="relative mx-auto w-48 h-48 mb-6">
            {/* Background Circle */}
            <div className="absolute inset-0 w-48 h-48 rounded-full bg-gradient-to-br from-red-100 to-orange-100 dark:from-red-900/20 dark:to-orange-900/20 flex items-center justify-center">
              {/* Error Icon */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg">
                <AlertTriangle className="h-12 w-12 text-white" />
              </div>
            </div>
            
            {/* Floating Elements */}
            <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg animate-bounce">
              <Bug className="h-6 w-6 text-white" />
            </div>
            
            <div className="absolute -bottom-4 -left-4 w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center shadow-lg animate-bounce" style={{animationDelay: '0.5s'}}>
              <AlertTriangle className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>

        {/* Error Message */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gradient mb-4">
            Something Went Wrong
          </h1>
          <p className="text-lg text-muted-foreground mb-2">
            We encountered an unexpected error while loading this page.
          </p>
          <p className="text-muted-foreground">
            Don't worry, our team has been notified and we're working to fix it! 🔧
          </p>
        </div>

        {/* Error Details (Development Only) */}
        {process.env.NODE_ENV === 'development' && (
          <Card className="mb-8 border-0 shadow-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3 text-red-600 dark:text-red-400">Error Details (Development)</h3>
              <div className="text-left">
                <p className="text-sm font-mono bg-slate-100 dark:bg-slate-800 p-3 rounded-lg overflow-auto">
                  {error.message}
                </p>
                {error.digest && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Error ID: {error.digest}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="card-hover border-0 shadow-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                <RefreshCw className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Try Again</h3>
              <p className="text-sm text-muted-foreground mb-4">Reload the page and try again</p>
              <Button 
                onClick={reset}
                className="w-full hover-lift focus-ring"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </CardContent>
          </Card>

          <Card className="card-hover border-0 shadow-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                <Home className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Go Home</h3>
              <p className="text-sm text-muted-foreground mb-4">Return to your dashboard</p>
              <Link href="/dashboard">
                <Button 
                  variant="outline"
                  className="w-full hover-lift focus-ring"
                >
                  <Home className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="card-hover border-0 shadow-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                <Bug className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Report Issue</h3>
              <p className="text-sm text-muted-foreground mb-4">Help us improve by reporting this error</p>
              <Button 
                variant="outline"
                className="w-full hover-lift focus-ring"
                onClick={() => {
                  // You can implement error reporting here
                  alert('Error reporting functionality coming soon!')
                }}
              >
                <Bug className="h-4 w-4 mr-2" />
                Report
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Help Section */}
        <Card className="border-0 shadow-lg bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-3">Need Immediate Help?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              If this error persists, please contact your administrator or try refreshing your browser.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.reload()}
                className="hover-lift focus-ring"
              >
                Refresh Browser
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.history.back()}
                className="hover-lift focus-ring"
              >
                Go Back
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Technical Info */}
        <div className="mt-8 p-4 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-xl border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-800 dark:text-red-200">
            <strong>Technical Note:</strong> This error has been logged and our development team will investigate. 
            If you continue to experience issues, please contact support. 🚀
          </p>
        </div>
      </div>
    </div>
  )
}
