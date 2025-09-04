// src/app/api/task/create/route.ts
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  const { id, title, description } = await req.json()
  try {

    if (!id || !title || !description) {
      return NextResponse.json({ message: "Missing fields title:"+title+" description:"+description+" projectid:"+id }, { status: 400 })
    }

    console.log(id, title, description)

    const task = await prisma.task.create({
      data: {
        title,
        description,
        projectid: id,            
        assigneeid: session.user.id, 
        status: "TODO",
      },
    })

    return NextResponse.json(task)
  } catch (err: unknown) {
    console.error("🔥 Create task error:", err)
    return NextResponse.json(
      { message: "Server error id:"+id, error: String(err) },
      { status: 500 }
    )
  }
}
