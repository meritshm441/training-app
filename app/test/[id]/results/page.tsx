import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import { ArrowLeft, CheckCircle, XCircle, RotateCcw, Trophy, Target } from "lucide-react"

interface TestResultsPageProps {
  params: Promise<{ id: string }>
}

export default async function TestResultsPage({ params }: TestResultsPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get test details and user's result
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

  // Get user's test result
  const { data: result } = await supabase
    .from("test_results")
    .select("*")
    .eq("user_id", user.id)
    .eq("test_id", id)
    .single()

  if (!result) {
    redirect(`/test/${id}`)
  }

  const passed = result.score >= test.passing_score
  const questions = test.questions || []
  const userAnswers = result.answers || {}

  // Calculate detailed results
  const correctAnswers = questions.filter((question: any) => 
    userAnswers[question.id] === question.correct
  ).length
  const incorrectAnswers = questions.length - correctAnswers

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Link href={`/module/${test.modules.id}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Module
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Test Results</h1>
              <p className="text-muted-foreground">
                {test.title} - {test.modules.courses.title}
              </p>
            </div>
          </div>
        </div>

        {/* Score Summary */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Your Score</CardTitle>
                <CardDescription>Test completed on {new Date(result.completed_at).toLocaleDateString()}</CardDescription>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-primary">{result.score}%</div>
                <Badge variant={passed ? "default" : "destructive"} className="mt-2">
                  {passed ? (
                    <>
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Passed
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 mr-1" />
                      Failed
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm text-muted-foreground">{result.score}%</span>
                </div>
                <Progress value={result.score} className="h-2" />
              </div>
              
              <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
                  <div className="text-sm text-muted-foreground">Correct</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{incorrectAnswers}</div>
                  <div className="text-sm text-muted-foreground">Incorrect</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{questions.length}</div>
                  <div className="text-sm text-muted-foreground">Total</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Results */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Question Review</CardTitle>
            <CardDescription>Review your answers and see the correct solutions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {questions.map((question: any, index: number) => {
                const userAnswer = userAnswers[question.id]
                const isCorrect = userAnswer === question.correct
                
                return (
                  <div key={question.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-medium">Question {index + 1}</h4>
                      <Badge variant={isCorrect ? "default" : "destructive"}>
                        {isCorrect ? (
                          <>
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Correct
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3 mr-1" />
                            Incorrect
                          </>
                        )}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-4">{question.question}</p>
                    
                    <div className="space-y-2">
                      {question.options.map((option: string, optionIndex: number) => {
                        let className = "p-2 rounded text-sm"
                        let icon = null
                        
                        if (optionIndex === question.correct) {
                          className += " bg-green-100 text-green-800 border border-green-200"
                          icon = <CheckCircle className="h-4 w-4 text-green-600" />
                        } else if (optionIndex === userAnswer && !isCorrect) {
                          className += " bg-red-100 text-red-800 border border-red-200"
                          icon = <XCircle className="h-4 w-4 text-red-600" />
                        } else {
                          className += " bg-muted text-muted-foreground"
                        }
                        
                        return (
                          <div key={optionIndex} className={`flex items-center space-x-2 ${className}`}>
                            {icon}
                            <span>{option}</span>
                            {optionIndex === question.correct && (
                              <Badge variant="secondary" className="ml-auto">
                                Correct Answer
                              </Badge>
                            )}
                            {optionIndex === userAnswer && !isCorrect && (
                              <Badge variant="destructive" className="ml-auto">
                                Your Answer
                              </Badge>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href={`/module/${test.modules.id}`}>
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Module
              </Button>
            </Link>
            <Link href={`/course/${test.modules.courses.id}`}>
              <Button variant="outline">
                <Target className="h-4 w-4 mr-2" />
                View Course
              </Button>
            </Link>
          </div>
          
          {!passed && (
            <Link href={`/test/${id}`}>
              <Button>
                <RotateCcw className="h-4 w-4 mr-2" />
                Retake Test
              </Button>
            </Link>
          )}
        </div>

        {/* Performance Insights */}
        {passed && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Trophy className="h-5 w-5 mr-2 text-yellow-500" />
                Congratulations!
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Great job! You've successfully passed this test with a score of {result.score}%. 
                You can now continue to the next module or review the course material.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
