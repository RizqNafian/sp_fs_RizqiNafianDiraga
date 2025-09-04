"use client"

import { useDroppable } from "@dnd-kit/core"

export const DroppableColumn = ({
  id,
  children,
}: {
  id: string
  children: React.ReactNode
}) => {
  const { setNodeRef } = useDroppable({ id })

  return (
    <div ref={setNodeRef} className="min-h-[200px] flex flex-col gap-4">
      {children}
    </div>
  )
}
