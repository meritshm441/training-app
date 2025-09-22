export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from "next/server"
import { exportStudentData, exportCourseData, generateProgressReport } from "@/lib/report-actions"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type")

    let reportData

    switch (type) {
      case "students":
        reportData = await exportStudentData()
        break
      case "courses":
        reportData = await exportCourseData()
        break
      case "progress":
        reportData = await generateProgressReport()
        break
      default:
        return NextResponse.json({ error: "Invalid report type" }, { status: 400 })
    }

    return new NextResponse(reportData.content, {
      headers: {
        "Content-Type": reportData.mimeType,
        "Content-Disposition": `attachment; filename="${reportData.filename}"`,
      },
    })
  } catch (error) {
    console.error("Export error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Export failed" },
      { status: 500 }
    )
  }
}
