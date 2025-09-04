// src/app/api/task/list/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma" // adjust import if needed

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const projectId = searchParams.get("projectId")

    if (!projectId) {
      return NextResponse.json(
        { error: "Missing projectId" },
        { status: 400 }
      )
    }

    // Ensure the project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    })

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      )
    }

    // Fetch tasks for this project
    const tasks = await prisma.task.findMany({
      where: { projectid: projectId },
      orderBy: { createdAt: "asc" },
    })

    return NextResponse.json(tasks)
  } catch (err) {
    console.error("🔥 Error fetching tasks:", err)
    return NextResponse.json(
      { error: "Server error", detail: String(err) },
      { status: 500 }
    )
  }
}
