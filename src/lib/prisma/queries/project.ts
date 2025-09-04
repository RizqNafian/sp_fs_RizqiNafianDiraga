import { prisma } from "@/lib/prisma"

export const getUserProjects = async (userId: string) => {
  return prisma.project.findMany({
    where: {
      ownerid: userId,
    },
    include: {
      tasks: true,
      memberships: {
        include: { user: true }
      },
    },
  })
}

export const saveProject = async (name: string, userId: string) => {
  return prisma.project.create({
    data: {
      name,
      owner: {
        connect: { id: userId },
      },
      memberships: {
        create: {
          user: {
            connect: { id: userId },
          },
        },
      },
    },
  })
}

export const deleteProject = async (projectId: string) => {
  return prisma.project.delete({
    where: {
      id: projectId,
    },
  })
}
