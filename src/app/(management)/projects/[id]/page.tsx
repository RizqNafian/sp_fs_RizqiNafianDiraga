"use client"

import { useState, useEffect } from "react"
import {
  DndContext,
  closestCorners,
  DragStartEvent,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardAction,
} from "@/components/ui/card"
import { IconPlus } from "@tabler/icons-react"
import { SiteHeader } from "@/components/site-header"
import { SortableTaskCard } from "@/components/SortableTaskCard"
import { DroppableColumn } from "@/components/DroppableColumn"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type Task = {
  id: string
  title: string
  description: string
  status: "TODO" | "IN_PROGRESS" | "DONE"
}

export default function ProjectsPage({ params }: { params: { id: string } }) {
  const { id } = params
  const [tasks, setTasks] = useState<Task[]>([])
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  // fetch tasks
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await fetch(`/api/task/list?projectId=${id}`)
        if (!res.ok) return
        const data = await res.json()
        setTasks(data)
      } catch (err) {
        console.error("Error loading tasks:", err)
      }
    }
    fetchTasks()
  }, [id])

  const columns = [
    { id: "TODO", title: "Todo" },
    { id: "IN_PROGRESS", title: "In Progress" },
    { id: "DONE", title: "Done" },
  ]

  const sensors = useSensors(useSensor(PointerSensor))

  const onDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    if (task) setActiveTask(task)
  }

  const onDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)
    if (!over || active.id === over.id) return

    const activeTask = tasks.find((t) => t.id === active.id)
    const overTask = tasks.find((t) => t.id === over.id)
    const newStatus = overTask?.status ?? (over.id as Task["status"])

    if (!activeTask) return

    // Update local state
    setTasks((prev) =>
      prev.map((task) =>
        task.id === active.id ? { ...task, status: newStatus } : task
      )
    )

    // Update DB
    await fetch(`/api/task/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: active.id, status: newStatus }),
    })
  }

  const renderColumn = (status: Task["status"], title: string) => {
    const columnTasks = tasks.filter((task) => task.status === status)

    return (
      <Card key={status} className="w-full bg-gray-100">
        <CardHeader>
          <CardTitle className="pt-1">{title}</CardTitle>
        </CardHeader>
        <hr />
        <CardContent>
          <DroppableColumn id={status}>
            <SortableContext
              items={columnTasks.map((task) => task.id)}
              strategy={verticalListSortingStrategy}
            >
              {columnTasks.map((task) => (
                <SortableTaskCard key={task.id} task={task} />
              ))}
            </SortableContext>
          </DroppableColumn>
        </CardContent>
      </Card>
    )
  }

  const AddTaskDialog = () => {
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      setLoading(true)

      const formData = new FormData(e.currentTarget)
      const title = formData.get("title") as string
      const description = formData.get("description") as string

      try {
        const res = await fetch("/api/task/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id,
            title,
            description,
          }),
        })

        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          console.error("Failed to create task", err)
          return
        }

        const newTask = await res.json()
        setTasks((prev) => [...prev, newTask])
        e.currentTarget.reset()
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button size="sm" className="bg-blue-500 text-white">
            <IconPlus className="size-4" />
            Add Task
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Add Task</DialogTitle>
              <DialogDescription>
                Create a new task for this project.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" required />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="description">Description</Label>
                <Input id="description" name="description" required />
              </div>
            </div>
            <DialogFooter className="mt-3">
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <>
      <SiteHeader title="Projects" />
      <div className="flex flex-1 flex-col">
        <div className="p-4 flex flex-col gap-4">
          <Card className="bg-gray-50">
            <CardHeader className="items-center">
              <CardTitle className="pt-2">Management Projects</CardTitle>
              <CardAction>
                <AddTaskDialog />
              </CardAction>
            </CardHeader>
            <hr />
            <CardContent>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {columns.map((col) =>
                    renderColumn(col.id as Task["status"], col.title)
                  )}
                </div>

                <DragOverlay>
                  {activeTask ? (
                    <Card className="p-4 opacity-80 shadow-xl">
                      {activeTask.title}
                    </Card>
                  ) : null}
                </DragOverlay>
              </DndContext>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
