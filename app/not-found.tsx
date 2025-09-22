"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, Home, ArrowLeft, Search, AlertCircle } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-100/20 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl text-center animate-fade-in">
        {/* Error Illustration */}
        <div className="mb-8">
          <div className="relative mx-auto w-48 h-48 mb-6">
            {/* Background Circle */}
            <div className="absolute inset-0 w-48 h-48 rounded-full bg-gradient-to-br from-red-100 to-orange-100 dark:from-red-900/20 dark:to-orange-900/20 flex items-center justify-center">
              {/* 404 Text */}
              <div className="text-6xl font-bold text-gradient bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                404
              </div>
            </div>
            
            {/* Floating Elements */}
            <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg animate-bounce">
              <AlertCircle className="h-6 w-6 text-white" />
            </div>
            
            <div className="absolute -bottom-4 -left-4 w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg animate-bounce" style={{animationDelay: '0.5s'}}>
              <BookOpen className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>

        {/* Error Message */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gradient mb-4">
            Oops! Page Not Found
          </h1>
          <p className="text-lg text-muted-foreground mb-2">
            The page you're looking for seems to have wandered off into the digital void.
          </p>
          <p className="text-muted-foreground">
            Don't worry, even the best learners take a wrong turn sometimes! 🎓
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="card-hover border-0 shadow-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                <Home className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Go Home</h3>
              <p className="text-sm text-muted-foreground mb-4">Return to your dashboard and continue learning</p>
              <Link href="/dashboard">
                <Button className="w-full hover-lift focus-ring">
                  <Home className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="card-hover border-0 shadow-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                <ArrowLeft className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Go Back</h3>
              <p className="text-sm text-muted-foreground mb-4">Return to the previous page you were on</p>
              <Button 
                variant="outline" 
                className="w-full hover-lift focus-ring"
                onClick={() => window.history.back()}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </CardContent>
          </Card>

          <Card className="card-hover border-0 shadow-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl">
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                <Search className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-semibold mb-2">Search</h3>
              <p className="text-sm text-muted-foreground mb-4">Find what you're looking for</p>
              <Button 
                variant="outline" 
                className="w-full hover-lift focus-ring"
                onClick={() => {
                  // You can implement a search modal or redirect to search page
                  alert('Search functionality coming soon!')
                }}
              >
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Help Section */}
        <Card className="border-0 shadow-lg bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-3">Need Help?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              If you believe this is an error, please contact your administrator or try refreshing the page.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.reload()}
                className="hover-lift focus-ring"
              >
                Refresh Page
              </Button>
              <Link href="/admin">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="hover-lift focus-ring"
                >
                  Admin Portal
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Fun Facts */}
        <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Fun Fact:</strong> The first 404 error was recorded in 1992 at CERN. 
            Even the birthplace of the web had its share of missing pages! 🌐
          </p>
        </div>
      </div>
    </div>
  )
}
