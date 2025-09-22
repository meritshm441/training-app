"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { ArrowLeft, Clock } from "lucide-react"
import Link from "next/link"

interface TestInterfaceProps {
  test: any
}

export function TestInterface({ test }: TestInterfaceProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  const questions = test.questions || []
  const progress = ((currentQuestion + 1) / questions.length) * 100

  const handleAnswerChange = (questionId: number, answerIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answerIndex,
    }))
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    const supabase = createClient()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Calculate score
      let correctAnswers = 0
      questions.forEach((question: any) => {
        if (answers[question.id] === question.correct) {
          correctAnswers++
        }
      })

      const score = Math.round((correctAnswers / questions.length) * 100)

      // Save test result
      const { error } = await supabase.from("test_results").insert({
        user_id: user.id,
        test_id: test.id,
        score,
        answers,
        completed_at: new Date().toISOString(),
      })

      if (error) throw error

      router.push(`/test/${test.id}/results`)
    } catch (error) {
      console.error("Error submitting test:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const currentQ = questions[currentQuestion]
  const allAnswered = questions.every((q: any) => answers[q.id] !== undefined)

  return (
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
            <h1 className="text-2xl font-bold">{test.title}</h1>
            <p className="text-muted-foreground">
              {test.modules.courses.title} - {test.modules.title}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4" />
            <span>
              Question {currentQuestion + 1} of {questions.length}
            </span>
          </div>
          <span>•</span>
          <span>Passing score: {test.passing_score}%</span>
        </div>

        <Progress value={progress} className="mt-4" />
      </div>

      {/* Question */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Question {currentQuestion + 1}</CardTitle>
          <CardDescription>{currentQ?.question}</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={answers[currentQ?.id]?.toString()}
            onValueChange={(value) => handleAnswerChange(currentQ.id, Number.parseInt(value))}
          >
            {currentQ?.options?.map((option: string, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={handlePrevious} disabled={currentQuestion === 0}>
          Previous
        </Button>

        <div className="flex space-x-2">
          {questions.map((_: any, index: number) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                index === currentQuestion
                  ? "bg-primary text-primary-foreground"
                  : answers[questions[index].id] !== undefined
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        {currentQuestion === questions.length - 1 ? (
          <Button onClick={handleSubmit} disabled={!allAnswered || isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Test"}
          </Button>
        ) : (
          <Button onClick={handleNext} disabled={answers[currentQ?.id] === undefined}>
            Next
          </Button>
        )}
      </div>
    </div>
  )
}
