import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  const { name } = await req.json()
  if (!name || name.trim() === "") {
    return NextResponse.json({ message: "Name is required" }, { status: 400 })
  }

  const project = await prisma.project.create({
    data: {
      name,
      ownerid: session.user.id,
    },
  })

  return NextResponse.json(project)
}
